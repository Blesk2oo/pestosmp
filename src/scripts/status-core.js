/**
 * Server status logic without any DOM, so it can be tested with `npm test`.
 * States: online and offline come from a valid API answer. Anything else (network error,
 * timeout, HTTP error, unexpected body) is "unavailable", never "offline".
 */
export const REFRESH_MS = 60_000;
export const TIMEOUT_MS = 10_000;
export const MAX_WAIT_MS = 300_000;

export const statusUrl = (address) => `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(address)}?timeout=5`;

const count = (n) => (Number.isFinite(n) && n >= 0 ? n : null);
const text = (s) => (typeof s === 'string' && s.trim() ? s.trim() : null);

/** Returns a clean result, or null when the body cannot be trusted. */
export function interpret(body, now = Date.now()) {
  if (!body || typeof body.online !== 'boolean') return null;
  const checkedAt = Number.isFinite(body.retrieved_at) ? body.retrieved_at : now;
  const offline = { state: 'offline', checkedAt, online: null, max: null, version: null, motd: null };
  if (!body.online) return offline;
  const version = text(body.version?.name_clean);
  const max = count(body.players?.max);
  // A stopped Aternos server can still answer through Aternos' own proxy, with 0 slots and
  // a placeholder "version" such as "● Offline". That server is not joinable.
  if (max === 0 && /offline|starting|stopping|loading|preparing|queue/i.test(version ?? '')) return offline;
  return { state: 'online', checkedAt, online: count(body.players?.online), max, version, motd: text(body.motd?.clean) };
}

export function createPoller({ url, onChange, cache, fetchImpl = (...a) => fetch(...a), now = () => Date.now(), setTimer = (f, ms) => setTimeout(f, ms), clearTimer = (t) => clearTimeout(t), timeout = TIMEOUT_MS }) {
  let timer = null, inflight = null, controller = null, running = false, failures = 0, due = 0;
  let last = cache?.get() ?? null; // last successful answer: { result, receivedAt, nextAt }

  const schedule = (ms) => {
    clearTimer(timer); timer = null;
    due = now() + ms;
    if (running) timer = setTimer(() => { timer = null; refresh(); }, ms);
  };

  function refresh() {
    if (inflight) return inflight; // never two requests at once
    controller = new AbortController();
    const mine = controller;
    const limit = setTimer(() => mine.abort(), timeout);
    inflight = (async () => {
      let wait;
      try {
        const res = await fetchImpl(url, { signal: mine.signal, headers: { Accept: 'application/json' } });
        if (!res.ok) {
          const retry = Number(res.headers?.get?.('retry-after'));
          throw Object.assign(new Error(`HTTP ${res.status}`), { retry: retry > 0 ? retry * 1000 : 0 });
        }
        const body = await res.json();
        const result = interpret(body, now());
        if (!result) throw new Error('Unexpected response');
        failures = 0;
        // Do not ask again before the API's own cache expires. Capped in case the visitor's clock is wrong.
        wait = Math.min(MAX_WAIT_MS, Math.max(REFRESH_MS, (body.expires_at || 0) - now()));
        last = { result, receivedAt: now(), nextAt: now() + wait };
        cache?.set(last);
        onChange({ state: result.state, result, last });
      } catch (error) {
        if (mine.signal.aborted && !running) return; // stopped on purpose
        failures += 1;
        wait = Math.min(MAX_WAIT_MS, Math.max(error.retry || 0, REFRESH_MS * 2 ** (failures - 1)));
        onChange({ state: 'unavailable', result: null, last });
      } finally {
        clearTimer(limit);
        if (controller === mine) { inflight = null; controller = null; }
      }
      schedule(wait);
    })();
    return inflight;
  }

  return {
    refresh,
    start() {
      if (running) return inflight;
      running = true;
      // A fresh cached answer (same browser tab) is reused instead of asking again.
      const left = last ? last.nextAt - now() : 0;
      if (last && left > 0 && left <= MAX_WAIT_MS) { onChange({ state: last.result.state, result: last.result, last }); schedule(left); return null; }
      onChange({ state: 'loading', result: null, last });
      return refresh();
    },
    /** Stops the timer and cancels a request in progress. */
    stop() { running = false; clearTimer(timer); timer = null; controller?.abort(); controller = null; inflight = null; },
    /** Tab hidden: keep state, stop asking. */
    pause() { clearTimer(timer); timer = null; running = false; },
    resume() {
      if (running) return;
      running = true;
      if (inflight) return;
      const left = due - now();
      if (left > 0) schedule(left); else refresh();
    },
  };
}
