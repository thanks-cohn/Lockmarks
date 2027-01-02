import { test } from "node:test";
import assert from "node:assert/strict";
import { layouts, chartFor, neighbors, ageBand } from "../src/charts.ts";
import { key, membership, arrange } from "../src/layout.ts";
const points = Array.from({ length: 1000 }, (_, i) => ({
  id: String(i),
  index: i,
  title: "Row " + i,
  private: i % 3 === 0,
  url: "https://" + (i < 950 ? "same" : "site" + i) + ".example.org",
  tags: i % 2 ? ["one", "two"] : [],
  path: "Root / Child",
  segments: ["Root", "Child"],
  parent: "p" + (i % 5),
  folderIds: ["root", "p" + (i % 5)],
  date: i % 9 ? 1700000000000 + i * 86400000 : 8640000000000000,
}));
for (const mode of ["Website", "Tags", "History", "Folder"])
  test(
    mode + " overview preserves every authorized ID across eight layouts",
    () => {
      for (const layout of layouts)
        for (const n of [0, 1, 12, 1000]) {
          const rows = points.slice(0, n);
          const { hubs, leaves } =
            layout === "Free Map"
              ? arrange(rows, mode, false, 1)
              : chartFor(membership(rows, mode, false), {
                  layout,
                  mode,
                  aspect: 1,
                });
          assert.deepEqual(
            leaves.map((l) => key(l.point)).sort(),
            rows.map(key).sort(),
          );
          assert.equal(hubs.length, new Set(hubs.map((h) => h.id)).size);
          for (const item of [...hubs, ...leaves])
            assert.ok(Number.isFinite(item.x + item.y));
          for (const h of hubs)
            assert.ok(h.members.every((p) => p.private === h.private));
        }
    },
  );
test("nested order, weighted branches, bounded neighbors, undated orbit and pulse inspection", () => {
  const data = points.slice(0, 100);
  const get = (layout, focus) =>
    chartFor(membership(data, "Folder", false), {
      layout,
      mode: "Folder",
      aspect: 1,
      focus,
    });
  const t = get("Vertical Tree");
  assert.equal(t.parents.size, 10);
  for (const [child, parent] of t.parents) assert.ok(child.y > parent.y);
  const syn = get("Synapse", key(data[0]));
  assert.equal(syn.leaves.length, 21);
  assert.equal(syn.reasons.size, 20);
  assert.equal(neighbors([data[0]], data[0]).length, 0);
  assert.equal(ageBand(8640000000000000), 3);
  const pulse = get("Pulsar").hubs[0];
  assert.equal(get("Pulsar", pulse.id).leaves.length, pulse.members.length);
});

test("all 32 views preserve dense identities and stay finite across narrow and desktop aspect ratios", () => {
  const dense = points
    .slice(0, 500)
    .map((p, i) => ({
      ...p,
      url: "https://site-" + i + ".example.org/",
      tags: ["shared", "tag-" + i, "extra-" + (i % 7)],
      parent: "parent-" + i,
      folderIds: ["root", "parent-" + i],
      title: i % 3 ? "Repeated" : "日本語 " + i,
    }));
  for (const mode of ["Website", "Tags", "History", "Folder"])
    for (const layout of layouts)
      for (const aspect of [390 / 844, 1366 / 768]) {
        const { hubs, leaves } =
          layout === "Free Map"
            ? arrange(dense, mode, false, aspect)
            : chartFor(membership(dense, mode, false), {
                layout,
                mode,
                aspect,
              });
        assert.deepEqual(
          leaves.map((l) => key(l.point)).sort(),
          dense.map(key).sort(),
          layout + " " + mode,
        );
        assert.equal(hubs.length, new Set(hubs.map((h) => h.id)).size);
        for (const item of [...hubs, ...leaves])
          assert(Number.isFinite(item.x + item.y));
        for (const h of hubs)
          assert(h.members.every((p) => p.private === h.private));
      }
});
