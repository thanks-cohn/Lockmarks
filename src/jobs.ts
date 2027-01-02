// Only hold request permits while the response is being consumed. Neither
// scheduling nor publisher I/O holds the vault or IndexedDB transaction lock.
export async function limited<T>(
  site: string,
  signal: AbortSignal,
  task: () => Promise<T>,
) {
  if (!globalThis.navigator?.locks) return task();
  const name = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(site)),
    ),
  ).join("-");
  return navigator.locks.request("publisher-" + name, { signal }, async () => {
    for (let slot = 0; slot < 4; slot++) {
      const result = await navigator.locks.request(
        "publisher-slot-" + slot,
        { ifAvailable: true },
        async (lock) => {
          if (lock) {
            signal.throwIfAborted();
            return { value: await task() };
          }
        },
      );
      if (result) return result.value;
    }
    return navigator.locks.request("publisher-slot-0", { signal }, task);
  });
}
export function retryDelay(response: Response | undefined, attempt: number) {
  if (
    attempt >= 2 ||
    (response && response.status !== 429 && response.status < 500)
  )
    return;
  const raw = response?.headers.get("retry-after");
  const ms = raw
    ? /^\d+$/.test(raw)
      ? Number(raw) * 1000
      : Date.parse(raw) - Date.now()
    : 0;
  if (ms > 4000) return;
  return Math.max(250 * 2 ** attempt, Number.isFinite(ms) ? ms : 0);
}
export function delay(ms: number, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    function stop() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", stop, { once: true });
  });
}
