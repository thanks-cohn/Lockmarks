import { random, encode, decode, derive } from "./password.ts";
export const limit = 32 * 1024 * 1024;
export const kdf = "argon2id-v19-m65536-t3-p1";
export type Envelope = {
  format: 1;
  id: string;
  revision: number;
  kdf: string;
  salt: string;
  wrapIV: string;
  dataIV: string;
  wrapped: string;
  data: string;
};
export type Keys = { salt: string; kek: CryptoKey; key: CryptoKey };
const utf = new TextEncoder();
export function validate(e: Envelope) {
  if (
    !e ||
    Object.keys(e).sort().join() !==
      "data,dataIV,format,id,kdf,revision,salt,wrapIV,wrapped" ||
    e.format !== 1 ||
    e.kdf !== kdf ||
    !Number.isSafeInteger(e.revision) ||
    e.revision < 1 ||
    typeof e.data !== "string" ||
    e.data.length > limit
  )
    throw Error("Invalid vault format or size.");
  decode(e.salt, 16);
  decode(e.id, 16);
  decode(e.wrapIV, 12);
  decode(e.dataIV, 12);
  decode(e.wrapped, 48);
}
function params(e: Envelope, purpose: "wrap" | "data") {
  return {
    name: "AES-GCM",
    iv: decode(purpose === "wrap" ? e.wrapIV : e.dataIV, 12),
    additionalData: utf.encode(
      JSON.stringify([e.format, e.id, e.revision, e.kdf, e.salt, purpose]),
    ),
  };
}
async function deriveKey(p: string, salt: string) {
  const raw = await derive(p, salt);
  try {
    return await crypto.subtle.importKey(
      "raw",
      new Uint8Array(raw),
      "AES-GCM",
      false,
      ["wrapKey", "unwrapKey"],
    );
  } finally {
    raw.fill(0);
  }
}
export async function keys(p: string, key?: CryptoKey): Promise<Keys> {
  const salt = encode(random(16));
  return {
    salt,
    kek: await deriveKey(p, salt),
    key:
      key ??
      (await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
        "encrypt",
        "decrypt",
      ])),
  };
}
export async function seal(value: unknown, k: Keys, old?: Envelope) {
  const e: Envelope = {
    format: 1,
    id: old?.id ?? encode(random(16)),
    revision: (old?.revision ?? 0) + 1,
    kdf,
    salt: k.salt,
    wrapIV: encode(random(12)),
    dataIV: encode(random(12)),
    wrapped: "",
    data: "",
  };
  e.wrapped = encode(
    new Uint8Array(
      await crypto.subtle.wrapKey("raw", k.key, k.kek, params(e, "wrap")),
    ),
  );
  e.data = encode(
    new Uint8Array(
      await crypto.subtle.encrypt(
        params(e, "data"),
        k.key,
        utf.encode(JSON.stringify(value)),
      ),
    ),
  );
  validate(e);
  if (JSON.stringify(e).length > limit) throw Error("Vault exceeds 32 MiB.");
  return e;
}
export async function unlock(e: Envelope, p: string) {
  validate(e);
  const kek = await deriveKey(p, e.salt);
  try {
    const key = await crypto.subtle.unwrapKey(
      "raw",
      decode(e.wrapped, 48),
      kek,
      params(e, "wrap"),
      "AES-GCM",
      true,
      ["decrypt", "encrypt"],
    );
    return { key, kek, salt: e.salt };
  } catch {
    throw Error("Incorrect Password 2 or damaged vault.");
  }
}
export async function decrypt(e: Envelope, k: Keys) {
  validate(e);
  const data = await crypto.subtle.decrypt(
    params(e, "data"),
    k.key,
    decode(e.data),
  );
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data));
}
