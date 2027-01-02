// Store seconds remaining, independent of the current round duration.
export const REMINDERS = Object.freeze([30,60,300,900,1800,2700,3600]);
export const PRESETS = Object.freeze([10,...REMINDERS,7200]);
export const defaults = Object.freeze({
  duration:10, rounds:1, rest:0, automatic:false, prep:false, muted:false,
  start:'beep', tick:'off', mark:'off', last:'beep', alarm:'beep',
  shortcuts:Object.freeze([10,30,60]), reminders:Object.freeze([30,60]), loop:'once', language:'en', awake:'on'
});
const limits = {duration:[1,359999], rest:[0,359999], rounds:[1,99]};
const modes = {
  tick:['off','on'], awake:['off','on'], loop:['once','loop'], language:['en','id'],
  alarm:['off','beep','voice','blare','chirp']
};
const key = 'useful:' + new URL('./', import.meta.url).pathname + ':countdown';
export function sanitize(data) {
  const result = {...defaults};
  for (const [k, base] of Object.entries(defaults)) {
    const v = data?.[k];
    if (Array.isArray(base)) {
      const allowed = k === 'shortcuts' ? PRESETS : REMINDERS;
      // Existing installations lack this key. An empty list is a deliberate choice.
      result[k] = Array.isArray(v) ? allowed.filter(n => v.includes(n)) : [...base];
      continue;
    }
    if (typeof base !== typeof v) continue;
    if (k in limits && !(Number.isInteger(v) && v >= limits[k][0] && v <= limits[k][1])) continue;
    if (typeof v === 'string' && !(modes[k] || ['off','beep','voice']).includes(v)) continue;
    result[k] = v;
  }
  return result;
}
// Write only the keys changed in this tab. Refresh other tabs when safely back in setup.
export function preferences(onError, onExternal) {
  let local = true;
  const fail = () => { local = false; onError(); };
  const read = () => {
    let value;
    try { value = localStorage.getItem(key); } catch { fail(); return null; }
    try { return sanitize(JSON.parse(value)); } catch { return {...defaults}; }
  };
  let state = read() ?? {...defaults};
  function set(patch) {
    const next = sanitize({...state,...patch});
    const difference = Object.fromEntries(Object.entries(next).filter(([k,v]) =>
      Array.isArray(v) ? v.join() !== state[k].join() : v !== state[k]));
    if (!Object.keys(difference).length) return;
    state = next;
    if (!local) return;
    const latest = read();
    if (!local) return;
    try { localStorage.setItem(key, JSON.stringify(sanitize({...latest,...difference}))); }
    catch { fail(); }
  }
  function refresh() {
    if (local) state = read() ?? state;
    return sanitize(state);
  }
  window.addEventListener('storage', ev => { if (ev.key === key || ev.key === null) onExternal(); });
  return {set, refresh};
}
