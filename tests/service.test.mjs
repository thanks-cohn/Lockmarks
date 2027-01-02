import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { test } from "node:test";
globalThis.DEV = true;
const { Session, vault } = await import("../src/service.ts");
const { native } = await import("../src/native.ts");
const children = [];
let fail = true,
  seq = 1;
globalThis.chrome = {
  bookmarks: {
    getTree: async () =>
      structuredClone([
        {
          id: "0",
          title: "",
          children: [{ id: "1", parentId: "0", title: "Bar", children }],
        },
      ]),
    create: async (obj) => {
      const n = { ...obj, id: String(++seq), dateAdded: Date.now() };
      children.push(n);
      return n;
    },
    remove: async (id) => {
      if (fail) throw Error("simulated failure");
      children.splice(
        children.findIndex((n) => n.id === id),
        1,
      );
    },
  },
};
test("failed removal, restart, retry and verified reverse transfer", async () => {
  const s = new Session();
  await s.save(
    false,
    [
      {
        title: "demo",
        url: "https://example.org/",
        tags: ["example"],
        date: 1,
        path: "Bar",
      },
    ],
    "1",
  );
  await s.authenticate("two", true);
  assert.equal(await s.moveIn((await native()).rows), 0);
  assert.equal(children.length, 1);
  assert(!JSON.stringify(await vault()).includes("demo"));
  s.lock();
  assert.deepEqual((await s.view()).secret, []);
  const other = new Session();
  await other.authenticate("two", false);
  const v = await other.view();
  assert.equal(v.pending.length, 1);
  assert.deepEqual(v.secret[0].tags, ["example"]);
  fail = false;
  await other.recover(v.pending[0].id, false);
  assert.equal(children.length, 0);
  await other.moveOut(v.secret[0].id, "1");
  assert.equal(children.length, 1);
  const result = await other.view();
  assert.deepEqual(result.normal[0].tags, ["example"]);
  assert.equal(result.secret.length, 0);
});
test("encrypted export, tamper, replacement, rotation and fresh restore", async () => {
  const s = new Session();
  await s.authenticate("two", false);
  const file = JSON.parse(await s.backup());
  await assert.rejects(
    s.restore({ ...file, data: file.wrapped }, "two", "two", "", true),
  );
  assert.deepEqual(await vault(), file);
  await s.rotate("two", "next");
  await s.restore(file, "two", "next", "", true);
  await assert.rejects(s.destroy("two"));
  await s.destroy("next");
  await s.restore(file, "two", "", "", false);
  assert.equal((await s.view()).secret.length, 0);
});
test("serialized concurrent attempts at last slot, downgrade invalidates writes", async () => {
  const { changeTier } = await import("../src/service.ts");
  const s = new Session();
  await s.authenticate("two", false);
  const d = {
    title: "synthetic",
    url: "https://example.org/",
    tags: [],
    date: 1,
    path: "test",
  };
  await s.save(true, Array(9).fill(d), "");
  const results = await Promise.allSettled([
    s.save(true, [d], ""),
    s.save(true, [d], ""),
  ]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  await changeTier(s, true);
  await assert.rejects(s.save(true, [d], ""));
  s.plus = true;
  await s.save(true, [d], "");
  assert.equal((await s.view()).secret.length, 11);
  await changeTier(s, false);
  s.plus = false;
  assert.equal((await s.view()).secret.length, 10);
});
test("reverse tag failure can be retried without creating another native copy", async () => {
  const s = new Session();
  await s.authenticate("two", false);
  const r = (await s.view()).secret[0];
  await s.save(true, [{ ...r, tags: ["new-tag"] }], "", r.id);
  const prev = IDBObjectStore.prototype.put;
  try {
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === "ordinary") throw Error("tag write failed");
      return prev.call(this, value, key);
    };
    await assert.rejects(s.moveOut(r.id, "1"), /tag write failed/);
  } finally {
    IDBObjectStore.prototype.put = prev;
  }
  const size = children.length;
  const j = (await s.view()).pending[0];
  await s.recover(j.id, false);
  assert.equal(children.length, size);
  assert.equal((await s.view()).pending.length, 0);
});
test("locking cancels delayed reads and rejects changed native sources", async () => {
  const s = new Session();
  await s.authenticate("two", false);
  const pending = s.view();
  s.lock();
  await assert.rejects(pending);
  await s.authenticate("two", false);
  const first = (await native()).rows[0];
  children[0].title = "Changed after preview";
  await assert.rejects(s.moveIn([first]), /changed/);
});
test("full preflight in both directions, equal URLs and unchanged vault on rejection", async () => {
  const s = new Session();
  await s.authenticate("two", false);
  const v = await s.view();
  await s.moveOutBatch(
    v.secret
      .slice(0, v.secret.length - 6)
      .map((r) => ({ id: r.id, folder: "1", expected: r })),
  );
  const d = {
    title: "shared",
    url: "https://example.org/",
    date: 1,
    path: "Bar",
    tags: ["one"],
  };
  await s.save(false, Array(5).fill(d), "1");
  const rows = (await native()).rows.slice(-5);
  const before = await vault();
  await assert.rejects(s.moveIn(rows), /ten private/);
  assert.deepEqual(await vault(), before);
  children.at(-1).unmodifiable = "managed";
  await assert.rejects(s.moveIn([rows.at(-1)]), /read-only/);
  delete children.at(-1).unmodifiable;
  assert.equal(await s.moveIn(rows.slice(0, 4)), 4);
  const full = await s.view();
  assert.equal(full.secret.length, 10);
  const plan = full.secret.slice(-4).map((expected) => ({
    id: expected.id,
    folder: "1",
    path: "Bar",
    expected,
  }));
  await assert.rejects(s.moveOutBatch([...plan, plan[0]]), /unique/);
  await assert.rejects(
    s.moveOutBatch([...plan.slice(0, 3), { ...plan[3], folder: "missing" }]),
    /writable/,
  );
  await s.assign(
    full.secret.slice(-4).map((r) => ({ ...r, private: true })),
    ["overlap"],
  );
  await assert.rejects(s.moveOutBatch(plan), /changed/);
  const next = await s.view();
  assert.equal(next.secret.length, 10);
  const result = await s.moveOutBatch(
    next.secret
      .slice(-4)
      .map((expected) => ({ id: expected.id, expected, folder: "1" })),
  );
  assert.deepEqual(result, { completed: 4, unresolved: 0, unchanged: 0 });
  assert.equal(
    (await s.view()).normal.filter((r) => r.tags.includes("overlap")).length,
    4,
  );
});
test("private image lifecycle across password rotation, backup, replacement and deletion", async () => {
  const c = await import("../src/cache.ts");
  const s = new Session();
  await s.authenticate("two", false);
  const before = await s.backup();
  async function seed() {
    const k = await s.imageKeys();
    await c.consent(k, ["https://example.org/*"], s.check());
    const id = await c.imageID((await s.view()).secret[0], k);
    assert(
      await c.storeImage(
        id,
        k,
        new Blob(["private synthetic"]),
        (await c.rule(k)).revision,
        s.check(),
      ),
    );
    return id;
  }
  const id = await seed();
  assert.equal(await s.backup(), before);
  await s.rotate("two", "after");
  s.lock();
  await assert.rejects(s.imageKeys());
  await s.authenticate("after", false);
  assert.equal(
    await (await c.cached(id, await s.imageKeys(), s.check())).blob.text(),
    "private synthetic",
  );
  await s.restore(JSON.parse(before), "two", "after", "", true);
  assert.equal((await c.usage()).total, 0);
  await seed();
  await s.destroy("after");
  assert.equal((await c.usage()).total, 0);
});
test("page denial blocks direct reads and writes before native access, including stale guards", async () => {
  let allowed = false,
    called = false;
  const s = new Session(() => allowed);
  await assert.rejects(s.view(), /expired/);
  await assert.rejects(s.authenticate("unknown", false), /expired/);
  await assert.rejects(s.save(false, [], "1"), /expired/);
  allowed = true;
  const guard = s.check();
  const pending = s.write(async () => {
    called = true;
  });
  s.lock();
  allowed = false;
  await assert.rejects(pending, /expired/);
  allowed = true;
  assert.throws(guard, /expired/);
  assert.equal(called, false);
});

test("partial HTML import reports only confirmed native identities", async () => {
  const s = new Session();
  s.plus = await (await import("../src/service.ts")).tier();
  const original = chrome.bookmarks.create;
  let count = 0;
  chrome.bookmarks.create = async (o) => {
    if (count++) throw Error("interrupted");
    return original(o);
  };
  try {
    const d = {
      title: "Fixture",
      url: "https://fixture.example.org/",
      tags: [],
      date: 1,
      path: "Bar",
    };
    const rows = await s.save(false, [d, d], "1", undefined, undefined, true);
    assert.deepEqual(
      rows.map((r) => r.id),
      [children.at(-1).id],
    );
  } finally {
    chrome.bookmarks.create = original;
  }
});
