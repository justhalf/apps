import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CountdownClock} from '../../countdown/clock.js';
import {chooseCue, totalSeconds, voiceKey} from '../../countdown/cues.js';
import {defaults, preferences, REMINDERS, sanitize} from '../../countdown/preferences.js';
import {tracks} from '../../countdown/voices/index.js';
import {Sounds} from '../../countdown/audio.js';
import {generate} from '../../tools/countdown/release.mjs';

const game = {
  ...defaults, duration:10, rounds:3, automatic:true, rest:5, prep:true,
  start:'voice', last:'voice', alarm:'voice', mark:'voice', tick:'on'
};
const cue = (kind, mode = 'voice', number = 0) => ({kind, mode, number});
function play(options = {}) {
  const settings = {...game, ...options};
  const clock = new CountdownClock(settings);
  clock.start(0);
  return second => chooseCue(clock.tick(second * 1000), settings);
}

test('one cue per boundary, with preparation inside the rest and a single final alarm', () => {
  const at = play();
  assert.deepEqual(at(0), cue('start', 'voice', 3));
  assert.deepEqual(at(3), cue('start'));
  assert.deepEqual(at(4), cue('last', 'voice', 9));
  assert.deepEqual(at(12), cue('last', 'voice', 1));
  assert.deepEqual(at(13), cue('boundary', 'beep'));
  assert.equal(at(14), null);
  assert.deepEqual(at(15), cue('start', 'voice', 3));
  assert.deepEqual(at(18), cue('start'));
  assert.deepEqual(at(43), cue('alarm'));
  assert.equal(totalSeconds(game), 43);
  assert.equal(totalSeconds({...game, automatic:false}), 39);
  assert.equal(totalSeconds({...game, rounds:1}), 13);
  assert.equal(totalSeconds({...game, prep:false, rest:0}), 30);
});

test('short rests, continuous rounds and manual waits use distinct transition cues', () => {
  assert.deepEqual(play({rest:2})(13), cue('start', 'voice', 2));
  assert.deepEqual(play({rest:2, start:'off'})(13), cue('boundary', 'beep'));
  assert.deepEqual(play({rest:0})(13), cue('start'));
  assert.deepEqual(play({rest:0, start:'off'})(13), cue('last', 'voice', 10));
  assert.deepEqual(play({rest:0, start:'off', last:'off'})(13), cue('boundary', 'beep'));
  assert.deepEqual(play({automatic:false})(13), cue('boundary', 'beep'));
  assert.equal(play({automatic:false, alarm:'off'})(13), null);
});

test('each chosen reminder fires as soon as the round is one second longer, never on Start', () => {
  assert.deepEqual(REMINDERS, [30,60,300,900,1800,2700,3600]);
  for (const n of REMINDERS) {
    const settings = {duration:n, reminders:[n], prep:false, start:'off'};
    assert.equal(play(settings)(0), null);
    assert.deepEqual(play({...settings, start:'voice'})(0), cue('start'));
    const at = play({...settings, duration:n+1});
    assert.deepEqual(at(1), cue('mark','voice',n));
    assert.deepEqual(at(2), cue('tick','beep'));
    assert.deepEqual(at(n+1-10), cue('last','voice',10));
  }
});

test('reminders follow the selected set every round, skip rests and yield to a disabled mode', () => {
  const settings = {duration:301, rest:61, prep:false, reminders:[30,300], mark:'beep'};
  const at = play(settings);
  assert.deepEqual(at(1), cue('mark','beep',300));
  assert.deepEqual(at(241), cue('tick','beep'));
  assert.deepEqual(at(271), cue('mark','beep',30));
  assert.equal(at(332), null);
  assert.deepEqual(at(363), cue('mark','beep',300));
  assert.deepEqual(play({...settings, reminders:[]})(1), cue('tick','beep'));
  assert.equal(play({...settings, reminders:[], tick:'off'})(1), null);
  assert.deepEqual(play({...settings, mark:'off'})(1), cue('tick','beep'));
  assert.deepEqual(play({duration:30, last:'off'})(23), cue('tick','beep'));
});

test('loud alarm styles are retained for final zero only', () => {
  for (const alarm of ['blare','chirp']) {
    const settings = sanitize({...game, alarm, loop:'loop'});
    assert.equal(settings.alarm, alarm);
    assert.deepEqual(play(settings)(13), cue('boundary','beep'));
    assert.deepEqual(play(settings)(43), cue('alarm',alarm));
    assert.equal(play({...settings, muted:true})(43), null);
  }
  assert.deepEqual(sanitize({start:'blare', mark:'chirp', last:'blare', alarm:'unknown'}), defaults);
});

test('nothing sounds before start, while paused, muted or when every cue is disabled', () => {
  const clock = new CountdownClock(game);
  assert.equal(chooseCue(clock.snapshot, game), null);
  clock.start(0);
  assert.equal(chooseCue(clock.pause(3000), game), null);
  const silent = play({muted:true});
  const disabled = play({start:'off', alarm:'off', tick:'off', mark:'off', last:'off'});
  for (let i = 0; i <= 43; i++) {
    assert.equal(silent(i), null);
    assert.equal(disabled(i), null);
  }
});

test('both offline voice files cover every spoken cue, with no overlapping clips', () => {
  const files = generate().files;
  assert.ok(files.includes('voices/index.js'));
  const at = play({duration:3601, rounds:1, reminders:REMINDERS});
  const keys = new Set();
  for (let second = 0; second <= 3604; second++) {
    const c = at(second);
    if (c?.mode === 'voice') keys.add(voiceKey(c));
  }
  assert.deepEqual(keys, new Set(['go','end',...REMINDERS.map(n => 'left' + n),
    '1','2','3','4','5','6','7','8','9','10']));
  for (const lang of ['en','id']) {
    const file = 'voices/' + lang + '.mp3';
    assert.ok(files.includes(file));
    const bytes = readFileSync(new URL('../../countdown/' + file, import.meta.url));
    // The bundled 24 kHz MPEG-2 Layer III recordings contain 576 samples per frame.
    const info = bytes.indexOf('Info');
    assert.ok(info >= 0);
    assert.ok(bytes.length >= bytes.readUInt32BE(info + 12), file + ' is truncated');
    const trackDuration = bytes.readUInt32BE(info + 8) * 576 / 24000;
    const clips = tracks[lang];
    assert.deepEqual(new Set(Object.keys(clips)), keys);
    let end = 0;
    for (const [key, [offset, length]] of Object.entries(clips).sort((a,b) => a[1][0] - b[1][0])) {
      assert.ok(offset >= end && length > 0, lang + '/' + key);
      if (key === 'go' || Number(key)) assert.ok(length < 1, lang + '/' + key);
      end = offset + length;
    }
    assert.ok(end <= trackDuration);
  }
});

test('saved settings accept valid boundaries and ignore malformed entries independently', () => {
  assert.deepEqual(sanitize(null), defaults);
  const limits = {...game, duration:359999, rounds:99, rest:359999, language:'id', loop:'loop', awake:'off'};
  assert.deepEqual(sanitize(limits), limits);
  assert.equal(totalSeconds(limits), 70919806);
  assert.equal(sanitize({duration:1}).duration, 1);
  const invalid = {duration:0, rounds:100, rest:-1, muted:1, prep:'yes', automatic:'false',
    tick:'voice', language:'fr', awake:false, start:'on', last:'yes', loop:'true', extra:'ignored'};
  assert.deepEqual(sanitize({...invalid, mark:'voice'}), {...defaults, mark:'voice'});
  assert.deepEqual(sanitize({duration:360000, rest:360000, rounds:0}), defaults);
  assert.deepEqual(sanitize({duration:'10', rounds:1.5, rest:NaN}), defaults);
});

test('legacy settings adopt default reminders, mixed arrays are filtered and sorted, empty stays empty', () => {
  assert.equal(defaults.mark, 'off');
  assert.deepEqual(defaults.reminders, [30,60]);
  const legacy = {duration:5999, rest:5999, rounds:2, mark:'voice', language:'id'};
  assert.deepEqual(sanitize(legacy), {...defaults, ...legacy, reminders:[30,60]});
  for (const reminders of [undefined, null, '30,60', 30, {}, false]) {
    assert.deepEqual(sanitize({reminders}).reminders, [30,60]);
  }
  const reminders = [3600,300,'60',300,0,false,null,15,30,900.2,1800,{}];
  assert.deepEqual(sanitize({duration:1, reminders}).reminders, [30,300,1800,3600]);
  assert.deepEqual(sanitize({reminders:[]}).reminders, []);
  assert.deepEqual(sanitize({reminders:[17,29]}).reminders, []);
});

// Each fixture replaces only the browser APIs, preserving the real preference logic.
function browser(t, storage) {
  const events = new EventTarget();
  for (const [key, value] of Object.entries({window:events, localStorage:storage})) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, {value, configurable:true});
    t.after(() => {
      if (saved) Object.defineProperty(globalThis, key, saved);
      else delete globalThis[key];
    });
  }
  return key => events.dispatchEvent(Object.assign(new Event('storage'), {key}));
}

test('two tabs persist unrelated edits, remember all options, and ignore unrelated storage events', t => {
  let key, value = '{broken', notices = 0;
  const send = browser(t, {getItem:() => value, setItem:(k,v) => { key=k; value=v; }});
  const a = preferences(assert.fail, () => notices++);
  const b = preferences(assert.fail, () => {});
  assert.deepEqual(a.refresh(), defaults);
  a.set(game);
  const extra = {language:'id', loop:'loop', awake:'off', muted:true};
  b.set(extra);
  send('another-app');
  assert.equal(notices, 0);
  send(key);
  send(null);
  assert.equal(notices, 2);
  assert.deepEqual(a.refresh(), {...game, ...extra});
  assert.deepEqual(preferences(assert.fail, () => {}).refresh(), {...game, ...extra});
});

test('changing duration keeps long reminders and concurrent edits, including an explicit empty set', t => {
  let value = JSON.stringify({duration:6000, mark:'voice'});
  browser(t, {getItem:() => value, setItem:(k,v) => { value=v; }});
  const open = () => preferences(assert.fail, () => {});
  const a = open(), b = open();
  const stale = b.refresh();
  a.set({reminders:[2700,60,3600,60], alarm:'chirp', rest:359999});
  b.set({...stale, duration:10});
  const saved = open().refresh();
  assert.deepEqual(saved.reminders, [60,2700,3600]);
  assert.equal(saved.alarm, 'chirp');
  assert.equal(saved.rest, 359999);
  assert.equal(saved.duration, 10);
  a.set({duration:359999});
  assert.deepEqual(open().refresh().reminders, [60,2700,3600]);
  a.set({reminders:[]});
  assert.deepEqual(open().refresh().reminders, []);
});

test('a blocked storage write keeps the current session usable', t => {
  let errors = 0;
  browser(t, {getItem:() => null, setItem:() => { throw Error('Quota exceeded'); }});
  const prefs = preferences(() => errors++, () => {});
  prefs.set(game);
  prefs.set({language:'id'});
  assert.deepEqual(prefs.refresh(), {...game, language:'id'});
  assert.equal(errors, 1);
});

test('a browser denying all local storage still permits changing settings in memory', t => {
  let errors = 0;
  browser(t, {getItem:() => { throw Error('Storage denied'); }, setItem:assert.fail});
  const prefs = preferences(() => errors++, () => {});
  assert.deepEqual(prefs.refresh(), defaults);
  prefs.set(game);
  assert.deepEqual(prefs.refresh(), game);
  assert.equal(errors, 1);
});

for (const operation of ['set', 'refresh']) {
  test('lost storage access during ' + operation + ' preserves settings without overwriting other tabs', t => {
    let reads = 0, writes = 0, errors = 0;
    browser(t, {
      getItem() {
        if (++reads > 1) throw Error('Storage access revoked');
        return JSON.stringify(game);
      },
      setItem() { writes++; }
    });
    const prefs = preferences(() => errors++, () => {});
    if (operation === 'refresh') assert.deepEqual(prefs.refresh(), game);
    prefs.set({language:'id'});
    assert.deepEqual(prefs.refresh(), {...game, language:'id'});
    assert.deepEqual({reads, writes, errors}, {reads:2, writes:0, errors:1});
  });
}

test('a late voice load cannot override the selected language, even on a cache hit', async t => {
  browser(t, {});
  window.OfflineAudioContext = class {
    async decodeAudioData(bytes) { return bytes; }
  };
  const sounds = new Sounds(assert.fail);
  const pending = {};
  sounds.load = lang => new Promise(resolve => { pending[lang] = resolve; });
  const en = sounds.prime('en');
  const id = sounds.prime('id');
  assert.equal(sounds.prime('id'), id);
  pending.id('Indonesian');
  assert.equal(await id, true);
  pending.en('English');
  await en;
  assert.deepEqual(sounds.voice, {language:'id', buffer:'Indonesian'});

  const retry = sounds.prime('en');
  assert.equal(await sounds.prime('id'), true);
  pending.en('English');
  await retry;
  assert.deepEqual(sounds.voice, {language:'id', buffer:'Indonesian'});
});

test('shortcut selections stay independent of the timer and selected reminders', () => {
  assert.deepEqual(sanitize({}).shortcuts, [10,30,60]);
  const config = sanitize({duration:4321, reminders:[60,300], shortcuts:[7200,60,30,60,3600,15,0,400000]});
  assert.deepEqual(config.shortcuts, [30,60,3600,7200]);
  assert.deepEqual(config.reminders, [60,300]);
  assert.equal(config.duration, 4321);
  assert.deepEqual(sanitize({...config, shortcuts:[]}).shortcuts, []);
});

test('alarm and speech decode independently and an older choice cannot replace a newer one', async t => {
  browser(t, {});
  window.OfflineAudioContext = class {
    constructor(channels, frames, rate) { this.rate = rate; }
    async decodeAudioData(data) { return {duration:data, sampleRate:this.rate}; }
  };
  const sounds = new Sounds(assert.fail);
  const pending = {};
  sounds.load = key => new Promise(resolve => { pending[key] = resolve; });
  const old = sounds.primeAlarm('blare');
  const voice = sounds.prime('id');
  const next = sounds.primeAlarm('chirp');
  assert.equal(sounds.primeAlarm('chirp'), next);
  pending.chirp(2.35);
  pending.id(25.24);
  pending.blare(2.238);
  await Promise.all([old, voice, next]);
  assert.equal(sounds.sample.buffer.sampleRate,48000);
  assert.equal(sounds.voice.buffer.sampleRate,24000);
  assert.equal(sounds.alarmTime('chirp'),2550);
  assert.equal(sounds.alarmTime('voice'),1600);
  await sounds.primeAlarm('off');
  assert.equal(sounds.sample,null);
  assert.equal(sounds.voice.language,'id');
});

test('both full alarm recordings are in the offline release', () => {
  for (const name of ['voices/chirp.mp3','voices/blare.mp3']) {
    assert.ok(generate().files.includes(name));
    assert.ok(readFileSync(new URL('../../countdown/'+name,import.meta.url)).length > 32000);
  }
});
