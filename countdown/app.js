import {enter, leave} from './shell.js';
import {CountdownClock} from './clock.js';
import {Sounds} from './audio.js';
import {preferences, PRESETS, REMINDERS} from './preferences.js';
import {chooseCue, totalSeconds} from './cues.js';

const root = document.getElementById('jhc2'), app = document.getElementById('app');
const $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
const btn = key => $('[data-do="' + key + '"]'), bind = (key, fn) => btn(key).onclick = fn;
const field = key => $('[data-field="' + key + '"]');
const awake = document.getElementById('awake'), options = document.getElementById('options');
const fmt = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
const fullTime = n => n < 3600 ? fmt(n) : Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
let page = 'home', editRest = false, scroll = 0, memoryOnly = false, noticeId;
let timer, wake, wakePromise, playing = false, ringing = false;
let job, alarmJob, testJob, suspendJob;
const sounds = new Sounds(notice);
const prefs = preferences(() => {memoryOnly = true;}, () => {
  if (page === 'home' && !options.open) reloadPrefs();
});
let config = prefs.refresh();

const quick = $('[data-page=home] .set');
const shortcuts = document.getElementById('shortcuts');
function choice(key,n) {
  const el = document.createElement('button');
  el.type = 'button';
  el.dataset[key] = n;
  el.textContent = n<60 ? n+' s' : n<3600 ? n/60+' min' : n/3600+' h';
  return el;
}
function toggle(key,n) {
  const current = config[key];
  change({[key]:current.includes(n) ? current.filter(x => x!==n) : [...current,n].sort((a,b)=>a-b)});
}
quick.replaceChildren(...PRESETS.map(n => choice('time',n)));
for (const n of PRESETS) {
  field('durationPresets').append(choice('gap',n));
  const b = choice('shortcut',n);
  b.onclick = () => toggle('shortcuts',n);
  shortcuts.append(b);
}
for (const n of REMINDERS) {
  const b = choice('reminder',n);
  b.onclick = () => {stopTest(); toggle('reminders',n);};
  btn('toggleAll').before(b);
}
bind('toggleAll', () => {
  stopTest();
  change({reminders:config.reminders.length===REMINDERS.length ? [] : [...REMINDERS]});
});
const activeMarks = () => config.reminders.filter(n => n < config.duration);


function notice(message) {
  const n = field('notice');
  clearTimeout(noticeId);
  n.hidden = false;
  n.textContent = message;
  noticeId = setTimeout(() => n.hidden = true, 3500);
}
function change(patch) {
  Object.assign(config,patch);
  prefs.set(patch);
  render();
}
function reloadPrefs() {
  config = prefs.refresh();
  render();
}
function show(name) {
  if (page === 'home') scroll = root.scrollTop;
  page = name;
  all('[data-page]').forEach(el => el.hidden = el.dataset.page !== name);
  $('.shell').classList.toggle('stage',name === 'timer');
  root.scrollTop = page === 'home' ? scroll : 0;
  field('notice').hidden = true;
}
function hasVoice() { return ['start','last','alarm','mark'].some(k => config[k] === 'voice'); }
function toneSummary() {
  const c = config, parts = [], marked = activeMarks().length>0;
  if (c.tick === 'on') parts.push('Tick');
  if (c.start !== 'off' || c.last !== 'off' || (c.mark !== 'off' && marked)) {
    const any = c.start === 'voice' || c.last === 'voice' || c.mark === 'voice' && marked;
    parts.push(any ? (c.language === 'en' ? 'English voice' : 'Indonesian voice') : 'Beeps');
  }
  const alarmName = {blare:'Blaring horn', chirp:'Chirps', voice:'Time’s up', beep:'Alarm'}[c.alarm];
  if (alarmName) parts.push(alarmName + (c.loop==='loop' ? ' ↻' : ''));
  return parts.join(' · ');
}
function render() {
  const c = config;
  $('.digits').textContent = fullTime(c.duration);
  $('.digits').dataset.length = $('.digits').textContent.length;
  quick.hidden = !c.shortcuts.length;
  all('[data-time]').forEach(b => {
    b.hidden = !c.shortcuts.includes(Number(b.dataset.time));
    b.setAttribute('aria-pressed', Number(b.dataset.time) === c.duration);
  });
  for (const b of shortcuts.children)
    b.setAttribute('aria-pressed',c.shortcuts.includes(Number(b.dataset.shortcut)));
  field('reminderBox').hidden = c.mark === 'off';
  all('[data-reminder]').forEach(b => b.setAttribute('aria-pressed', c.reminders.includes(Number(b.dataset.reminder))));
  btn('toggleAll').textContent = c.reminders.length===REMINDERS.length ? 'Clear' : 'All';
  const count = activeMarks().length;
  field('reminderInfo').textContent = !c.reminders.length ? 'Select a time for a reminder.' :
    !count ? 'No selected times are below '+fullTime(c.duration)+'.' :
    count + (count===1?' reminder':' reminders')+' per round. Only times below '+fullTime(c.duration)+' apply.';
  $('output').textContent = c.rounds;
  btn('minus').disabled = c.rounds === 1;
  btn('plus').disabled = c.rounds === 99;
  for (const [k,val] of Object.entries({now:!c.prep,ready:c.prep,auto:c.automatic,tap:!c.automatic}))
    btn(k).setAttribute('aria-pressed', val);
  field('mode').hidden = c.rounds === 1;
  btn('rest').hidden = c.rounds === 1 || !c.automatic;
  $('.value').textContent = c.rest === 0 ? 'None' : c.rest < 60 ? c.rest + ' s' : fullTime(c.rest);
  $('.total').textContent = fullTime(totalSeconds(c)) + (c.rounds > 1 && !c.automatic ? ' + breaks' : ' total');
  for (const el of all('[data-sound]')) el.value = c[el.dataset.sound];
  awake.value = c.awake;
  field('repeat').hidden = c.alarm === 'off';
  const summary = toneSummary();
  const isSilent = !summary || c.muted;
  field('summary').textContent = !summary ? 'Off' : c.muted ? 'Muted' : summary;
  all('.muter').forEach(b => {
    b.querySelector('span').textContent = isSilent ? 'Unmute' : 'Mute';
    b.setAttribute('aria-pressed', isSilent);
  });
  btn('test').disabled = !summary;
  btn('testAlarm').disabled = c.alarm === 'off';
  field('volume').hidden = !sounds.isSample(c.alarm);
  const chosen = c.alarm;
  sounds.primeAlarm(chosen).then(ok => {
    if (!ok && chosen === config.alarm) field('volume').textContent = 'Alarm file unavailable. Using classic beeps.';
    else if (ok && chosen === config.alarm) field('volume').textContent = 'Loud alarm. Start with low media volume.';
  });
  field('voicenote').hidden = true;
  if (hasVoice()) {
    const lang = c.language;
    sounds.prime(lang).then(ok => {
      if (!ok && config.language === lang && hasVoice()) {
        field('voicenote').hidden = false;
        field('voicenote').textContent = 'Voice unavailable. Beeps will play instead. Check offline setup in Settings.';
      }
    });
  }
  if (memoryOnly && page==='home') notice('Storage is unavailable. Settings will last until you reload.');
}

// Keep edits as a draft until Set time or Set rest. Back discards only the draft.
function picks() {
  const value = 3600 * +field('hours').value + +field('seconds').value + 60 * +field('minutes').value;
  all('[data-gap]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.gap) === value));
  $('.err').hidden = true;
}
function setInputs(sec) {
  field('hours').value = Math.floor(sec/3600);
  field('minutes').value = String(Math.floor(sec/60)%60).padStart(2,'0');
  field('seconds').value = String(sec%60).padStart(2,'0');
  picks();
}
function openSub(name) {
  try { history.pushState({countdownPanel:name},''); } catch {}
  show(name);
  if (!document.documentElement.classList.contains('pointer-input'))
    (name === 'edit' ? field('minutes') : $('[data-sound="start"]')).focus();
}
function closeSub(back=false) {
  if (page !== 'sound' && page !== 'edit') return;
  const trigger = btn(page === 'sound' ? 'sound' : editRest ? 'rest' : 'time');
  if (page === 'sound') stopTest();
  show('home');
  reloadPrefs();
  if (!back && history.state?.countdownPanel) history.back();
  trigger.focus({preventScroll:true});
}
function edit(gap) {
  editRest = gap;
  setInputs(gap ? config.rest : config.duration);
  field('editTitle').textContent = gap ? 'Rest between rounds' : 'Round duration';
  field('restPresets').hidden = !gap;
  field('durationPresets').hidden = gap;
  field('restNote').textContent = gap && config.prep ? 'The count-in fits inside the rest.' : '';
  btn('save').textContent = gap ? 'Set rest' : 'Set time';
  openSub('edit');
}
bind('time', () => edit(false));
bind('rest', () => edit(true));
bind('cancel', () => closeSub());
all('[data-time]').forEach(b => b.onclick = () => change({duration:Number(b.dataset.time)}));
all('[data-gap]').forEach(b => b.onclick = () => setInputs(Number(b.dataset.gap)));
all('input').forEach(el => {
  el.oninput = () => {el.value = el.value.replace(/[^0-9]/g,'').slice(0,2);picks();};
  el.onfocus = () => el.select();
  el.onkeydown = e => { if (e.key === 'Enter') {e.preventDefault();btn('save').click();} };
});
bind('save', () => {
  const h = +field('hours').value, m = +field('minutes').value, s = +field('seconds').value;
  if (s > 59 || m > 59 || h > 99 || (!editRest && h+m+s===0)) {
    $('.err').textContent = s > 59 || m > 59 ? 'Minutes and seconds must each be 0 to 59.' : 'Choose a duration from 0:01 to 99:59:59.';
    $('.err').hidden = false;
    return;
  }
  change({[editRest ? 'rest':'duration']:h*3600+m*60+s});
  closeSub();
});
bind('minus', () => change({rounds:Math.max(1,config.rounds-1)}));
bind('plus', () => change({rounds:Math.min(99,config.rounds+1)}));
bind('auto', () => change({automatic:true}));
bind('tap', () => change({automatic:false}));
bind('now', () => change({prep:false}));
bind('ready', () => change({prep:true}));
bind('sound', () => {openSub('sound'); render();});
bind('done', () => closeSub());
all('[data-sound]').forEach(el => el.onchange = () => {
  stopTest();
  change({[el.dataset.sound]:el.value});
});
awake.onchange = () => change({awake:awake.value});
options.addEventListener('close',reloadPrefs);

let testing, testId = 0;
function stopTest(suspend = true) {
  ++testId;
  testing = null;
  clearTimeout(testJob);
  btn('test').textContent = 'Test sound';
  btn('testAlarm').textContent = 'Test alarm';
  sounds.stop(suspend);
}
async function preview(key) {
  if (testing === key) { stopTest(); return; }
  if (testing) stopTest(false);
  const id = ++testId;
  testing = key;
  sounds.unlock();
  btn(key).textContent = 'Stop test';
  const list = [];
  const add = (kind,number,delay) => {
    if (config[kind] !== 'off') list.push([{kind,number,mode:config[kind]},delay]);
  };
  if (key==='test') {
    if (config.prep) for(let i=3;i>0;i--) add('start',i,1000);
    add('start',0,950); add('tick',0,600);
    const mark = activeMarks().pop();
    if (mark) add('mark',mark,config.mark==='voice' ? 2750 : 750);
    for(let i=Math.min(3,config.duration);i>0;i--) add('last',i,1000);
  }
  await Promise.all([sounds.primeAlarm(config.alarm),
    hasVoice() && (key==='test' || config.alarm==='voice') && sounds.prime(config.language)]);
  if (id !== testId) return;
  add('alarm',0,sounds.alarmTime(config.alarm));
  const step = () => {
    if (!list.length) return stopTest();
    const [cue,delay] = list.shift();
    sounds.play(cue,config.language);
    testJob = setTimeout(step,delay);
  };
  step();
}
for (const key of ['test','testAlarm']) bind(key,()=>preview(key));

function wantWake() {
  return playing && !document.hidden && config.awake === 'on' &&
    (timer?.snapshot?.phase !== 'finished' || ringing);
}
async function syncWake() {
  if (!wantWake()) {
    const previous = wake; wake = null;
    if (previous) previous.release().catch(()=>{});
  } else if (!wake && !wakePromise && navigator.wakeLock) {
    try {
      wakePromise = navigator.wakeLock.request('screen');
      const lock = await wakePromise;
      if (!wantWake()) {await lock.release(); return;}
      wake = lock;
      lock.addEventListener('release',()=>{if (wake === lock) wake = null;});
    } catch { /* Saving power may override the request. */ }
    finally {wakePromise = null;}
  }
}
function silence() {
  clearTimeout(alarmJob);
  clearTimeout(suspendJob);
  ringing = false;
  sounds.stop(true);
}
function alarm() {
  if (!playing || config.muted || document.hidden) return;
  sounds.play(chooseCue(timer.snapshot,config),config.language);
  const duration = sounds.alarmTime(config.alarm);
  if (ringing) alarmJob = setTimeout(alarm,duration + 400);
  else suspendJob = setTimeout(()=>sounds.stop(true),duration);
}
function dismiss() { silence(); paint(timer.snapshot); syncWake(); }
all('.muter').forEach(b => b.onclick = () => {
  if (!toneSummary()) change({alarm:'beep',muted:false});
  else change({muted:!config.muted});
  if (config.muted) {silence(); if (playing) {paint(timer.snapshot);syncWake();}}
  else if (playing) sounds.unlock();
});
function setText(el,value) {if (el.textContent !== value) el.textContent = value;}
function paint(s) {
  const {phase, round, paused, span, seconds:n} = s;
  const ready = phase === 'ready' || (phase === 'rest' && config.prep && n<=3);
  const label = paused ? 'Paused' : phase === 'finished' ? 'Time’s up' : phase === 'wait' ? 'Round complete' :
    ready ? 'Get ready' : phase === 'rest' ? 'Rest' : config.rounds===1 ? 'Countdown' : 'Play';
  setText(field('counter'),phase === 'rest' ? 'Next · Round '+(round+1)+' of '+config.rounds :
    config.rounds === 1 ? fullTime(config.duration) : 'Round '+round+' of '+config.rounds);
  setText($('.phase'),label);
  const digits = $('.huge'), value = n >= 60 ? fullTime(n) : String(n);
  setText(digits,value); digits.dataset.length = value.length;
  $('.readout').style.setProperty('--glow',paused ? '#d5dae1' : ready ? '#69ebc9' :
    phase === 'rest' ? '#81c8ff' : n<=10 ? '#ffbf45' : '#f8fafd');
  $('.rail div').style.transform = 'scaleX(' + (n/(span||1)) + ')';
  btn('pause').hidden = !span || paused;
  btn('retry').hidden = btn('resume').hidden = !paused;
  btn('retry').textContent = phase === 'rest' ? 'Restart rest' : 'Restart';
  btn('next').hidden = phase !== 'wait';
  if (phase === 'wait') btn('next').textContent = 'Start round '+(round+1)+' of '+config.rounds;
  btn('dismiss').hidden = !ringing;
  btn('again').hidden = phase !== 'finished' || ringing;
}
function update(action='tick') {
  if (!playing) return;
  clearTimeout(job);
  const before = timer.snapshot;
  const s = timer[action](Date.now());
  const changed = !before || before.phase !== s.phase || before.round !== s.round ||
    before.seconds !== s.seconds || action==='retry' || action==='start';
  if (s.paused) sounds.stop(true);
  if (changed && s.phase === 'finished') {
    ringing = !config.muted && config.alarm !== 'off' && config.loop==='loop';
    sounds.stop(); alarm();
  } else if (changed) {
    const cue = chooseCue(s,config);
    if (cue && !config.muted) sounds.play(cue,config.language);
  }
  paint(s);
  if (!before || before.phase !== s.phase || action!=='tick') syncWake();
  if (s.delay !== null && !document.hidden) job = setTimeout(() => update(),s.delay);
  if (changed || action !== 'tick') {
    const focus = document.activeElement;
    if (!document.documentElement.classList.contains('pointer-input') && (focus===document.body || focus?.hidden)) {
      const active = s.paused ? 'resume' : s.phase==='wait' ? 'next' :
        s.phase==='finished' ? (ringing?'dismiss':'again') : 'pause';
      btn(active).focus({preventScroll:true});
    }
  }
}
function run(action) {
  clearTimeout(alarmJob); clearTimeout(suspendJob);
  ringing = false;
  sounds.stop();
  if (toneSummary() && !config.muted) sounds.unlock();
  update(action);
}
bind('start', () => {
  if (playing || page!=='home') return;
  playing = true;
  timer = new CountdownClock(config);
  show('timer');
  enter(); // Keep fullscreen and audio inside the activating gesture.
  run('start');
});
bind('pause', () => update('pause'));
for (const [key,action] of Object.entries({resume:'resume',retry:'retry',again:'start',next:'next'}))
  bind(key,()=>run(action));
bind('back',()=>leave());
bind('dismiss',dismiss);
app.addEventListener('countdown-stop', () => {
  playing = false;
  clearTimeout(job);silence();syncWake();
  $('.show').inert = true;
});
app.addEventListener('countdown-home', () => {
  $('.show').inert = false;
  timer = null;show('home');reloadPrefs();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (page === 'sound') stopTest();
    clearTimeout(job); clearTimeout(alarmJob); sounds.stop(true); syncWake();
  } else if (playing) {
    if (!config.muted && toneSummary() && !timer.snapshot.paused) sounds.unlock();
    if (ringing) alarm(); else update();
    syncWake();
  }
});
window.addEventListener('pagehide',()=>{clearTimeout(job);silence();playing=false;syncWake();});
window.addEventListener('pageshow',e=>{
  if (e.persisted && page==='timer') leave();
  else if (page==='home') reloadPrefs();
});
window.addEventListener('popstate',()=>{
  if (page==='edit' || page==='sound') closeSub(true);
  if (page==='home' && history.state?.countdownPanel) history.replaceState(null,'');
});
root.addEventListener('keydown',e=>{
  if (e.key === 'Escape' && !options.open) closeSub();
});
if (history.state?.countdownPanel) history.replaceState(null,'');
if (!navigator.wakeLock) document.getElementById('wake-note').textContent = 'This browser cannot keep the screen awake. Locking your phone or switching apps may silence the alarm.';
render();
btn('start').disabled = false;
