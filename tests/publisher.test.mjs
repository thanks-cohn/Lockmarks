import assert from "node:assert/strict";
import { test } from "node:test";
import {
  pattern,
  metadataImage,
  dimensions,
  download,
} from "../src/publisher.ts";
const url = "https://atlas.example.org/books";
test("only eligible HTTP(S) names, same-origin inert metadata", () => {
  for (const u of [
    "http://localhost/",
    "https://127.0.0.1",
    "https://[::1]",
    "https://a.local",
    "https://user:pass@atlas.org",
    "https://site.org:9000",
    url + "?access_token=123",
    url + "/unsubscribe",
    url + "?session=x",
    "https://192.168.0.1.nip.io",
  ])
    assert.equal(pattern(u), undefined);
  assert.equal(pattern("http://host.org"), "http://host.org/*");
  assert.equal(pattern(url), "https://atlas.example.org/*");
  assert.equal(
    metadataImage(
      '<img src="https://tracker.org"><meta property="og:image" content="//cdn.example.org/a">',
      url,
    ),
    undefined,
  );
  assert.equal(
    metadataImage(
      '<script>bad()</script><meta property="og:image" content="/a">',
      url,
    ),
    "https://atlas.example.org/a",
  );
});
test("permission before every fetch and strict requests", async () => {
  let allow = false,
    calls = 0;
  globalThis.chrome = { permissions: { contains: async () => allow } };
  globalThis.fetch = async (u, o) => {
    calls++;
    assert.equal(o.credentials, "omit");
    assert.equal(o.redirect, "manual");
    assert.equal(o.referrerPolicy, "no-referrer");
    assert.equal(o.cache, "no-store");
    allow = false;
    return new Response('<meta property="og:image" content="/image.png">', {
      headers: { "content-type": "text/html" },
    });
  };
  const attempt = () =>
    download(url, new AbortController().signal, async () => {});
  await assert.rejects(attempt);
  assert.equal(calls, 0);
  allow = true;
  await assert.rejects(attempt);
  assert.equal(calls, 1);
});
test("active images and large declared raster dimensions rejected", () => {
  const b = new Uint8Array(24),
    v = new DataView(b.buffer);
  for (const [i, n] of [
    [0, 0x89504e47],
    [4, 0x0d0a1a0a],
    [12, 0x49484452],
    [16, 100],
    [20, 60],
  ])
    v.setUint32(i, n);
  assert.deepEqual(dimensions("image/png", b), { w: 100, h: 60 });
  assert.throws(() => dimensions("image/svg+xml", b));
  v.setUint32(16, 8000);
  v.setUint32(20, 8000);
  assert.throws(() => dimensions("image/png", b));
});

test("discovered hosts require layer consent even with a Chrome grant, redirect policy applies before contact", async () => {
  const cdn = "https://cdn.example.org/*";
  globalThis.chrome = { permissions: { contains: async () => true } };
  for (const destination of [
    "https://cdn.example.org/img",
    "http://localhost/secret",
    "https://127.0.0.1/x",
    null,
  ]) {
    const hits = [],
      pending = [];
    globalThis.fetch = async (u, opts) => {
      assert.equal(opts.redirect, "manual");
      hits.push(u);
      return new Response(null, {
        status: 302,
        headers: destination ? { location: destination } : {},
      });
    };
    await assert.rejects(
      download(
        url,
        new AbortController().signal,
        async () => {},
        [],
        (site) => pending.push(site),
      ),
    );
    assert.deepEqual(hits, [url]);
    assert.deepEqual(pending, destination?.includes("cdn.") ? [cdn] : []);
  }
});

test("temporary HTTP errors retry twice and permanent errors stop", async () => {
  globalThis.chrome = { permissions: { contains: async () => true } };
  for (const [status, count] of [
    [429, 3],
    [503, 3],
    [404, 1],
  ]) {
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      return new Response(null, { status });
    };
    await assert.rejects(
      download(url, new AbortController().signal, async () => {}),
      new RegExp(String(status)),
    );
    assert.equal(calls, count);
  }
});
test("backoff respects Retry-After and cancels pending waits", async () => {
  const { delay, retryDelay } = await import("../src/jobs.ts");
  const response = (n) =>
    new Response(null, { status: 429, headers: { "Retry-After": String(n) } });
  assert.equal(retryDelay(response(2), 0), 2000);
  assert.equal(retryDelay(response(60), 1), undefined);
  const c = new AbortController(),
    p = delay(4000, c.signal);
  c.abort();
  await assert.rejects(p);
});

test("relative metadata resolves against the verified redirect destination", async () => {
  const hits = [];
  globalThis.chrome = { permissions: { contains: async () => true } };
  globalThis.fetch = async (target) => {
    hits.push(target);
    if (target === url)
      return new Response(null, {
        status: 302,
        headers: { location: "/article/page" },
      });
    if (target.endsWith("/article/page"))
      return new Response(
        '<head><meta property="og:image" content="hero.png"></head>',
        {
          headers: { "content-type": "text/html" },
        },
      );
    return new Response(null, { status: 404 });
  };
  await assert.rejects(
    download(url, new AbortController().signal, async () => {}),
    /HTTP 404/,
  );
  assert(hits.includes("https://atlas.example.org/article/hero.png"));
  assert(!hits.includes("https://atlas.example.org/hero.png"));
});
test("automatic mode rechecks cross-origin redirects, preserves query encoding on 400 and drops only tracking fields", async () => {
  const hits = [],
    grants = [];
  globalThis.chrome = {
    permissions: {
      contains: async ({ origins }) => {
        grants.push(...origins);
        return true;
      },
    },
  };
  globalThis.fetch = async (target) => {
    hits.push(target);
    if (hits.length === 1) return new Response(null, { status: 400 });
    if (hits.length === 2)
      return new Response(null, {
        status: 302,
        headers: { location: "https://news.example.org/a/story" },
      });
    if (hits.length === 3)
      return new Response(
        '<meta property="og:image" content="//cdn.example.org/real.jpg?x=1&amp;y=2">',
        { headers: { "content-type": "text/html" } },
      );
    return new Response(null, { status: 404 });
  };
  await assert.rejects(
    download(
      url + "?utm_source=a&q=a%20b",
      new AbortController().signal,
      async () => {},
      [],
      () => assert.fail(),
      undefined,
      true,
    ),
    /HTTP 404/,
  );
  assert.equal(hits[1], url + "?q=a%20b");
  assert.equal(hits[3], "https://cdn.example.org/real.jpg?x=1&y=2");
  assert.equal(grants[3], "https://cdn.example.org/*");
});
test("GIF and AVIF dimensions are bounded before raster decode", () => {
  const gif = new Uint8Array([71, 73, 70, 56, 57, 97, 64, 1, 180, 0]);
  assert.deepEqual(dimensions("image/gif", gif), { w: 320, h: 180 });
  const avif = new Uint8Array(40),
    v = new DataView(avif.buffer);
  for (const [n, val] of [
    [4, 0x66747970],
    [8, 0x61766966],
    [20, 20],
    [24, 0x69737065],
    [32, 320],
    [36, 180],
  ])
    v.setUint32(n, val);
  assert.deepEqual(dimensions("image/avif", avif), { w: 320, h: 180 });
  v.setUint32(32, 20000);
  assert.throws(() => dimensions("image/avif", avif));
});
