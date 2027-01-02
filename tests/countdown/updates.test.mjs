import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {prepareOffline} from '../../countdown/offline.js';

async function until(condition) {
  for (let n = 0; !condition() && n < 100; n++) await wait(5);
  assert.ok(condition());
}

async function ui({cached = true, offline = false, different = false} = {}) {
  let reloads = 0, open = true;
  const scope = new URL('https://example.test/my-tool/');
  const el = {};
  for (const id of ['ready','notice','settings','check','apply','version'])
    el[id] = {classList:{toggle() {}}, hidden:false, disabled:false};
  el.version.textContent = '1.0.0';
  const sw = new EventTarget();
  const worker = (version, ready) => ({version, ready, actions:[], postMessage(action, [port]) {
    this.actions.push(action);
    port.postMessage({ready:this.ready, version:this.version});
    port.close();
  }});
  const reg = {scope:scope.href, active:worker(different ? '0.9.0' : '1.0.0', cached),
    update:async () => { if (offline) throw Error('offline'); }};
  sw.register = async () => {
    if (offline) throw Error('no connection');
    return reg;
  };
  sw.getRegistration = async () => reg;
  Object.defineProperty(globalThis, 'navigator', {value:{serviceWorker:sw}, configurable:true});
  Object.assign(globalThis, {window:Object.assign(new EventTarget(), {isSecureContext:true}),
    document:{getElementById:id => el[id]}, location:{reload() { reloads++; }}});
  prepareOffline(scope, () => open);
  await until(() => !el.check.disabled);
  return {el, reg, reloads:() => reloads, leave() { open = false; },
    async stage() {
      reg.installing = worker('1.1.0', true);
      reg.onupdatefound();
      reg.waiting = reg.installing;
      reg.installing = null;
      reg.waiting.state = 'installed';
      reg.waiting.onstatechange();
      await until(() => !el.apply.hidden);
    },
    activate() {
      reg.active = reg.waiting;
      reg.waiting = null;
      sw.dispatchEvent(new Event('controllerchange'));
    }};
}

test('existing worker can confirm readiness offline, failed update check keeps it ready', async () => {
  const {el} = await ui({offline:true});
  assert.equal(el.ready.textContent, 'Ready offline');
  await el.check.onclick();
  assert.equal(el.ready.textContent, 'Ready offline');
  assert.match(el.notice.textContent, /online/);
});
test('partial setup offers retry and a version mismatch never reports ready', async () => {
  const {el, reg} = await ui({cached:false});
  assert.equal(el.check.textContent, 'Retry offline setup');
  reg.active.ready = true;
  await el.check.onclick();
  assert.equal(el.ready.textContent, 'Ready offline');
  const old = await ui({different:true});
  assert.equal(old.el.ready.textContent, 'Version changed');
  assert.equal(old.el.apply.hidden, false);
  assert.equal(old.reloads(), 0);
});
test('requesting an update twice gives one activation and one reload', async () => {
  const f = await ui();
  await f.stage();
  assert.deepEqual(f.reg.waiting.actions, []);
  await Promise.all([f.el.apply.onclick(), f.el.apply.onclick()]);
  assert.deepEqual(f.reg.waiting.actions, ['apply']);
  assert.equal(f.reloads(), 0);
  f.activate();
  assert.equal(f.reloads(), 1);
});
test('another tab updates without interruption, reopening remains a user action', async () => {
  const f = await ui();
  await f.stage();
  f.activate();
  await until(() => f.el.ready.textContent === 'Version changed');
  assert.equal(f.reloads(), 0);
  await f.el.apply.onclick();
  assert.equal(f.reloads(), 1);
});
test('closing Settings while an update activates defers the reload', async () => {
  const f = await ui();
  await f.stage();
  await f.el.apply.onclick();
  f.leave();
  f.activate();
  assert.equal(f.reloads(), 0);
  assert.equal(f.el.apply.disabled, false);
  assert.equal(f.el.apply.textContent, 'Reopen updated app');
});
