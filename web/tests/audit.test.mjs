// EN: Check public audit behavior against synthetic input. ES: Comprueba la auditoría con entradas sintéticas.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { analyzeTickets, normalizeTipUrl, normalizeBackUrl, chooseTheme } from "../audit.mjs";

test("flags equivalent titles and outcomes without mutating inputs", () => {
  const tickets = [
    { id: "A", title: "Repair the guide", outcome: "Guide links resolve." },
    { id: "B", title: "repair the guide", outcome: "Guide links resolve" },
  ];
  const result = analyzeTickets(tickets);
  assert.deepEqual(result.map(x => x.kind), ["duplicate"]);
  assert.equal(tickets[0].title, "Repair the guide");
});

test("separates missing references, self references and cycles", () => {
  const result = analyzeTickets([
    { id: "A", title: "Build", depends_on: ["B", "missing"] },
    { id: "B", title: "Verify", depends_on: ["A", "B"] },
  ]);
  assert.deepEqual(new Set(result.map(x => x.kind)), new Set(["missing-target", "self-link", "dependency-cycle"]));
});

test("keeps related work advisory and suppresses exact duplicate flags for differing outcomes", () => {
  const result = analyzeTickets([
    { id: "A", title: "Repair broken setup guide", outcome: "Windows instructions pass" },
    { id: "B", title: "Repair broken setup guide", outcome: "Linux instructions pass" },
  ]);
  assert.equal(result.some(x => x.kind === "duplicate"), false);
  assert.equal(result.some(x => x.kind === "overlap"), true);
});

test("reports an id conflict once and skips duplicate rows for graph resolution", () => {
  assert.equal(analyzeTickets([{ id: "x", title: "One" }, { id: "x", title: "Two" }])[0].kind, "duplicate-id");
});

test("reports a single duplicate group for a large equivalent input", () => {
  const rows = Array.from({ length: 500 }, (_, n) => ({
    id: String(n), title: "Same title", outcome: "Same outcome",
  }));
  const findings = analyzeTickets(rows);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].ids.length, 500);
});

test("rejects malformed rows and allows an empty inventory", () => {
  assert.throws(() => analyzeTickets([null]), TypeError);
  assert.throws(() => analyzeTickets([{ id: "x", title: "One", depends_on: "y" }]), TypeError);
  assert.throws(() => analyzeTickets([{ id: "x".repeat(121), title: "One" }]), TypeError);
  assert.deepEqual(analyzeTickets([]), []);
});

test("only enables a configured credential-free HTTPS payment link", () => {
  assert.equal(normalizeTipUrl(""), null);
  assert.equal(normalizeTipUrl("javascript:alert(1)"), null);
  assert.equal(normalizeTipUrl("http://example.com/tip"), null);
  assert.equal(normalizeTipUrl("https://user:pass@example.com/tip"), null);
  assert.equal(normalizeTipUrl("https://example.com/tip"), "https://example.com/tip");
});

// Protects: the optional "back to the host site" link can only point at a path on the same site, never another origin or a script.
test("only enables a same-site relative back link", () => {
  assert.equal(normalizeBackUrl(""), null);
  assert.equal(normalizeBackUrl("https://example.com/"), null);
  assert.equal(normalizeBackUrl("//example.com/"), null);
  assert.equal(normalizeBackUrl("javascript:alert(1)"), null);
  assert.equal(normalizeBackUrl("\\example.com"), null);
  assert.equal(normalizeBackUrl("../../lab.html#housekeeping"), "../../lab.html#housekeeping");
  assert.equal(normalizeBackUrl(5), null);
});

// Protects: the page follows the host site's saved light/dark choice, and a blocked or odd storage never breaks the page.
test("reads the host site's saved theme safely", () => {
  assert.equal(chooseTheme("", () => "dark"), null);
  assert.equal(chooseTheme("k", () => "dark"), "dark");
  assert.equal(chooseTheme("k", () => "light"), "light");
  assert.equal(chooseTheme("k", () => "purple"), null);
  assert.equal(chooseTheme("k", () => null), null);
  assert.equal(chooseTheme("k", () => { throw new Error("blocked"); }), null);
});

// Protects: a browser strips tabs and newlines inside a URL, so "java<TAB>script:" must be refused like "javascript:" (skeptic S04 finding on this branch).
test("refuses a back link that hides a script scheme behind control characters", () => {
  const hidden = ["java\tscript:alert(1)", "java\nscript:alert(1)", "java\rscript:alert(1)", "\tjavascript:alert(1)", "a b.html", "ok.html\n", "a\u0000b", "a\u007fb"];
  const failures = hidden.filter(value => normalizeBackUrl(value) !== null);
  assert.deepEqual(failures, []);
  assert.equal(normalizeBackUrl("../../lab.html#housekeeping"), "../../lab.html#housekeeping");
});

// EN: The page must declare an icon so browsers do not request a missing /favicon.ico (a console error in the preview).
// ES: La página debe declarar un icono para que el navegador no pida un /favicon.ico inexistente.
// Docs: web/README.md. Catalog: docs/doc-ownership.yaml.
test("index declares an inline icon so no favicon request fails", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<link[^>]+rel="icon"[^>]+href="data:/);
});
