import {displayBox, normalBox} from './geometry.js';
import {firstTaps} from './taps.js';
import {prepareOffline} from './offline.js';

const get = id => document.getElementById(id);
const app = get('app'), plane = get('plane'), safe = get('safe');
const expand = get('expand'), options = get('options');
const viewport = document.querySelector('meta[name="viewport"]');
const theme = document.querySelector('meta[name="theme-color"]');
const ordinary = viewport.content, colour = theme.content;
const scope = new URL('./', import.meta.url);
const prefKey = 'useful:' + scope.pathname + ':display';
const angle = () => screen.orientation?.angle ?? window.orientation ?? 0;
const fields = ['orientation', 'edge', 'depth'];
let active = false, leaving = false, native = false, ticket = 0;
let saved, timer, finish;

firstTaps(document);
get('settings').onclick = () => options.showModal();
get('close').onclick = () => options.close();
get('install').hidden = navigator.standalone === true ||
  ['standalone', 'fullscreen', 'minimal-ui'].some(mode => matchMedia('(display-mode: ' + mode + ')').matches);

function preferences() {
  return {orientation: get('orientation').value, edge: get('edge').value,
    depth: Math.max(0, Math.min(96, Math.round(Number(get('depth').value) || 0)))};
}

if (expand) {
  try {
    const saved = JSON.parse(localStorage.getItem(prefKey));
    for (const id of fields) {
      const control = get(id);
      if (id === 'depth' ? Number.isFinite(saved?.depth) :
          Array.from(control.options).some(o => o.value === saved?.[id])) control.value = saved[id];
    }
  } catch { /* Storage is optional. */ }
  const showDepth = () => { get('minimum').hidden = get('edge').value === 'auto'; };
  showDepth();
  for (const id of fields) get(id).onchange = () => {
    showDepth();
    const prefs = preferences();
    get('depth').value = prefs.depth;
    try { localStorage.setItem(prefKey, JSON.stringify(prefs)); } catch {}
  };
  expand.onclick = () => active ? leave() : enter();
} else if (get('display-options')) {
  get('display-options').hidden = true;
}

function layout() {
  if (leaving) return;
  let box;
  if (active) {
    const a = get('start').getBoundingClientRect(), b = get('end').getBoundingClientRect();
    const prefs = preferences();
    box = displayBox(app.clientWidth, app.clientHeight, prefs.orientation,
      [a.height, b.width, b.height, a.width], angle(), prefs);
  } else {
    const bounds = get('bounds'), style = getComputedStyle(bounds), v = window.visualViewport;
    box = normalBox({
      width: innerWidth, height: innerHeight, screenWidth: screen.width, screenHeight: screen.height,
      small: bounds.offsetHeight, scale: v?.scale, visual: v?.height, angle: angle(),
      coarse: matchMedia('(pointer: coarse)').matches,
      editing: document.activeElement?.matches('input, textarea, [contenteditable="true"]'),
      insets: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat)
    }, saved);
    saved = box.saved;
    const [top, right, bottom, left] = box.insets;
    document.documentElement.style.setProperty('--room', box.height - 2 * Math.max(top, bottom) + 'px');
    document.documentElement.style.setProperty('--sides', 2 * Math.max(left, right) + 'px');
  }
  plane.style.width = box.width + 'px';
  plane.style.height = box.height + 'px';
  plane.style.transform = box.transform;
  // The CSS clip must fall inside the protected strip even at a fractional DPR.
  const ratio = window.devicePixelRatio || 1;
  safe.style.inset = box.insets.map(n => Math.ceil(n * ratio) / ratio + 'px').join(' ');
}

// Bar and viewport events can arrive in different frames. Only expose the
// restored normal view once both are quiet, with a hard stop for noisy devices.
function changed() {
  clearTimeout(timer);
  if (finish) timer = setTimeout(finish, 100);
  else if (active) layout();
  else timer = setTimeout(layout, 100);
}

function settle() {
  return new Promise(resolve => {
    const limit = setTimeout(done, 400);
    function done() {
      clearTimeout(limit);
      clearTimeout(timer);
      finish = null;
      resolve();
    }
    finish = done;
    changed();
  });
}

function label(name) {
  if (expand.dataset?.do === 'start') return;
  expand.title = name;
  expand.setAttribute('aria-label', name);
}

export async function enter() {
  if (active || leaving) return;
  const run = ++ticket;
  active = true;
  document.activeElement?.blur();
  app.classList.add('full');
  label('Exit full screen');
  viewport.content = ordinary.replace('viewport-fit=contain', 'viewport-fit=cover');
  theme.content = getComputedStyle(app).getPropertyValue('--display').trim();
  try { history.pushState({...history.state, usefulDisplay: true}, ''); } catch {}
  layout();
  if (!app.requestFullscreen || document.fullscreenEnabled === false ||
      matchMedia('(display-mode: fullscreen)').matches) return;
  try {
    await app.requestFullscreen({navigationUI: 'hide'});
    if (document.fullscreenElement !== app) return;
    if (!active || leaving) await document.exitFullscreen();
    else if (run === ticket) native = true;
  } catch { /* Keep the same controls in the available window. */ }
}

export async function leave(fromHistory = false) {
  if (!active || leaving) return;
  leaving = true;
  ++ticket;
  if (document.fullscreenElement === app) {
    try { await document.exitFullscreen(); } catch {}
    if (document.fullscreenElement === app) {
      leaving = false;
      native = true;
      return;
    }
  }
  active = native = false;
  app.dispatchEvent(new Event('countdown-stop'));
  viewport.content = ordinary;
  theme.content = colour;
  if (!fromHistory && history.state?.usefulDisplay) history.back();
  if (!document.hidden) await settle();
  leaving = false;
  app.classList.remove('full');
  app.dispatchEvent(new Event('countdown-home'));
  label('Full screen');
  layout();
  expand.focus({preventScroll: true});
}

document.addEventListener('fullscreenchange', () => {
  if (leaving) return;
  if (document.fullscreenElement === app) {
    if (!active) { document.exitFullscreen().catch(() => {}); return; }
    native = true;
  } else if (native) { leave(); return; }
  changed();
});
window.addEventListener('popstate', () => {
  if (active) leave(true);
  else if (history.state?.usefulDisplay) history.replaceState(null, '');
});
document.addEventListener('keydown', e => {
  if (active && e.key === 'Escape') { e.preventDefault(); leave(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) finish?.();
  else changed();
});
window.addEventListener('resize', changed);
window.visualViewport?.addEventListener('resize', changed);
if (screen.orientation?.addEventListener) screen.orientation.addEventListener('change', changed);
else window.addEventListener('orientationchange', changed);
if (window.ResizeObserver) {
  const observer = new ResizeObserver(changed);
  for (const node of [get('bounds'), get('start'), get('end'), app]) observer.observe(node);
}
if (history.state?.usefulDisplay) history.replaceState(null, '');
layout();
prepareOffline(scope, () => options.open && !active && !leaving);
