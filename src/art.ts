import { hash, key, type Point } from "./layout.ts";
// Local, transient pixels only. No favicon request or encoded URL.
export function constellation(p: Point) {
  const c = document.createElement("canvas");
  c.width = 288;
  c.height = 180;
  c.className = "constellation";
  c.setAttribute("aria-hidden", "true");
  const ctx = c.getContext("2d")!;
  let seed = hash(key(p));
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const start = ["#25545c", "#414476", "#673f53", "#305448"][seed % 4];
  const gradient = ctx.createLinearGradient(0, 0, 288, 180);
  gradient.addColorStop(0, start);
  gradient.addColorStop(1, "#121d32");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 288, 180);
  ctx.fillStyle = "#ffffff65";
  for (let i = 0; i < 65; i++) ctx.fillRect(rand() * 288, rand() * 180, 2, 2);
  let x = 22,
    y = 45 + rand() * 90;
  for (let i = 0; i < 7; i++) {
    const a = 24 + i * 40,
      b = 30 + rand() * 120;
    ctx.strokeStyle = "#b3e1ddab";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(a, b, i === 3 ? 7 : 3 + rand() * 2, 0, Math.PI * 2);
    ctx.fillStyle = i === 3 ? "#ffd780" : "#effff6";
    ctx.fill();
    x = a;
    y = b;
  }
  return c;
}
