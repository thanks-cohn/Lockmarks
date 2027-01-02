import { cacheKeys, clearReplaced } from "./cache.ts";
import { read, commit, serial } from "./store.ts";
import { type Gate, matches } from "./password.ts";
import {
  keys,
  seal,
  unlock,
  decrypt,
  type Keys,
  type Envelope,
} from "./crypto.ts";
import {
  blank,
  parse,
  project,
  apply,
  remove,
  prune,
  eligible,
  type Draft,
  type Entry,
  type Layer,
  type Journal,
} from "./model.ts";
import { native, verify, put, type Link } from "./native.ts";
type Meta = Pick<Layer, "tags" | "tagSlots"> & {
  links: Record<string, string[]>;
};
export const vault = () => read<Envelope>("vault");
export const tier = async () => DEV && (await read<boolean>("plus")) === true;
export async function ordinary() {
  const { rows, folders } = await native(),
    before = await read<Meta>("ordinary");
  const l = blank();
  l.tags = before?.tags ?? [];
  l.tagSlots = before?.tagSlots ?? [];
  l.items = rows.map((r) => ({ ...r, tags: before?.links[r.id] ?? [] }));
  prune(l);
  return { l, before, folders, rows };
}
async function metadata(
  o: Awaited<ReturnType<typeof ordinary>>,
  guard: () => void,
) {
  const { tags, tagSlots, items } = o.l;
  const links = Object.fromEntries(
    items.filter((r) => r.tags.length).map((r) => [r.id, r.tags]),
  );
  const next = { tags, tagSlots, links };
  if (JSON.stringify(next) !== JSON.stringify(o.before))
    await commit("ordinary", o.before, next, guard);
}
export async function different(p: string) {
  const e = await vault();
  if (e) {
    try {
      await unlock(e, p);
    } catch (err) {
      if ((err as Error).message.startsWith("Incorrect")) return;
      throw err;
    }
    throw Error("Choose different passwords.");
  }
}
export async function distinct(p: string) {
  const g = await read<Gate>("gate");
  if (g && (await matches(p, g))) throw Error("Choose different passwords.");
}
export async function savePrivate(
  l: Layer,
  k: Keys,
  prev: Envelope | undefined,
  guard: () => void,
) {
  parse(l);
  const e = await seal(l, k, prev);
  await commit("vault", prev, e, guard);
  const saved = await vault();
  if (
    !saved ||
    JSON.stringify(saved) !== JSON.stringify(e) ||
    JSON.stringify(await decrypt(saved, k)) !== JSON.stringify(l)
  )
    throw Error("Could not verify destination. Review both copies.");
  return e;
}
export function same(a: Entry, b: Entry) {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.date === b.date &&
    a.path === b.path &&
    a.url === b.url &&
    JSON.stringify(a.segments) === JSON.stringify(b.segments) &&
    JSON.stringify(a.tags) === JSON.stringify(b.tags)
  );
}
export class Session {
  private allowed: () => boolean;
  constructor(allowed: () => boolean = () => true) {
    this.allowed = allowed;
  }
  #k?: Keys;
  #e?: Envelope;
  plus = false;
  epoch = 0;
  get open() {
    return !!this.#k;
  }
  lock() {
    this.epoch++;
    this.#k = undefined;
    this.#e = undefined;
  }
  check(token = this.epoch) {
    const valid = () => {
      if (!this.allowed() || this.epoch !== token)
        throw Error("Session expired.");
    };
    valid();
    return valid;
  }
  write<T>(fn: (guard: () => void) => Promise<T>) {
    const guard = this.check();
    return serial(async () => {
      if (this.plus !== (await tier())) throw Error("Tier changed. Refresh.");
      guard();
      return fn(guard);
    });
  }
  async authenticate(p: string, create: boolean) {
    return this.write(async (guard) => {
      const e = await vault();
      if (create === !!e) throw Error("Vault changed. Reopen.");
      await distinct(p);
      const k = e ? await unlock(e, p) : await keys(p);
      guard();
      if (e) parse(await decrypt(e, k));
      const saved = e ?? (await savePrivate(blank(), k, undefined, guard));
      guard();
      this.#k = k;
      this.#e = saved;
    });
  }
  async imageKeys() {
    const guard = this.check();
    if (!this.#k) throw Error("Unlock Private.");
    const k = await cacheKeys(this.#k.key);
    guard();
    return k;
  }
  async load() {
    const e = await vault();
    if (
      !e ||
      !this.#k ||
      !this.#e ||
      e.id !== this.#e.id ||
      e.revision !== this.#e.revision ||
      e.salt !== this.#e.salt
    )
      throw Error("Vault changed. Lock Private and unlock again.");
    return parse(await decrypt(e, this.#k));
  }
  async persist(l: Layer, guard: () => void) {
    guard();
    const e = await savePrivate(l, this.#k!, this.#e, guard);
    guard();
    this.#e = e;
  }
  async view() {
    const guard = this.check(),
      o = await ordinary();
    const normal = project(o.l, false, this.plus);
    const l = this.open ? await this.load() : blank();
    const secret = project(l, true, this.plus);
    const visible = new Set(secret.map((r) => r.id));
    const pending = l.pending.filter((j) => visible.has(j.target));
    if ((await tier()) !== this.plus) throw Error("Tier changed. Reopen.");
    guard();
    return { normal, secret, pending, rows: o.rows, folders: o.folders };
  }
  async mutate(priv: boolean, fn: (l: Layer) => void) {
    return this.write(async (guard) => {
      if (priv) {
        const l = await this.load();
        fn(l);
        await this.persist(l, guard);
      } else {
        const o = await ordinary();
        fn(o.l);
        await metadata(o, guard);
      }
    });
  }
  async save(
    priv: boolean,
    ds: Draft[],
    folder: string,
    edit?: string,
    source?: Link,
    importing = false,
  ) {
    if (priv) {
      let committed: Entry[] = [];
      await this.mutate(true, (l) => {
        committed = apply(l, ds, true, this.plus, edit);
      });
      return committed;
    }
    return this.write(async (guard) => {
      const o = await ordinary();
      if (edit && (!source || edit !== source.id))
        throw Error("Select a bookmark.");
      const original = importing ? structuredClone(o.l) : undefined;
      const added = apply(o.l, ds, false, this.plus, edit);
      let n = 0;
      try {
        for (const r of added) {
          guard();
          const id = await put(r.title, r.url, folder, source, guard);
          n++;
          r.id = id;
        }
        if (importing) {
          const now = await native();
          if (
            added.some(
              (a) => !now.rows.some((r) => r.id === a.id && r.url === a.url),
            )
          )
            throw Error("Review changed records.");
        }
        await metadata(o, guard);
        return added;
      } catch (err) {
        if (original && n && n < added.length) {
          // Commit tags only for confirmed native creates, never for speculative IDs.
          guard();
          const now = await native();
          const confirmed = added
            .slice(0, n)
            .filter((a) =>
              now.rows.some((r) => r.id === a.id && r.url === a.url),
            );
          const rows = apply(
            original,
            confirmed.map((a) => ds[added.indexOf(a)]),
            false,
            this.plus,
            undefined,
            confirmed.map((a) => a.id),
          );
          await metadata({ ...o, l: original }, guard);
          return rows;
        }
        throw Error(
          n
            ? String(n) +
                " Chrome writes succeeded. Check tags before retrying."
            : (err as Error).message,
        );
      }
    });
  }
  async moveIn(selected: Link[], expected?: Entry[]) {
    return this.write(async (guard) => {
      const o = await ordinary(),
        l = await this.load();
      const shown = project(o.l, false, this.plus);
      const ds: Draft[] = [];
      if (
        !selected.length ||
        new Set(selected.map((s) => s.id)).size !== selected.length
      )
        throw Error("Select unique bookmarks.");
      for (const s of selected) {
        await verify(s);
        if (l.pending.some((j) => j.source.id === s.id))
          throw Error("Resolve the existing transfer first.");
        const r = shown.find((r) => r.id === s.id)!;
        if (!r || (expected && !expected.some((x) => same(x, r))))
          throw Error("Selection changed. Review again.");
        if (r.tags.length !== o.l.items.find((i) => i.id === s.id)!.tags.length)
          throw Error(
            "Hidden tags present. Switch to Plus to move without tag loss.",
          );
        ds.push(r);
      }
      const entries = apply(l, ds, true, this.plus);
      const batch = entries.map((r, i) => ({
        id: crypto.randomUUID(),
        source: selected[i],
        target: r.id,
        reverse: false,
        stage: "prepared" as const,
      }));
      l.pending.push(...batch);
      await this.persist(l, guard);
      let removed = 0;
      for (const j of batch) {
        try {
          await this.finish(l, j, guard);
          removed++;
        } catch {
          break;
        }
      }
      return removed;
    });
  }
  async moveOut(id: string, folder: string) {
    return this.moveOutBatch([{ id, folder }], true);
  }
  async moveOutBatch(
    requests: { id: string; folder: string; path?: string; expected?: Entry }[],
    strict = false,
  ) {
    return this.write(async (guard) => {
      if (
        !requests.length ||
        new Set(requests.map((r) => r.id)).size !== requests.length
      )
        throw Error("Select unique bookmarks.");
      const l = await this.load(),
        o = await ordinary(),
        visible = project(l, true, this.plus);
      const plan = requests.map(({ id, folder, path, expected }) => {
        const r = eligible(l, id, true, this.plus),
          shown = visible.find((x) => x.id === id)!;
        if (shown.tags.length !== r.tags.length)
          throw Error("Switch to Plus to preserve hidden tags.");
        if (expected && !same(expected, shown))
          throw Error("Record changed. Review again.");
        const f = o.folders.find((x) => x.id === folder);
        if (!f || (path !== undefined && path !== f.path))
          throw Error("Choose a current writable folder.");
        return { shown, f };
      });
      apply(
        o.l,
        plan.map((x) => x.shown),
        false,
        this.plus,
      );
      let completed = 0,
        unresolved = 0;
      for (const { shown: r, f } of plan) {
        guard();
        try {
          if (
            !(await native()).folders.some(
              (x) => x.id === f.id && x.path === f.path,
            )
          )
            break;
          const j: Journal = {
            id: crypto.randomUUID(),
            source: {
              id: "",
              title: r.title,
              url: r.url,
              index: 0,
              date: 0,
              parent: f.id,
              path: f.path,
              readonly: false,
            },
            target: r.id,
            stage: "prepared",
            reverse: true,
          };
          l.pending.push(j);
          await this.persist(l, guard);
          const id = await put(r.title, r.url, f.id, undefined, guard);
          const created = (await native()).rows.find((x) => x.id === id);
          if (
            !created ||
            created.title !== r.title ||
            created.url !== r.url ||
            created.parent !== f.id ||
            created.path !== f.path ||
            created.readonly
          )
            throw Error("Check Chrome destination. Private source retained.");
          j.source = created;
          j.stage = "created";
          await this.persist(l, guard);
          await this.finish(l, j, guard);
          completed++;
        } catch (e) {
          guard();
          if (strict) throw e;
          unresolved = 1;
          break;
        }
      }
      return {
        completed,
        unresolved,
        unchanged: requests.length - completed - unresolved,
      };
    });
  }
  async assign(rows: (Entry & { private: boolean })[], tags: string[]) {
    return this.write(async (guard) => {
      if (!rows.length || !tags.length)
        throw Error("Choose bookmarks and tags.");
      const o = await ordinary(),
        l = rows.some((r) => r.private) ? await this.load() : undefined;
      for (const r of rows) {
        const data = r.private ? l! : o.l;
        const current = project(data, r.private, this.plus).find(
          (x) => x.id === r.id,
        );
        if (!current || !same(current, r))
          throw Error("Selection changed. Review again.");
        if (!r.private) await verify(current as Link & Entry);
        apply(
          data,
          [{ ...current, tags: [...current.tags, ...tags] }],
          r.private,
          this.plus,
          r.id,
        );
      }
      if (l) await this.persist(l, guard);
      if (rows.some((r) => !r.private))
        try {
          await metadata(o, guard);
        } catch {
          throw Error(
            l
              ? "Private tags saved. Review Chrome tags."
              : "Chrome tags not saved.",
          );
        }
    });
  }
  async recover(id: string, keep: boolean, chosen?: Link) {
    return this.write(async (guard) => {
      const l = await this.load(),
        j = l.pending.find((j) => j.id === id);
      if (!j || !project(l, true, this.plus).some((r) => r.id === j.target))
        throw Error("Transfer unavailable.");
      if (keep) {
        l.pending = l.pending.filter((x) => x !== j);
        await this.persist(l, guard);
        return;
      }
      if (j.reverse && !j.source.id) {
        if (
          !chosen ||
          chosen.parent !== j.source.parent ||
          chosen.url !== j.source.url ||
          chosen.title !== j.source.title
        )
          throw Error("Select a matching Chrome copy.");
        j.source = chosen;
        j.stage = "created";
        await this.persist(l, guard);
      }
      await this.finish(l, j, guard);
    });
  }
  private async finish(l: Layer, j: Journal, guard: () => void) {
    const o = await ordinary(),
      s = j.source;
    const record = l.items.find((r) => r.id === j.target);
    if (
      !record ||
      record.url !== new URL(s.url).href ||
      record.title !== s.title
    )
      throw Error("Transfer identity changed.");
    if (j.reverse) {
      const shown = project(l, true, this.plus).find((x) => x.id === j.target)!;
      if (
        shown.tags.length !==
          l.items.find((x) => x.id === j.target)!.tags.length ||
        s.url !== shown.url ||
        s.title !== shown.title
      )
        throw Error("Review transfer in Plus.");
      await verify(s);
      const existing = project(o.l, false, this.plus).find(
        (r) => r.id === s.id,
      )!;
      apply(
        o.l,
        [{ ...existing, tags: [...existing.tags, ...shown.tags] }],
        false,
        this.plus,
        s.id,
      );
      await metadata(o, guard);
      const saved = project((await ordinary()).l, false, this.plus).find(
        (r) => r.id === s.id,
      );
      if (!saved || !shown.tags.every((t) => saved.tags.includes(t)))
        throw Error("Tags unverified. Private source retained.");
      await verify(s);
      guard();
      l.pending = l.pending.filter((x) => x !== j);
      remove(l, j.target, true, this.plus);
    } else {
      if (o.rows.some((r) => r.id === s.id)) {
        const tags = project(o.l, false, true).find((r) => r.id === s.id)!.tags;
        const to = project(l, true, true).find((r) => r.id === j.target)!;
        if (tags.some((t) => !to.tags.includes(t)))
          throw Error("Source tags changed. Review copies.");
        await verify(s);
        guard();
        await chrome.bookmarks.remove(s.id);
      }
      const fresh = await ordinary();
      if (fresh.rows.some((r) => r.id === s.id))
        throw Error("Chrome copy remains.");
      await metadata(fresh, guard);
      l.pending = l.pending.filter((x) => x !== j);
    }
    await this.persist(l, guard);
  }
  async backup() {
    return this.write(async (guard) => {
      await this.load();
      guard();
      return JSON.stringify(this.#e);
    });
  }
  async rotate(current: string, next: string) {
    return this.write(async (guard) => {
      const l = await this.load();
      const old = await unlock(this.#e!, current);
      await distinct(next);
      const k = await keys(next, old.key);
      const e = await savePrivate(l, k, this.#e, guard);
      guard();
      this.#e = e;
      this.#k = k;
    });
  }
  async destroy(p: string) {
    return this.write(async (guard) => {
      await this.load();
      await unlock(this.#e!, p);
      await commit("vault", this.#e, undefined, guard);
      await clearReplaced().catch(() => {});
      this.lock();
    });
  }
  async restore(
    snapshot: Envelope,
    password: string,
    current: string,
    newPassword: string,
    replacing: boolean,
  ) {
    return this.write(async (guard) => {
      const prev = await vault();
      if (!!prev !== replacing)
        throw Error("Vault changed. Review replacement.");
      const backupKey = await unlock(snapshot, password);
      const l = parse(await decrypt(snapshot, backupKey));
      // Never replay an imported journal against this profile.
      l.pending = [];
      let k = backupKey;
      if (prev) {
        const old = await unlock(prev, current);
        parse(await decrypt(prev, old));
        k = await keys(current);
      } else {
        await distinct(newPassword || password);
        if (newPassword) k = await keys(newPassword);
      }
      const e = await savePrivate(l, k, prev, guard);
      await clearReplaced().catch(() => {});
      guard();
      this.#k = k;
      this.#e = e;
      return project(l, true, this.plus);
    });
  }
}
export async function syncOrdinary(s: Session) {
  return s.write(async (guard) => metadata(await ordinary(), guard));
}
export async function changeTier(s: Session, plus: boolean) {
  if (DEV)
    await s.write(async (guard) => {
      const prev = await read<boolean>("plus");
      await commit("plus", prev, plus, guard);
    });
}
