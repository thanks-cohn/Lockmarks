import { coverage } from "./coverage.ts";
import { scanSettings } from "./scan.ts";
import * as cache from "./cache.ts";
import { pattern, download, permitted, embedded } from "./publisher.ts";
import type { Session } from "./service.ts";
import { constellation } from "./art.ts";
import type { Entry, Draft } from "./model.ts";
import type { Point } from "./layout.ts";
const bus = new BroadcastChannel("thumbnail-control");
const broadAccess = { origins: ["https://*/*", "http://*/*"] };
const paused = () =>
  artworkOnly() || localStorage.getItem("textOnly") === "true";
const previewSource = "previewSource";
const artworkOnly = () => localStorage.getItem(previewSource) === "artwork";
const $ = (id: string) =>
  document.getElementById(id) as HTMLInputElement | null;
const say = (id: string, s: string) => {
  const el = $(id);
  if (el) el.textContent = s;
};
const estimate = async () => {
  try {
    const e = await navigator.storage.estimate();
    if (e.quota && e.usage !== undefined) return Math.max(0, e.quota - e.usage);
  } catch {
    /* optional */
  }
};
let current: { p: Point; box: HTMLElement } | undefined;
function changed(r: Entry, l: number) {
  if (
    current &&
    Number(current.p.private) === l &&
    current.p.id === r.id &&
    current.p.url === r.url
  )
    thumbnail(current.p, current.box);
}
let release = () => {};
export function detach() {
  current = undefined;
  release();
  release = () => {};
}
class Queue {
  importing = Promise.resolve();
  session?: Session;
  rows: Entry[] = [];
  stop = new AbortController();
  activeOrigins: string[] = [];
  pending = new Map<string, Set<string>>();
  hints = new Map<string, { url: string; uri: string }>();
  recent = new Map<string, string>();
  status = "";
  signature = "";
  fresh = new Set<string>();
  running = new Set<string>();
  failed = new Set<string>();
  reasons = new Map<string, string>();
  l: cache.LayerIndex;
  constructor(l: cache.LayerIndex) {
    this.l = l;
  }
  cancel() {
    this.stop.abort();
    this.stop = new AbortController();
    this.status = "Stopped";
    if (this.l === Number($("preview")?.dataset.layer)) detach();
  }
  lock() {
    this.cancel();
    this.activeOrigins = [];
    this.fresh.clear();
    this.running.clear();
    this.hints.clear();
    this.pending.clear();
    this.recent.clear();
    this.failed.clear();
    this.reasons.clear();
    this.session = undefined;
    this.rows = [];
    this.signature = this.status = "";
  }
  guard() {
    const signal = this.stop.signal;
    return () => {
      signal.throwIfAborted();
      if (!this.session || (this.l && !this.session.open))
        throw Error("Locked");
    };
  }
  keys() {
    return this.l ? this.session!.imageKeys() : undefined;
  }
  update(session: Session, rows: Entry[]) {
    const sig = JSON.stringify(rows.map((r) => [r.id, r.url]));
    if (this.signature === sig) return;
    this.cancel();
    this.status = "";
    this.pending.clear();
    this.signature = sig;
    this.session = session;
    this.rows = rows;
    void this.start(false).catch(() => {});
  }
  async check(r: Entry, guard: () => void) {
    guard();
    const v = await this.session!.view();
    guard();
    if (
      !(this.l ? v.secret : v.normal).some(
        (x) => x.id === r.id && x.url === r.url,
      )
    )
      throw Error("Changed");
  }
  async summarize() {
    const guard = this.guard(),
      k = await this.keys();
    const ids = await Promise.all(this.rows.map((r) => cache.imageID(r, k)));
    const [stored, scope, interrupted] = await Promise.all([
      cache.directory(this.l),
      cache.rule(k),
      cache.interrupted(k),
    ]);
    guard();
    const eligible = new Set<string>();
    const details: string[] = [];
    let unsafe = 0;
    for (const [i, row] of this.rows.entries()) {
      const origin = pattern(row.url);
      if (!origin) unsafe++;
      if (stored.get(ids[i]) !== "full") {
        const reason = !origin
          ? "Unsupported or sensitive destination"
          : (this.reasons.get(ids[i]) ??
            (stored.has(ids[i])
              ? "Icon only"
              : this.running.has(ids[i])
                ? "In progress"
                : scope.broad
                  ? "No result this session"
                  : "Automatic access off"));
        details.push(i + 1 + ". " + row.title.slice(0, 100) + " — " + reason);
      }
      if (
        origin &&
        (scope.broad || stored.has(ids[i]) || scope.origins.includes(origin))
      )
        eligible.add(ids[i]);
      else if (stored.get(ids[i]) !== "embedded") stored.delete(ids[i]);
    }
    say("reasons" + this.l, details.join("\n"));
    const pending = new Set([
      ...this.running,
      ...interrupted,
      ...[...this.pending.values()].flatMap((s) => [...s]),
    ]);
    const c = coverage(ids, stored, eligible, pending, this.fresh);
    say(
      "coverage" + this.l,
      "Collection " +
        ids.length +
        " · " +
        unsafe +
        " policy exclusions · " +
        c.full +
        " full · " +
        c.icon +
        " icons · " +
        c.missing +
        " unavailable · " +
        c.waiting +
        " pending · " +
        c.excluded +
        " excluded. " +
        c.existing +
        " existing · " +
        c.newly +
        " added this session · " +
        c.evicted +
        " no longer cached. " +
        "Website pictures " +
        c.full +
        " · Webpage thumbnails 0 · Favicons " +
        c.icon +
        " · Generated artwork fallback " +
        (ids.length - c.full - c.icon) +
        ".",
    );
  }
  report(s: string) {
    this.status = s;
    say("progress" + this.l, s);
    const button = $("hosts" + this.l);
    if (button) {
      button.hidden = !this.pending.size;
      button.textContent =
        "Review additional image hosts (" + this.pending.size + ")";
    }
  }
  async start(
    manual: boolean,
    mode = "all",
    selected?: string[],
    resumed?: Set<string>,
  ) {
    const guard = this.guard(),
      signal = this.stop.signal,
      k = await this.keys(),
      scope = await cache.rule(k);
    guard();
    this.activeOrigins = scope.origins;
    const automatic = scope.broad === true;
    if (automatic) {
      if (paused()) return;
      if (!(await chrome.permissions.contains(broadAccess))) {
        this.report("Site access missing. Enable automatic recovery again.");
        return;
      }
      if (!manual) mode = "generated";
      guard();
    } else if (!scope.origins.length) return;
    await navigator.locks.request("images-" + this.l, { signal }, async () => {
      guard();
      const rows = this.rows,
        ids = await Promise.all(rows.map((r) => cache.imageID(r, k)));
      await cache.reconcile(this.l, new Set(ids), guard);
      const generated =
        mode === "generated" ? await cache.directory(this.l) : undefined;
      const eligible = new Set(
        ids.filter((_, i) =>
          scope.origins.includes(pattern(rows[i].url) ?? ""),
        ),
      );
      const pending = await cache.loadReview(k);
      guard();
      this.pending = new Map(
        [...pending].flatMap(([host, records]) => {
          const current = new Set(
            [...records].filter((id) => eligible.has(id)),
          );
          return current.size ? [[host, current]] : [];
        }),
      );
      if (!manual && !automatic) {
        if (this.l)
          this.report(rows.length + " skipped · Manual download only");
        void meter();
        return;
      }
      const retry = new Set(
        selected?.flatMap((h) => Array.from(this.pending.get(h) ?? [])),
      );
      const groups = new Map<string, number[]>();
      const failures = new Map<string, number>();
      const note = (stage: string) =>
        failures.set(stage, 1 + (failures.get(stage) ?? 0));
      let done = 0,
        failed = 0,
        skip = 0,
        excluded = 0,
        unapproved = 0,
        outsideBatch = 0,
        cached = 0,
        finished = 0,
        paused = "";
      const allowed = new Set(scope.origins);
      const chosen = new Set(selected);
      const previous = new Set(this.failed);
      for (const [i, r] of rows.entries()) {
        const origin = pattern(r.url),
          id = ids[i];
        if (!origin) {
          excluded++;
          skip++;
          continue;
        }
        if (!automatic && !allowed.has(origin)) {
          unapproved++;
          skip++;
          continue;
        }
        if (generated?.get(id) === "full") {
          cached++;
          skip++;
          continue;
        }
        if (
          (mode === "recent" && this.recent.get(r.id) !== r.url) ||
          (resumed && !resumed.has(id)) ||
          (mode === "retry" && !previous.has(id)) ||
          (mode === "hosts" ? !retry.has(id) : selected && !chosen.has(origin))
        ) {
          outsideBatch++;
          skip++;
          continue;
        }
        if (!groups.has(r.url)) groups.set(r.url, []);
        groups.get(r.url)!.push(i);
      }
      await cache.checkpoint(
        k,
        scope.revision,
        [...groups.values()].flatMap((group) => group.map((i) => ids[i])),
        guard,
      );
      guard();
      this.running = new Set(
        [...groups.values()].flatMap((g) => g.map((i) => ids[i])),
      );
      void this.summarize().catch(() => {});
      const total = rows.length - skip;
      const batches = groups.values();
      const check = async (r: Entry) => {
        await this.check(r, guard);
        if ((await cache.rule(k)).revision !== scope.revision)
          throw Error("Changed");
        guard();
      };
      const work = async () => {
        for (const indexes of batches) {
          guard();
          if (paused) return;
          const waiting: number[] = [];
          for (const i of indexes) {
            const saved =
              mode !== "all" && mode !== "hosts" && mode !== "generated"
                ? await cache.cached(ids[i], k, guard, false)
                : undefined;
            if (saved && (saved.kind === "full" || mode === "missing")) {
              cached++;
              skip++;
              finished++;
            } else waiting.push(i);
          }
          if (!waiting.length) continue;
          for (const i of waiting) {
            this.failed.delete(ids[i]);
            this.reasons.delete(ids[i]);
            for (const [site, records] of this.pending) {
              records.delete(ids[i]);
              if (!records.size) this.pending.delete(site);
            }
          }
          const first = rows[waiting[0]];
          const hint = this.hints.get(first.id);
          const remaining = await estimate();
          guard();
          if ((remaining ?? Infinity) < 5000000) {
            paused = "Storage low. Paused.";
            return;
          }
          this.report("Checking " + (finished + 1) + " of " + total);
          try {
            const { blob, icon, contacted } = await download(
              first.url,
              signal,
              () => check(first),
              scope.hosts,
              (site) => {
                guard();
                if (!this.pending.has(site)) this.pending.set(site, new Set());
                for (const i of waiting) this.pending.get(site)!.add(ids[i]);
              },
              hint?.url === first.url ? hint.uri : undefined,
              automatic,
            );
            for (const i of waiting) {
              const r = rows[i],
                id = ids[i];
              try {
                await check(r);
                if (
                  !(await Promise.all([...contacted].map(permitted))).every(
                    Boolean,
                  )
                )
                  throw Error("Permission");
                if (
                  await cache.storeImage(
                    id,
                    k,
                    blob,
                    scope.revision,
                    guard,
                    icon ? "icon" : "full",
                  )
                ) {
                  done++;
                  this.fresh.add(id);
                  bus.postMessage({ image: id, l: this.l });
                  changed(r, this.l);
                } else {
                  cached++;
                  skip++;
                }
              } catch (error) {
                guard();
                if ((error as Error).name === "QuotaExceededError")
                  paused = "Storage full. Paused.";
                this.failed.add(id);
                this.reasons.set(id, "Storage or access");
                failed++;
                note("storage or access");
              }
            }
          } catch (error) {
            guard();
            const e = error as Error;
            const reason =
              e.name === "TimeoutError"
                ? "Timeout"
                : /^(HTTP \d+|Scan limit|Approval needed|Redirect unavailable|Network|No metadata|Format|Size|Permission|Unsafe URL)$/.test(
                      e.message,
                    )
                  ? e.message
                  : "Decode or access";
            for (const i of waiting) {
              this.failed.add(ids[i]);
              this.reasons.set(ids[i], reason);
              failed++;
              note(reason);
            }
          }
          finished += waiting.length;
        }
      };
      await Promise.all(Array.from({ length: Math.min(4, groups.size) }, work));
      guard();
      this.running.clear();
      await cache.saveReview(k, scope.revision, this.pending, guard);
      if (!paused) await cache.checkpoint(k, scope.revision, [], guard);
      guard();
      this.report(
        paused ||
          "Download attempts · " +
            done +
            " saved · " +
            failed +
            " failed · " +
            skip +
            " skipped" +
            Array.from(
              failures,
              ([reason, n]) => " · " + reason + " " + n,
            ).join("") +
            " · Skipped by policy " +
            excluded +
            " · Site approval missing " +
            unapproved +
            " · Outside batch " +
            outsideBatch +
            " · Kept cached " +
            cached,
      );
      notify();
    });
  }
}
const queues = [new Queue(0), new Queue(1)];
export function mount(session: Session, normal: Entry[], secret: Entry[]) {
  queues[0].update(session, normal);
  if (session.open) queues[1].update(session, secret);
}
export function shutdown(privateOnly: boolean) {
  detach();
  $("imageConsent")?.remove();
  if (!privateOnly) queues[0].lock();
  queues[1].lock();
}
export function thumbnail(p: Point, box: HTMLElement) {
  detach();
  const q = queues[Number(p.private)],
    guard = q.guard();
  box.dataset.layer = String(q.l);
  current = { p, box };
  if (localStorage.getItem("textOnly") === "true") return;
  let active = true,
    url = "";
  const frame = document.createElement("figure");
  frame.append(constellation(p));
  box.prepend(frame);
  release = () => {
    active = false;
    frame.remove();
    if (url) URL.revokeObjectURL(url);
  };
  if (artworkOnly()) return;
  void (async () => {
    guard();
    const k = await q.keys(),
      scope = await cache.rule(k);

    await q.check(p, guard);
    const hit = await cache.cached(await cache.imageID(p, k), k, guard);
    guard();
    if (
      !hit ||
      !active ||
      (scope.broad === undefined &&
        hit.kind !== "embedded" &&
        !scope.origins.includes(pattern(p.url) || ""))
    )
      return;
    const img = document.createElement("img"),
      caption = document.createElement("figcaption");
    img.alt = hit.kind === "full" ? "Publisher preview" : "Bookmark icon";
    img.src = url = URL.createObjectURL(hit.blob);
    caption.textContent = "Cached " + new Date(hit.date).toLocaleDateString();
    try {
      await img.decode();
    } catch {
      if (active) {
        URL.revokeObjectURL(url);
        url = "";
        q.report("Image decode failed. Refresh to retry.");
      }
      return;
    }
    guard();
    if (active && (await cache.rule(k)).revision === scope.revision) {
      guard();
      if (!active) return;
      if (hit.kind === "full") frame.replaceChildren();
      else frame.classList.add("icon");
      frame.append(img, caption);
      box.prepend(frame);
    }
  })().catch(() => {});
}
function notify(l?: number) {
  bus.postMessage(l ?? -1);
  void meter();
}
bus.onmessage = (e) => {
  if (e.data?.image) {
    const active = current;
    if (active && Number(active.p.private) === e.data.l)
      void (async () => {
        const q = queues[e.data.l],
          guard = q.guard();
        const id = await cache.imageID(active.p, await q.keys());
        guard();
        if (active === current && e.data.image === id) changed(active.p, q.l);
      })().catch(() => {});
    return;
  }
  queues[e.data]?.cancel();
  void meter();
};
chrome.permissions?.onRemoved?.addListener(({ origins }) => {
  if (!origins?.length) return;
  void cache
    .revoke(origins)
    .then(() => meter())
    .catch(() => {});
  for (const q of queues)
    if (q.session) {
      if (origins.length) {
        q.cancel();
        q.report("Access changed. Review permissions to refresh.");
      }
    }
});
async function meter() {
  const root = $("imageSettings");
  if (!root) return;
  try {
    const { total, limit, ordinary } = await cache.usage(),
      head = await estimate();
    if (!root.isConnected) return;
    const open = !!queues[1].session;
    say(
      "usage",
      cache.format(open ? total : ordinary) +
        " of " +
        cache.format(limit) +
        (open
          ? " · Layer 1 " +
            cache.format(ordinary) +
            " · Layer 2 " +
            cache.format(total - ordinary) +
            (head !== undefined
              ? " · Estimated origin headroom " + cache.format(head)
              : "")
          : ""),
    );
    if (!root.dataset.limit || root.dataset.limit !== String(limit)) {
      root.dataset.limit = String(limit);
      $("amount")!.value = String(limit / 1e6);
      $("unit")!.value = "MB";
    }
    say(
      "warning",
      head !== undefined && limit > head + total
        ? "Limit exceeds estimated available storage."
        : "",
    );
    for (const q of queues)
      if (q.session) {
        const k = await q.keys();
        const s = await cache.rule(k);
        const pending = await cache.interrupted(k);
        if (!root.isConnected) return;
        $("resume" + q.l)!.hidden = !pending.size;
        const toggle = $("auto" + q.l)!;
        if (!toggle.disabled) toggle.checked = !!s.broad;
        $("cache" + q.l)!.disabled = !!s.broad;
        $("refresh" + q.l)!.textContent = s.broad
          ? "Download previews"
          : "Review sites";
        $("cache" + q.l)!.checked = !!s.origins.length;
        q.report(q.status);
        await q.summarize();
      }
  } catch {
    if (root.isConnected)
      say("imageError", "Cache unavailable. Reopen Settings to retry.");
  }
}
function action(id: string, fn: () => Promise<void>) {
  const el = $(id)!;
  el.onclick = async (e) => {
    e.preventDefault();
    if (!el.isConnected || el.disabled) return;
    el.disabled = true;
    try {
      await fn();
    } catch {
      if (el.isConnected)
        say(
          "imageError",
          "Image operation failed. Check access and storage, then retry.",
        );
    } finally {
      el.disabled = false;
    }
  };
}
export function completion(
  layer: cache.LayerIndex,
  committed: Entry[],
  panel: HTMLElement,
  open: () => Promise<void>,
  imported?: {
    drafts: Draft[];
    pictures: Map<Draft, { icon: string; uri: string }>;
  },
) {
  const q = queues[layer];
  if (!q.session) return;
  q.recent = new Map(committed.map((r) => [r.id, r.url]));
  panel.innerHTML =
    "<p>" +
    q.recent.size +
    ' available in this import</p><button id="getImages">Get preview images</button><button id="later">Later</button>';
  if (imported) {
    const guard = q.guard();
    q.importing = (async () => {
      const k = await q.keys(),
        rule = await cache.rule(k);
      const signal = q.stop.signal;
      for (const [i, r] of committed.entries()) {
        guard();
        const data = imported.pictures.get(imported.drafts[i]);
        if (data?.uri && pattern(data.uri) && imported.drafts[i].url === r.url)
          q.hints.set(r.id, { url: r.url, uri: data.uri });
        if (!data?.icon || imported.drafts[i].url !== r.url) continue;
        try {
          const blob = await embedded(data.icon, signal);
          const id = await cache.imageID(r, k);
          await q.check(r, guard);
          if (
            await cache.storeImage(
              id,
              k,
              blob,
              rule.revision,
              guard,
              "embedded",
            )
          ) {
            q.fresh.add(id);
            bus.postMessage({ image: id, l: q.l });
            changed(r, q.l);
          }
        } catch {
          guard();
        }
      }
      guard();
      if (rule.auto && !paused())
        void q.start(true, "recent", rule.origins).catch(() => {});
    })().catch(() => {});
  }
  action("later", async () => panel.replaceChildren());
  action("getImages", async () => {
    await open();
    $("batch" + layer)?.focus();
  });
}
async function configure(q: Queue, mode = "all") {
  if (artworkOnly()) {
    q.report("Choose Prefer website images to recover previews.");
    return;
  }
  const guard = q.guard(),
    k = await q.keys(),
    scope = await cache.rule(k),
    { limit } = await cache.usage();
  guard();
  if (scope.broad)
    return q.start(
      true,
      mode,
      undefined,
      mode === "resume" ? await cache.interrupted(k) : undefined,
    );
  const resumed = mode === "resume" ? await cache.interrupted(k) : undefined;
  const identities = resumed
    ? await Promise.all(q.rows.map((r) => cache.imageID(r, k)))
    : [];
  guard();
  const existing =
    mode === "generated" ? await cache.directory(q.l) : undefined;
  const generated = existing
    ? await Promise.all(
        q.rows.map(
          async (r) => existing.get(await cache.imageID(r, k)) !== "full",
        ),
      )
    : undefined;
  guard();
  const target = q.rows.filter((r, i) => {
    if (resumed) return resumed.has(identities[i]);
    if (generated) return generated[i];
    return mode !== "recent" || q.recent.get(r.id) === r.url;
  });
  const reviewing = mode === "hosts";
  const origins = reviewing
    ? [...q.pending.keys()]
    : target.map((r) => pattern(r.url)).filter((x): x is string => !!x);
  const dialog = document.createElement("dialog");
  dialog.id = "imageConsent";
  dialog.innerHTML =
    "<h3>Layer " +
    (q.l + 1) +
    " · " +
    (reviewing
      ? "Review additional image hosts"
      : origins.length +
        " eligible · " +
        (target.length - origins.length) +
        " excluded") +
    "</h3><p>Downloading preview images contacts bookmarked sites and approved image hosts and may reveal your IP address and the pages you saved. Images use storage on this device (combined limit: " +
    cache.format(limit) +
    ", shared by both layers). Some sites have no preview. You can cancel or clear the cache at any time. Sent requests cannot be recalled.</p>" +
    (q.l
      ? "<p>This contacts approved websites on confirmation and keeps encrypted thumbnails on this device after locking or restarting. Website operators may see requests. Chrome permissions and network records may reveal domains. You can turn this off and clear private images at any time.</p>"
      : "") +
    '<label><input type="checkbox" id="automatic"> Automatically retrieve new HTML imports on approved sites in this layer</label><p>Uncheck sites to exclude them. Removing sites resets this layer’s thumbnails.</p><button id="selectSites">Select all eligible</button><div></div><button id="decline">Cancel</button><button id="approve" class="primary">Download previews</button>';
  const inputs = Array.from(new Set(origins), (o) => {
    const label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "checkbox";
    input.value = o;
    input.checked =
      !reviewing && (!scope.origins.length || scope.origins.includes(o));
    label.className = "switch";
    label.append(input, o);
    dialog.querySelector("div")!.append(label);
    return input;
  });
  document.querySelector("main")!.append(dialog);
  dialog.showModal();
  $("automatic")!.checked = scope.auto;
  $("selectSites")!.onclick = () => inputs.forEach((i) => (i.checked = true));
  dialog.onclose = () => dialog.remove();
  $("decline")!.onclick = () => dialog.close();
  $("approve")!.disabled = !inputs.length;
  action("approve", async () => {
    const approved = inputs.filter((i) => i.checked).map((i) => i.value);
    guard();
    const auto = $("automatic")!.checked;
    dialog.close();
    let job = q.stop,
      granted = false;
    try {
      if (
        !approved.length ||
        !(await chrome.permissions.request({ origins: approved }))
      ) {
        guard();
        q.report("Permission declined.");
        return;
      }
      granted = true;
      await q.importing;
      guard();
      const unused = await cache.consent(
        k,
        reviewing
          ? scope.origins
          : mode === "all"
            ? approved
            : [...new Set([...scope.origins, ...approved])],
        guard,
        auto,
        reviewing ? [...new Set([...scope.hosts, ...approved])] : scope.hosts,
        scope.revision,
      );
      guard();
      q.cancel();
      job = q.stop;
      notify(q.l);
      void cache.releaseGrants(unused).catch(() => {});
      await q.start(true, mode, approved, resumed);
    } catch {
      if (granted)
        void cache
          .grantTokens(approved)
          .then(cache.releaseGrants)
          .catch(() => {});
      if (q.session && q.stop === job)
        q.report("Download stopped. Refresh to retry.");
    }
  });
}
export function imageSettings(panel: HTMLElement, unlock: () => Promise<void>) {
  panel.insertAdjacentHTML(
    "beforeend",
    `<section id="imageSettings"><h3>Bookmark preview images</h3>
 <label>Preview source<select id="previewSource"><option value="website">Prefer website images</option><option value="artwork">Generated artwork only</option></select></label>
 <small>Artwork-only hides cached images and pauses automatic retrieval. Manual recovery is available when you switch back.</small><label class="switch"><input id="textOnly" type="checkbox">Text-only cards</label>
 <small id="usage"></small><label>Combined image cache limit</label><div class="amount"><input aria-label="Cache size" id="amount" inputmode="decimal"><select aria-label="Units" id="unit"><option>MB</option><option>GB</option></select></div>
 <small>Chrome limits how much storage this extension can use. Your cache limit is a maximum, not reserved space. Available space varies by device and is shared with other LockMarks data. Chrome may clear stored data. Keep an encrypted backup of your private bookmarks.</small>
 <p>Reducing the limit may remove older images.</p><button id="applyLimit">Apply</button><button id="resetLimit">Reset to 100 MB</button><div id="warning"></div><div role="alert" id="imageError"></div>
 ${queues
   .map(({ l, session, recent }) =>
     !session
       ? '<h3>Layer 2</h3><button id="unlockImages">Unlock Private</button>'
       : `<h3>Layer ${l + 1}</h3><label class="switch"><input id="cache${l}" type="checkbox"> Manual site permissions for Layer ${l + 1}</label>
 <label><input type="checkbox" id="auto${l}"> Automatically recover website pictures for this layer</label><small>Grants browser access to all HTTP and HTTPS sites. Visits eligible bookmarks and image hosts while this layer is open. Sites see your IP and requested URLs. HTTP is unencrypted. Turning off keeps cached pictures.</small><button id="revoke${l}">Revoke website access for both layers</button>
 <select aria-label="Layer ${l + 1} preview scope" id="batch${l}">${recent.size ? '<option value="recent">This import</option>' : ""}<option value="missing">All missing</option><option value="generated">Retry generated cards</option><option value="all">Refresh all</option></select><button id="refresh${l}">Review sites</button><button id="retry${l}">Retry failed</button><button hidden id="hosts${l}"></button><button id="pause${l}">Pause</button><button hidden id="resume${l}">Resume missing images</button><button id="stop${l}">Cancel downloads</button><button id="clear${l}">${l ? "Clear stored images" : "Clear cache"}</button><div role="status" id="progress${l}"></div><small id="coverage${l}"></small><details><summary>Bookmarks without a genuine picture</summary><small>Current session only. Retry network errors later. For scan limits increase HTML size. HTTP errors come from the site. Hidden redirects require a direct bookmark URL.</small><div style="white-space:pre-wrap;overflow-wrap:anywhere" id="reasons${l}"></div></details>`,
   )
   .join("")}</section>`,
  );
  const textOnly = $("textOnly")!;
  textOnly.checked = localStorage.getItem("textOnly") === "true";
  textOnly.onchange = () => {
    localStorage.setItem("textOnly", String(textOnly.checked));
    syncDisplay();
    redraw();
  };
  scanSettings($("imageSettings")!);
  const source = $(previewSource)!;
  source.value = artworkOnly() ? "artwork" : "website";
  source.onchange = () => {
    localStorage.setItem(previewSource, source.value);
    syncDisplay();
    redraw();
  };
  if ($("unlockImages")) action("unlockImages", unlock);
  for (const id of ["applyLimit", "resetLimit"])
    action(id, async () => {
      let n = cache.defaultLimit;
      try {
        if (id === "applyLimit")
          n = cache.budget($("amount")!.value, $("unit")!.value);
      } catch (e) {
        say("imageError", (e as Error).message);
        return;
      }
      await cache.setLimit(n);
      say("imageError", "");
      if ($("imageSettings")) $("imageSettings")!.dataset.limit = "";
      notify();
    });
  for (const q of queues)
    if (q.session) {
      const l = q.l;
      async function clear(disable: boolean) {
        q.guard()();
        if (
          !confirm(
            "Clear Layer " +
              (l + 1) +
              " stored images" +
              " and stop automatic retrieval" +
              "? Bookmarks stay unchanged. Browser history and external copies may remain.",
          )
        )
          return;
        q.cancel();
        notify(l);
        try {
          const unused = await cache.clearLayer(l, disable, q.guard());
          q.reasons.clear();
          if (disable) {
            q.activeOrigins = [];
            q.fresh.clear();
            q.running.clear();
            q.pending.clear();
            q.failed.clear();
          }
          notify(l);
          await cache.releaseGrants(unused);
          if (q.session)
            q.report("Images cleared." + (disable ? " Retrieval off." : ""));
        } catch {
          if (q.session) q.report("Could not complete clearing. Retry Clear.");
        }
      }
      action("cache" + l, () =>
        !$("cache" + l)!.checked ? clear(true) : configure(q),
      );
      action("clear" + l, () => clear(false));
      const toggle = $("auto" + l)!;
      toggle.onchange = async () => {
        const enabled = toggle.checked;
        if (!enabled) {
          q.cancel();
          notify(l);
        }
        let guard = q.guard();
        toggle.disabled = true;
        try {
          if (
            enabled &&
            !(await chrome.permissions.contains(broadAccess)) &&
            !(await chrome.permissions.request(broadAccess))
          ) {
            q.report("Browser permission declined.");
            return;
          }
          if (enabled) {
            // Don't invalidate the import's local icon writes while enabling
            // publisher access. Opt-out, unlike opt-in, must abort immediately.
            await q.importing;
            guard();
            q.cancel();
            notify(l);
            guard = q.guard();
          }
          await cache.automatic(l, enabled, enabled ? guard : () => {});
          guard();
          q.report(
            enabled
              ? "Automatic recovery enabled"
              : "Automatic recovery off. Cached images retained.",
          );
          if (enabled) void q.start(false).catch(() => {});
        } catch {
          q.report("Recovery setting failed. Check browser access.");
        } finally {
          toggle.disabled = false;
          void meter();
        }
      };
      action("revoke" + l, async () => {
        for (const layer of queues) {
          layer.cancel();
          notify(layer.l);
          await cache.automatic(layer.l, false, () => {});
        }
        const { origins = [] } = await chrome.permissions.getAll();
        if (origins.length) await chrome.permissions.remove({ origins });
        await meter();
      });
      action("refresh" + l, () => configure(q, $("batch" + l)!.value));
      action("retry" + l, async () => {
        if (artworkOnly())
          q.report("Choose Prefer website images to recover previews.");
        else await q.start(true, "retry");
      });
      action("hosts" + l, () => configure(q, "hosts"));
      action("resume" + l, () => configure(q, "resume"));
      for (const stop of [false, true])
        action((stop ? "stop" : "pause") + l, async () => {
          q.cancel();
          q.running.clear();
          if (stop) q.pending.clear();
          const guard = q.guard();
          await cache.stopBatch(l, stop, guard);
          guard();
          q.report(
            stop
              ? "Downloads canceled."
              : "Paused. Review sites to resume missing images.",
          );
          notify(l);
        });
    }
  void meter();
}

function redraw() {
  if ($("textOnly"))
    $("textOnly")!.checked = localStorage.getItem("textOnly") === "true";
  if ($(previewSource))
    $(previewSource)!.value = artworkOnly() ? "artwork" : "website";
  if (current) thumbnail(current.p, current.box);
}
window.addEventListener("storage", (e) => {
  if (e.key === "textOnly" || e.key === previewSource || e.key === null)
    syncDisplay();
  redraw();
});

function syncDisplay() {
  for (const q of queues)
    if (q.session) {
      q.cancel();
      if (!paused()) void q.start(false).catch(() => {});
    }
}
window.addEventListener("storage", (e) => {
  if (e.key === previewSource || e.key === "textOnly") syncDisplay();
});
