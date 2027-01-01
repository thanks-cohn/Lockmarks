import { argon2id } from "hash-wasm";
export const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
export function encode(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 16384)
    s += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(s);
}
export function decode(s: string, size?: number) {
  if (typeof s !== "string" || (size && s.length > 4 * Math.ceil(size / 3)))
    throw Error("Invalid encoding.");
  const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  if ((size && b.length !== size) || encode(b) !== s)
    throw Error("Invalid encoding.");
  return b;
}
export async function derive(password: string, salt: string) {
  if (!password || password.length > 1024)
    throw Error("Enter a password of up to 1024 characters.");
  return argon2id({
    password,
    salt: decode(salt, 16),
    memorySize: 65536,
    parallelism: 1,
    iterations: 3,
    hashLength: 32,
    outputType: "binary",
  });
}
export type Gate = { salt: string; hash: string };
export async function verifier(password: string) {
  const salt = encode(random(16));
  return { salt, hash: encode(await derive(password, salt)) };
}
export async function matches(password: string, g: Gate) {
  const bytes = await derive(password, g.salt),
    expected = decode(g.hash, 32);
  return bytes.reduce((diff, b, i) => diff | (b ^ expected[i]), 0) === 0;
}
