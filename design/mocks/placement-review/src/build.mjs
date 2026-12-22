// Builds ../index.html from mock.html: inlines the app's tokens and styles, its two bundled fonts
// and the Bronze emblem, so the result is one file with no network requests.
// Run from the repo root: node design/mocks/placement-review/src/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = new URL(".", import.meta.url).pathname;
const root = join(here, "../../../..");
const read = (p) => readFileSync(join(root, p), "utf8");

const font = (family, file) => {
  const data = readFileSync(join(root, "node_modules/@fontsource-variable", file)).toString("base64");
  return `@font-face{font-family:"${family}";font-style:normal;font-display:block;font-weight:100 900;src:url(data:font/woff2;base64,${data}) format("woff2-variations")}`;
};
const fonts =
  font("Host Grotesk Variable", "host-grotesk/files/host-grotesk-latin-wght-normal.woff2") +
  font("JetBrains Mono Variable", "jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2");

const css = read("src/renderer/src/styles/tokens.css") + read("src/renderer/src/styles/app.css");
const emblem = `data:image/svg+xml,${encodeURIComponent(read("assets/ranks/bronze-1.svg").replace(/\s+/g, " "))}`;

const html = readFileSync(join(here, "mock.html"), "utf8")
  .replace("/*FONTS*/", () => fonts)
  .replace("/*APP_CSS*/", () => css)
  .replace("/*EMBLEM*/", () => emblem);
writeFileSync(join(here, "../index.html"), html);
console.log(`index.html: ${(html.length / 1024).toFixed(0)} KB`);
