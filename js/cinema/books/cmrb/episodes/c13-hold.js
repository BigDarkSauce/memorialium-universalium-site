/**
 * Film c13 (book cmrb): the station's hold, in the steering scene (plan section 4, c13 "Hold"). The learner walks toward a
 * goal at 20°, turns their eyes at ω and sets the gain g of the eye-command copy, then places the obstacle. What is left of
 * the rotation, (1 − g)ω, moves the false focus by (1 − g)ωZ/Tz at each depth (H.efferenceResidual: the chalk ruler's ticks);
 * the heading read at 10 m feeds STARS, S(φ) = G(φ; read heading, 20) + G(φ; 20, 20) − 0.6 G(φ; obstacle, 10), and the marble
 * rolls to its peak (H.steer). Every number is computed.
 */
import * as V from './c13-values.js';
import { ridgeCrest, walker, ruler, onFloor } from './c13-kit.js';
import { poles, STEER, steerSlate, summits } from './c13-sets2.js';

const { f1, f2, mn } = V;
const GOAL = 20; const Z_READ = 10;

/** What the walker sees and does for a state { omega (deg/s), g, obstacle (deg) }. */
export function holdRun(s) {
  const omega = s.omega * V.DEG;
  const shifts = V.DEPTHS.map((Z) => V.H.efferenceResidual({ g: s.g, omega, Z, Tz: V.TZ }).shiftDeg);
  const read = V.H.efferenceResidual({ g: s.g, omega, Z: Z_READ, Tz: V.TZ }).shiftDeg;
  const input = { heading: read, goal: GOAL, obstacle: s.obstacle, obstacleAmp: V.AMP_O };
  return { shifts, read, input, st: V.H.steer(input) };
}

const RC = [-4.6, STEER.WC[1] + 0.02, 0.4];

export const SNOW_HOLD = Object.freeze({
  id: 'snow-and-sand',
  title: 'Your turn: turn your eyes, trust the copy, place the obstacle',
  goal: 'Turn your eyes at 1°/s or more, raise the copy until the false focus at 10 m is within 1°, and place the obstacle so the walker swerves past the goal\'s side.',
  start: Object.freeze({ omega: 0, g: 0, obstacle: 14 }),
  camera: Object.freeze({ pos: [0.0, 5.4, 7.6], look: [0.0, -1.2, -0.6], phone: Object.freeze({ look: [-1.1, -1.5, 0.7], span: 7.2 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'omega', label: 'eye turn ω', min: 0, max: 2, step: 0.25, unit: '°/s' }),
    Object.freeze({ id: 'g', label: 'copy gain g', min: 0, max: 1, step: 0.1 }),
    Object.freeze({ id: 'obstacle', label: 'obstacle direction', min: 0, max: 20, step: 1, unit: '°' }),
  ]),
  judge: (s) => {
    const { read, st } = holdRun(s);
    if (s.omega < 1 - 1e-9) return { won: false, say: `Your eyes turn at ${f2(s.omega)}°/s. Turn them at 1°/s or more.` };
    if (Math.abs(read) > 1 + 1e-9) return { won: false, say: `The false focus at 10 m is ${f2(read)}° off. Raise the copy gain.` };
    if (!(st.direction > GOAL)) return { won: false, say: `The marble sits at ${mn(st.direction)}°. Move the obstacle to the heading's side of the midpoint.` };
    return { won: true, say: `Heading read within ${f2(Math.abs(read))}°; the walker swerves to ${f2(st.direction)}°, past the goal's side.` };
  },
  readout: (s) => {
    const { shifts, read, st } = holdRun(s);
    return `false focus at 2, 5, 10, 20 m: ${shifts.map(f1).join(', ')}° · heading read ${f2(read)}° · steer ${mn(st.direction)}°${st.tie ? ' (a tie)' : ''}`;
  },
  layout: (s, prev, mix) => {
    const m = (k) => prev[k] + (s[k] - prev[k]) * mix;
    const now = { omega: m('omega'), g: m('g'), obstacle: m('obstacle') };
    const { shifts, input } = holdRun(now);
    return [
      ...ridgeCrest('hd', STEER.WC, STEER.RR, input, { k: STEER.KH }),
      ...walker('hd-w', STEER.WC, input.heading),
      ...poles('hd-p', input),
      ...ruler('hd-ru', RC, 0.15, shifts, { span: 12 }),
      ...summits('hd-sum', input),
      ...steerSlate(),
    ];
  },
  labels: (s) => {
    const { shifts, read, st } = holdRun(s);
    return [
      { id: 'hr', text: `ticks: ${shifts.map(f1).join(', ')}° (2, 5, 10, 20 m)`, at: [RC[0] + 0.9, RC[1] + 0.05, RC[2] + 0.5], tone: 'gold', size: 'xs' },
      { id: 'hh', text: `heading read ${f2(read)}° · steer ${mn(st.direction)}°`, at: [-3.9, STEER.WC[1] + 1.7, 0.2], tone: 'gold', size: 'sm' },
      { id: 'ho', text: `obstacle ${f1(s.obstacle)}°`, at: onFloor(STEER.WC, s.obstacle, 1.55, 1.15), tone: 'light', size: 'xs' },
    ];
  },
});
