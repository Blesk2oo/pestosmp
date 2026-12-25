/**
 * Scroll storytelling. Every [data-scene] gets --p (0 to 1); CSS turns it into movement.
 *  pin:  desktop. The stage is sticky and --p follows the scroll through the tall section.
 *  flow: phones and small windows. Nothing is pinned; each [data-flow] block animates as it rises.
 *  none: reduced motion or no JavaScript. --p is unset and CSS shows the finished state.
 */
const root = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 340px) and (min-height: 480px)');
const wide = matchMedia('(min-width: 900px) and (min-height: 600px)');
const scenes = [...document.querySelectorAll('[data-scene]')];
const skip = document.querySelector('.skip-lists');
const state = new Map(); // element -> { now, to }
const near = new Set(scenes);
const clamp = (n) => Math.min(1, Math.max(0, n));
let mode = '', frame = 0, last = 0, fits = new Map();

const tracks = (scene) => (mode === 'flow' && scene.dataset.scene !== 'pass' ? [...scene.querySelectorAll('[data-flow]')] : [scene]);

// A scene whose text cannot fit one screen (long content, large fonts) is shown unpinned.
function measure() {
  for (const scene of scenes) {
    scene.classList.remove('loose');
    if (mode !== 'pin' || scene.dataset.scene === 'pass') continue;
    const stage = scene.querySelector('.stage-s');
    const parts = stage.querySelectorAll('.intro-copy, .craft-text, .craft-table, .forge-art, .forge-info, .comp-text h2, .beats-s, .reveal-info, .portal-info');
    const tall = [...parts].some((el) => el.offsetHeight > innerHeight - 80);
    scene.classList.toggle('loose', tall);
  }
}

function target(el) {
  const r = el.getBoundingClientRect(), vh = innerHeight;
  const scene = el.closest('[data-scene]');
  if (scene.dataset.scene === 'pass') return clamp((vh - r.top) / (vh + r.height));
  if (mode === 'pin' && !scene.classList.contains('loose')) return clamp(-r.top / Math.max(1, r.height - vh));
  if (scene.classList.contains('loose')) return 1;
  if (scene.hasAttribute('data-intro')) return 0;
  // flow: starts as the block enters, done when its middle is a little below the screen middle
  return clamp((vh * 0.92 - r.top) / Math.max(1, Math.min(r.height, vh) * 0.5 + vh * 0.32));
}

function tick(time) {
  frame = 0;
  const ease = 1 - Math.exp(-Math.min(64, time - last || 16) / 70);
  last = time;
  let again = false;
  // Reduced motion and very small windows: never set --p, so everything shows its finished state.
  if (mode !== 'none') for (const scene of near) for (const el of tracks(scene)) {
    const s = state.get(el) ?? { now: null };
    s.to = target(el);
    // Follow the scroll with a little weight; snap on first paint and on long jumps.
    s.now = s.now === null || Math.abs(s.to - s.now) > 0.35 ? s.to : s.now + (s.to - s.now) * ease;
    if (Math.abs(s.to - s.now) < 0.0015) s.now = s.to; else again = true;
    const value = s.now.toFixed(4);
    if (s.value !== value) el.style.setProperty('--p', (s.value = value));
    state.set(el, s);
    // Faded-out intro buttons must not catch clicks.
    if (el.hasAttribute('data-intro')) el.classList.toggle('gone', mode === 'pin' && s.now > 0.36);
  }
  if (skip) {
    const first = document.querySelector('.story').getBoundingClientRect();
    skip.hidden = !(first.top < -innerHeight * 0.8 && first.bottom > innerHeight * 1.2);
  }
  if (again) queue();
}
const queue = () => { frame ||= requestAnimationFrame(tick); };

function setMode() {
  mode = motion.matches ? (wide.matches ? 'pin' : 'flow') : 'none';
  if (mode === 'none') delete root.dataset.story; else root.dataset.story = mode;
  // Clear every element, including ones settled off screen.
  for (const el of document.querySelectorAll('[data-scene], [data-flow]')) { el.style.removeProperty('--p'); el.classList.remove('gone'); }
  state.clear();
  measure();
  queue();
}

// Only work on scenes close to the screen, and freeze looping animations elsewhere.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    e.target.classList.toggle('away', !e.isIntersecting);
    if (e.isIntersecting) near.add(e.target);
    else {
      // settle it at its start or end before letting go
      for (const el of tracks(e.target)) if (mode !== 'none') { const p = target(el).toFixed(4); el.style.setProperty('--p', p); state.delete(el); }
      near.delete(e.target);
    }
  }
  queue();
}, { rootMargin: '25% 0px' });
scenes.forEach((s) => io.observe(s));

motion.addEventListener('change', setMode);
wide.addEventListener('change', setMode);
let resize;
addEventListener('resize', () => { clearTimeout(resize); resize = setTimeout(() => { measure(); queue(); }, 150); queue(); });
addEventListener('scroll', queue, { passive: true });
document.fonts?.ready.then(() => { measure(); queue(); });
setMode();
