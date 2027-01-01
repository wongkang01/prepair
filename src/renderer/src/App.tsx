// The app shell: first-run setup gate, the left sidebar (full or rail), the main pane with page
// history, and the right sidebar of notes and assistant threads. A running recall match, a ranked
// game or open due work covers the main pane and locks both sidebars, Settings and history until
// it ends. A game's result takes the whole window until the player continues. What's new waits
// until none of those, setup or the session cover is up.
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Grade } from "../../ai-host/grade";
import { clearThreads, stopReplies } from "./assistant";
import { recheckClaude } from "./claude";
import { AccountSheet } from "./components/AccountSheet";
import { SessionCover } from "./components/SessionCover";
import { Settings } from "./components/Settings";
import { Sidebar } from "./components/Sidebar";
import { SidePanel } from "./components/SidePanel";
import { WhatsNew } from "./components/WhatsNew";
import { recallOutcome, sessionBlocked, sessionBlocks, useRanked, useSessionStatus } from "./data";
import { useDueSession } from "./due";
import { shortcutKey } from "./platform";
import { useProfile } from "./profile";
import { type Route, sameRoute, sidebarEntry } from "./routes";
import type { MatchResultView } from "./screens/Match";
import { Setup } from "./screens/Setup";
import { Today } from "./screens/Today";
import { type AppShell, AppShellContext } from "./shell";
import { setOpen, useSidebarLayout } from "./sidebar";
import { loadWhatsNew, useWhatsNew } from "./whats-new";

// Keep the two initial screens (Setup and Today) eager; load secondary screens on navigation.
const Ladder = lazy(() => import("./screens/Ladder").then((m) => ({ default: m.Ladder })));
const MatchView = lazy(() => import("./screens/Match").then((m) => ({ default: m.MatchView })));
const MatchResult = lazy(() => import("./screens/Match").then((m) => ({ default: m.MatchResult })));
const Pair = lazy(() => import("./screens/Pair").then((m) => ({ default: m.Pair })));
const GameScreen = lazy(() => import("./screens/Game").then((m) => ({ default: m.GameScreen })));
const GameResultScreen = lazy(() =>
  import("./screens/Game").then((m) => ({ default: m.GameResultScreen })),
);
const DueScreen = lazy(() => import("./screens/Due").then((m) => ({ default: m.DueScreen })));
const Subconcept = lazy(() =>
  import("./screens/Subconcept").then((m) => ({ default: m.Subconcept })),
);

interface Entry {
  route: Route;
  /** Where the main pane was scrolled when the player left this entry. */
  scroll: number;
}

interface History {
  entries: Entry[];
  index: number;
  /** Bumped by go, back and forward, so the scroll position is restored only then. */
  moves: number;
}

interface RunningMatch {
  /** Remounts the match view for each new match. */
  key: number;
  subconceptId: string;
  /** Whether the sidebar was a rail before the match folded it, so the end can restore it. */
  railBefore: boolean;
}

export function App() {
  const profile = useProfile();
  const [history, setHistory] = useState<History>({
    entries: [{ route: { screen: "today" }, scroll: 0 }],
    index: 0,
    moves: 0,
  });
  const [railed, setRailed] = useState(false);
  const sidePanel = useSidebarLayout();
  const [running, setRunning] = useState<RunningMatch | null>(null);
  const [result, setResult] = useState<MatchResultView | null>(null);
  const matches = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
  const route = history.entries[history.index]?.route ?? { screen: "today" };
  const ranked = useRanked();
  const game = ranked?.game ?? null;
  const gameResult = game ? null : (ranked?.lastResult ?? null);
  const due = useDueSession();
  // What covers the pane and why the sidebars are locked, if anything.
  const lockedBy = running
    ? "Locked during the recall match"
    : game
      ? "Locked during the ranked game"
      : due
        ? "Locked during due work"
        : null;

  useEffect(recheckClaude, []);
  const playing = game !== null;
  useEffect(() => {
    if (playing) stopReplies();
  }, [playing]);
  useEffect(() => {
    window.prepair.getAppInfo().then(
      (info) => loadWhatsNew(info.version),
      (e: unknown) => console.error("The app version did not load:", e),
    );
  }, []);

  // Each move lands where the player left that page, or at the top of a new one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on each move by design
  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, history.entries[history.index]?.scroll ?? 0);
  }, [history.moves]);

  /** Moves through history, first saving the current page's scroll position. */
  const move = useCallback((next: (h: History) => Omit<History, "moves"> | null) => {
    const scroll = mainRef.current?.scrollTop ?? 0;
    setHistory((h) => {
      const entries = h.entries.map((e, i) => (i === h.index ? { ...e, scroll } : e));
      const moved = next({ ...h, entries });
      return moved ? { ...moved, moves: h.moves + 1 } : h;
    });
  }, []);

  const go = useCallback(
    (to: Route) =>
      move((h) => {
        const current = h.entries[h.index];
        if (current && sameRoute(current.route, to)) return null;
        const entries = [...h.entries.slice(0, h.index + 1), { route: to, scroll: 0 }];
        return { entries, index: entries.length - 1 };
      }),
    [move],
  );
  const replace = useCallback(
    (to: Route) =>
      setHistory((h) => ({
        ...h,
        entries: h.entries.map((e, i) => (i === h.index ? { ...e, route: to } : e)),
      })),
    [],
  );
  const back = useCallback(
    () => move((h) => (h.index > 0 ? { ...h, index: h.index - 1 } : null)),
    [move],
  );
  const forward = useCallback(
    () => move((h) => (h.index < h.entries.length - 1 ? { ...h, index: h.index + 1 } : null)),
    [move],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      // History is locked during a match, a game or due work, and under the session cover.
      if (!shortcutKey(event) || lockedBy || gameResult || sessionBlocked()) return;
      if (event.key === "[") back();
      else if (event.key === "]") forward();
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, forward, lockedBy, gameResult]);

  const startMatch = useCallback(
    (subconceptId: string) => {
      if (running) return;
      matches.current += 1;
      setRunning({ key: matches.current, subconceptId, railBefore: railed });
      setRailed(true);
      // Closed book: the right sidebar closes and every thread's conversation is dropped.
      setOpen(false);
      clearThreads();
    },
    [running, railed],
  );

  const endMatch = useCallback(() => {
    if (running) setRailed(running.railBefore);
    setRunning(null);
  }, [running]);

  const onGraded = useCallback(
    (grade: Grade, name: string) => {
      if (!running) return;
      const { subconceptId } = running;
      endMatch();
      void recallOutcome(subconceptId).then(
        (outcome) => {
          setResult({ subconceptId, name, grade, outcome });
          go({ screen: "result" });
        },
        (e: unknown) => console.error("The recall match result did not load:", e),
      );
    },
    [running, endMatch, go],
  );

  const shell = useMemo<AppShell>(
    () => ({
      go,
      replace,
      back,
      forward,
      canBack: history.index > 0,
      canForward: history.index < history.entries.length - 1,
      startMatch,
    }),
    [go, replace, back, forward, history, startMatch],
  );

  // Setup shows on first launch, and again when the player asks for it from Settings.
  // A game or its result comes first: main refuses the rest while a game runs.
  const shown: Route = profile?.setupComplete || game ? route : { screen: "setup" };
  const focus = gameResult !== null || game?.kind === "placement";
  const entry = focus ? null : sidebarEntry(shown);
  const rail = railed || game !== null || due !== null;
  const layout = !entry ? "app focus" : ["app", rail && "rail"].filter(Boolean).join(" ");
  const right = sidePanel.open && !lockedBy ? `${sidePanel.width}px` : "var(--side-strip)";
  // Under the session cover the app stays mounted, so work in progress keeps its state, but
  // takes no focus, clicks or keys.
  const session = useSessionStatus();
  const covered = sessionBlocks(session);
  const walk = useWhatsNew();
  // Only once ranked status and the session are known, so it cannot open just before a game
  // resumes or the cover goes up.
  const walkShown =
    walk !== null &&
    entry !== null &&
    !lockedBy &&
    ranked !== null &&
    session !== null &&
    !covered &&
    profile?.setupComplete === true;

  return (
    <AppShellContext.Provider value={shell}>
      <div className={layout} style={{ "--right": right }} inert={covered}>
        {entry && (
          <Sidebar
            route={shown}
            current={entry}
            go={go}
            collapsed={rail}
            locked={lockedBy}
            onToggle={() => setRailed(!railed)}
          />
        )}
        <main ref={mainRef}>
          <Suspense fallback={null}>
            {gameResult ? (
              <GameResultScreen key={gameResult.gameId} result={gameResult} />
            ) : game ? (
              <GameScreen key={game.id} view={game} />
            ) : running ? (
              <MatchView
                key={running.key}
                subconceptId={running.subconceptId}
                onGraded={onGraded}
                onClose={endMatch}
              />
            ) : due ? (
              <DueScreen session={due} />
            ) : (
              <Screen route={shown} result={result} />
            )}
          </Suspense>
        </main>
        {entry && <SidePanel route={shown} locked={lockedBy} />}
      </div>
      {entry && !lockedBy && (
        <div inert={covered}>
          <AccountSheet route={shown} />
          <Settings />
        </div>
      )}
      {walkShown && <WhatsNew walk={walk} />}
      <SessionCover />
    </AppShellContext.Provider>
  );
}

function Screen({ route, result }: { route: Route; result: MatchResultView | null }) {
  switch (route.screen) {
    case "today":
      return <Today />;
    case "ladder":
      return <Ladder track={route.track ?? "dsa"} />;
    case "pair":
      return <Pair />;
    case "subconcept":
      return <Subconcept key={route.id} id={route.id} item={route.item} />;
    case "result":
      return result ? <MatchResult result={result} /> : <Today />;
    case "setup":
      return <Setup />;
  }
}
