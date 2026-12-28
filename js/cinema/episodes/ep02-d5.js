/**
 * Episode 2, deep dive 5: "Deciphering the tablet" (plan s1.dv15, docs/rebuild/geb-study/coverage/s1.json; Chapter II,
 * isomorphism, decoding an unknown system, meaningless and meaningful interpretations, in our words). It branches from the
 * seal. Two brass gears mesh, one with symbols on its teeth and one with words; a rule step turns both, and with one tooth
 * wrong they jam. Glass overlays are laid on a carved tablet in turn: nonsense, falsehood, a reading that fails out in the
 * fog, and the one that fits every line. Four iron weathervanes on a barn roof: nailed, sticking, turning with the smoke
 * and pointing exactly against it. Every reading, score and share is computed (js/core/geb/pq-dives-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { string, parse, theorems, isTheorem, interpret, step, axiom } from '../../core/geb/pq.js';
import { ASSIGNMENTS, assignedTruth, readAs, READINGS, agreement } from '../../core/geb/pq-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, FLOOR } from '../dive-kit.js';

// phone: what a 390 px phone shows at this key ({ look, span }, docs/MAKING-OBJECTS.md "On a phone"); desktop ignores it
const V = (at, pos, look, s = 6.0, phone = null) => ({ at, pos, look, span: s, ...(phone ? { phone } : {}) });
const PH = (look, span) => ({ look, span });
const PH_GEARS = PH([0, 0.5, 0], 4.4); const PH_TAB = PH([-0.2, -0.25, -0.5], 3.9); const PH_FOG = PH([-0.1, 0.3, 0.2], 4.4); const PH_BARN = PH([0, 0.2, 0], 5.2);
const up = (local, a, b) => span(local, a, b);
const lit = (local, a, b, c = Infinity, d = Infinity) => up(local, a, b) * (1 - up(local, c, d));
const TAU = Math.PI * 2;

// ---- computed --------------------------------------------------------------------------------------------------------
const T200 = theorems(21).slice(0, 200);
const SCORE = ASSIGNMENTS.map((a) => ({ a, true: T200.filter((s) => { const { x, y, z } = parse(s); return assignedTruth(a, x, y, z) === true; }).length, silent: T200.filter((s) => { const { x, y, z } = parse(s); return assignedTruth(a, x, y, z) === null; }).length }));
const RIGHT = ASSIGNMENTS[0]; const WRONG = ASSIGNMENTS.find((a) => a.p === 'equals' && a.q === 'plus');
const NONSENSE = ASSIGNMENTS.find((a) => a.p === 'plus' && a.q === 'taken from');
const SHARE = Object.fromEntries(['horse', 'atMost', 'plus', 'against'].map((k) => [k, agreement(READINGS[k], 6)]));
const pct = (k) => `${Math.round(100 * SHARE[k].share)}%`;

// ---- gears -----------------------------------------------------------------------------------------------------------
const STEPS = [[2, 1, 3], [2, 2, 4], [2, 3, 5], [2, 4, 6]]; const STEP_AT = [0, 11.2, 14.0, 17.0];
const teethTurned = (local) => STEP_AT.reduce((n, t, k) => n + (k ? up(local, t, t + 0.8) : 0), 0);
const GR = 0.85; const GX = 0.92;

export const PLAY = Object.freeze({
  id: 'ep02d5',
  title: 'Deciphering the tablet',
  scenes: [
    {
      id: 'gears', dur: 34, title: 'Two tiers of a match',
      beats: [
        { at: 0.4, say: 'Two gears: one carries symbols, the other words; their teeth mesh.' },
        { at: 5.6, say: 'Lower tier: p with plus, q with equals, hyphens with numbers.', concept: 'interpretation' },
        { at: 10.8, say: 'Upper tier: each theorem turns with one true sum, step for step.' },
        { at: 16.0, say: 'Only once the lower tier is chosen can the upper be seen.' },
        { at: 21.2, say: 'One tooth wrong, p as equals and q as plus: the gears jam.' },
        { at: 26.4, say: 'Noticing such a match is real knowledge: it is where meaning comes from.' },
        { at: 30.8, say: 'The match holds whether or not anyone lights the threads.' },
      ],
      camera: [V(3, [0, 0.4, 7.8], [0, 0.3, 0], 5.0, PH_GEARS), V(18, [1.6, 1.0, 7.0], [0, 0.3, 0], 4.8, PH_GEARS), V(26, [-1.4, 0.6, 7.2], [0, 0.3, 0], 4.8, PH_GEARS), V(34, [0, 0.5, 7.8], [0, 0.3, 0], 5.0, PH_GEARS)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 11.0, dur: 0.8, lift: 0.2 }, { at: 13.8, dur: 0.8, lift: 0.2 }, { at: 16.8, dur: 0.8, lift: 0.2 }, { at: 21.2, dur: 1.0, lift: 0.3 }, { at: 26.4, dur: 1.0, lift: 0.3 }],
    },
    {
      id: 'tablet', dur: 37, title: 'Overlays on a tablet',
      beats: [
        { at: 0.4, say: 'An unknown system: guess meanings until its theorems read true.' },
        { at: 5.6, say: 'No method but trial and error, as with Linear B; then a click.', concept: 'decipherment' },
        { at: 10.8, say: 'Nonsense words; then a reading false on every line. Both fail.' },
        { at: 16.0, say: 'This one fits the first lines and fails out in the fog.' },
        { at: 21.2, say: 'The right one: every line, and every new line, reads a true sum.' },
        { at: 26.4, say: 'Designers start from a meaning, so the match is no accident; still, prove it.' },
        { at: 31.6, say: 'Finite checks never cover infinite theorems; for pq, induction does.' },
      ],
      camera: [V(3, [-0.2, 0.7, 7.4], [-0.2, 0.5, -0.6], 4.6, PH_TAB), V(13, [-0.2, 0.7, 7.0], [-0.2, 0.5, -0.6], 4.4, PH_TAB), V(19, [0.3, 1.05, 5.6], [0.2, -1.2, 0.6], 4.6, PH_FOG), V(24, [0.2, 1.1, 6.8], [0.1, -0.85, 0.4], 4.8, PH_FOG), V(37, [-0.1, 0.45, 8.6], [-0.1, -0.3, -0.2], 5.0, PH_TAB)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.0, lift: 0.3 }, { at: 13.4, dur: 1.0, lift: 0.3 }, { at: 16.0, dur: 1.2, lift: 0.3 }, { at: 21.0, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'vanes', dur: 36, title: 'Four weathervanes',
      beats: [
        { at: 0.4, say: 'Any symbols can be given any words; most readings mean nothing.' },
        { at: 5.6, say: 'p as horse, q as happy, hyphen as apple: theorems sound no truer.' },
        { at: 10.8, say: 'A meaningful reading tracks truth, as a free vane tracks the wind.', concept: 'meaningful interpretation' },
        { at: 16.0, say: 'Pointing exactly against the wind still tells the wind: a reversed sign.' },
        { at: 21.2, say: 'Meaning is the status of a reading that carries the isomorphism.' },
        { at: 26.4, say: 'A half-fitting reading follows for a while, then sticks.' },
        { at: 31.2, say: 'Degrees of fit are easy to name and hard to measure.' },
      ],
      camera: [V(3, [0, 0.2, 7.6], [0, 0.4, 0], 4.8, PH_BARN), V(20, [0.8, 0.4, 7.2], [0, 0.5, 0], 4.6, PH_BARN), V(36, [-0.4, 0.2, 7.6], [0, 0.4, 0], 4.8, PH_BARN)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.5, lift: 0.6 }, { at: 10.6, dur: 1.4, lift: 0.3 }, { at: 16.0, dur: 1.4, lift: 0.3 }, { at: 26.0, dur: 1.4, lift: 0.3 }],
    },
  ],
});

// ---- the tablet ------------------------------------------------------------------------------------------------------
const LINES = ['-p-q--', '--p--q----', '---p-q----', '--p---q-----'];
const LY = [1.75, 1.15, 0.55, -0.05];
const FOG = [string(4, 4, 8), string(3, 6, 9), string(5, 5, 10)];
const FOGZ = [0.55, 1.05, 1.55];
const halfTruth = (x, y, z) => READINGS.half.truth(x, y, z);
// the score labels stand beside the tablet, clear of the film's title at the top of the frame
const SCORE_AT = [2.35, 1.95, -0.3];
const overlay = (k, from, to, read, tone, delay = 0.3, tint) => [
  { id: `ov${k}`, kind: 'slab', material: 'glass', channel: 2, pos: [-0.2, 0.75, -0.48], size: [2.8, 2.6, 0.04], from, to, delay, g: 220 },
  ...LINES.map((s, i) => { const { x, y, z } = parse(s); return { id: `ov${k}r${i}`, kind: 'text', overlaps: 'the tablet\'s top lines pass under the badge during the fog close-up', text: read(x, y, z), font: 'serif', height: 0.2, material: tone(x, y, z), channel: 3, pos: [-0.2, LY[i] - 0.3, -0.1], from, to, delay, ...(tint ? { tint } : {}), g: 220 }; }),
];
// ---- the vanes -------------------------------------------------------------------------------------------------------
const WIND = [0.3, 1.6, 2.6, -0.8]; const WIND_AT = [0.4, 10.6, 16.0, 26.0];
const windAt = (local) => WIND.reduce((w, v, k) => (k ? w + (v - WIND[k - 1]) * up(local, WIND_AT[k], WIND_AT[k] + 1.2) : v), 0);
const VANES = Object.freeze([
  { x: -1.65, key: 'horse', angle: () => 0.0 },
  { x: -0.75, key: 'atMost', angle: (local) => (local < 26.0 ? windAt(local) : WIND[2]) },
  { x: 0.15, key: 'plus', angle: (local) => windAt(local) },
  { x: 1.05, key: 'against', angle: (local) => windAt(local) + Math.PI },
]);
const RIDGE = 0.2; const PITCH = 0.55; const EAVE = RIDGE - 0.7 * Math.tan(PITCH) - 0.1; // walls meet the roof's underside
function vane(v, local) {
  const t = v.angle(local); const d = [Math.cos(t), 0, -Math.sin(t)]; const c = [v.x, 1.05, 0];
  const at = (k) => c.map((u, i) => u + k * d[i]);
  return [
    { id: `vane${v.key}-post`, kind: 'bar', material: 'iron', channel: 2, a: [v.x, RIDGE, 0], b: [v.x, 1.1, 0], thick: 0.03, g: 50 },
    { id: `vane${v.key}-arrow`, kind: 'bar', material: 'iron', channel: 2, a: at(-0.32), b: at(0.34), thick: 0.025, g: 60 },
    { id: `vane${v.key}-head`, kind: 'spheres', material: 'brass', channel: 2, points: [at(0.34)], radius: 0.05, g: 20 },
    { id: `vane${v.key}-tail`, kind: 'slab', material: 'iron', channel: 2, pos: at(-0.24), size: [0.2, 0.18, 0.025], rot: [0, t, 0], g: 40 },
  ];
}
const smoke = (w) => (j, c) => { const u = (j / c) ** 0.8; const s = 1.6 * u; return [1.85 + s * Math.cos(w) + 0.08 * Math.sin(j * 1.3), 1.05 + 0.5 * u + 0.25 * u * u + 0.06 * Math.sin(j * 2.1), -0.3 - s * Math.sin(w) + 0.08 * Math.cos(j * 1.7)]; };

const SETS = {
  gears: {
    layout: (local) => {
      const n = teethTurned(local); const jam = lit(local, 21.6, 22.0, 26.0, 26.4) * 0.05 * Math.sin(local * 40);
      const aL = (n * TAU) / 12 + jam; const aR = -aL + TAU / 24;
      const lab = (cx, a, words, side, from, to, tint) => words.map((w, i) => { const t = a + (i * TAU) / 3 + Math.PI / 2; return { id: `${side}l${i}.${from}`, kind: 'text', text: w, font: w.length > 1 ? 'serif' : 'mono', height: w.length > 1 ? 0.19 : 0.32, material: 'root', tint: tint ?? '#1e120a', channel: 3, pos: [cx + 0.5 * Math.cos(t), 0.3 + 0.5 * Math.sin(t), 0.28], from, to, g: 90 }; });
      const out = [
        // a clock case standing on the floor: the gears turn on axles set in its back, the plaque is screwed to its face
        { id: 'case', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2826', pos: [0, (FLOOR + 2.05) / 2, -0.35], size: [4.2, 2.05 - FLOOR, 0.2], g: 300 },
        { id: 'gearL', kind: 'gear', material: 'brass', channel: 2, pos: [-GX, 0.3, 0], radius: GR, teeth: 12, angle: aL, thick: 0.2, g: 300 },
        { id: 'gearL-axle', kind: 'bar', material: 'iron', channel: 2, a: [-GX, 0.3, -0.25], b: [-GX, 0.3, 0.13], thick: 0.07, g: 30 },
        { id: 'gearR', kind: 'gear', material: 'brass', channel: 2, pos: [GX, 0.3, 0], radius: GR, teeth: 12, angle: aR, thick: 0.2, g: 300 },
        { id: 'gearR-axle', kind: 'bar', material: 'iron', channel: 2, a: [GX, 0.3, -0.25], b: [GX, 0.3, 0.13], thick: 0.07, g: 30 },
        ...lab(-GX, aL, ['p', 'q', '-'], 'L', 0, Infinity),
        ...lab(GX, aR, ['plus', 'equals', 'one'], 'R', 0, 4), ...lab(GX, aR, ['equals', 'plus', 'one'], 'R', 4, 5, '#7a2a1a'), ...lab(GX, aR, ['plus', 'equals', 'one'], 'R', 5, Infinity),
        { id: 'threads', kind: 'cloud', material: 'light', body: false, g: 360, k: 1.2, points: (j, c) => { const i = j % 3; const u = (j / c) * 1.0; const tl = aL + (i * TAU) / 3 + Math.PI / 2; const tr = aR + (i * TAU) / 3 + Math.PI / 2; const a = [-GX + 0.5 * Math.cos(tl), 0.3 + 0.5 * Math.sin(tl), 0.3]; const b = [GX + 0.5 * Math.cos(tr), 0.3 + 0.5 * Math.sin(tr), 0.3]; const h = Math.sin(u * Math.PI) * 0.4; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h, 0.32 + h * 0.5]; } },
        { id: 'plaque', kind: 'slab', material: 'stone', channel: 1, pos: [0, 1.75, -0.21], size: [3.9, 0.42, 0.08], g: 160 },
      ];
      STEPS.forEach((g, k) => {
        const to = k < 3 ? k + 1 : 4;
        out.push({ id: `str${k}`, kind: 'text', text: string(...g), font: 'mono', height: 0.22, material: 'gold', channel: 3, pos: [-GX, 1.74, 0.16], from: k, to, g: 260 });
        out.push({ id: `sum${k}`, kind: 'text', text: interpret(string(...g)), font: 'serif', height: 0.2, material: 'gold', channel: 3, pos: [GX, 1.74, 0.16], from: k, to, g: 260 });
      });
      out.push({ id: 'strJ', kind: 'text', text: string(2, 4, 6), font: 'mono', height: 0.22, material: 'gold', channel: 3, pos: [-GX, 1.74, 0.16], from: 4, g: 260 });
      out.push({ id: 'sumJ', kind: 'text', text: readAs(WRONG, 2, 4, 6), font: 'serif', height: 0.2, material: 'rust', channel: 3, pos: [GX, 1.74, 0.16], from: 4, to: 5, g: 260 });
      out.push({ id: 'sumK', kind: 'text', text: interpret(string(2, 4, 6)), font: 'serif', height: 0.2, material: 'gold', channel: 3, pos: [GX, 1.74, 0.16], from: 5, g: 260 });
      return out;
    },
    labels: (local, end) => [
      { id: 'lo', text: 'lower tier: symbol to word', at: [0, -0.85, 0.4], tone: 'light', size: 'xs', alpha: lit(local, 6.0, 6.6, 10.6, 11.2) },
      { id: 'hi', text: 'upper tier: theorem to true sum', at: [0, -0.85, 0.4], tone: 'gold', size: 'xs', alpha: lit(local, 11.4, 12.0, 21.0, 21.6) },
      { id: 'jam', text: `"${readAs(WRONG, 2, 4, 6)}" is false: jammed`, at: [0, -0.85, 0.4], tone: 'ember', size: 'xs', alpha: lit(local, 22.2, 22.8, 26.2, 26.8) },
      { id: 'all', text: '100 sums up to 10 + 10: one theorem each, and back', at: [0, -0.85, 0.4], tone: 'gold', size: 'xs', alpha: end(27.2) },
    ],
  },
  tablet: {
    layout: () => [
      { id: 'base', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4640', pos: [-0.2, -1.25, -0.6], size: [3.3, 1.3, 0.6], g: 200 },
      { id: 'tablet', kind: 'slab', material: 'stone', channel: 1, tint: '#57524a', pos: [-0.2, 0.85, -0.6], size: [3.0, 2.8, 0.2], g: 500 },
      ...LINES.map((s, i) => ({ id: `line${i}`, kind: 'text', overlaps: 'the tablet\'s top lines pass under the badge during the fog close-up', text: s, font: 'mono', height: 0.3, material: 'chalk', channel: 3, pos: [-0.2, LY[i], -0.38], g: 60 * s.length })),
      ...FOG.map((s, i) => ({ id: `fog${i}`, kind: 'text', overlaps: 'the fog lines lie off frame below the tablet until the reading moves out to them', text: s, font: 'mono', height: 0.2, material: 'chalk', channel: 3, pos: [-0.2, FLOOR + 0.04, FOGZ[i]], rot: [-Math.PI / 2, 0, 0], g: 50 * s.length })),
      { id: 'mist', kind: 'cloud', material: 'smoke', body: false, g: 900, k: 0.45, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.754878) % 1; const w = (j * 0.56984) % 1; return [-2.4 + 4.4 * u, FLOOR + 0.05 + 0.6 * v * v, 0.25 + 1.7 * w]; } },
      ...overlay('A', 1, 2, (x, y, z) => readAs(NONSENSE, x, y, z), () => 'chalk'),
      ...overlay('B', 2, 3, (x, y, z) => readAs(WRONG, x, y, z), () => 'rust', -1.2, '#f2895a'), // the false reading in a light rust, solid early in its caption
      ...overlay('C', 3, 4, (x, y, z) => readAs(RIGHT, x, y, z), (x, y, z) => (halfTruth(x, y, z) ? 'gold' : 'rust')),
      ...overlay('D', 4, Infinity, (x, y, z) => readAs(RIGHT, x, y, z), () => 'gold'),
    ],
    labels: (local, end) => {
      const fogRead = (tag, ok) => FOG.map((s, i) => { const { x, y, z } = parse(s); const v = tag === 'half' ? halfTruth(x, y, z) : x + y === z; return { id: `f${tag}${i}`, text: tag === 'half' ? `${x} plus ${y} equals ${v ? z : 7}` : interpret(s), at: [1.75, FLOOR + 0.25, FOGZ[i]], tone: v ? 'gold' : 'ember', size: 'xs', alpha: ok }; });
      return [
        { id: 'sA', text: `"${NONSENSE.p}, ${NONSENSE.q}": ${SCORE.find((s) => s.a === NONSENSE).silent} of 200 say nothing`, at: SCORE_AT, tone: 'dim', size: 'xs', alpha: lit(local, 11.4, 12.0, 13.2, 13.6) },
        { id: 'sB', text: `"${WRONG.p}, ${WRONG.q}": ${SCORE.find((s) => s.a === WRONG).true} of 200 true`, at: SCORE_AT, tone: 'ember', size: 'xs', alpha: lit(local, 14.2, 14.8, 15.8, 16.2) },
        ...fogRead('half', lit(local, 17.4, 18.0, 20.8, 21.2)),
        ...fogRead('plus', lit(local, 22.2, 22.8, 26.0, 26.6)),
        { id: 'six', overlaps: 'the count stands over the tablet\'s top line during the fog close-up', text: `all 6 word pairs on 200 theorems: ${SCORE.filter((s) => s.true === 200).length} fit every line`, at: SCORE_AT, tone: 'gold', size: 'xs', alpha: lit(local, 22.4, 23.0, 31.2, 31.8) },
        { id: 'ind', text: 'axioms true; a + b = c gives a + (b+1) = c + 1', at: SCORE_AT, tone: 'gold', size: 'xs', alpha: end(32.0) },
      ];
    },
  },
  vanes: {
    layout: (local) => {
      const out = [
        // one barn: walls up to the eaves, a gable at each end under the ridge, the chimney through the back slope
        { id: 'barn-walls', kind: 'slab', material: 'stone', channel: 1, tint: '#6a3a2a', pos: [0, (FLOOR + EAVE) / 2, 0], size: [4.4, EAVE - FLOOR, 1.4], g: 400 },
        ...[-1, 1].map((k) => ({ id: `barn-gable${k < 0 ? 'L' : 'R'}`, kind: 'extrude', material: 'stone', channel: 1, tint: '#6a3a2a', pos: [k * 2.15, EAVE, 0], rot: [0, Math.PI / 2, 0], outline: [[-0.7, 0], [0.7, 0], [0, RIDGE - EAVE - 0.02]], depth: 0.1, g: 60 })),
        { id: 'barn-roofF', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3330', pos: [0, RIDGE - 0.8 * Math.sin(PITCH), 0.8 * Math.cos(PITCH)], size: [4.6, 0.1, 1.6], rot: [PITCH, 0, 0], g: 250 },
        { id: 'barn-roofB', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3330', pos: [0, RIDGE - 0.8 * Math.sin(PITCH), -0.8 * Math.cos(PITCH)], size: [4.6, 0.1, 1.6], rot: [-PITCH, 0, 0], g: 250 },
        { id: 'barn-chimney', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4a40', pos: [1.85, (EAVE + 1.05) / 2, -0.3], size: [0.36, 1.05 - EAVE, 0.36], g: 100 },
        ...VANES.flatMap((v) => vane(v, local)),
      ];
      WIND.forEach((w, k) => out.push({ id: `smoke${k}`, kind: 'cloud', material: 'smoke', body: false, from: k, to: k + 1, g: 600, k: 0.6, points: smoke(w) }));
      return out;
    },
    labels: (local, end) => [
      { id: 'top', text: 'truth agreeing with theoremhood, 216 strings', at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: lit(local, 11.0, 11.6, 31.0, 31.6) },
      { id: 'h', text: 'says nothing', at: [-1.65, -1.2, 0.8], tone: 'dim', size: 'xs', alpha: end(5.8) },
      { id: 'm', text: `${pct('atMost')}`, at: [-0.75, -1.2, 0.8], tone: 'light', size: 'xs', alpha: end(26.6) },
      { id: 'p', text: `${pct('plus')}`, at: [0.15, -1.2, 0.8], tone: 'gold', size: 'xs', alpha: end(11.0) },
      { id: 'a', text: `${pct('against')}: reversed`, at: [1.05, -1.2, 0.8], tone: 'ember', size: 'xs', alpha: end(16.4) },
      { id: 'horse', text: 'apple horse apple happy apple apple', at: [-1.0, 1.75, 0], tone: 'dim', size: 'xs', alpha: lit(local, 6.0, 6.6, 10.4, 11.0) },
      { id: 'deg', text: 'graded by share: depends on how strings are ordered', at: [0, 2.3, 0], tone: 'dim', size: 'xs', alpha: end(31.8) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Isomorphism; Linear B, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Isomorphism',
  note: 'A deep dive of episode 2 (Chapter II, in our words). Every reading, score and share of agreement is computed over pq strings; the partial reading of the tablet is our own example; Chadwick\'s account of Linear B is cited, not quoted.',
});

export const PROOFS = Object.freeze({
  'pq.iso2': P('for every a, b from 1 to 10 the theorem a p b q a+b reads as a true sum and the sum reads back as that theorem; the swapped tooth (p equals, q plus) reads a shown theorem falsely', () => {
    let cases = 0;
    for (let a = 1; a <= 10; a += 1) for (let b = 1; b <= 10; b += 1) {
      cases += 1; const s = string(a, b, a + b); const r = interpret(s); const [x, , y, , z] = r.split(' ').map(Number);
      if (!isTheorem(s) || x + y !== z || string(x, y, z) !== s) return fail(cases, s);
    }
    if (assignedTruth(WRONG, 2, 4, 6) !== false || step(axiom(2)) !== string(2, 2, 4)) return fail(cases, 'the jam');
    return { ok: true, cases };
  }, { cases: 100, domain: 'the sums a + b with a, b from 1 to 10' }),
  'pq.overlays': P('each of the 6 ways to give p and q the words plus, equals and taken from is scored on 200 theorems: exactly plus/equals and equals/taken-from read every one true, two say nothing, two read every one false', () => {
    let cases = 0;
    for (const s of SCORE) {
      cases += 1; const exact = (s.a.p === 'plus' && s.a.q === 'equals') || (s.a.p === 'equals' && s.a.q === 'taken from');
      if (exact !== (s.true === 200) || (!exact && s.true !== 0)) return fail(cases, `${s.a.p}/${s.a.q}`);
    }
    for (const s of T200) { cases += 1; const { x, y, z } = parse(s); if (assignedTruth(RIGHT, x, y, z) !== true) return fail(cases, s); }
    return { ok: true, cases };
  }),
  'pq.vanes': P('over 216 strings with groups up to 6, "plus" agrees with theoremhood on all, "differs from" on none (a reversed sign), "at most" on most, and the horse reading states nothing', () => {
    let cases = 0;
    for (let x = 1; x <= 6; x += 1) for (let y = 1; y <= 6; y += 1) for (let z = 1; z <= 6; z += 1) {
      cases += 1; const th = isTheorem(string(x, y, z));
      if (READINGS.plus.truth(x, y, z) !== th || READINGS.against.truth(x, y, z) === th || READINGS.horse.truth(x, y, z) !== null) return fail(cases, string(x, y, z));
      if (th && !READINGS.atMost.truth(x, y, z)) return fail(cases, 'at most misses a theorem');
    }
    if (!(SHARE.atMost.share > 0.5 && SHARE.atMost.share < 1)) return fail(cases, 'partial');
    return { ok: true, cases };
  }, { cases: 216, domain: 'every well-formed string with groups 1 to 6' }),
});

export const ANCHORS = Object.freeze({ domain: 'Roof and stone', anchors: Object.freeze([
  Object.freeze({ noun: 'weathervane', shares: 'turns with the wind, so its pointing tells the wind' }),
  Object.freeze({ noun: 'slate', shares: 'a carved surface whose lines run on beyond its edge' }),
  Object.freeze({ noun: 'smoke', shares: 'bends with the wind the vanes may or may not follow' }),
]) });

export const CAST = Object.freeze([
  part('the two tiers of an isomorphism', 'gear', 'brass', 'gears', 'symbols to words below, theorems to true sums above', 'two meshed gears whose labelled teeth are joined by threads of light', 'pq.iso2',
    'gears push each other, but pq and arithmetic do not; the match holds whether or not anyone sees it'),
  part('trying interpretations', 'tracing paper', 'glass', 'tablet', 'readings tried on theorems and scored', 'glass overlays laid on a carved tablet in turn', 'pq.overlays',
    'real decipherers face noise and broken texts; pq is perfectly regular, so the click is too clean'),
  part('an unknown system', 'slate', 'stone', 'tablet', 'theorems found without their meaning', 'a carved tablet whose lines run on into fog', 'pq.overlays',
    'no finite tablet confirms an infinite reading; for pq induction does, for number theory the book finds a gap'),
  part('meaningful and meaningless readings', 'weathervane', 'iron', 'vanes', 'a reading whose truth tracks theoremhood', 'a vane that turns with the smoke, beside one nailed down', 'pq.vanes',
    'a vane is pushed by the wind; no reading is pushed by truth, the turning vane stands for a match of structure'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  tablet: { text: "our example: a partial reading of a tablet", up: 0.86 },
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
