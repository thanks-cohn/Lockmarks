import test from "node:test";
import assert from "node:assert/strict";
import { compile, queryFor, locked } from "../src/search.ts";
import { flatten } from "../src/native.ts";
process.env.TZ = "America/New_York";
const now = new Date(2024, 2, 12, 12);
const p = {
  title: 'Guitar: "React" 日本語 a-b',
  url: "https://www.example.com/other:hi",
  tags: ["music production", "rust"],
  path: "Work / JS",
  date: new Date(2024, 2, 10, 23, 59).getTime(),
  private: false,
};
const ok = (s, r = p) => compile(s, true, now).matches(r);
test("quoted, escaped Unicode, repeated fields, URLs, unknown prefixes and AND", () => {
  for (const q of [
    'TaGs:"Music Production" tag:rust 日本語 other:hi a-b',
    "#mus",
    "https://www.example.com/other:hi",
    'title:"guitar: \\"react\\"" url:example',
    "website:EXAMPLE.com -tag:js -missing",
    'folder:work folder:"Work / JS" react',
    "layer:1 has:tag has:folder -is:untagged -is:unfiled",
  ])
    assert(ok(q), q);
  for (const q of [
    "tag:music",
    "tag:rust tag:foo",
    "website:ample.com",
    "website:com",
    "-website:www.example.com",
    "layer:1 layer:2",
    "rust missing",
    "is:unfiled",
  ])
    assert(!ok(q), q);
});
test("native ancestor boundaries, duplicates, embedded separators, rename and removal", () => {
  const leaf = { id: "9", title: "", url: p.url };
  const f = { id: "2", title: "A/B", children: [leaf] },
    g = { id: "1", title: "Work", children: [f] };
  const row = () => ({ ...p, ...flatten([g]).rows[0] });
  assert(ok('folder:"Work/A\\/B"', row()));
  assert(ok("folder:A\\/B", row()));
  assert(!ok("folder:Work/A/B", row()));
  g.title = "Home";
  assert(!ok('folder:"Work/A\\/B"', row()));
  assert(ok("folder:Home", row()));
  g.children = [];
  assert.equal(flatten([g]).rows.length, 0);
});
test("calendar precision, DST, leap day, inclusive bounds and unknowns", () => {
  for (const q of [
    "date:2024",
    "date:2024-03",
    "date:2024-03-10",
    "date:last7days",
    "date:last30days",
    "after:2024-03-10 before:2024-03-10",
    "-date:2024-02-29",
  ])
    assert(ok(q), q);
  for (const q of [
    "date:today",
    "date:yesterday",
    "before:2024-03-09",
    "after:2024-03-11",
    "date:2024-02",
  ])
    assert(!ok(q));
  for (const n of [0, 1, 6, 7, 29, 30]) {
    const r = { ...p, date: new Date(2024, 2, 12 - n).getTime() };
    assert.equal(ok("date:last7days", r), n < 7);
    assert.equal(ok("date:last30days", r), n < 30);
    assert.equal(ok("date:yesterday", r), n === 1);
  }
  for (const q of [
    "-date:today",
    "before:2025-01-01",
    "has:folder",
    "-has:folder",
    "is:unfiled",
    "-folder:foo",
  ])
    assert(!ok(q, { ...p, path: undefined, date: 8640000000000000 }));
  assert(ok("is:unfiled", { ...p, path: "" }));
});
test("fail closed and check layer authorization before matching", () => {
  for (const q of [
    "tag:",
    '"bad',
    "date:2023-02-29",
    "date:2023-13",
    "after:2025",
    "after:2024-03-12 before:2024-03-10",
    "has:foo",
    "is:folder",
    "layer:3",
  ]) {
    const r = queryFor(q, false);
    assert(r.error, q);
    assert(!r.matches(p));
  }
  for (const q of ["layer:2", "-layer:2"])
    assert.equal(queryFor(q, false).error, locked);
  assert(!compile("", false).matches({ ...p, private: true }));
  assert(ok("layer:2", { ...p, private: true }));
});
