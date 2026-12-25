// The lift as a pure function of one progress value (research note 18, C.2). No DOM, no three.js.
//
//   lift 0            print     the sketch lies flat on the page
//   0    .. 0.05      register  nothing moves: the flat ribbons take over from the print
//   0.05 .. 0.55      peel      a pen clock walks the strokes; each point stands up behind the pen
//   0.55 .. 0.61      hold      the finished sketch stands at full ink, back strokes and all (critic r4, 7)
//   0.61 .. 0.75      shade     solids fade in by dithered alpha, hull outlines on
//   0.75 .. 1         settle    the model lands (a small squash), its blob shadow arrives, channels go live

export const PHASES = Object.freeze({ register: 0.05, peel: 0.55, shade: 0.75 });
/** The share of the lift the finished sketch holds at full ink before the solid shades in. */
export const INK_HOLD = 0.06;
/** How long a point takes to stand up after the pen has passed it, in pen-clock units. */
export const HINGE = 0.28;
/** Cabinet-oblique depth offset of the flat sketch: 0.4 at 35 degrees (T 15, 3.1). */
export const CABINET = Object.freeze([0.4 * Math.cos((35 * Math.PI) / 180), 0.4 * Math.sin((35 * Math.PI) / 180)]);

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/**
 * @param {number} lift 0..1
 * @param {{ reduced?: boolean, cheap?: boolean }} [mode] reduced: cross-fade only; cheap: strokes stand together
 * @returns {{ pen: number, all: number, ink: number, solid: number, hull: number, settle: number, shadow: number, squash: number, live: boolean, front: number }}
 *   pen: pen clock, 0 .. 1 + HINGE; all: -1 for the per-point pen, else one stand value for every
 *   point; ink: stroke opacity; solid: solid opacity; front: 1 while the pen is on the paper, falling to 0 over the hold
 */
export function liftPhases(lift, mode = {}) {
  const L = clamp01(lift);
  if (mode.reduced) {
    const on = smooth(0.2, 0.8, L);
    return { pen: 0, all: L > 0.5 ? 1 : 0, ink: 1, solid: L > 0.5 ? on : 0, hull: L > 0.5 ? 1 : 0, settle: on, shadow: on, squash: 0, live: L >= 1, front: 0 };
  }
  const peel = clamp01((L - PHASES.register) / (PHASES.peel - PHASES.register));
  const solid = smooth(PHASES.peel + INK_HOLD, PHASES.shade, L);
  const settle = clamp01((L - PHASES.shade) / (1 - PHASES.shade));
  return {
    pen: peel * (1 + HINGE),
    all: mode.cheap ? smooth(0, 1, peel) : -1,
    ink: 1,
    solid,
    hull: solid > 0.6 ? 1 : 0,
    settle,
    shadow: smooth(0, 1, settle),
    squash: Math.sin(Math.PI * settle) * (1 - settle) * 0.07,
    live: L >= 1,
    // 1 while the pen is on the paper; it falls to 0 over the hold, and with it the faint back strokes come up to full ink
    front: peel <= 0 ? 0 : peel < 1 ? 1 : 1 - smooth(PHASES.peel, PHASES.peel + INK_HOLD * 0.8, L),
  };
}

/**
 * Where a point of the model is at a stand value u (the same maths the ribbon shader runs).
 * Local frame: x across, y away from the reader, z up; `foot` is the y of the hinge line.
 * @param {number[]} q [x, y, z] @param {number} u 0 flat .. 1 standing @param {number} foot
 * @returns {number[]}
 */
export function popLocal(q, u, foot = 0) {
  const s = clamp01(u);
  const a = (Math.PI / 2) * s * s * (3 - 2 * s);
  const lam = s ** 8;
  const d = q[1] - foot;
  const X = q[0] + (1 - lam) * d * CABINET[0];
  const H = q[2] + (1 - lam) * d * CABINET[1];
  return [X, foot + H * Math.cos(a) + lam * d, H * Math.sin(a)];
}

/**
 * The pen's schedule over a list of stroke lengths: when each stroke starts and how long it takes,
 * in 0..1 of the peel (T 15, 3.1: dur = clamp(length / 300, 0.1, 0.55) s, 35 ms gap, rescaled).
 * @param {number[]} lengths @param {number} ref the length the pen covers in one second
 * @returns {{ t0: number, dur: number }[]}
 */
export function penSchedule(lengths, ref) {
  let t = 0;
  const raw = lengths.map((len) => {
    const dur = Math.min(0.55, Math.max(0.1, len / Math.max(ref, 1e-9)));
    const entry = { t0: t, dur };
    t += dur + 0.035;
    return entry;
  });
  const total = Math.max(t - 0.035, 1e-9);
  return raw.map((e) => ({ t0: e.t0 / total, dur: e.dur / total }));
}
