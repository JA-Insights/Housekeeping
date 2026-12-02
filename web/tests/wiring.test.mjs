// EN: Check that the page wires the back link and the host theme to the tested helpers. ES: Comprueba que la pagina conecta el regreso y el tema del anfitrion con las funciones probadas.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = name => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

// Protects: the back link and the host theme reach the page only through the tested helpers, and stay hidden or unset until settings.mjs asks.
test("the page wires the back link and host theme through the checked helpers", () => {
  const app = read("app.mjs");
  const html = read("index.html");
  const failures = [];
  if (!/<a id="back" hidden data-copy="back">/.test(html)) failures.push("index.html needs a hidden #back link with data-copy=back");
  if (!/import \{[^}]*chooseTheme[^}]*normalizeBackUrl[^}]*\} from "\.\/audit\.mjs"/.test(app)) failures.push("app.mjs must import chooseTheme and normalizeBackUrl");
  if (!/chooseTheme\(themeKey,/.test(app)) failures.push("app.mjs must read the theme through chooseTheme");
  if (!/dataset\.theme = savedTheme/.test(app)) failures.push("app.mjs must set data-theme only from the checked value");
  if (!/back\.href = backLink/.test(app) || !/back\.hidden = false/.test(app)) failures.push("app.mjs must show #back only for a checked link");
  if (!/back: "Back to the site"/.test(app) || !/back: "Volver al sitio"/.test(app)) failures.push("app.mjs needs the English and Spanish back label");
  assert.deepEqual(failures, []);
});

// Protects: the theme attribute from the host site wins over the device setting in both directions.
test("the stylesheet lets a saved theme override the device setting", () => {
  const css = read("styles.css");
  const failures = [];
  if (!/:root:not\(\[data-theme="light"\]\)/.test(css)) failures.push("device dark must not apply when the host saved light");
  if (!/:root\[data-theme="dark"\]/.test(css)) failures.push("a saved dark theme needs its own rule");
  assert.deepEqual(failures, []);
});
