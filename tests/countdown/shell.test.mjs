// Run the real shell module with only the platform events and geometry faked.
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';

let id = 0;
class Element extends EventTarget {
  style = {setProperty(k, v) { this[k] = v; }};
  classList = new Set();
  constructor() {
    super();
    this.classList.remove = this.classList.delete;
    this.options = [];
  }
  getBoundingClientRect() { return {width:this.w || 0, height:this.h || 0}; }
  focus() { this.focused = true; }
  setAttribute(key, value) { this[key] = value; }
}

async function fixture({unsupported = false, optional = true} = {}) {
  const items = new Map();
  const get = key => {
    if (!optional && key === 'expand') return null;
    if (!items.has(key)) items.set(key, new Element());
    return items.get(key);
  };
  const normal = 'width=device-width, viewport-fit=contain';
  const meta = get('viewport'), theme = get('theme');
  meta.content = normal;
  theme.content = '#101114';
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), {
    documentElement:get('root'), getElementById:get, fullscreenEnabled:!unsupported,
    querySelector: selector => selector.includes('viewport') ? meta : theme
  });
  const history = {state:null, pushState(v) { this.state = v; },
    back() { this.state = null; win.dispatchEvent(new Event('popstate')); }};
  const orientation = Object.assign(new EventTarget(), {angle:0});
  Object.assign(globalThis, {document:doc, window:win, history, innerHeight:800, innerWidth:390,
    screen:{width:390, height:844, orientation}, isSecureContext:false, matchMedia:() => ({matches:false}),
    getComputedStyle: () => ({getPropertyValue:() => '#090d11',
      paddingTop:'10px', paddingBottom:'12px', paddingLeft:'0px', paddingRight:'0px'})});
  get('bounds').offsetHeight = 800;
  get('edge').value = 'auto';
  get('orientation').value = 'auto';
  const app = get('app'), button = get('expand');
  const calls = [];
  app.clientWidth = 390;
  app.clientHeight = 844;
  const change = el => { doc.fullscreenElement = el; doc.dispatchEvent(new Event('fullscreenchange')); };
  app.requestFullscreen = async opts => { calls.push(opts); change(app); };
  doc.exitFullscreen = async () => change(null);
  await import('../../countdown/shell.js?fixture=' + ++id);
  const done = () => {
    assert.equal(app.classList.has('full'), false);
    assert.equal(meta.content, normal);
    assert.equal(theme.content, '#101114');
    assert.equal(history.state, null);
    assert.equal(get('safe').style.inset, '10px 0px 12px 0px');
  };
  return {win, doc, app, button, meta, theme, calls, change, get, done};
}
test('entry is synchronous, requests hidden bars, and keeps the foreground safe on a flip', async () => {
  const f = await fixture();
  f.done();
  assert.deepEqual(f.calls, []);
  f.get('start').w = 31.1;
  f.get('orientation').value = 'landscape';
  const entering = f.button.onclick();
  assert.deepEqual(f.calls, [{navigationUI:'hide'}]);
  assert.match(f.meta.content, /viewport-fit=cover/);
  assert.equal(f.theme.content, '#090d11');
  assert.equal(f.get('safe').style.inset, '0px 0px 32px 0px');
  await entering;
  f.get('start').w = 0;
  f.get('end').w = 22.1;
  screen.orientation.angle = 180;
  screen.orientation.dispatchEvent(new Event('change'));
  assert.equal(f.get('safe').style.inset, '23px 0px 0px 0px');
  await f.button.onclick();
  f.done();
  assert.equal(f.button.focused, true);
});
test('system exit and Escape restore the normal view, theme and history', async () => {
  const f = await fixture();
  await f.button.onclick();
  f.change(null);
  await wait(140);
  f.done();
  assert.equal(f.button.focused, true);
  f.button.focused = false;
  await f.button.onclick();
  f.doc.dispatchEvent(Object.assign(new Event('keydown'), {key:'Escape'}));
  await wait(145);
  f.done();
  assert.equal(f.button.focused, true);
});
test('unsupported and rejected requests leave a working window with a Back path', async () => {
  for (const unsupported of [true, false]) {
    const f = await fixture({unsupported});
    f.app.requestFullscreen = () => Promise.reject(Error('denied'));
    await f.button.onclick();
    assert.equal(f.app.classList.has('full'), true);
    history.back();
    await wait(145);
    f.done();
  }
});
test('a late fullscreen grant cannot undo a cancellation', async () => {
  const f = await fixture();
  let grant;
  f.app.requestFullscreen = () => new Promise(resolve => { grant = () => { f.change(f.app); resolve(); }; });
  const pending = f.button.onclick();
  await f.button.onclick();
  grant();
  await pending;
  assert.equal(f.doc.fullscreenElement, null);
  f.done();
});
test('a rejected exit keeps the exit control available for another try', async () => {
  const f = await fixture();
  await f.button.onclick();
  const exit = f.doc.exitFullscreen;
  f.doc.exitFullscreen = async () => { throw Error('blocked'); };
  await f.button.onclick();
  assert.equal(f.app.classList.has('full'), true);
  assert.equal(f.button['aria-label'], 'Exit full screen');
  f.doc.exitFullscreen = exit;
  await f.button.onclick();
  f.done();
});
test('a stream of late resize events is bounded on return', async () => {
  const f = await fixture({unsupported:true});
  await f.button.onclick();
  const events = setInterval(() => f.win.dispatchEvent(new Event('resize')), 20);
  try {
    const leaving = f.button.onclick();
    await wait(155);
    assert.ok(f.app.classList.has('full'));
    await wait(315);
    f.done();
    await leaving;
  } finally { clearInterval(events); }
});
test('removing the expand button keeps the ordinary utility usable', async () => {
  const f = await fixture({optional:false});
  assert.equal(f.get('display-options').hidden, true);
  f.done();
});
test('fractional device pixels round all foreground edges inward', async () => {
  const f = await fixture({unsupported:true});
  f.win.devicePixelRatio = 2.625;
  Object.assign(f.get('start'), {w:11.1, h:29});
  Object.assign(f.get('end'), {w:8.2, h:3.7});
  await f.button.onclick();
  const insets = f.get('safe').style.inset.split(' ').map(parseFloat);
  assert.deepEqual(insets.map(n => n * 2.625), [77, 24, 11, 32]);
  await f.button.onclick();
});
