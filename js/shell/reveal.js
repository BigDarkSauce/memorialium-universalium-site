// The reveal model: how many beats have been revealed, which one is shown, and an append-only log.
// Stepping back moves the position and deletes nothing (master prompt 5.5). Every function returns a
// new state, or the same object when nothing changes.

/**
 * @typedef {{ revealed: number, pos: number, log: { t: string, i: number }[] }} Reveal
 * revealed: beats revealed so far (0 = only the question); pos: the beat shown, 0..revealed.
 */

/** @returns {Reveal} */
export function initial() {
  return { revealed: 0, pos: 0, log: [] };
}

const logged = (s, t, i, more) => ({ ...s, ...more, log: [...s.log, { t, i }] });

/**
 * One step on: walks forward through what is already revealed, otherwise reveals exactly one beat.
 * @param {Reveal} s
 * @param {number} total beats in the lesson
 * @param {{ blocked?: boolean }} [opts] blocked: the shown beat still waits for the learner's act
 * @returns {Reveal}
 */
export function next(s, total, opts = {}) {
  if (s.pos < s.revealed) return forward(s);
  if (opts.blocked || s.revealed >= total) return s;
  return logged(s, 'reveal', s.revealed + 1, { revealed: s.revealed + 1, pos: s.revealed + 1 });
}

/** @param {Reveal} s @returns {Reveal} one beat back; nothing is deleted */
export function back(s) {
  if (s.pos <= 0) return s;
  return logged(s, 'back', s.pos - 1, { pos: s.pos - 1 });
}

/** @param {Reveal} s @returns {Reveal} one beat forward through beats already revealed */
export function forward(s) {
  if (s.pos >= s.revealed) return s;
  return logged(s, 'forward', s.pos + 1, { pos: s.pos + 1 });
}

/** @param {Reveal} s @param {number} i @returns {Reveal} straight to a revealed beat */
export function jump(s, i) {
  if (!Number.isInteger(i) || i < 0 || i > s.revealed || i === s.pos) return s;
  return logged(s, 'jump', i, { pos: i });
}

/**
 * @param {unknown} raw a value read from storage
 * @param {number} total
 * @returns {Reveal} the stored state if it is sound, otherwise a fresh one
 */
export function restore(raw, total) {
  const r = raw && typeof raw === 'object' ? /** @type {any} */ (raw) : null;
  if (!r || !Number.isInteger(r.revealed) || !Number.isInteger(r.pos)) return initial();
  if (r.revealed < 0 || r.revealed > total || r.pos < 0 || r.pos > r.revealed) return initial();
  const log = Array.isArray(r.log) ? r.log.filter((e) => e && typeof e.t === 'string' && Number.isInteger(e.i)).map((e) => ({ t: e.t, i: e.i })) : [];
  return { revealed: r.revealed, pos: r.pos, log };
}
