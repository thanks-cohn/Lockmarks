import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alphabet,
  arrange,
  physics,
  key,
  initial,
  filter,
} from "../src/layout.ts";
const row = (title, id) => ({
  title,
  id: String(id),
  url: "https://atlas.example.org/" + id,
  tags: [],
  private: false,
  date: 0,
});
test("natural drawer order, scripts, fallback and independent search", () => {
  const points = [
    "  élan",
    "Éclair",
    "apple 11",
    "Apple 2",
    "9",
    "★",
    "",
    "日本",
  ].map(row);
  const groups = new Map(alphabet(points));
  assert.deepEqual(
    groups.get("A").map((p) => p.title),
    ["Apple 2", "apple 11", ""],
  );
  assert.equal(groups.get("E").length, 2);
  assert.deepEqual(["9", "★", "日本"].map(initial), ["0–9", "#", "日"]);
  assert(filter({ ...points[0], tags: ["coast"] }, "#COA"));
  assert.equal(points[0].title, "  élan");
});
test("layer identities and multi-tag primary are stable across input orders", () => {
  const a = { ...row("same", 1), tags: ["z", "a", "z"] },
    b = { ...a, private: true };
  const { hubs, leaves } = arrange([b, a], "Tags", false, 1);
  assert.equal(hubs.length, 4);
  assert.equal(leaves.length, 2);
  assert.equal(leaves[0].home.name, "a");
  assert.notEqual(key(a), key(b));
  assert.equal(leaves[0].links.length, 2);
});
test("500 islands stay dispersed, independently sized and deterministic", () => {
  const points = Array.from({ length: 500 }, (_, i) => ({
    ...row("Twin", i),
    url: "https://site" + i + ".example.org",
  }));
  function layout(data) {
    const { hubs } = arrange(data, "Website", false, 1.7);
    physics(hubs, 1.7).tick(50);
    return hubs.map((h) => [h.x, h.y]);
  }
  const coords = layout(points);
  assert.deepEqual(coords, layout(points.reverse()));
  assert(new Set(coords.map(([x]) => Math.round(x))).size > 100);
  assert(
    arrange([row("a", 1), row("a", 2), points[0]], "Website", false, 1).hubs[0]
      .r > 28,
  );
});
