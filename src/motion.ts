import { hash } from "./layout.ts";
import type { GraphPrefs } from "./graphPrefs.ts";
export function offset(
  id: string,
  time: number,
  mode: GraphPrefs["motion"],
  scale: number,
) {
  if (mode === "Off") return { x: 0, y: 0 };
  const seed = hash(id);
  const phase =
    (time / (mode === "Relaxed" ? 3700 : 2050)) * (1 + (seed % 31) / 100) +
    (seed % 628) / 100;
  const radius =
    (mode === "Relaxed" ? 1.5 + (seed % 15) / 10 : 2.5 + (seed % 24) / 10) /
    scale;
  return { x: radius * Math.cos(phase), y: radius * 0.75 * Math.sin(phase) };
}
