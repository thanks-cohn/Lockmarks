import { collector } from "./metadata.ts";
const key = "scanBudget";
export function settings(raw = globalThis.localStorage?.getItem(key)) {
  try {
    const v = JSON.parse(raw || "null");
    if (
      typeof v?.on === "boolean" &&
      Number.isInteger(v.kb) &&
      v.kb >= 513 &&
      v.kb <= 8000
    )
      return { on: Boolean(v.on), kb: Number(v.kb) };
  } catch {
    /* Fall through to the upgrade default. */
  }
  return { on: false, kb: 2000 };
}
export function scanSettings(root: HTMLElement) {
  root.insertAdjacentHTML(
    "beforeend",
    `<fieldset><legend>Scan larger pages</legend>
  <label class="switch"><input type="checkbox" role="switch" id="scanOn">Scan larger pages</label>
  <label>HTML per page (decimal KB)<input type="number" id="scanKB" min="513" max="8000" list="scanOptions"></label>
  <datalist id="scanOptions">${[1000, 2000, 4000, 8000].map((n) => '<option value="' + n + '">' + n / 1000 + " MB</option>").join("")}</datalist>
  <small>Only this much HTML is scanned per page, even on larger sites. Higher limits can use more bandwidth. Review sites to retry. This grants no access.</small>
  <button id="scanReset">Reset scan limit</button><output id="scanValue" aria-live="polite"></output></fieldset>`,
  );
  const on = root.querySelector<HTMLInputElement>("#scanOn")!,
    kb = root.querySelector<HTMLInputElement>("#scanKB")!,
    out = root.querySelector("output#scanValue")!;
  function render() {
    const s = settings();
    on.checked = s.on;
    kb.disabled = !s.on;
    kb.value = String(s.kb);
    out.textContent = (s.on ? "On · " + s.kb : "Off · 512") + " KB per page";
  }
  function save(enabled: boolean, n: number) {
    if (!Number.isInteger(n) || n < 513 || n > 8000) {
      out.textContent = "Enter a whole number from 513 to 8000.";
      return;
    }
    localStorage.setItem(key, JSON.stringify({ on: enabled, kb: n }));
    render();
  }
  on.onchange = () => save(on.checked, settings().kb);
  kb.onchange = () => save(on.checked, kb.valueAsNumber);
  root.querySelector<HTMLButtonElement>("#scanReset")!.onclick = () =>
    save(false, 2000);
  on.addEventListener("sync-budget", render);
  render();
}
export function budget() {
  const s = settings();
  return (s.on ? s.kb : 512) * 1000;
}
// One bounded chunk at a time. Never trust Content-Length for decoded HTML.
export async function scan(
  body: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  limit = budget,
  lookBeyondHead = false,
) {
  const reader = body.getReader(),
    decoder = new TextDecoder();
  const worker =
    typeof Worker === "undefined" ? undefined : new Worker("scanner.js");
  const local = worker ? undefined : collector(lookBeyondHead);
  type Result = ReturnType<ReturnType<typeof collector>>;
  let result: Result = { candidates: [], stop: false },
    used = 0,
    cap = limit();
  const abort = () => {
    void reader.cancel().catch(() => {});
    worker?.terminate();
  };
  signal.addEventListener("abort", abort);
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) return { ...result, used, limited: false };
      for (let i = 0; i < value.length;) {
        signal.throwIfAborted();
        cap = Math.min(cap, limit());
        if (used >= cap) return { ...result, used, limited: true };
        const part = value.subarray(i, i + Math.min(32768, cap - used));
        used += part.length;
        i += part.length;
        const text = decoder.decode(part, { stream: true });
        if (worker)
          result = await new Promise<Result>((resolve, reject) => {
            const stop = () => reject(signal.reason);
            signal.addEventListener("abort", stop, { once: true });
            worker.onmessage = (e) => {
              signal.removeEventListener("abort", stop);
              resolve(e.data);
            };
            worker.onerror = () => reject(Error("Scan failed"));
            worker.postMessage({ text, lookBeyondHead });
          });
        else result = local!(text);
        if (used > limit())
          return { candidates: [], stop: false, used, limited: true };
        if (result.stop || used >= cap)
          return { ...result, used, limited: !result.stop };
      }
    }
  } finally {
    signal.removeEventListener("abort", abort);
    abort();
  }
}

if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null)
      document
        .querySelector("#scanOn")
        ?.dispatchEvent(new Event("sync-budget"));
  });
