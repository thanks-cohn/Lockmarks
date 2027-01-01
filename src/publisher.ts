import { parse, type DefaultTreeAdapterMap } from "parse5";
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
export function metadataImage(html: string, page: string) {
  const stack: DefaultTreeAdapterMap["node"][] = [parse(html)];
  while (stack.length) {
    const n = stack.pop()!;
    if ("tagName" in n && n.tagName === "meta") {
      const attr = (name: string) =>
        n.attrs.find((a) => a.name === name)?.value;
      if (
        /^(og:image(:url|:secure_url)?|twitter:image(:src)?)$/i.test(
          attr("property") || attr("name") || "",
        ) &&
        attr("content")
      ) {
        const url = new URL(attr("content")!, page).href;
        if (pattern(url) && pattern(url) === pattern(page)) return url;
      }
    }
    if ("childNodes" in n)
      for (let i = n.childNodes.length - 1; i >= 0; i--)
        stack.push(n.childNodes[i]);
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
export async function download(
  page: string,
  signal: AbortSignal,
  validate: () => Promise<void>,
) {
  const origin = pattern(page);
  if (!origin) return reject();
  const timeout = AbortSignal.timeout(12000),
    cancel = AbortSignal.any([signal, timeout]);
  async function get(url: string, image: boolean) {
    await validate();
    if (pattern(url) !== origin || !(await permitted(origin!))) return reject();
    cancel.throwIfAborted();
    const response = await fetch(url, {
      signal: cancel,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      cache: "no-store",
    });
    const type =
      response.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase() || "";
    const max = image ? 4000000 : 512000;
    if (
      !response.ok ||
      response.redirected ||
      !response.body ||
      Number(response.headers.get("content-length")) > max ||
      !(image
        ? ["image/png", "image/jpeg", "image/webp"].includes(type)
        : type === "text/html")
    ) {
      await response.body?.cancel();
      return reject();
    }
    const reader = response.body.getReader(),
      chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        cancel.throwIfAborted();
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > max) reject();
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
    return { type, bytes };
  }
  const html = await get(page, false);
  const url = metadataImage(new TextDecoder().decode(html.bytes), page);
  if (!url) return reject();
  const { type, bytes } = await get(url, true);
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
