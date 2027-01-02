// Chrome's missing-time sentinel sorts last but must never become a real day.
export const known = (instant: number) =>
  Number.isFinite(instant) && Math.abs(instant) < 8640000000000000;
export const day = (d: Date) =>
  d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export function saved(
  instant: number,
  unit: "day" | "month" | "year" | "week" = "day",
) {
  if (!known(instant)) return "Undated";
  const d = new Date(instant);
  if (unit === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const year = String(d.getFullYear()).padStart(4, "0");
  const month = year + "-" + String(d.getMonth() + 1).padStart(2, "0");
  return unit === "year"
    ? year
    : unit === "month"
      ? month
      : month + "-" + String(d.getDate()).padStart(2, "0");
}
