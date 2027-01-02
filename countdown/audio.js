import {tracks} from './voices/index.js';
import {voiceKey} from './cues.js';

// One compressed file per language. Decode only the voice in use, without
// starting a playback context before the first explicit Start or Test tap.
export class Sounds {
  constructor(notice) {
    this.notice = notice;
    this.nodes = new Set();
    this.busyUntil = 0;
    this.loading = new Map();
    this.wanted = {};
  }
  async load(language) {
    const response = await fetch(new URL('./voices/' + language + '.mp3', import.meta.url));
    if (!response.ok) throw Error('Missing voice');
    return response.arrayBuffer();
  }
  prime(language) {
    return this.decode(language, 'voice', 24000);
  }
  isSample(mode) { return mode==='blare' || mode==='chirp'; }
  primeAlarm(mode) {
    if (this.isSample(mode)) return this.decode(mode, 'sample', 48000);
    this.wanted.sample = null;
    this.sample = null;
    return Promise.resolve(true);
  }
  // Allow the last transient to finish even when the output device has some latency.
  alarmTime(mode) {
    return this.sample?.language === mode ?
      Math.ceil(this.sample.buffer.duration*1000) + 200 : 1600;
  }
  decode(language, slot, rate) {
    this.wanted[slot] = language;
    if (this[slot]?.language === language) return Promise.resolve(true);
    if (this.loading.has(language)) return this.loading.get(language);
    const pending = (async () => {
      try {
        const bytes = await this.load(language);
        const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        const decoder = Offline ? new Offline(1, 1, rate) : this.ctx;
        if (!decoder) return false;
        const buffer = await decoder.decodeAudioData(bytes);
        if (this.wanted[slot] === language) this[slot] = {language, buffer};
        return true;
      } catch { return false; }
      finally { this.loading.delete(language); }
    })();
    this.loading.set(language, pending);
    return pending;
  }
  unlock() {
    const warn = () => this.notice('Audio is unavailable. The visual timer still works.');
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx || this.ctx.state === 'closed') this.ctx = new Context({latencyHint:'interactive'});
      if (this.ctx.state !== 'running') this.ctx.resume().catch(warn);
    } catch { warn(); }
  }
  stop(suspend=false) {
    this.busyUntil = 0;
    for (const node of this.nodes) {
      try { node.stop(); } catch {}
    }
    this.nodes.clear();
    if (suspend && this.ctx?.state==='running') this.ctx.suspend().catch(()=>{});
  }
  track(node, gain) {
    const out = this.ctx.createGain();
    node.connect(out); out.connect(this.ctx.destination);
    out.gain.value = gain;
    this.nodes.add(node);
    node.onended = () => {
      this.nodes.delete(node); node.disconnect(); out.disconnect();
    };
    return out.gain;
  }
  tone(hz, seconds, delay=0, level=.16) {
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.track(osc, 0);
    osc.frequency.value = hz;
    gain.setValueAtTime(0,start);
    gain.linearRampToValueAtTime(level,start+.007);
    gain.exponentialRampToValueAtTime(.0001,start+seconds);
    osc.start(start); osc.stop(start+seconds+.01);
  }
  play(cue, language) {
    if (!cue || !this.ctx || document.hidden) return;
    const {kind,mode,number:n} = cue;
    if (kind==='tick' && this.ctx.currentTime < this.busyUntil) return;
    if (kind==='alarm' && this.isSample(mode)) {
      if (this.sample?.language === mode) {
        const node = this.ctx.createBufferSource();
        node.buffer = this.sample.buffer;
        this.track(node,1);
        node.start();
        return;
      }
      this.primeAlarm(mode);
      this.notice('Alarm file unavailable. Using classic beeps.');
    }
    if (mode==='voice') {
      const position = tracks[language]?.[voiceKey(cue)];
      if (position && this.voice?.language === language) {
        const [offset,length] = position;
        const node = this.ctx.createBufferSource();
        node.buffer = this.voice.buffer;
        this.track(node,1);
        node.start(0,offset,length);
        this.busyUntil = this.ctx.currentTime + length;
        return;
      }
      this.prime(language);
      this.notice('Voice is unavailable for this cue. Using a beep.');
    }
    if (kind==='start') this.tone(n?550:1280,n ? .16 : .37);
    if (kind==='tick') this.tone(580,.068,0,.095);
    if (kind==='mark') { this.tone(720,.18); this.tone(720,.18,.2); }
    if (kind==='boundary') { this.tone(610,.18); this.tone(475,.22,.13); }
    if (kind==='last') this.tone(n<=3?1080:845,n<=3 ? .29 : .18);
    if (kind==='alarm') {
      this.tone(950,.33,0,.22); this.tone(950,.33,.23,.22); this.tone(950,.65,.46,.24);
    }
  }
}
