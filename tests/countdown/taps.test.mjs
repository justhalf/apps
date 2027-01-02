import test from 'node:test';
import assert from 'node:assert/strict';
import {firstTaps} from '../../countdown/taps.js';

function fixture() {
  const handlers = {};
  const classes = new Set();
  classes.remove = classes.delete;
  const button = {
    isConnected:true, hits:0, closest() { return this; }, contains(el) { return el === this; },
    click() { send('click', {detail:0}); }
  };
  const doc = {
    documentElement:{classList:classes},
    hit:button, elementFromPoint() { return this.hit; },
    addEventListener(type, fn) { handlers[type] = fn; }
  };
  function send(type, options) {
    let stopped = false;
    const e = {pointerType:'touch', isPrimary:true, pointerId:1, clientX:50, clientY:50, target:button,
      preventDefault() {}, stopImmediatePropagation() { stopped = true; }, ...options};
    handlers[type]?.(e);
    if (type === 'click' && !stopped) e.target.hits++;
  }
  firstTaps(doc);
  function tap(native = true) {
    send('pointerdown');
    send('pointerup');
    if (native) send('click', {detail:1});
  }
  return {button, doc, send, tap};
}

test('first and rapid taps commit once with or without a compatibility click', () => {
  const {button, tap} = fixture();
  tap(false); tap(true); tap(false); tap(true);
  assert.equal(button.hits, 4);
});
test('tap-through is stopped even when a dialog has replaced the original button', () => {
  const {button, send, tap} = fixture();
  const underlying = {hits:0};
  tap(false);
  send('click', {detail:1, target:underlying});
  assert.equal(underlying.hits, 0);
  tap();
  assert.equal(button.hits, 2);
});
test('drag, release outside, cancellation and pinch leave the very next tap usable', () => {
  for (const action of ['drag', 'jump', 'outside', 'cancel', 'pinch']) {
    const {button, doc, send, tap} = fixture();
    send('pointerdown');
    if (action === 'drag') send('pointermove', {clientY:70});
    if (action === 'outside') doc.hit = null;
    if (action === 'cancel') send('pointercancel');
    if (action === 'pinch') send('pointerdown', {pointerId:2, isPrimary:false});
    if (action !== 'cancel') {
      const clientY = action === 'jump' ? 72 : 50;
      send('pointerup', {clientY});
      send('click', {detail:1, clientY});
    }
    assert.equal(button.hits, 0, action);
    doc.hit = button;
    tap();
    assert.equal(button.hits, 1, action);
  }
});
test('keyboard and real mouse presses still work after touch', () => {
  const {button, send, tap} = fixture();
  tap(false);
  send('click', {detail:0});
  send('pointerdown', {pointerType:'mouse'});
  send('pointerup', {pointerType:'mouse'});
  send('click', {pointerType:'mouse', detail:1});
  assert.equal(button.hits, 3);
});

test('button rings follow the original input, including when switching to a keyboard', () => {
  const {doc, send, tap} = fixture();
  const pointer = () => doc.documentElement.classList.has('pointer-input');
  assert.equal(pointer(), false);
  tap(false);
  assert.equal(pointer(), true);
  send('keydown', {key:'Shift'});
  assert.equal(pointer(), true);
  for (const key of ['Tab', 'Escape', 'Enter', ' ', 'ArrowLeft']) {
    send('keydown', {key});
    assert.equal(pointer(), false, key);
    send('pointerdown', {pointerType:'mouse'});
    assert.equal(pointer(), true);
  }
  send('keydown', {key:'Tab'});
  send('pointerdown', {pointerType:'pen'});
  assert.equal(pointer(), true);
});
