import test from 'node:test';
import assert from 'node:assert/strict';
import { CountdownClock } from '../../countdown/clock.js';

const session = options => new CountdownClock({
  duration: 10, rounds: 3, automatic: true, rest: 5, prep: true, ...options
});
function expect(state, phase, round, seconds = 0, span = 0, delay = seconds ? 1000 : null, paused = false) {
  assert.deepEqual(state, { phase, round, seconds, span, paused, delay });
}

test('loading and setup are inert, including stray control events', () => {
  const clock = session();
  assert.equal(clock.snapshot, null);
  for (const command of ['tick', 'pause', 'resume', 'next', 'retry']) {
    assert.equal(clock[command](1234), null);
  }
  const first = clock.start(12_345);
  assert.equal(first, clock.snapshot);
  assert.ok(Object.isFrozen(first));
  expect(first, 'ready', 1, 3, 3);
});

test('a single preset shows the full duration immediately, then zero at its deadline', () => {
  for (const duration of [1, 10, 30, 60, 3600, 5999, 6000, 86400, 359999]) {
    const clock = new CountdownClock({ duration });
    const epoch = 1_800_000_000_000;
    expect(clock.start(epoch), 'work', 1, duration, duration);
    expect(clock.tick(epoch + 1), 'work', 1, duration, duration, 999);
    expect(clock.tick(epoch + duration * 1000 - 1), 'work', 1, 1, duration, 1);
    expect(clock.tick(epoch + duration * 1000), 'finished', 1);
    expect(clock.tick(epoch + duration * 1000 + 1e8), 'finished', 1);
  }
});

test('maximum work and rest lengths survive hour rollovers and a long sleep across 99 rounds', () => {
  const length = 99 * 3600 + 59 * 60 + 59;
  const clock = session({ duration:length, rest:length, rounds:99 });
  const start = 1_800_000_000_000;
  const first = start + 3000;
  const final = first + (99 + 98) * length * 1000;
  clock.start(start);
  expect(clock.tick(first), 'work', 1, length, length);
  expect(clock.tick(first + (length - 3600) * 1000), 'work', 1, 3600, length);
  expect(clock.tick(first + (length - 3599) * 1000), 'work', 1, 3599, length);
  expect(clock.tick(first + length * 1000), 'rest', 1, length, length);
  expect(clock.tick(final - length * 1000 - 1), 'rest', 98, 1, length, 1);
  expect(clock.tick(final - length * 1000), 'work', 99, length, length);
  expect(clock.tick(final - 1), 'work', 99, 1, length, 1);
  expect(clock.tick(final), 'finished', 99);
});

test('3 × 10 s with 5 s rests and one count-in ends at exactly 43 s', () => {
  const clock = session();
  const expected = [
    [0, 'ready', 1, 3, 3], [2999, 'ready', 1, 1, 3, 1],
    [3000, 'work', 1, 10, 10], [12999, 'work', 1, 1, 10, 1],
    [13000, 'rest', 1, 5, 5], [15000, 'rest', 1, 3, 5],
    [18000, 'work', 2, 10, 10], [28000, 'rest', 2, 5, 5],
    [33000, 'work', 3, 10, 10], [42999, 'work', 3, 1, 10, 1],
    [43000, 'finished', 3]
  ];
  clock.start(250);
  for (const [elapsed, ...state] of expected) expect(clock.tick(250 + elapsed), ...state);
});

test('very short rests are never extended, zero rest starts work immediately', () => {
  for (const rest of [0, 1, 2, 3]) {
    const clock = session({ rest, rounds: 2 });
    clock.start(0);
    if (rest) expect(clock.tick(13000), 'rest', 1, rest, rest);
    expect(clock.tick(13000 + rest * 1000), 'work', 2, 10, 10);
    expect(clock.tick(23000 + rest * 1000), 'finished', 2);
  }
});

test('manual rounds wait indefinitely, ignore preset rest and prepare on every explicit start', () => {
  const clock = session({ automatic: false });
  clock.start(0);
  expect(clock.next(5000), 'work', 1, 8, 10);
  expect(clock.next(13000), 'wait', 1);
  for (const cmd of ['tick', 'pause', 'retry', 'resume']) expect(clock[cmd](70000), 'wait', 1);
  expect(clock.next(75000), 'ready', 2, 3, 3);
  expect(clock.next(75001), 'ready', 2, 3, 3, 999);
  expect(clock.tick(88000), 'wait', 2);
  expect(clock.next(90000), 'ready', 3, 3, 3);
  expect(clock.tick(103000), 'finished', 3);
  expect(clock.next(150000), 'finished', 3);
  expect(clock.start(151000), 'ready', 1, 3, 3);
});

test('pause freezes a fractional second in each phase, resume keeps the remaining milliseconds', () => {
  const clock = session();
  clock.start(50);
  for (const [at, phase, n, span] of [
    [300, 'ready', 3, 3], [6300, 'work', 9, 10], [17300, 'rest', 5, 5]
  ]) {
    const frozen = clock.pause(at);
    expect(frozen, phase, 1, n, span, null, true);
    assert.equal(clock.pause(at + 500), frozen);
    assert.equal(clock.tick(at + 1700), frozen);
    expect(clock.resume(at + 2000), phase, 1, n, span, 750);
    expect(clock.resume(at + 2001), phase, 1, n, span, 749);
    expect(clock.tick(at + 2750), phase, 1, n - 1, span);
  }
  expect(clock.tick(49049), 'work', 3, 1, 10, 1);
  expect(clock.tick(49050), 'finished', 3);
});

test('pause on a boundary settles the next phase or finishes without a hidden extra second', () => {
  const clock = session({ prep: false, rounds: 2 });
  clock.start(0);
  expect(clock.pause(10000), 'rest', 1, 5, 5, null, true);
  expect(clock.resume(11000), 'rest', 1, 5, 5);
  expect(clock.pause(26000), 'finished', 2);
  expect(clock.resume(29500), 'finished', 2);
});

test('retry starts the current round with preparation or resets the current rest', () => {
  const clock = session();
  clock.start(0);
  clock.pause(16000);
  expect(clock.retry(20000), 'rest', 1, 5, 5);
  expect(clock.tick(25000), 'work', 2, 10, 10);
  clock.pause(31000);
  expect(clock.retry(40000), 'ready', 2, 3, 3);
  expect(clock.retry(42000), 'ready', 2, 3, 3);
  expect(clock.tick(45000), 'work', 2, 10, 10);
  expect(clock.tick(55000), 'rest', 2, 5, 5);
  expect(clock.tick(60000), 'work', 3, 10, 10);
  expect(clock.tick(70000), 'finished', 3);
});

test('late callbacks and sleep jump directly to the scheduled round without drift', () => {
  const clock = session({ rounds: 99, rest: 0, prep: false });
  clock.start(0);
  expect(clock.tick(1004.25), 'work', 1, 9, 10, 996);
  expect(clock.tick(80999.75), 'work', 9, 10, 10, 1);
  expect(clock.tick(81435), 'work', 9, 9, 10, 565);
  expect(clock.tick(80000), 'work', 9, 9, 10, 565);
  expect(clock.tick(980000), 'work', 99, 10, 10);
  expect(clock.tick(990000), 'finished', 99);
  expect(clock.tick(86400000), 'finished', 99);
});

test('fractional browser timestamps never add a phantom second at a boundary', () => {
  const clock = session();
  const start = 1096.02;
  expect(clock.start(start), 'ready', 1, 3, 3);
  expect(clock.tick(start + 3000), 'work', 1, 10, 10);
  expect(clock.tick(start + 13000), 'rest', 1, 5, 5);
  expect(clock.tick(start + 43000), 'finished', 3);
});

test('invalid settings cannot create negative or zero-length rounds', () => {
  for (const bad of [{ duration: 0 }, { rounds: 0 }, { rest: -1 }, { duration: 1.5 }, { rest: NaN }]) {
    assert.throws(() => session(bad), RangeError);
  }
});
