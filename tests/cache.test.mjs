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
  clearLayer,
  storeImage,
  cached,
  budget,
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
