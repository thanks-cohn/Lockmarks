import { test } from "node:test";
import assert from "node:assert/strict";
import { coverage } from "../src/coverage.ts";

test("unique visible outcomes exclude placeholders and preserve successes after a failed refresh", () => {
  const ids = ["a", "b", "c", "d", "e", "f", "a"];
  const stored = new Map([
    ["a", "full"],
    ["b", "icon"],
    ["c", "embedded"],
  ]);
  const c = coverage(
    ids,
    stored,
    new Set(["a", "b", "d", "e"]),
    new Set(["a", "e"]),
    new Set(["a", "d"]),
  );
  assert.deepEqual(c, {
    full: 1,
    icon: 2,
    waiting: 1,
    missing: 1,
    excluded: 1,
    existing: 2,
    newly: 1,
    evicted: 1,
  });
});
