import "fake-indexeddb/auto";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  usage,
  setLimit,
  cacheKeys,
  imageID,
  rule,
  consent,
  automatic,
  clearLayer,
  storeImage,
  cached,
  budget,
  loadReview,
  saveReview,
  stopBatch,
} from "../src/cache.ts";
const guard = () => {};
test("decimal budget defaults, precision, GB and invalid input", async () => {
  assert.equal((await usage()).limit, 100000000);
  assert.equal(budget("1.123456789", "GB"), 1123456789);
  assert.equal(budget("205", "MB"), 205000000);
  for (const s of ["0", "1e6", "Infinity", "-3", "1.0000001", "9007199255", ""])
    assert.throws(() => budget(s, "MB"));
});
test("isolated ciphertext, global LRU, generation and concurrency", async () => {
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
  const k = await cacheKeys(key),
    d = { id: "secretID", url: "https://example.org/secret" },
    a = await imageID(d),
    b = await imageID(d, k);
  assert.notEqual(a, b);
  for (const layer of [undefined, k])
    await consent(layer, ["https://example.org/*"], guard);
  const ar = (await rule()).revision,
    br = (await rule(k)).revision;
  const blob = new Blob(["marker"]);
  await Promise.all([
    storeImage(a, undefined, blob, ar, guard),
    storeImage(b, k, blob, br, guard),
  ]);
  assert.equal((await usage()).total, 56);
  assert.equal(
    await (await cached(b, await cacheKeys(key), guard)).blob.text(),
    "marker",
  );
  assert(!(await cached(b, undefined, guard)));
  const conn = await new Promise((resolve) => {
    const r = indexedDB.open("lockmarks-thumbnails");
    r.onsuccess = () => resolve(r.result);
  });
  const bytes = await new Promise((resolve) => {
    const r = conn.transaction("images").objectStore("images").get(b);
    r.onsuccess = () => resolve(r.result);
  });
  assert(!new TextDecoder().decode(bytes).includes("marker"));
  await setLimit(42);
  assert.equal((await usage()).ordinary, 0);
  await clearLayer(1);
  assert.equal(await storeImage(b, k, blob, br, guard), false);
  assert.equal((await usage()).total, 0);
  assert.deepEqual(await clearLayer(0, true), []);
  assert.equal((await clearLayer(1, true)).length, 1);
});
test("commit-time limit, oversize skip, quota retry and finite backoff", async () => {
  const k = undefined;
  await consent(k, ["https://example.org/*"], guard);
  const { revision } = await rule(k);
  const blob = new Blob(["abcdefgh"]);
  await setLimit(15);
  assert.equal(await storeImage("big", k, blob, revision, guard), false);
  await setLimit(32);
  await storeImage("one", k, blob, revision, guard);
  const prev = IDBObjectStore.prototype.put;
  let attempts = 0;
  try {
    IDBObjectStore.prototype.put = function (v, key) {
      if (
        (key === "two" && ++attempts === 1) ||
        (key === "three" && ++attempts)
      )
        throw new DOMException("pressure", "QuotaExceededError");
      return prev.call(this, v, key);
    };
    assert.equal(await storeImage("two", k, blob, revision, guard), true);
    assert.equal(attempts, 2);
    assert.equal(await cached("one", k, guard), undefined);
    await assert.rejects(storeImage("three", k, blob, revision, guard), {
      name: "QuotaExceededError",
    });
    assert.equal(attempts, 4);
  } finally {
    IDBObjectStore.prototype.put = prev;
  }
  assert.equal((await usage()).total, 0);
});
test("revocation invalidates both layers, independent reapproval and guarded clear", async () => {
  const { revoke } = await import("../src/cache.ts");
  const k = await cacheKeys(
    await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
      "encrypt",
      "decrypt",
    ]),
  );
  const origins = ["https://one.example.org/*", "https://two.example.org/*"];
  for (const layer of [undefined, k]) await consent(layer, origins, guard);
  const old = await rule(k);
  await revoke([origins[0]]);
  assert.deepEqual((await rule(k)).origins, origins.slice(1));
  assert.deepEqual((await rule()).origins, origins.slice(1));
  assert.equal(
    await storeImage("late", k, new Blob(["late"]), old.revision, guard),
    false,
  );
  await consent(undefined, origins, guard);
  assert.deepEqual((await rule(k)).origins, origins.slice(1));
  await assert.rejects(
    clearLayer(1, true, () => {
      throw Error("locked");
    }),
    /locked/,
  );
  assert.deepEqual((await rule(k)).origins, origins.slice(1));
});

test("embedded icons need no site grant and cannot replace a full picture", async () => {
  const guard = () => {};
  await clearLayer(0, true);
  await setLimit(100000);
  const blob = new Blob(["local"]);
  const id = "embedded";
  const first = (await rule()).revision;
  assert.ok(await storeImage(id, undefined, blob, first, guard, "embedded"));
  assert.equal((await cached(id, undefined, guard)).kind, "embedded");
  await consent(undefined, ["https://atlas.example.org/*"], guard);
  const next = (await rule()).revision;
  assert.ok(await storeImage(id, undefined, blob, next, guard));
  assert.equal(
    await storeImage(id, undefined, blob, next, guard, "icon"),
    false,
  );
  await clearLayer(0, true);
  assert.equal(await cached(id, undefined, guard), undefined);
  assert.equal(
    await storeImage(id, undefined, blob, next, guard, "embedded"),
    false,
  );
});

test("separate image-only approval cannot authorize page visits or race Clear", async () => {
  const pages = ["https://atlas.example.org/*"],
    hosts = ["https://cdn.example.org/*"];
  await consent(undefined, pages, guard, false, hosts);
  const r = await rule();
  assert.deepEqual(r.origins, pages);
  assert.deepEqual(r.hosts, hosts);
  await clearLayer(0, true);
  await assert.rejects(
    consent(undefined, pages, guard, false, hosts, r.revision),
  );
  assert.deepEqual((await rule()).hosts, []);
});

test("interrupted scope requires original private key, cancel invalidates stale writes", async () => {
  const { checkpoint, interrupted, stopBatch } =
    await import("../src/cache.ts");
  const keys = async () =>
    cacheKeys(
      await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
        "encrypt",
        "decrypt",
      ]),
    );
  const k = await keys();
  await clearLayer(1, true);
  await consent(k, ["https://atlas.example.org/*"], guard);
  const r = await rule(k);
  await checkpoint(k, r.revision, ["a", "b"], guard);
  await stopBatch(1, false, guard);
  assert.deepEqual([...(await interrupted(k))], ["a", "b"]);
  await assert.rejects(interrupted(await keys()));
  await assert.rejects(checkpoint(k, r.revision, ["c"], guard));
  await stopBatch(1, true, guard);
  assert.equal((await interrupted(k)).size, 0);
});

test("pending image-host review survives renewed consent without crossing vault boundaries", async () => {
  const makeKey = () =>
    crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
      "encrypt",
      "decrypt",
    ]);
  const key = await makeKey();
  const protection = await cacheKeys(key);
  const hosts = ["https://publisher.example.org/*"];
  await consent(protection, hosts, guard);
  const { revision } = await rule(protection);
  const review = new Map([
    ["https://cdn.example.org/*", new Set(["fixture-image"])],
  ]);
  await saveReview(protection, revision, review, guard);
  assert.deepEqual(await loadReview(await cacheKeys(key)), review);
  assert.equal((await loadReview()).size, 0);
  await assert.rejects(loadReview(await cacheKeys(await makeKey())));
  await consent(
    protection,
    hosts,
    guard,
    false,
    ["https://cdn.example.org/*"],
    revision,
  );
  assert.deepEqual(await loadReview(protection), review);
  await assert.rejects(saveReview(protection, revision, new Map(), guard));
  await stopBatch(1, true, guard);
  assert.equal((await loadReview(protection)).size, 0);
});
test("automatic off preserves pictures and invalidates writes, clear requires new consent", async () => {
  await clearLayer(0, true);
  await automatic(0, true, guard);
  const revision = (await rule()).revision;
  assert(
    await storeImage(
      "auto",
      undefined,
      new Blob(["real"]),
      revision,
      guard,
      "full",
    ),
  );
  await automatic(0, false, guard);
  assert.equal((await rule()).broad, false);
  assert.equal(
    await storeImage(
      "auto",
      undefined,
      new Blob(["late"]),
      revision,
      guard,
      "full",
    ),
    false,
  );
  assert.equal(
    await (await cached("auto", undefined, guard)).blob.text(),
    "real",
  );
  await automatic(0, true, guard);
  await clearLayer(0, false);
  assert.equal((await rule()).broad, false);
  assert.equal(await cached("auto", undefined, guard), undefined);
});
