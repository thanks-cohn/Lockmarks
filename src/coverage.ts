export function coverage(
  ids: string[],
  stored: Map<string, string>,
  eligible: Set<string>,
  pending: Set<string>,
  fresh: Set<string>,
) {
  let full = 0,
    icon = 0,
    missing = 0,
    waiting = 0,
    excluded = 0,
    newly = 0,
    evicted = 0;
  for (const id of new Set(ids)) {
    const kind = stored.get(id);
    if (fresh.has(id)) {
      if (kind) newly++;
      else evicted++;
    }
    if (kind === "full") full++;
    else if (kind) icon++;
    else if (!eligible.has(id)) excluded++;
    else if (pending.has(id)) waiting++;
    else missing++;
  }
  return {
    full,
    icon,
    missing,
    waiting,
    excluded,
    newly,
    existing: full + icon - newly,
    evicted,
  };
}
