import { test } from "node:test";
import assert from "node:assert/strict";
import { anchors, placement } from "../src/placement.ts";
test("versioned placement accepts only recognized finite fractional preferences", () => {
  assert.equal(new Set(anchors).size, 9);
  for (const mode of [...anchors, "Custom"]) {
    const p = { v: 1, mode, x: 0, y: 1 };
    assert.deepEqual(
      placement(JSON.stringify({ ...p, unknown: "discard" })),
      p,
    );
  }
  for (const s of [
    null,
    "{",
    "null",
    "[]",
    ...Object.entries({ v: 2, mode: "unknown", x: -1, y: 1.1 }).map(([k, v]) =>
      JSON.stringify({ v: 1, mode: "Custom", x: 0, y: 0, [k]: v }),
    ),
  ])
    assert.equal(placement(s).mode, "Auto");
});
