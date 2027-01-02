import assert from "node:assert/strict";
import { test } from "node:test";
test("synthetic verified remote restore uses local completion with no transferred host authority", async () => {
  globalThis.DEV = true;
  globalThis.window = { addEventListener() {} };
  globalThis.chrome = {};
  globalThis.BroadcastChannel = class {
    postMessage() {}
  };
  const nodes = { later: {}, getImages: {} };
  globalThis.document = { getElementById: (id) => nodes[id] ?? null };
  let visits = 0;
  globalThis.fetch = async () => {
    visits++;
    throw Error("unexpected");
  };
  const { mount, completion } = await import("../src/images.ts");
  const entries = [{ id: "verified", url: "https://atlas.example.org/demo" }];
  const session = {
    open: true,
    imageKeys: async () => {
      throw Error("no stored scope");
    },
  };
  const panel = { innerHTML: "" };
  mount(session, [], entries);
  completion(1, entries, panel, async () => {});
  assert.match(panel.innerHTML, /1 available/);
  assert.match(panel.innerHTML, /Get preview images/);
  assert.equal(visits, 0);
});
