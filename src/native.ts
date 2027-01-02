export type NodeInfo = chrome.bookmarks.BookmarkTreeNode;
export function safe(url: string) {
  const u = new URL(url);
  if (!["https:", "http:"].includes(u.protocol) || u.username || u.password)
    throw Error("Use an HTTP or HTTPS address without credentials.");
  return u.href;
}
export function flatten(tree: NodeInfo[]) {
  const rows: {
    id: string;
    title: string;
    url: string;
    date: number;
    parent: string;
    path: string;
    segments?: string[];
    folderIds?: string[];
    index: number;
    readonly: boolean;
  }[] = [];
  const folders: { id: string; path: string }[] = [];
  const seen = new Set<string>();
  function walk(
    n: NodeInfo,
    parts: string[],
    managed: boolean,
    ids: string[] = [],
  ) {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    const path = parts.join(" / ");
    const readonly = managed || !!n.unmodifiable;
    if (n.url)
      rows.push({
        id: n.id,
        title: n.title,
        url: n.url,
        date: n.dateAdded ?? 8640000000000000,
        parent: n.parentId!,
        path,
        segments: parts,
        folderIds: ids,
        index: n.index ?? 0,
        readonly,
      });
    else {
      const next = [...parts, n.title].filter(Boolean),
        name = next.join(" / ");
      if (n.parentId && !readonly) folders.push({ id: n.id, path: name });
      n.children?.forEach((c) =>
        walk(c, next, readonly, n.title ? [...ids, n.id] : ids),
      );
    }
  }
  tree.forEach((n) => walk(n, [], false));
  return { rows, folders };
}
export const native = async () => flatten(await chrome.bookmarks.getTree());
export type Link = Awaited<ReturnType<typeof native>>["rows"][number];
export async function verify(r: Link) {
  const now = (await native()).rows.find((n) => n.id === r.id);
  if (
    !now ||
    now.readonly ||
    now.url !== r.url ||
    now.title !== r.title ||
    now.parent !== r.parent ||
    now.date !== r.date ||
    now.path !== r.path
  )
    throw Error("Chrome bookmark changed or read-only. Refresh and review.");
  return now;
}
export async function put(
  title: string,
  url: string,
  parentId: string,
  original?: Link,
  guard: () => void = () => {},
) {
  url = safe(url);
  if (!(await native()).folders.some((f) => f.id === parentId))
    throw Error("Choose a writable folder.");
  if (original) {
    await verify(original);
    guard();
    await chrome.bookmarks.update(original.id, { title, url });
    guard();
    if (parentId !== original.parent)
      await chrome.bookmarks.move(original.id, { parentId });
    return original.id;
  }
  guard();
  return (await chrome.bookmarks.create({ parentId, title, url })).id;
}
