/**
 * Episode 4, deep dive 8: "The phonograph war, and the screen inside the screen" (plan s5.dv6,
 * docs/rebuild/geb-study/coverage/s5.json; the Tobacco Smoker Rings, parts C to E, in our words). Planned to branch from
 * deep dive 2's goblet, it is hosted on episode 4 and branches from the goblet. A ship rebuilt plank by plank at sea around
 * one oak bench that is never rebuilt, until a wave cut from the ship's own plans strikes the bench; a second ship that
 * assembles itself with no bench breaks too. A golden wax hive at a phonograph's horn, whose guard bees admit only records
 * with the label and the style, and the Tortoise's record that has both. A camera on a tripod facing its own screen: a
 * corridor, a corner that ends it, a spiral, and an echo half a second deep. Every round, admission, size, turn and delay is
 * computed (js/core/geb/consistency-cinema.js).
 */
import { span } from '../../core/cinema/timeline.js';
import { rebuildRounds, HIVE_RECORDS, admit, nested, fixedPoint, apply, depth, echo } from '../../core/geb/consistency-cinema.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at } from './ep01-parts.js';
import { ripples, shards } from './ep04-parts.js';

const up = (l, a, b) => span(l, a, b);

// ---- computed ---------------------------------------------------------------------------------------------------------
const ROUNDS = rebuildRounds(20, 'bench');
const roundAt = (l) => ROUNDS[Math.min(19, Math.max(0, Math.floor((l - 1.0) / 0.5)))];
const ADMITTED = HIVE_RECORDS.filter(admit).length;
const FORGED = Object.freeze({ label: true, style: 'hive', intent: 'harmless' });
const SPIRAL = Object.freeze({ c: [0.05, 0.02], s: 0.9, theta: 10 });
const FIX = fixedPoint(SPIRAL.c, SPIRAL.s, SPIRAL.theta);
const CORNER = Object.freeze({ w: [0.3, 0.18], h: 1.18 }); const CENTRE = Object.freeze({ w: [0, 0], h: 1.18 });

// ---- the ship -----
const AFLOAT = 'the ship rides on the water, which is drawn as grains';
// ---- hive table: the stone plate stands on four short stone feet; records roll along its front, past the hive's door
const FEET = [[-2.9, -0.8], [2.9, -0.8], [-2.9, 1.3], [2.9, 1.3]];
// ---- ------------------------------------------------------------------------------------------------------
const plank = (i, k, y0 = -0.95, scatter = 0, id) => {
  const side = i < 6 ? 1 : -1; const j = i % 6; const x = -1.9 + j * 0.76; const jit = ((k * 7 + i * 13) % 5) * 0.012;
  const dz = side * (0.62 + jit) + scatter * side * (0.4 + (i % 3) * 0.3); const dy = scatter * (0.2 + (i % 4) * 0.12);
  return { kind: 'bar', material: 'wood', channel: 1, tint: ['#7a5232', '#8a6040', '#6a4628', '#94683e'][(k + i) % 4], a: [x - 0.34, y0 + dy, dz], b: [x + 0.34, y0 + dy + 0.02, dz], thick: 0.11, id, g: 30 };
};

// ---- the camera --------------------------------------------------------------------------------------------------------
const MON = [0.9, 0.35, 0]; const SW = 1.15;
const square = (f) => [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(f).map(([x, y]) => [MON[0] + SW * x, MON[1] + SW * y, 0.2]);
const framed = ({ w, h }, n) => { const out = []; let c = [0, 0]; let half = 1; for (let k = 1; k <= n; k += 1) { c = [(c[0] - w[0]) / h, (c[1] - w[1]) / h]; half /= h; if (Math.abs(c[0]) - half >= 1 || Math.abs(c[1]) - half >= 1) break; const cc = c; const hh = half; out.push(square(([x, y]) => [Math.max(-1, Math.min(1, cc[0] + hh * x)), Math.max(-1, Math.min(1, cc[1] + hh * y))])); } return out; };
const spiral = (n) => Array.from({ length: n }, (_, k) => square((z) => { let p = z; for (let i = 0; i <= k; i += 1) p = apply(SPIRAL.c, SPIRAL.s, SPIRAL.theta, p); return p.map((v) => Math.max(-1, Math.min(1, v))); }));
const corridorAt = (l) => (l < 11.6 ? framed(CENTRE, 24) : l < 17.2 ? framed(CORNER, 24) : spiral(20));

export const PLAY = Object.freeze({
  id: 'ep04d8',
  title: 'The phonograph war, and the screen inside the screen',
  scenes: [
    {
      id: 'ship', dur: 34, title: 'A ship rebuilt at sea',
      beats: [
        { at: 0.4, say: 'The Crab\'s new player rebuilt itself before every record, plank by plank.' },
        { at: 5.8, say: 'But the part that does the rebuilding cannot be taken apart meanwhile.' },
        { at: 11.4, say: 'The Tortoise aims his record at that one fixed part. It falls.' },
        { at: 17.0, say: 'Next, a player that assembles itself, like a virus, with no director.' },
        { at: 22.6, say: 'The assembly rule is spread among the parts, but it is still a design.' },
        { at: 28.2, say: 'Anything well defined has a blueprint, and a record can be aimed at it.' },
      ],
      camera: phonedAt([at(3, [0, 1.6, 8.6], [0, -0.6, 0], 6.4), at(12, [1.8, 1.2, 7.0], [0, -0.7, 0], 5.6), at(22, [-1.6, 1.8, 7.4], [0, -0.7, 0], 5.8), at(34, [0, 1.8, 8.6], [0, -0.6, 0], 6.4)], [[0, [0, -0.3, 0], 5.2], [11.8, [-0.4, -0.3, 0], 6.0], [17.4, [0, -0.3, 0], 5.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.6, dur: 0.8, lift: 0.4 }, { at: 17.6, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 28.4, dur: 0.8, lift: 0.4 }],
    },
    {
      id: 'hive', dur: 34, title: 'Guards at the horn',
      beats: [
        { at: 0.4, say: 'The Crab gave up a perfect player for one that merely survives.' },
        { at: 5.8, say: 'Guards admit a record only with the secret label, in the Crab\'s style.' },
        { at: 11.4, say: 'The label is mixed into the music, so it cannot be copied out.' },
        { at: 17.0, say: 'Of 24 kinds of record, the guards admit only those with both.' },
        { at: 22.6, say: 'The Tortoise\'s aim flips: a record that says it can be played here.' },
        { at: 28.2, say: 'A recogniser that is a definite procedure is a blueprint too.' },
      ],
      camera: phonedAt([at(3, [0, 0.8, 8.4], [0, 0.0, 0], 6.2), at(14, [-1.2, 0.6, 7.2], [-0.3, 0.0, 0], 5.6), at(24, [1.0, 1.0, 7.6], [0.3, 0.1, 0], 5.8), at(34, [0, 0.9, 8.4], [0, 0.0, 0], 6.2)], [[0, [-0.3, -0.3, 0], 6.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 23.0, dur: 1.4, lift: 0.4 }],
    },
    {
      id: 'camera', dur: 34, title: 'The screen inside the screen',
      beats: [
        { at: 0.4, say: 'The Crab\'s camera can put anything in sight onto the screen.' },
        { at: 5.8, say: 'Point it at its own screen: a corridor of screens, each inside the last.' },
        { at: 11.4, say: 'Frame a corner: the corridor runs off the edge after a few.' },
        { at: 17.0, say: 'Turn the camera ten degrees: the corridor twists into a spiral.' },
        { at: 22.6, say: 'Screen 20 is turned 200 degrees, 0.12 as wide: one map, repeated.' },
        { at: 28.2, say: 'A hundredth of a second per level: fifty levels lag half a second.' },
      ],
      camera: phonedAt([at(3, [-0.6, 0.8, 8.4], [0.2, 0.2, 0], 6.2), at(14, [0.6, 0.6, 6.4], [0.9, 0.3, 0], 4.4), at(24, [0.9, 0.4, 5.6], [0.9, 0.35, 0], 3.8), at(34, [0.2, 0.7, 7.4], [0.6, 0.3, 0], 5.4)], [[0, [-0.3, 0.2, 0], 5.4], [6.2, [0.9, 0.35, 0], 3.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
});

const SETS = {
  ship: set('sp', (l) => {
    const k = roundAt(l).round; const scatter = up(l, 28.6, 30.0);
    const out = [
      { kind: 'water', material: 'water', channel: 1, pos: [0, -1.35, 0], radius: 4.2, ripple: [0, 0, 0, 0.3] },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#4a3420', pos: [0, -1.2, 0], size: [4.6, 0.35, 1.2], to: 2, float: AFLOAT, g: 220 },
      { kind: 'bar', material: 'root', channel: 1, a: [0.6, -1.0, 0], b: [0.6, 1.4, 0], thick: 0.07, to: 2, float: AFLOAT, g: 60 },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#b08a50', pos: [-0.3, -0.85, 0], size: [1.0, 0.3, 0.42], to: 1, float: AFLOAT, g: 80 },
      { kind: 'text', text: 'oak beam', font: 'serif', height: 0.18, material: 'gold', channel: 3, pos: [-0.3, -0.79, 0.34], to: 1, g: 200 }, // high on the beam's face, above the planks' edges
      shards([-0.3, -0.98, 0], { mat: 'ash', g: 300, spread: 0.7, from: 1, to: 2 }),
      ripples([-3.3, -0.6, 0.2], { rings: 4, g: 300, mat: 'water', dir: 0, arc: Math.PI * 0.5, from: 1, to: 2 }),
      { kind: 'slab', material: 'stone', channel: 1, tint: '#4a3420', pos: [0, -1.2, 0], size: [4.6, 0.35, 1.2], from: 2, alpha: 1 - scatter, float: AFLOAT, g: 220 },
      ripples([-3.3, -0.6, 0.2], { rings: 4, g: 300, mat: 'water', dir: 0, arc: Math.PI * 0.5, from: 3 }),
    ];
    // the planks lie on the hull's top edges (raised a hair so they rest on it, not in it)
    for (let i = 0; i < 12; i += 1) out.push({ ...plank(i, l < 12.6 ? k : 20, -0.92, 0), to: 2, id: `pa${i}`, float: AFLOAT });
    for (let i = 0; i < 12; i += 1) out.push({ ...plank(i, 3, -0.92, scatter * 2), from: 2, id: `pb${i}`, float: AFLOAT });
    return out;
  }, (l, end) => {
    const r = roundAt(l);
    return [
      lab('round', `round ${r.round}: planks ${String(r.hull).padStart(4, '0')} · rebuilder unchanged`, [0, 1.7, 0], { tone: 'light', size: 'xs', alpha: up(l, 1.0, 1.6) * (1 - up(l, 11.2, 11.8)) }),
      lab('aim', 'the record is aimed at the beam', [-0.3, -0.2, 0.4], { tone: 'ember', size: 'xs', alpha: up(l, 11.6, 12.2) * (1 - up(l, 16.8, 17.4)) }),
      lab('rule', 'no beam · the rule lives in the parts\' shapes', [0, 1.7, 0], { tone: 'gold', size: 'xs', alpha: up(l, 20.4, 21.0) * (1 - up(l, 28.0, 28.6)) }),
      lab('turtle', '"Turtle\'s Theorem": the Crab mishears Gödel\'s', [0, 1.7, 0], { tone: 'light', size: 'xs', alpha: up(l, 30.0, 30.6) * end(0) }),
    ];
  }),
  hive: set('hv', (l) => {
    const n = HIVE_RECORDS.length; const i = Math.min(n - 1, Math.max(0, Math.floor((l - 6.0) / 0.45)));
    const rec = l < 23.0 ? HIVE_RECORDS[i] : FORGED; const t = l < 23.0 ? ((l - 6.0) % 0.45) / 0.45 : up(l, 24.2, 27.0);
    const ok = admit(rec); const x = l < 6.0 ? -3.0 : -3.0 + (ok ? 3.9 : 1.7) * Math.min(1, t * 1.4);
    return [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#2c2622', pos: [0, -1.55, 0.25], size: [6.4, 0.2, 2.5], g: 160 },
      ...FEET.map(([fx, fz], k) => ({ id: `hv-foot-${k}`, kind: 'bar', material: 'stone', channel: 1, tint: '#2c2622', a: [fx, -1.65, fz], b: [fx, -1.9, fz], thick: 0.06, g: 12 })),
      { id: 'hv-guard-jaw', kind: 'bowl', material: 'brass', channel: 2, pos: [1.6, 0.2, -0.2], radius: 0.9, depth: 0.8, rot: [0, 0.5, Math.PI / 2], g: 220 },
      { id: 'hv-guard-arm', kind: 'bar', material: 'brass', channel: 2, a: [2.3, 0.2, -0.4], b: [2.6, -1.45, 0], thick: 0.12, g: 60 },
      ...Array.from({ length: 7 }, (_, k) => ({ kind: 'disc', material: 'wax', channel: 2, tint: k % 2 ? '#b8862a' : '#d09a34', pos: [-0.5, -1.3 + k * 0.24, 0], radius: 0.85 * Math.cos((k / 7) * Math.PI * 0.48), thick: 0.24, rot: [-Math.PI / 2, 0, 0], g: 60 })),
      { kind: 'slab', material: 'stone', channel: 1, tint: '#120a04', pos: [-0.5, -1.2, 0.82], size: [0.36, 0.22, 0.06], g: 30 },
      { kind: 'disc', material: 'wax', channel: 2, tint: rec.style === 'hive' ? '#3a2a14' : rec.style === 'tortoise' ? '#1c2a1c' : '#222', pos: [x, -1.247, 1.15], radius: 0.36, thick: 0.04, rot: [-Math.PI / 2 + 0.6, 0, 0], id: 'rec', grains: false },
      { kind: 'disc', material: rec.label ? 'gold' : 'iron', channel: 2, pos: [x, -1.217, 1.18], radius: 0.11, thick: 0.02, rot: [-Math.PI / 2 + 0.6, 0, 0], id: 'lbl', grains: false },
      { kind: 'cloud', material: 'pollen', body: false, g: 360, k: 1.3, points: (j) => { const a = j * 2.39996; const r = 0.5 + 0.35 * ((j * 0.618) % 1); return [-0.5 + r * 1.3 * Math.cos(a), -0.5 + r * Math.sin(a) * 0.9, 0.3 + r * 0.6 * Math.sin(a * 1.7)]; } },
      ripples([1.0, 0.2, 0.2], { rings: 3, g: 220, dir: Math.PI, arc: Math.PI * 0.5, r0: 0.5, from: 1 }),
    ];
  }, (l, end) => {
    const n = HIVE_RECORDS.length; const i = Math.min(n - 1, Math.max(0, Math.floor((l - 6.0) / 0.45))); const rec = HIVE_RECORDS[i];
    return [
      lab('rec', `record ${i + 1}/24: label ${rec.label ? 'yes' : 'no'} · style ${rec.style} · ${admit(rec) ? 'admitted' : 'chomped'}`, [-0.3, 1.7, 0], { tone: admit(rec) ? 'gold' : 'light', size: 'xs', alpha: up(l, 6.0, 6.4) * (1 - up(l, 16.8, 17.4)) }),
      lab('count', `admitted: ${ADMITTED} of ${n} · label AND style`, [-0.3, 1.7, 0], { tone: 'gold', size: 'xs', alpha: up(l, 17.4, 18.0) * (1 - up(l, 22.4, 23.0)) }),
      lab('forged', `the Tortoise's record: ${admit(FORGED) ? 'admitted' : 'chomped'}, plays softly`, [-0.3, 1.7, 0], { tone: 'gold', size: 'xs', alpha: up(l, 24.4, 25.0) * end(0) }),
      lab('henkin', '"I can be played here": Henkin 1952, Löb 1955', [-0.3, -1.95, 0.6], { tone: 'light', size: 'xs', alpha: up(l, 25.6, 26.2) * end(0) }),
      lab('cell', 'in a cell: methyl labels, restriction enzymes', [-0.3, 2.1, 0], { tone: 'light', size: 'xs', alpha: up(l, 12.0, 12.6) * (1 - up(l, 16.8, 17.4)) }),
    ];
  }),
  camera: set('cm', (l) => {
    const paths = corridorAt(l); const lit = l >= 28.4 ? Math.floor((l - 28.4) / 0.18) : -1;
    return [
      { kind: 'slab', material: 'iron', channel: 2, tint: '#1a1c22', pos: [MON[0], MON[1], -0.05], size: [SW * 2 + 0.3, SW * 2 + 0.3, 0.3], g: 220 },
      { kind: 'slab', material: 'glass', channel: 2, tint: '#0c1820', pos: [MON[0], MON[1], 0.12], size: [SW * 2, SW * 2, 0.04], g: 160 },
      { kind: 'bar', material: 'iron', channel: 2, a: [MON[0], MON[1] - SW - 0.15, 0], b: [MON[0], -1.8, 0], thick: 0.08, g: 40 },
      { kind: 'tubes', material: 'brass', channel: 3, paths, thick: 0.012, straight: true, id: 'corr', grains: false },
      ...(lit >= 0 && lit < paths.length ? [{ kind: 'tubes', material: 'thread', channel: 3, paths: paths.slice(lit, lit + 2), thick: 0.03, straight: true, id: 'echo', grains: false }] : []),
      { kind: 'slab', material: 'iron', channel: 2, pos: [-2.0, 0.35, 0.9], size: [0.7, 0.45, 0.5], rot: [0, 0.5, 0], g: 80 },
      { kind: 'lens', material: 'glass', channel: 2, pos: [-1.72, 0.35, 1.08], radius: 0.16, thick: 0.08, rot: [0, 0.5, 0], g: 40 },
      ...[[-2.5, 0.9], [-1.6, 1.3], [-2.0, 0.4]].map(([x, z]) => ({ kind: 'bar', material: 'brass', channel: 2, a: [-2.0, 0.12, 0.9], b: [x, -1.8, z], thick: 0.025, g: 30 })),
    ];
  }, (l, end) => {
    const n = corridorAt(l).length;
    return [
      lab('deep', `whole screen framed: ${depth(CENTRE.w, CENTRE.h)} levels (the resolution)`, [MON[0], MON[1] + SW + 0.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 6.4, 7.0) * (1 - up(l, 11.0, 11.6)) }),
      lab('corner', `a corner framed: ${depth(CORNER.w, CORNER.h)} levels, then off the edge`, [MON[0], MON[1] + SW + 0.35, 0], { tone: 'ember', size: 'xs', alpha: up(l, 12.0, 12.6) * (1 - up(l, 16.8, 17.4)) }),
      lab('turn', `screen 20: ${nested(20, SPIRAL.s, SPIRAL.theta).turn}° · ${nested(20, SPIRAL.s, SPIRAL.theta).scale.toFixed(2)} wide · ${n} drawn`, [MON[0], MON[1] + SW + 0.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 22.8, 23.4) * (1 - up(l, 28.0, 28.6)) }),
      lab('fix', `vanishing point (${FIX[0].toFixed(2)}, ${FIX[1].toFixed(2)}): there it turns to grain`, [MON[0], MON[1] - SW - 0.35, 0.2], { tone: 'light', size: 'xs', alpha: up(l, 18.0, 18.6) * (1 - up(l, 28.0, 28.6)) }),
      lab('echo', `50 × 0.01 s = ${echo(0.01, 50)} s · TV field 1/60 s: ${echo(1 / 60, 50).toFixed(2)} s`, [MON[0], MON[1] + SW + 0.35, 0], { tone: 'gold', size: 'xs', alpha: up(l, 28.6, 29.2) * end(0) }),
    ];
  }),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Video feedback; Löb\'s theorem; Restriction modification system, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Video_feedback',
  note: 'A deep dive of episode 4, planned to branch from deep dive 2 and hosted here; told in our own words. The ship, the hive and the camera are our pictures; the dialogue\'s hundredth of a second per level is the right order, though a television field of the time took a sixtieth. Every round, admission, size, turn and delay is computed.',
});

export const PROOFS = Object.freeze({
  'ship.rebuilder': P('over 20 rounds of rebuilding the planks change every round while the rebuilding rule stays the same, so a record aimed at the rule hits in every round', () => {
    let cases = 0; let prev = null;
    for (const r of ROUNDS) { cases += 1; if (r.hull === prev || r.invariant !== 'bench') return fail(cases, `round ${r.round}`); prev = r.hull; }
    return { ok: true, cases };
  }),
  'hive.guards': P('the guards admit a record exactly when it carries the label and is in the hive\'s style: 4 of the 24 kinds of record (2 labels, 3 styles, 4 intents); the Tortoise\'s harmless record with both is admitted', () => {
    let cases = 0;
    for (const r of HIVE_RECORDS) { cases += 1; if (admit(r) !== (r.label === true && r.style === 'hive')) return fail(cases, JSON.stringify(r)); }
    if (ADMITTED !== 4 || !admit(FORGED)) return fail(cases, 'count');
    return { ok: true, cases };
  }, { cases: 24, domain: 'all 24 records: label yes or no, three styles, four intents' }),
  'camera.corridor': P('for screens 1 to 20 of the turned corridor, applying the camera\'s map k times sends each corner to the fixed point plus (s·e^{iθ})^k times its offset: scale s^k, turn kθ; the whole screen framed shows 50 levels, a corner only a few; 50 delays of 0.01 s make 0.5 s', () => {
    let cases = 0; const t = (SPIRAL.theta * Math.PI) / 180;
    for (let k = 1; k <= 20; k += 1) {
      cases += 1; let p = [1, 1]; for (let i = 0; i < k; i += 1) p = apply(SPIRAL.c, SPIRAL.s, SPIRAL.theta, p);
      const { scale, turn } = nested(k, SPIRAL.s, SPIRAL.theta); const a = (turn * Math.PI) / 180; const o = [1 - FIX[0], 1 - FIX[1]];
      const want = [FIX[0] + scale * (Math.cos(a) * o[0] - Math.sin(a) * o[1]), FIX[1] + scale * (Math.sin(a) * o[0] + Math.cos(a) * o[1])];
      if (Math.hypot(p[0] - want[0], p[1] - want[1]) > 1e-9 || Math.abs(turn - k * SPIRAL.theta) > 1e-12 || Math.abs(a - k * t) > 1e-9) return fail(cases, `screen ${k}`);
    }
    cases += 1; if (depth(CENTRE.w, CENTRE.h) !== 50 || !(depth(CORNER.w, CORNER.h) < 20) || echo(0.01, 50) !== 0.5) return fail(cases, 'depth or echo');
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Sea, hive and screen', anchors: Object.freeze([
  Object.freeze({ noun: 'beam', shares: 'the one oak timber of a ship that holds still while every plank is replaced' }),
  Object.freeze({ noun: 'hive', shares: 'guards let in only what carries the hive\'s own scent' }),
  Object.freeze({ noun: 'television', shares: 'shows whatever its camera sees, its own screen included' }),
  Object.freeze({ noun: 'wax', shares: 'soft enough to take any groove, so it can carry a forged label' }),
]) });

export const CAST = Object.freeze([
  part('the fixed rebuilder', 'beam', 'stone', 'ship', 'a system can vary everything except the rule by which it varies, and that rule is its blueprint', 'one oak beam that stays still while every plank of the ship is replaced', 'ship.rebuilder',
    'real seas do not read blueprints; the attack here is computed from the ship\'s own plans'),
  part('a recogniser of one\'s own', 'hive', 'wax', 'hive', 'a decidable test for admission is itself a definite procedure, so a record can be fitted to it', 'guard bees admitting only records that carry the label and the style', 'hive.guards',
    'the admitted record is harmless; a real intruder, like a phage, is not'),
  part('self-engulfing', 'television', 'glass', 'camera', 'a picture that contains the whole of itself is a fixed point of a map', 'a camera filming its own screen: a corridor, a corner, a spiral', 'camera.corridor',
    'at the vanishing point the picture turns to grain: real feedback ends at resolution'),
  part('a forged label', 'wax', 'wax', 'hive', 'a sentence asserting its own playability can make itself come true', 'a record cut in the hive\'s style with the label mixed into its music', 'hive.guards',
    'Löb\'s theorem concerns provability in a system, not a guard\'s taste in music'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
