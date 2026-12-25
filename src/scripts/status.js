import { createPoller, statusUrl } from './status-core.js';

const root = document.querySelector('[data-status]');
if (root) {
  const address = root.dataset.status;
  const key = `pesto-status:${address}`;
  const cache = {
    get() { try { const v = JSON.parse(sessionStorage.getItem(key)); return v?.result?.state ? v : null; } catch { return null; } },
    set(v) { try { sessionStorage.setItem(key, JSON.stringify(v)); } catch {} },
  };
  const el = (name) => root.querySelector(`[data-s="${name}"]`);
  const put = (name, value) => { const node = el(name); if (node.textContent !== value) node.textContent = value; };
  const show = (name, on) => (el(name).hidden = !on);
  const words = { loading: 'Checking', online: 'Online', offline: 'Offline', unavailable: 'Status unavailable' };
  const time = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const render = ({ state, result, last }) => {
    root.dataset.state = state;
    put('word', words[state]);
    const on = state === 'online';
    show('players', on && result.online !== null && result.max !== null);
    if (on) { put('online', String(result.online ?? '')); put('max', String(result.max ?? '')); }
    const filled = on && result.max ? Math.round((Math.min(result.online, result.max) / result.max) * 20) : 0;
    el('slots').querySelectorAll('i').forEach((b, i) => b.classList.toggle('full', i < Math.max(filled, on && result.online > 0 ? 1 : 0)));
    show('motdrow', on && Boolean(result.motd));
    if (on && result.motd) put('motd', result.motd);
    show('versionrow', on && Boolean(result.version));
    if (on && result.version) put('version', result.version);
    put('note', {
      loading: 'Asking the server…',
      online: 'The server is up. Jump in.',
      offline: 'The server is not running right now.',
      unavailable: 'The status service could not be reached, so we cannot tell whether the server is up.',
    }[state]);
    let checked = 'Not yet';
    if (last) {
      checked = time(last.result.checkedAt);
      if (state !== 'online' && state !== 'offline') checked += ` (server was ${last.result.state} then)`;
    }
    put('checked', checked);
  };

  const poller = createPoller({ url: statusUrl(address), onChange: render, cache });
  if (!document.hidden) poller.start();
  else document.addEventListener('visibilitychange', () => poller.start(), { once: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? poller.pause() : poller.resume()));
  addEventListener('pagehide', () => poller.pause());
  addEventListener('pageshow', (e) => e.persisted && poller.resume());
}
