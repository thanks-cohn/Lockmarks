import { parse, type DefaultTreeAdapterMap } from "parse5";
import { split, type Draft } from "./model.ts";
import { safe } from "./native.ts";
type Node = DefaultTreeAdapterMap["node"];
function children(n: Node) {
  return "childNodes" in n ? n.childNodes : [];
}
function text(n: Node): string {
  return "value" in n ? n.value : children(n).map(text).join("");
}
export function bookmarks(
  html: string,
  path: string,
  pictures?: Map<Draft, { icon: string; uri: string }>,
) {
  const rows: Draft[] = [];
  // parse5 builds an inert tree. No browser resource loading or DOM insertion.
  const stack: Node[] = [parse(html)];
  while (stack.length) {
    const node = stack.pop()!;
    if ("tagName" in node && node.tagName === "a") {
      const attr = (name: string) =>
        node.attrs.find((a) => a.name === name)?.value || "";
      const url = safe(attr("href"));
      const date = attr("add_date")
        ? Number(attr("add_date")) * 1000
        : Date.now();
      if (!Number.isSafeInteger(date) || date < 0 || date > 8640000000000000)
        throw Error("Invalid bookmark date.");
      rows.push({
        url,
        title: text(node).trim() || url,
        date,
        tags: split(attr("tags")),
        path,
      });
      if (pictures && (attr("icon") || attr("icon_uri")))
        pictures.set(rows.at(-1)!, {
          icon: attr("icon"),
          uri: attr("icon_uri"),
        });
    }
    for (const c of [...children(node)].reverse()) stack.push(c);
  }
  if (!rows.length) throw Error("No bookmarks found.");
  return rows;
}
