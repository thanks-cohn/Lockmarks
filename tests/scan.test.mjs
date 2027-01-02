import { test } from "node:test";
import assert from "node:assert/strict";
import { scan, settings } from "../src/scan.ts";
const meta = '<meta property="og:image" content="/café.png">';
async function probe(text, n = 512000, split = 65536) {
  const bytes = new TextEncoder().encode(text);
  let offset = 0,
    canceled = false;
  const stream = new ReadableStream({
    pull(c) {
      if (offset === bytes.length) return c.close();
      const a = bytes.subarray(offset, offset + split);
      offset += a.length;
      c.enqueue(a);
    },
    cancel() {
      canceled = true;
    },
  });
  return {
    ...(await scan(stream, new AbortController().signal, () => n)),
    canceled,
  };
}
test("large decoded page cancels early, split UTF-8 and exact scan boundaries", async () => {
  const first = await probe(meta + "</head>" + " ".repeat(20000000));
  assert.equal(first.used, 32768);
  assert.ok(first.canceled);
  const n = Buffer.byteLength(meta);
  assert.equal((await probe(meta, n - 1, 1)).candidates.length, 0);
  assert.equal((await probe(meta, n, 1)).candidates[0].raw, "/café.png");
  const late = " ".repeat(750000) + meta;
  const off = await probe(late);
  assert.equal(off.used, 512000);
  assert.ok(off.limited && off.canceled);
  assert.equal((await probe(late, 1000000)).candidates.length, 1);
  assert.equal(
    (await probe(" ".repeat(8000001) + meta, 8000000)).candidates.length,
    0,
  );
});
test("settings fail closed, retain valid custom budget and reject fractions", () => {
  for (const raw of [
    "bad",
    "null",
    ...[-1, 512, 513.5, 8001].map((kb) => JSON.stringify({ on: true, kb })),
  ])
    assert.deepEqual(settings(raw), { on: false, kb: 2000 });
  assert.deepEqual(settings('{"on":false,"kb":513}'), { on: false, kb: 513 });
});
test("script content inert, structured metadata, hero and icon ordered", async () => {
  const r = await probe(
    "<script>" +
      meta +
      '</script><script type="application/ld+json">{"image":{"url":"a"}}</script><link rel="icon" href="i"><article><img class="hero" src="b"></article>',
  );
  assert.deepEqual(
    r.candidates.map((x) => x.raw),
    ["a", "b", "i"],
  );
});

test("decompressed stream, lowered budget and abort", async () => {
  const html = " ".repeat(750000) + meta;
  const compressed = new Blob([html])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  const result = await scan(
    compressed.pipeThrough(new DecompressionStream("gzip")),
    new AbortController().signal,
    () => 512000,
  );
  assert.equal(result.used, 512000);
  assert.equal(result.candidates.length, 0);
  let count = 0;
  const low = await scan(
    new Blob([html]).stream(),
    new AbortController().signal,
    () => (++count < 6 ? 1000000 : 512000),
  );
  assert.equal(low.used, 512000);
  const c = new AbortController();
  let canceled = false;
  const blocked = scan(
    new ReadableStream({
      cancel() {
        canceled = true;
      },
    }),
    c.signal,
  );
  c.abort();
  await assert.rejects(blocked);
  assert.ok(canceled);
});

test("missing metadata finds editorial imagery but ignores ads and tiny images", async () => {
  const page = `<head><link rel="icon" href="/favicon.png"></head>
    <main><img alt="Ad" width="640" height="480" src="/ad.png">
    <img class="hero" width="1" height="1" src="/tracking.png">
    <img width="640" height="480" src="/story.png">
    <img src="/unlabelled.png"></main>`;
  assert.deepEqual((await probe(page)).candidates, [
    { raw: "/story.png", icon: false, body: true },
    { raw: "/unlabelled.png", icon: false, body: true },
    { raw: "/favicon.png", icon: true },
  ]);
});

test("bounded structured graphs and editorial responsive sources", async () => {
  const graph =
    '<head><script type="application/ld+json">' +
    '{"@graph":[{"mainEntity":{"image":{"contentUrl":"/article.webp"}}}]}' +
    "</script></head>";
  assert.equal((await probe(graph)).candidates[0].raw, "/article.webp");
  const body =
    '<main><img class="hero" src="/fallback.png" ' +
    'data-srcset="/small.png 120w, /story.png 640w, /oversize.png 3200w"></main>';
  assert.deepEqual((await probe(body)).candidates, [
    { raw: "/story.png", icon: false, body: true },
    { raw: "/fallback.png", icon: false, body: true },
  ]);
});
test("social first, structured objects, picture density, lazy products and video", async () => {
  const r = await probe(
    `<script type="application/ld+json">{"primaryImageOfPage":{"@type":"ImageObject","contentUrl":"product.avif"}}</script><meta property="og:image" content="first.jpg"><main><img src="logo.gif"><picture><source srcset="film.webp 1x, large.webp 2x"></picture><video poster="still.jpg"></video><img class="product" data-original="book.png"></main>`,
  );
  assert.deepEqual(
    r.candidates.map((c) => c.raw),
    ["first.jpg", "product.avif", "book.png", "film.webp", "still.jpg"],
  );
});
