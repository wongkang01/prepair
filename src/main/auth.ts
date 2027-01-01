/// <reference types="vite/client" />
// WorkOS AuthKit sign-in for the desktop app, in the main process.
// Sign-in opens the system browser at Google's account page, through WorkOS, as a public
// client: PKCE (S256) and `state`, no client secret. AuthKit returns to a one-shot listener on
// http://127.0.0.1:<random port>/callback (registered as http://127.0.0.1:*/callback), the
// address WorkOS allows native apps in production; it needs no OS registration, so it works the
// same unsigned, packaged or in development, on macOS and Windows, and in several app instances
// at once.
// The refresh token is the session: it is kept encrypted with the OS keychain (async safeStorage)
// in session.json, rotated on every refresh, and written before the new access token is used. The
// access token lives in memory only. A refresh WorkOS refuses (`invalid_grant`) signs out; local
// data is kept.
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { app, BrowserWindow, safeStorage, shell } from "electron";
import { z } from "zod";
import { bringToFront } from "./background";

/** Where WorkOS is and which client this app is. Only the public client id; never an API key. */
export interface WorkosConfig {
  api: string;
  clientId: string;
}

/**
 * VITE_WORKOS_CLIENT_ID from the build's env (.env.local in development, the release's
 * repository variable in a release build). PREPAIR_WORKOS_API and PREPAIR_WORKOS_CLIENT_ID override both at run time;
 * the pair test points them at the WorkOS emulator. Null when the build has no client id.
 */
export function workosConfig(): WorkosConfig | null {
  const api = z.url().safeParse(process.env.PREPAIR_WORKOS_API || "https://api.workos.com");
  const clientId = z
    .string()
    .regex(/^client_[A-Za-z0-9]+$/)
    .safeParse(process.env.PREPAIR_WORKOS_CLIENT_ID || import.meta.env.VITE_WORKOS_CLIENT_ID);
  if (!api.success || !clientId.success) return null;
  return { api: api.data.replace(/\/+$/, ""), clientId: clientId.data };
}

export interface AuthUser {
  /** The WorkOS user id. */
  id: string;
  email: string;
  firstName: string | null;
}

/** Why a sign-in ended without a session. The message starts with the code. */
export type SignInFailure =
  | "not-configured"
  | "keychain"
  | "busy"
  | "cancelled"
  | "timeout"
  | "state-mismatch"
  | "denied"
  | "exchange-failed";

export class SignInError extends Error {
  constructor(
    readonly code: SignInFailure,
    message: string,
  ) {
    super(`${code}: ${message}`);
  }
}

export interface Auth {
  /** The signed-in user, known from session.json without the network; null when signed out. */
  user(): AuthUser | null;
  /** A stable key for this account on this machine: the same user at another WorkOS is another. */
  accountKey(): string | null;
  signingIn(): boolean;
  /** Runs the browser sign-in. Resolves signed in; rejects with a SignInError. */
  signIn(): Promise<AuthUser>;
  /** Ends a sign-in in progress; its signIn rejects with `cancelled`. */
  cancelSignIn(): void;
  /** Forgets the session on this machine. Local data stays. */
  signOut(): Promise<void>;
  /**
   * An access token for ConvexClient.setAuth: the cached one unless it is near expiry or
   * `forceRefreshToken`. Null when signed out, or when a refresh failed for a passing reason
   * (offline); the session is kept then and the caller asks again later.
   */
  fetchToken(args: { forceRefreshToken: boolean }): Promise<string | null>;
  /** Called on sign-in, sign-out (asked for or forced) and when a sign-in starts or ends. */
  onChange(listener: () => void): () => void;
}

/** How long the browser has to come back. PREPAIR_SIGN_IN_TIMEOUT_MS shortens it in tests. */
const SIGN_IN_TIMEOUT_MS = Number(process.env.PREPAIR_SIGN_IN_TIMEOUT_MS) || 10 * 60_000;
/** A cached access token this close to expiry is refreshed first. */
const EARLY_REFRESH_MS = 30_000;

const UserSchema = z.object({
  id: z.string().min(1),
  email: z.string(),
  first_name: z.string().nullish(),
});

const TokensSchema = z.object({
  user: UserSchema,
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});

/** session.json. `refresh` is the refresh token, encrypted with the OS keychain, as base64. */
const SessionFileSchema = z.object({
  v: z.literal(1),
  api: z.string(),
  user: z.object({ id: z.string(), email: z.string(), firstName: z.string().nullable() }),
  refresh: z.string(),
});

const base64url = (bytes: Buffer) => bytes.toString("base64url");

/** Seconds since the epoch at which a JWT expires, read without verifying (the server verifies). */
function expiresAt(jwt: string): number {
  const payload: unknown = JSON.parse(Buffer.from(jwt.split(".")[1] ?? "", "base64url").toString());
  const exp = z.object({ exp: z.number() }).safeParse(payload);
  return exp.success ? exp.data.exp * 1000 : 0;
}

/** What the browser tab shows after the hand-off. Plain, since it is the system browser's page. */
function page(text: string): string {
  return `<!doctype html><meta charset="utf-8"><title>prepair</title><body style="font:16px system-ui;margin:4rem auto;max-width:32rem">${text}</body>`;
}

export async function openAuth(config: WorkosConfig | null): Promise<Auth> {
  const sessionPath = join(app.getPath("userData"), "session.json");
  const listeners = new Set<() => void>();
  const changed = () => {
    for (const listener of listeners) listener();
  };

  let user: AuthUser | null = null;
  let refreshToken: string | null = null;
  let access: { token: string; expires: number } | null = null;
  let refreshing: Promise<string | null> | null = null;
  let pending: { cancel: (error: SignInError) => void } | null = null;

  // The saved session, if the keychain can still open it. One it cannot is dropped: signed out.
  const saved = SessionFileSchema.safeParse(
    await readFile(sessionPath, "utf8").then(
      (text) => JSON.parse(text),
      () => null,
    ),
  );
  if (saved.success && config && saved.data.api === config.api) {
    try {
      if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error("no keychain");
      const { result } = await safeStorage.decryptStringAsync(
        Buffer.from(saved.data.refresh, "base64"),
      );
      refreshToken = result;
      user = saved.data.user;
    } catch (error) {
      console.error("The saved session could not be opened, so this machine is signed out:", error);
      await rm(sessionPath, { force: true });
    }
  }

  async function post(body: Record<string, string>): Promise<{ status: number; json: unknown }> {
    if (!config) throw new SignInError("not-configured", "This build has no WorkOS client id");
    const response = await fetch(`${config.api}/user_management/authenticate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: config.clientId, ...body }),
    });
    return { status: response.status, json: await response.json().catch(() => null) };
  }

  /** Saves the rotated refresh token before anything uses the access token that came with it. */
  async function keep(tokens: z.infer<typeof TokensSchema>): Promise<void> {
    if (!config) return;
    const sealed = await safeStorage.encryptStringAsync(tokens.refresh_token);
    const next: AuthUser = {
      id: tokens.user.id,
      email: tokens.user.email,
      firstName: tokens.user.first_name ?? null,
    };
    await mkdir(dirname(sessionPath), { recursive: true });
    const temp = `${sessionPath}.tmp`;
    const file = { v: 1, api: config.api, user: next, refresh: sealed.toString("base64") };
    await writeFile(temp, JSON.stringify(file), { encoding: "utf8", mode: 0o600 });
    await rename(temp, sessionPath);
    user = next;
    refreshToken = tokens.refresh_token;
    access = { token: tokens.access_token, expires: expiresAt(tokens.access_token) };
  }

  async function forget(): Promise<void> {
    user = null;
    refreshToken = null;
    access = null;
    await rm(sessionPath, { force: true });
    changed();
  }

  /** One refresh at a time: with rotation, a second concurrent refresh would spend a dead token. */
  function refresh(): Promise<string | null> {
    refreshing ??= (async () => {
      const token = refreshToken;
      if (!token) return null;
      let result: { status: number; json: unknown };
      try {
        result = await post({ grant_type: "refresh_token", refresh_token: token });
      } catch (error) {
        console.error("Refreshing the session failed; it is kept and tried again later:", error);
        return null;
      }
      const tokens = TokensSchema.safeParse(result.json);
      if (result.status === 200 && tokens.success) {
        await keep(tokens.data);
        return tokens.data.access_token;
      }
      const error = z.object({ error: z.string() }).safeParse(result.json);
      if (error.success && error.data.error === "invalid_grant" && refreshToken === token) {
        console.error("WorkOS ended the session; this machine is signed out");
        await forget();
        return null;
      }
      console.error(`Refreshing the session failed (${result.status}); it is kept`);
      return null;
    })().finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function signIn(): Promise<AuthUser> {
    if (!config) throw new SignInError("not-configured", "This build has no WorkOS client id");
    if (pending) throw new SignInError("busy", "A sign-in is already open in the browser");
    if (!(await safeStorage.isAsyncEncryptionAvailable())) {
      throw new SignInError("keychain", "The system keychain is not available");
    }
    const verifier = base64url(randomBytes(32));
    const challenge = base64url(createHash("sha256").update(verifier).digest());
    const state = base64url(randomBytes(16));

    const server = createServer();
    let timer: NodeJS.Timeout | null = null;
    let settled = false;
    const result = new Promise<AuthUser>((resolve, reject) => {
      const finish = (outcome: AuthUser | SignInError) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        server.close();
        server.closeAllConnections();
        pending = null;
        changed();
        if (outcome instanceof SignInError) reject(outcome);
        else resolve(outcome);
      };
      pending = { cancel: finish };
      timer = setTimeout(
        () => finish(new SignInError("timeout", "The browser did not come back in time")),
        SIGN_IN_TIMEOUT_MS,
      );
      server.on("request", (req, res) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1");
        if (url.pathname !== "/callback") {
          res.writeHead(404).end();
          return;
        }
        // The browser's page goes out before the listener closes.
        const reply = (status: number, text: string) =>
          new Promise<void>((done) =>
            res
              .writeHead(status, {
                "Content-Type": "text/html; charset=utf-8",
                Connection: "close",
              })
              .end(page(text), done),
          );
        if (url.searchParams.get("state") !== state) {
          // Not the request this sign-in started: someone else's, or a stale tab.
          void reply(400, "This sign-in link is not the one prepair opened. Start again.").then(
            () => finish(new SignInError("state-mismatch", "The browser returned another sign-in")),
          );
          return;
        }
        const denied = url.searchParams.get("error");
        const code = url.searchParams.get("code");
        if (denied || !code) {
          void reply(400, "Sign-in did not finish. You can close this tab.").then(() =>
            finish(new SignInError("denied", denied ?? "No code came back")),
          );
          return;
        }
        void (async () => {
          try {
            const { status, json } = await post({
              grant_type: "authorization_code",
              code,
              code_verifier: verifier,
            });
            const tokens = TokensSchema.safeParse(json);
            if (status !== 200 || !tokens.success) {
              throw new SignInError("exchange-failed", `WorkOS answered ${status}`);
            }
            // Cancelled or timed out while the code was exchanged: keep nothing.
            if (settled) return;
            await keep(tokens.data);
            await reply(200, "Signed in. You can close this tab and go back to prepair.");
            const window = BrowserWindow.getAllWindows()[0];
            if (window) bringToFront(window);
            const signedIn = user;
            if (signedIn) finish(signedIn);
          } catch (error) {
            await reply(502, "Sign-in did not finish. You can close this tab and try again.");
            finish(
              error instanceof SignInError
                ? error
                : new SignInError("exchange-failed", String(error)),
            );
          }
        })();
      });
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const authorize = new URL(`${config.api}/user_management/authorize`);
    authorize.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: `http://127.0.0.1:${port}/callback`,
      response_type: "code",
      // Straight to Google's account page, skipping AuthKit's hosted chooser.
      provider: "GoogleOAuth",
      code_challenge: challenge,
      code_challenge_method: "S256",
      state,
    }).toString();
    changed();
    await shell.openExternal(authorize.toString());
    return result;
  }

  return {
    user: () => user,
    accountKey: () =>
      user && config
        ? createHash("sha256").update(`${config.api}|${user.id}`).digest("hex").slice(0, 16)
        : null,
    signingIn: () => pending !== null,
    signIn,
    cancelSignIn: () => pending?.cancel(new SignInError("cancelled", "Sign-in was cancelled")),
    async signOut() {
      pending?.cancel(new SignInError("cancelled", "Signed out"));
      await forget();
    },
    async fetchToken({ forceRefreshToken }) {
      if (!user) return null;
      if (!forceRefreshToken && access && access.expires - Date.now() > EARLY_REFRESH_MS) {
        return access.token;
      }
      return refresh();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
