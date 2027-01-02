// All input times are milliseconds from the same clock. Nothing runs until start().
export class CountdownClock {
  #duration;
  #rounds;
  #automatic;
  #rest;
  #prep;
  #firstRound;
  #firstWorkAt;
  #lastTime;
  #pausedAt = null;
  #snapshot = null;

  constructor({ duration, rounds = 1, automatic = false, rest = 0, prep = false }) {
    if (!Number.isSafeInteger(duration) || duration < 1 ||
        !Number.isSafeInteger(rounds) || rounds < 1 ||
        !Number.isSafeInteger(rest) || rest < 0) {
      throw new RangeError('Use whole seconds and at least one round.');
    }
    this.#duration = duration * 1000;
    this.#rounds = rounds;
    this.#automatic = automatic;
    this.#rest = automatic ? rest * 1000 : 0;
    this.#prep = prep ? 3000 : 0;
  }

  get snapshot() { return this.#snapshot; }

  #begin(now, round, restartRest = false) {
    this.#firstRound = round;
    // Restarting a rest places the previous work deadline exactly at now.
    this.#firstWorkAt = now + (restartRest ? -this.#duration : this.#prep);
    this.#lastTime = now;
    this.#pausedAt = null;
    return this.tick(now);
  }

  start(now) { return this.#begin(now, 1); }

  next(now) {
    // Only a tap on an already visible waiting screen can start another round.
    if (this.#snapshot?.phase !== 'wait') return this.tick(now);
    return this.#begin(now, this.#snapshot.round + 1);
  }

  retry(now) {
    const state = this.tick(now);
    if (!state || !state.span) return state;
    return this.#begin(now, state.round, state.phase === 'rest');
  }

  pause(now) {
    const state = this.tick(now);
    if (state?.delay == null) return state;
    this.#pausedAt = this.#lastTime;
    this.#snapshot = Object.freeze({ ...state, paused: true, delay: null });
    return this.#snapshot;
  }

  resume(now) {
    if (this.#pausedAt !== null) {
      this.#firstWorkAt += Math.max(0, now - this.#pausedAt);
      this.#pausedAt = null;
    }
    return this.tick(now);
  }

  #show(phase, round, length = 0, remaining = 0) {
    const seconds = Math.ceil(remaining / 1000);
    const delay = seconds ? Math.ceil(remaining - (seconds - 1) * 1000) : null;
    this.#snapshot = Object.freeze({
      phase, round, seconds, span: length / 1000, paused: false, delay
    });
    return this.#snapshot;
  }

  tick(now) {
    if (this.#pausedAt !== null || this.#firstWorkAt === undefined) return this.#snapshot;
    // Recompute directly from the deadline, even after several missed rounds.
    // A small backward clock adjustment must not revive an earlier round.
    this.#lastTime = Math.max(this.#lastTime, now);
    // Round the difference to microseconds. Decimal browser timestamps can
    // otherwise turn a 3 s count-in into 3000.0000000000005 ms and show "4".
    const elapsed = Math.round((this.#lastTime - this.#firstWorkAt) * 1000) / 1000;
    if (elapsed < 0) return this.#show('ready', this.#firstRound, this.#prep, -elapsed);

    const cycle = this.#duration + this.#rest;
    const completed = this.#automatic ? Math.floor(elapsed / cycle) : 0;
    const round = this.#firstRound + completed;
    const offset = elapsed - completed * cycle;
    if (round > this.#rounds) return this.#show('finished', this.#rounds);
    if (offset < this.#duration) {
      return this.#show('work', round, this.#duration, this.#duration - offset);
    }
    if (round === this.#rounds) return this.#show('finished', round);
    if (!this.#automatic) return this.#show('wait', round);
    // The UI may count in during the last three seconds of this same rest.
    return this.#show('rest', round, this.#rest, cycle - offset);
  }
}
