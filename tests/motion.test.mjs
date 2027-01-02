import { test } from "node:test";
import assert from "node:assert/strict";
import { offset } from "../src/motion.ts";
import { preferences } from "../src/graphPrefs.ts";
test("versioned preferences fail closed and strip private state", () => {
  const defaults = {
    v: 1,
    mode: "Website",
    layout: "Free Map",
    day: false,
    motion: "Off",
  };
  for (const s of [
    "broken",
    "null",
    JSON.stringify({ ...defaults, v: 2 }),
    JSON.stringify({ ...defaults, motion: "wild" }),
  ])
    assert.deepEqual(preferences(s), defaults);
  assert.deepEqual(
    preferences(
      JSON.stringify({ ...defaults, query: "secret", focus: "secret" }),
    ),
    defaults,
  );
});
test("ambient peak in CSS pixels is independent of zoom and bounded without accumulation", () => {
  for (const mode of ["Off", "Subtle", "Relaxed"])
    for (const zoom of [0.025, 1, 16]) {
      let peak = 0;
      for (let t = 0; t < 100000; t += 250) {
        const { x, y } = offset("example", t, mode, zoom);
        peak = Math.max(peak, Math.hypot(x, y) * zoom);
      }
      assert.ok(
        mode === "Off"
          ? peak === 0
          : mode === "Subtle"
            ? peak >= 2 && peak <= 5
            : peak >= 1 && peak <= 3,
      );
    }
});
