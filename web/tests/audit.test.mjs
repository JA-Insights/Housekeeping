// EN: Check public audit behavior against synthetic input. ES: Comprueba la auditoría con entradas sintéticas.
import assert from "node:assert/strict";
import test from "node:test";
import { analyzeTickets, normalizeTipUrl } from "../audit.mjs";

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
