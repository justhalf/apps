import {defaults} from './preferences.js';

// One cue at each boundary. The UI and audio share the same rounded-up seconds.
export function chooseCue(s, settings) {
  if (!s || s.paused || settings.muted) return null;
  const {seconds:n, phase, round, span} = s;
  const {duration, rest, prep, automatic, start, mark, alarm, last, tick, reminders = defaults.reminders} = settings;
  const hit = (kind, mode, number=0) => mode === 'off' ? null : {kind, mode, number};
  const boundary = () => alarm === 'off' ? null : hit('boundary','beep');
  if (phase === 'finished') return hit('alarm',alarm);
  if (phase === 'wait') return boundary();
  if (phase === 'ready') return hit('start',start,n);
  if (phase === 'rest') {
    if (prep && n <= 3 && start !== 'off') return hit('start',start,n);
    return n === span ? boundary() : null;
  }
  if (n === span && start !== 'off') return hit('start',start);
  if (n <= 10 && last !== 'off') return hit('last',last,n);
  if (n === span && automatic && round > 1 && !rest) return boundary();
  if (mark !== 'off' && n < duration && reminders.includes(n))
    return hit('mark',mark,n);
  return n < span && tick === 'on' ? hit('tick','beep') : null;
}
export function totalSeconds({duration, rounds, prep, automatic, rest}) {
  return duration*rounds + (automatic ? (rounds-1)*rest : 0) + (prep ? (automatic ? 3 : 3*rounds) : 0);
}
export function voiceKey({kind, number}) {
  if (kind === 'start' && !number) return 'go';
  if (kind === 'mark') return 'left' + number;
  if (kind === 'alarm') return 'end';
  return String(number);
}
