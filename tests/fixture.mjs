import { keys, seal } from "../src/crypto.ts";
import { writeFile } from "node:fs/promises";
export async function fixture() {
  const items = Array.from({ length: 500 }, (_, i) => ({
    id: "mark" + String(i).padStart(3, "0"),
    date: Date.UTC(2021, 0, 1 + Math.floor(i / 2)),
    title:
      "PRIVATE-" + String(i).padStart(3, "0") + " · Sample " + ((i * 73) % 500),
    url: "https://example.org/sample/" + i,
    path: "Shelf " + i,
    tags: ["shared", "t" + i],
  })).sort(
    (a, b) => (a.date % 337) - (b.date % 337) || b.id.localeCompare(a.id),
  );
  const tags = [
    { id: "shared", name: "coast", date: 0 },
    ...Array.from({ length: 500 }, (_, i) => ({
      id: "t" + i,
      name: "label" + i,
      date: i + 1,
    })),
  ];
  return seal({ items, tags, pending: [] }, await keys("Fixture-2"));
}
if (process.argv[1]?.endsWith("fixture.mjs"))
  await writeFile(process.argv[2], JSON.stringify(await fixture()));
