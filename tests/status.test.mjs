import test from 'node:test';
import assert from 'node:assert/strict';
import { interpret, createPoller, statusUrl, REFRESH_MS, MAX_WAIT_MS } from '../src/scripts/status-core.js';

const online = { online: true, retrieved_at: 1000, expires_at: 61000, version: { name_clean: 'Paper 26.3' }, players: { online: 3, max: 20 }, motd: { clean: 'Pesto' } };
const ok = (body) => async () => ({ ok: true, json: async () => body });

function harness(fetchImpl, { cached = null } = {}) {
  let clock = 1000, id = 0, store = cached;
  const timers = new Map(), seen = [];
  let calls = 0;
  const p = createPoller({
    url: 'x', fetchImpl: (...a) => { calls++; return fetchImpl(...a); }, now: () => clock,
    setTimer: (f, ms) => (timers.set(++id, { f, ms }), id), clearTimer: (t) => timers.delete(t),
    cache: { get: () => store, set: (v) => (store = v) }, onChange: (s) => seen.push(s),
  });
  return { p, seen, timers, calls: () => calls, tick: (ms) => (clock += ms), delays: () => [...timers.values()].map((t) => t.ms) };
}

test('builds the API address from the configured status host', () => {
  assert.equal(statusUrl('pestosmp.aternos.me'), 'https://api.mcstatus.io/v2/status/java/pestosmp.aternos.me?timeout=5');
});
test('reads the fields of an online answer', () => {
  assert.deepEqual(interpret(online), { state: 'online', checkedAt: 1000, online: 3, max: 20, version: 'Paper 26.3', motd: 'Pesto' });
});
test('offline answer is offline', () => assert.equal(interpret({ online: false }).state, 'offline'));
test('Aternos placeholder counts as offline', () => {
  assert.equal(interpret({ online: true, version: { name_clean: '● Offline' }, players: { online: 0, max: 0 } }).state, 'offline');
});
test('missing optional fields stay empty', () => {
  const r = interpret({ online: true });
  assert.deepEqual([r.online, r.max, r.version, r.motd], [null, null, null, null]);
});
test('garbage is not treated as offline', () => {
  for (const b of [null, {}, { online: 'false' }, 'nope', []]) assert.equal(interpret(b), null);
});
for (const [name, f] of [
  ['network error', async () => { throw new TypeError('Failed to fetch'); }],
  ['HTTP 500', async () => ({ ok: false, status: 500 })],
  ['bad JSON', async () => ({ ok: true, json: async () => { throw new SyntaxError(); } })],
  ['wrong shape', ok({ error: 'x' })],
]) test(`${name} means unavailable`, async () => {
  const h = harness(f);
  await h.p.start();
  assert.deepEqual(h.seen.map((s) => s.state), ['loading', 'unavailable']);
  assert.deepEqual(h.delays(), [REFRESH_MS]);
});
test('a request that hangs is aborted', async () => {
  const h = harness((url, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('aborted')))));
  const done = h.p.start();
  [...h.timers.values()][0].f(); // fire the timeout
  await done;
  assert.equal(h.seen.at(-1).state, 'unavailable');
});
test('no overlapping requests, one timer, 60 s refresh', async () => {
  const h = harness(ok(online));
  const a = h.p.start(), b = h.p.refresh(), c = h.p.refresh();
  assert.equal(b, c);
  await a;
  assert.equal(h.calls(), 1);
  assert.deepEqual(h.delays(), [REFRESH_MS]);
});
test('keeps the last successful answer when the API then fails', async () => {
  let fail = false;
  const h = harness(async () => { if (fail) throw new Error('down'); return { ok: true, json: async () => online }; });
  await h.p.start();
  fail = true; await h.p.refresh();
  assert.equal(h.seen.at(-1).state, 'unavailable');
  assert.equal(h.seen.at(-1).last.result.online, 3);
});
test('backs off on repeated failures and honours Retry-After', async () => {
  const h = harness(async () => { throw new Error('x'); });
  await h.p.start(); await h.p.refresh(); assert.deepEqual(h.delays(), [REFRESH_MS * 2]);
  await h.p.refresh(); await h.p.refresh(); await h.p.refresh(); assert.deepEqual(h.delays(), [MAX_WAIT_MS]);
  const r = harness(async () => ({ ok: false, status: 429, headers: { get: () => '200' } }));
  await r.p.start(); assert.deepEqual(r.delays(), [200_000]);
});
test('a fresh cached answer avoids a new request', () => {
  const h = harness(ok(online), { cached: { result: interpret(online), receivedAt: 900, nextAt: 31000 } });
  h.p.start();
  assert.equal(h.calls(), 0);
  assert.equal(h.seen[0].state, 'online');
  assert.deepEqual(h.delays(), [30000]);
});
test('pause and stop clear the timer, resume catches up', async () => {
  const h = harness(ok(online));
  await h.p.start();
  h.p.pause(); assert.equal(h.timers.size, 0);
  h.tick(120_000); h.p.resume(); assert.equal(h.calls(), 2);
  h.p.stop(); await new Promise((r) => setImmediate(r)); assert.equal(h.timers.size, 0);
});
