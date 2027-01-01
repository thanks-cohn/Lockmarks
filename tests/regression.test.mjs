import { test } from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import { fixture } from "./fixture.mjs";
import { unlock, decrypt } from "../src/crypto.ts";
import { commit, read } from "../src/store.ts";
import { verifier } from "../src/password.ts";
globalThis.DEV = true;
globalThis.chrome = { bookmarks: { getTree: async () => [] } };
const { Session, changeTier, vault, different } =
  await import("../src/service.ts");
test("500 real encrypted records survive edit, vacancy, restart, reinstall and downgrade", async () => {
  const s = new Session(),
    f = await fixture();
  await commit("gate", undefined, await verifier("one"));
  await assert.rejects(s.authenticate("one", true));
  await s.restore(f, "Fixture-2", "", "", false);
  await assert.rejects(different("Fixture-2"));
  const ids = async (s) => (await s.view()).secret.map((r) => r.id).sort();
  const expected = Array.from({ length: 10 }, (_, i) => "mark00" + i);
  assert.deepEqual(await ids(s), expected);
  const item = (await s.view()).secret.find((r) => r.id === "mark009");
  await s.save(true, [{ ...item, title: "renamed" }], "", item.id);
  assert.deepEqual(await ids(s), expected);
  const { remove } = await import("../src/model.ts");
  await s.mutate(true, (l) => remove(l, "mark000", true, false));
  assert.deepEqual(await ids(s), expected.slice(1));
  const next = {
    ...item,
    title: "brand new",
    tags: ["coast"],
    date: Date.now(),
  };
  await s.save(true, [next], "");
  const after = await ids(s);
  assert.equal(after.length, 10);
  assert(!after.includes("mark010"));
  const backup = JSON.parse(await s.backup());
  const all = await decrypt(backup, await unlock(backup, "Fixture-2"));
  assert.equal(all.items.length, 500);
  assert.equal(all.tags.length, 500);
  assert.equal(all.items.find((r) => r.id === "mark009").tags.length, 2);
  assert.equal(all.tagSlots.length, 9);
  s.lock();
  const again = new Session();
  await again.authenticate("Fixture-2", false);
  assert.deepEqual(await ids(again), after);
  await again.destroy("Fixture-2");
  const fresh = new Session();
  await fresh.restore(backup, "Fixture-2", "", "", false);
  assert.deepEqual(await ids(fresh), after);
  await changeTier(fresh, true);
  fresh.plus = true;
  assert.equal((await ids(fresh)).length, 500);
  await changeTier(fresh, false);
  fresh.plus = false;
  assert.deepEqual(await ids(fresh), after);
  const before = await vault();
  const orig = IDBObjectStore.prototype.put;
  try {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
    await assert.rejects(fresh.save(true, [next], "", after[0]), /quota/);
  } finally {
    IDBObjectStore.prototype.put = orig;
  }
  assert.deepEqual(await read("vault"), before);
});
