import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareInstall} from '../../countdown/install.js';

function setup(nav = {}, mode = 'browser') {
  const win = new EventTarget();
  win.matchMedia = query => ({matches:query === '(display-mode: '+mode+')'});
  const elements = {};
  const get = id => elements[id] ??= {
    hidden: id !== 'install-app', disabled:false,
    setAttribute(name,value) { this[name] = value; }
  };
  prepareInstall(win, nav, get);
  function offer(prompt, userChoice) {
    const e = Object.assign(new Event('beforeinstallprompt', {cancelable:true}), {prompt,userChoice});
    win.dispatchEvent(e);
    return e.defaultPrevented;
  }
  return {win, offer, button:get('install-app'), area:get('install'),
    help:get('install-help'), status:get('install-status')};
}

test('Settings exposes Install Countdown before update checks, with accessible manual steps', () => {
  const html = readFileSync(new URL('../../countdown/index.html',import.meta.url),'utf8');
  assert.match(html,/id="install-app"[^>]+aria-controls="install-help"[\s\S]+Install Countdown[\s\S]+id="install-help"[\s\S]+Add to Home Screen[\s\S]+id="check"/);
  const {area,button,help} = setup();
  assert.ok(!area.hidden && help.hidden);
  button.onclick();
  assert.equal(help.hidden,false);
  assert.equal(button['aria-expanded'],'true');
  button.onclick();
  assert.equal(help.hidden,true);
});

test('a late prompt is synchronous on tap, used once and cannot be double-triggered', async () => {
  const {offer,button,help} = setup();
  await button.onclick();
  let calls = 0;
  const result = Promise.withResolvers();
  assert.equal(offer(() => {calls++; return result.promise;}), true);
  assert.equal(calls,0);
  assert.equal(help.hidden,true);
  const pending = button.onclick();
  assert.equal(calls,1);
  assert.equal(button.disabled,true);
  await button.onclick();
  result.resolve({outcome:'dismissed'});
  await pending;
  assert.equal(button.disabled,false);
  await button.onclick();
  assert.equal(calls,1);
  assert.equal(help.hidden,false);
});

test('a replacement offer survives dismissal, and appinstalled wins over later callbacks', async () => {
  const {offer,win,button,status,help} = setup();
  const result = Promise.withResolvers();
  offer(() => undefined, result.promise);
  const first = button.onclick();
  offer(async () => ({outcome:'accepted'}));
  result.resolve({outcome:'dismissed'});
  await first;
  await button.onclick();
  assert.equal(status.textContent,'Installation requested.');
  win.dispatchEvent(new Event('appinstalled'));
  assert.equal(status.textContent,'Countdown installed.');
  assert.ok(button.hidden && help.hidden);
  assert.equal(offer(()=>{}),false);
});

test('failed prompts reveal manual steps and leave the control usable', async () => {
  const {offer,button,help} = setup();
  offer(() => {throw Error('expired');});
  await button.onclick();
  assert.ok(!help.hidden && !button.disabled);
});

test('direct browser installation handles success and rejection without a deferred event', async () => {
  for (const allowed of [false,true]) {
    const {button,help,status} = setup({async install() { if (!allowed) throw Error('unsupported'); }});
    await button.onclick();
    assert.equal(button.hidden,allowed);
    assert.equal(help.hidden,allowed);
    assert.equal(status.hidden,!allowed);
  }
});

test('installed display modes and iOS standalone never show the install offer', () => {
  for (const mode of ['standalone','minimal-ui','fullscreen'])
    assert.equal(setup({},mode).area.hidden,true);
  assert.equal(setup({standalone:true}).area.hidden,true);
});
