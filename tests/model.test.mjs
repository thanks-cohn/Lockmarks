import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  parse,
  project,
  apply,
  remove,
  rename,
  eligible,
} from "../src/model.ts";
const fixture = () =>
  Array.from({ length: 500 }, (_, i) => ({
    id: "id" + String(i).padStart(3, "0"),
    date: Math.floor(i / 2),
    title: "marker" + i,
    url: "https://example.org/" + i,
    path: "folder",
    tags: [],
  })).reverse();
const free = (l) => project(l, true, false);
test("500 shuffled records, ties, migration, vacancy, persisted membership", () => {
  const l = parse({ items: fixture(), tags: [] });
  assert.deepEqual(
    l.slots,
    fixture()
      .reverse()
      .slice(0, 10)
      .map((x) => x.id),
  );
  assert.throws(() => eligible(l, "id010", true, false));
  remove(l, "id001", true, false);
  assert.equal(free(l).length, 9);
  assert(!JSON.stringify(free(l)).includes("marker10"));
  apply(l, [{ ...fixture()[0], title: "new" }], true, false);
  assert.equal(free(l).length, 10);
  assert.equal(project(l, true, true).length, 500);
  assert.deepEqual(parse(JSON.parse(JSON.stringify(l))).slots, l.slots);
  assert.throws(() => apply(l, [fixture()[0]], true, false));
  assert.throws(() => parse({ ...l, slots: ["id010", "id010"] }));
  assert.deepEqual(parse({ ...l, slots: [] }).slots, []);
});
test("independent normalized tag slots and hidden associations", () => {
  const l = blank(),
    d = fixture()[0];
  apply(
    l,
    [{ ...d, tags: Array.from({ length: 11 }, (_, i) => "Tag " + i) }],
    true,
    true,
  );
  const [r] = free(l);
  assert.equal(r.tags.length, 10);
  rename(l, r.tags[0], "  Ａ  B ", false);
  apply(l, [{ ...d, tags: ["a b"] }], true, false, r.id);
  assert.equal(project(l, true, true)[0].tags.length, 2);
  assert.deepEqual(free(l)[0].tags, ["a b"]);
  assert.throws(() =>
    apply(
      blank(),
      [{ ...d, tags: fixture().map((r) => r.title) }],
      false,
      false,
    ),
  );
});
test("bulk preflight and private capacity independent from ordinary", () => {
  assert.throws(() => apply(blank(), fixture(), true, false));
  const l = blank();
  apply(l, fixture(), false, false);
  assert.equal(project(l, false, false).length, 500);
});
import { bookmarks } from "../src/import.ts";
test("inert HTML import rejects unsafe batches and preserves dates and tags", () => {
  const markup =
    '<img src="https://example.org"><a href="https://example.org" tags="One,Two" add_date="123">A &amp; B</a>';
  assert.deepEqual(bookmarks(markup, "Folder")[0], {
    title: "A & B",
    url: "https://example.org/",
    path: "Folder",
    date: 123000,
    tags: ["one", "two"],
  });
  assert.throws(() =>
    bookmarks(markup + '<a href="javascript:alert(1)">bad</a>', "Folder"),
  );
});
