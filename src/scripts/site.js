const doc = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const live = $('#live');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const nativeTimeline = CSS.supports('animation-timeline: view()');
if (!nativeTimeline) doc.classList.add('no-timeline');

/* ---------- pinned motion only when the hero fits the screen (large text, short windows) ---------- */
const motionQuery = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 561px) and (min-width: 340px)');
const heroCopy = $('.hero-copy');
function fitMotion() {
  const fits = !heroCopy || heroCopy.offsetHeight <= innerHeight + 1;
  doc.classList.toggle('motion', motionQuery.matches && fits);
}
motionQuery.addEventListener('change', fitMotion);
addEventListener('resize', fitMotion);
if (heroCopy && 'ResizeObserver' in window) new ResizeObserver(() => { fitMotion(); queue(); }).observe(heroCopy);
fitMotion();

/* ---------- copy buttons ---------- */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const t = document.createElement('textarea');
  t.value = text; t.setAttribute('readonly', '');
  t.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
  document.body.appendChild(t);
  const back = document.activeElement;
  t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  t.remove(); back?.focus({ preventScroll: true });
  return ok;
}
$$('[data-copy]').forEach((btn) => {
  let timer;
  btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.copy);
    clearTimeout(timer);
    btn.classList.remove('done', 'fail');
    btn.classList.add(ok ? 'done' : 'fail');
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = ok ? 'Copied to clipboard' : 'Copy failed. Text to copy: ' + btn.dataset.copy; });
    timer = setTimeout(() => btn.classList.remove('done', 'fail'), 2200);
  });
});

/* ---------- navigation ---------- */
const nav = $('[data-nav]');
if (nav) {
  const toggle = $('.nav-toggle', nav);
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    doc.classList.toggle('lock', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $$('main, footer').forEach((el) => (el.inert = open));
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  // Any link in the header closes the menu, including the Discord button beside the toggle.
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  matchMedia('(min-width: 1041px)').addEventListener('change', (e) => e.matches && setMenu(false));
}

/* ---------- scroll: pinned sections, nav state, current section ---------- */
const pins = $$('[data-pin]');
const hearts = $('.hearts');
const heartsUI = hearts && {
  beats: $$('.beat', hearts), grid: $$('.hud-grid .heart', hearts),
  dots: $$('.hud-steps span', hearts), count: $('[data-count]', hearts), art: $('[data-art]', hearts), current: 0,
};
function setBeat(i) {
  if (i === heartsUI.current) return;
  heartsUI.current = i;
  const n = Number(heartsUI.dots[i].dataset.n);
  heartsUI.beats.forEach((b, k) => b.classList.toggle('is-on', k === i));
  heartsUI.dots.forEach((b, k) => b.classList.toggle('is-on', k === i));
  heartsUI.grid.forEach((h, k) => {
    h.classList.toggle('full', k < n);
    h.classList.toggle('crafted', i === 3 && k >= 7 && k < n);
  });
  heartsUI.count.textContent = n;
}

const ruleLinks = $$('[data-rulelink]');
const ruleBlocks = ruleLinks.map((a) => $(a.hash));
const mark = (links, i) => links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));

let queued = false;
function update() {
  queued = false;
  const vh = innerHeight;
  nav?.classList.toggle('solid', scrollY > 24);
  pins.forEach((el) => {
    const stage = el.firstElementChild;
    const range = el.offsetHeight - stage.offsetHeight;
    const p = range > 4 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / range)) : 0;
    el.style.setProperty('--p', p.toFixed(4));
    if (el === hearts && range > 4) setBeat(Math.min(heartsUI.beats.length - 1, Math.floor(p * heartsUI.beats.length)));
  });
  if (!nativeTimeline && !reduce.matches) {
    $$('[data-par], [data-words]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      el.style.setProperty('--v', Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))).toFixed(4));
    });
  }
  if (ruleBlocks.length) {
    let r = 0;
    ruleBlocks.forEach((b, k) => { if (b.getBoundingClientRect().top <= vh * 0.35) r = k; });
    mark(ruleLinks, r);
  }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
addEventListener('load', queue);
update();

/* Hearts steps can also be chosen by scrolling only; keep the list readable for screen readers. */

/* ---------- reveal on enter ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
} else $$('.reveal').forEach((el) => el.classList.add('in'));

/* ---------- joining tutorial ---------- */
const panels = $$('.join .panel');
const tabs = $$('.edition [role="tab"]');
function selectTab(i, focus) {
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p, k) => (p.hidden = k !== i));
  if (focus) tabs[i].focus();
  queueSteps(); queue();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(i));
  t.addEventListener('keydown', (e) => {
    const n = tabs.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); selectTab(to, true); }
  });
});

const tours = panels.map((p) => ({ p, steps: $$('.step', p), frames: $$('.frame', p), dots: $$('.progress span', p), num: $('[data-stepnum]', p) }));
function updateSteps() {
  stepQueued = false;
  const line = innerHeight * 0.55;
  tours.forEach((t) => {
    if (t.p.hidden) return;
    let cur = 0;
    t.steps.forEach((s, k) => { if (s.getBoundingClientRect().top <= line) cur = k; });
    t.steps.forEach((s, k) => s.classList.toggle('is-on', k === cur));
    t.frames.forEach((f, k) => { f.classList.toggle('is-on', k === cur); f.classList.toggle('is-past', k < cur); });
    t.dots.forEach((d, k) => d.classList.toggle('is-on', k <= cur));
    t.num.textContent = cur + 1;
  });
}
let stepQueued = false;
function queueSteps() { if (!stepQueued) { stepQueued = true; requestAnimationFrame(updateSteps); } }
addEventListener('scroll', queueSteps, { passive: true });
addEventListener('resize', queueSteps);
if (tabs.length) selectTab(location.hash === '#panel-bedrock' ? 1 : 0);

/* ---------- FAQ ---------- */
$$('.qa button').forEach((b) => {
  b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    b.closest('.qa').classList.toggle('open', open);
  });
});

doc.classList.add('ready');

/* ---------- in-page links: never fly across the whole page ---------- */
addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const url = new URL(a.href);
  const to = url.pathname === location.pathname && url.hash.length > 1 && document.getElementById(url.hash.slice(1));
  if (!to) return;
  e.preventDefault();
  history.pushState(null, '', url.hash);
  // wait a frame so a closing mobile menu has released the scroll lock
  requestAnimationFrame(() => {
    const top = to.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(doc).scrollPaddingTop);
    const dir = Math.sign(top - scrollY), near = innerHeight * 0.6;
    if (!reduce.matches && Math.abs(top - scrollY) > near) scrollTo({ top: top - dir * near, behavior: 'instant' });
    scrollTo({ top, behavior: reduce.matches ? 'instant' : 'smooth' });
    to.focus({ preventScroll: true });
  });
});
// arriving from another page: re-align once layout has settled
addEventListener('load', () => location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
