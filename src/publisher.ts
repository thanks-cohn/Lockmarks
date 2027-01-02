import { limited, retryDelay, delay } from "./jobs.ts";
import { scan } from "./scan.ts";
import { collector } from "./metadata.ts";
// Host permissions cannot narrow ports. Accept only default-port public-looking DNS names.
export function pattern(url: string) {
  try {
    const u = new URL(url),
      h = u.hostname.toLowerCase();
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      !/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(h) ||
      /(^|\.)(localhost|local|internal|lan|home|intranet|corp|arpa|test|onion|invalid|example|nip\.io|sslip\.io|localtest\.me)$/.test(
        h,
      )
    )
      return;
    if (
      url.length > 2048 ||
      /%(?:25|00)/i.test(url) ||
      /(?:^|[^a-z])(logout|signout|log[-_]?out|sign[-_]?in|auth|oauth|callback|password|reset|verify|confirm|unsubscribe|delete|remove|checkout|pay|action|invite|download|session|token|secret|key|jwt|signature|authcode|access_token|code|sso|magic)(?:[^a-z]|$)|[\w-]{40,}/i.test(
        decodeURIComponent(u.pathname + u.search + u.hash),
      )
    )
      return;
    return u.origin + "/*";
  } catch {
    return;
  }
}
function reject(): never {
  throw Error("Preview unavailable.");
}
export function dimensions(mime: string, bytes: Uint8Array) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let w = 0,
    h = 0;
  if (
    mime === "image/png" &&
    v.getUint32(0) === 0x89504e47 &&
    v.getUint32(4) === 0x0d0a1a0a &&
    v.getUint32(12) === 0x49484452
  ) {
    w = v.getUint32(16);
    h = v.getUint32(20);
  } else if (mime === "image/jpeg" && v.getUint16(0) === 0xffd8) {
    let i = 2;
    while (i + 9 < bytes.length && bytes[i] === 255) {
      const marker = bytes[i + 1];
      if ([192, 193, 194].includes(marker)) {
        h = v.getUint16(i + 5);
        w = v.getUint16(i + 7);
        break;
      }
      const length = v.getUint16(i + 2);
      if (length < 2) reject();
      i += 2 + length;
    }
  } else if (
    mime === "image/webp" &&
    v.getUint32(0) === 0x52494646 &&
    v.getUint32(8) === 0x57454250
  ) {
    const type = v.getUint32(12);
    if (type === 0x56503820) {
      w = v.getUint16(26, true) & 16383;
      h = v.getUint16(28, true) & 16383;
    }
    if (type === 0x5650384c) {
      const bits = v.getUint32(21, true);
      w = (bits & 16383) + 1;
      h = ((bits >> 14) & 16383) + 1;
    }
    if (type === 0x56503858 && !(bytes[20] & 2)) {
      w = 1 + (v.getUint32(24, true) & 0xffffff);
      h = 1 + (v.getUint32(26, true) >>> 8);
    }
  }
  if (!w || !h || w > 8192 || h > 8192 || w * h > 12000000) reject();
  return { w, h };
}
export const permitted = async (origin: string) =>
  !!(await globalThis.chrome?.permissions?.contains({ origins: [origin] }));
function resolve(raw: string, page: string) {
  try {
    const url = new URL(raw, page).href;
    return pattern(url) ? url : undefined;
  } catch {
    return;
  }
}
export function metadataImage(html: string, page: string) {
  for (const item of collector()(html).candidates) {
    const url = resolve(item.raw, page);
    if (url && pattern(url) === pattern(page)) return url;
  }
}
export async function download(
  page: string,
  signal: AbortSignal,
  validate: () => Promise<void>,
  hosts: string[] = [],
  discover: (site: string) => void = () => {},
  uri?: string,
) {
  const origin = pattern(page);
  if (!origin) return reject();
  const cancel = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
  let remaining = 8000000;
  const contacted = new Set<string>();
  type Resource = { type: string; body: ReadableStream<Uint8Array> };
  let retries = 0;
  async function get<T>(
    url: string,
    consume: (r: Resource) => Promise<T>,
    depth = 0,
  ): Promise<T> {
    const site = pattern(url);
    if (!site) throw Error("Unsafe URL");
    if (site !== origin && !hosts.includes(site)) {
      discover(site);
      throw Error("Approval needed");
    }
    const result = await limited(site, cancel, async () => {
      await validate();
      if (!(await permitted(site))) throw Error("Permission");
      contacted.add(site);
      cancel.throwIfAborted();
      let response: Response;
      try {
        response = await fetch(url, {
          signal: cancel,
          credentials: "omit",
          referrerPolicy: "no-referrer",
          redirect: "manual",
          cache: "no-store",
        });
      } catch {
        cancel.throwIfAborted();
        const wait = retryDelay(undefined, retries);
        if (wait === undefined) throw Error("Network");
        return { wait };
      }
      const wait = retryDelay(response, retries);
      if (wait !== undefined) {
        await response.body?.cancel();
        return { wait };
      }
      if (
        response.type === "opaqueredirect" ||
        (response.status >= 300 && response.status < 400)
      ) {
        await response.body?.cancel();
        const location = response.headers.get("location");
        const next = location && resolve(location, url);
        if (!next || depth >= 2) throw Error("Redirect unavailable");
        return { next };
      }
      const type =
        response.headers
          .get("content-type")
          ?.split(";")[0]
          .trim()
          .toLowerCase() || "";
      if (!response.ok || response.redirected || !response.body) {
        await response.body?.cancel();
        throw Error("HTTP " + response.status);
      }
      return { value: await consume({ type, body: response.body }) };
    });
    if (result.next) return get(result.next, consume, depth + 1);
    if (result.wait !== undefined) {
      retries++;
      await delay(result.wait, cancel);
      return get(url, consume, depth);
    }
    return result.value as T;
  }
  async function raster({ type, body }: Resource) {
    const reader = body.getReader(),
      chunks: Uint8Array[] = [];
    let size = 0;
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(type))
        throw Error("Format");
      while (true) {
        cancel.throwIfAborted();
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        remaining -= value.length;
        if (size > 4000000 || remaining < 0) throw Error("Size");
        chunks.push(value);
      }
    } finally {
      await reader.cancel();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const part of chunks) {
      bytes.set(part, offset);
      offset += part.length;
    }
    return thumbnail(type, bytes, cancel);
  }
  const result = await get(page, async (response) =>
    response.type === "text/html"
      ? scan(response.body, cancel)
      : { blob: await raster(response) },
  );
  if ("blob" in result) return { blob: result.blob, icon: false, contacted };
  let failure: unknown = Error(result.limited ? "Scan limit" : "No metadata");
  const candidates = [...result.candidates];
  if (uri) candidates.push({ raw: uri, icon: true });
  const seen = new Set([page]);
  for (const { raw, icon } of candidates) {
    const url = resolve(raw, page);
    if (!url || seen.has(url) || remaining <= 0) continue;
    seen.add(url);
    try {
      return { blob: await get(url, raster), icon, contacted };
    } catch (error) {
      cancel.throwIfAborted();
      failure = error;
    }
  }
  throw failure;
}
export async function thumbnail(
  type: string,
  bytes: Uint8Array<ArrayBuffer>,
  cancel: AbortSignal,
) {
  const { w, h } = dimensions(type, bytes);
  cancel.throwIfAborted();
  const bitmap = await createImageBitmap(new Blob([bytes], { type }), {
    imageOrientation: "none",
  });
  try {
    if (w * h !== bitmap.width * bitmap.height) reject();
    const ratio = Math.min(1, 320 / bitmap.width, 240 / bitmap.height);
    const canvas = new OffscreenCanvas(
      Math.max(1, Math.round(bitmap.width * ratio)),
      Math.max(1, Math.round(bitmap.height * ratio)),
    );
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await canvas.convertToBlob({
      type: "image/webp",
      quality: 0.76,
    });
    cancel.throwIfAborted();
    if (blob.type !== "image/webp" || blob.size > 300000) reject();
    return blob;
  } finally {
    bitmap.close();
  }
}

export async function embedded(icon: string, signal: AbortSignal) {
  if (icon.length > 5400000) throw Error("Size");
  const match =
    /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/]+=*)$/i.exec(icon);
  if (!match) throw Error("Format");
  const data = atob(match[2]);
  if (data.length > 4000000) throw Error("Size");
  return thumbnail(
    match[1].toLowerCase(),
    Uint8Array.from(data, (c) => c.charCodeAt(0)),
    signal,
  );
}
