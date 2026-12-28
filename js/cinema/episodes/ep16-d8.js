/**
 * Episode 16, deep dive 8: "Choice, and the self that cannot see itself" (plan s6.dv15, docs/rebuild/geb-study/coverage/
 * s6.json; answers in phase3/ch20.md, "Undecidability, consciousness..." and "The self-symbol, choice and free will").
 * It branches from the flame and carries the chapter's main thesis: a whirlpool beside a slate where S0=0 is ruled out
 * from inside, while G is ruled out only through a code wheel above; pebbles whose rule reads its own pattern's word, so
 * a cause can be told on two levels that agree; a marble on a hill, fixed by its start yet beyond any prediction; a
 * ladder of machines toward choice (a calculator, chess programs that replay, a robot turning by the digits of root two);
 * and the vortex, where a suggestion is drawn into a self-model that cannot hold itself. Every count, turn, word and
 * depth is computed (js/core/geb/vortex-cinema.js); the slate's system and the pebbles are our own models.
 */
import { G, NOT_G, decode, proves, instance, count, bits, readWord, excite, riseRule, trajectory, WORDS, hill, chessGame, selfModel, sqrt2Digits, turnsOf, predictors, contrarian } from '../../core/geb/vortex-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { strut, rod, under as legs, floated, easelRods, phonedPlay } from './ep16-stand-c.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARROW = 'a chalk arrow sweeps round the wheel';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.0) => ({ pos, look, span });

// ---- shared: a stone basin of turning water -------------------------------------------------------------------------
const basin = (id, c, r, ch = 1) => [
  ...Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * Math.PI * 2; const b = ((k + 1) / 18) * Math.PI * 2; return { id: `${id}-rim${k}`, kind: 'bar', material: 'stone', channel: ch, a: [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)], b: [c[0] + r * Math.cos(b), c[1], c[2] + r * Math.sin(b)], thick: 0.11, g: 24 }; }),
  { id: `${id}-floor`, kind: 'disc', material: 'stone', channel: ch, pos: [c[0], c[1] - 0.35, c[2]], radius: r, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 160 },
  { id: `${id}-water`, kind: 'water', material: 'water', channel: 3, pos: [c[0], c[1] - 0.04, c[2]], radius: r - 0.08, g: 320 },
];
/** Tracer grains on spiral arms, each droplet bent by the vortex it makes. */
const tracers = (id, c, r, material = 'salt', g = 520) => ({ id, kind: 'cloud', material, body: false, g, points: (j, n) => { const arm = j % 5; const u = (j / n) * 5 % 1; const rr = r * (1 - 0.88 * u); const a = arm * 1.2566 + u * 7.5; return [c[0] + rr * Math.cos(a), c[1] + 0.02 + 0.06 * u, c[2] + rr * Math.sin(a)]; } });
const spiralAt = (c, r, u, turns = 2.2, a0 = 0) => { const rr = r * (1 - 0.92 * u); const a = a0 + u * turns * Math.PI * 2; return [c[0] + rr * Math.cos(a), c[1] + 0.06, c[2] + rr * Math.sin(a)]; };

// ---- scene 1: the slate and the code wheel ----------------------------------------------------------------------------
const POOL = [-1.0, -1.45, 1.5]; const SL = { pos: [1.1, 0.55, -0.5], size: [3.4, 2.9, 0.12] }; const SZ = SL.pos[2] + 0.06 + 0.1;
const CODES = 4 ** 7; // every derivation code of up to seven steps
const PROVED_G = Array.from({ length: CODES }, (_, n) => n).filter((n) => proves(n, G)).length;
const PROVED_NOT_G = Array.from({ length: CODES }, (_, n) => n).filter((n) => proves(n, NOT_G)).length;
const NEG = Array.from({ length: CODES }, (_, n) => n).some((n) => proves(n, '~S0=0'));
const POS = Array.from({ length: CODES }, (_, n) => n).some((n) => proves(n, 'S0=0'));
const INST = Array.from({ length: 20 }, (_, n) => instance(n));
const WHEEL = [SL.pos[0] + 0.9, 2.65, -0.5];
const instAt = (local) => Math.max(0, Math.min(20, Math.floor((local - 11.0) / 0.4)));

// ---- scene 2: pebbles under a code wheel -------------------------------------------------------------------------------
const RUN = trajectory(0, 24); const STEP0 = 5.0; const STEP = 0.85;
const stepAt = (local) => Math.max(0, Math.min(24, Math.floor((local - STEP0) / STEP)));
const HOLE = (i) => [-1.75 + i * 0.7, -1.2, 0.4];
const AGREE = RUN.slice(0, 24).filter((x, k) => WORDS.indexOf(readWord(RUN[k + 1])) === riseRule(count(x))).length;

// ---- scene 3: the hill --------------------------------------------------------------------------------------------------
const START = 0.3183; const TWIN = START + 2 ** -17; const BUMPS = 16;
const A = hill(START, BUMPS); const A2 = hill(START, BUMPS); const B = hill(TWIN, BUMPS);
const onHill = (x, k) => [3.2 * (x - 0.5), 1.5 - k * 0.19, -2.8 + k * 0.3];
const marbleAt = (path, local, t0 = 3.0, per = 0.9) => { const f = Math.max(0, Math.min(BUMPS, (local - t0) / per)); const k = Math.floor(f); const u = f - k; const p = onHill(path.xs[k], k); const q = onHill(path.xs[Math.min(BUMPS, k + 1)], Math.min(BUMPS, k + 1)); return p.map((v, d) => v + (q[d] - v) * u); };

// ---- scene 4: the ladder toward choice ----------------------------------------------------------------------------------
const DIG = sqrt2Digits(12); const TURNS = turnsOf(DIG);
const RUNGS = ['a marble', 'a calculator', 'a chess program', 'a robot in a maze', 'a robot with a self'];
const GAME1 = chessGame(1747); const GAME2 = chessGame(1747); const SAME = GAME1.every((m, i) => m === GAME2[i]);
const turnAt = (local) => Math.max(0, Math.min(12, Math.floor((local - 15.0) / 0.75)));

// ---- scene 5: the vortex ------------------------------------------------------------------------------------------------
const POOL5 = [0, -1.25, 0]; const DEPTHS = selfModel(64);
const PRED = predictors(2).map((p) => contrarian(p, 20).right); const ALL_WRONG = PRED.every((r) => r === 0);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  whirlpool: [[0, [0.25, 0.97, -0.32], 7.6], [6.6, [0.33, -0.52, 0.12], 7.5], [17.4, [0.43, -0.04, 0.05], 7.34]],
  causes: [[0, [0.05, 1.3, -0.04], 6.8], [6.6, [-0.06, -0.09, 0.05], 6.8]],
  hill: [[0, [-0.18, 0.69, -0.52], 7.6], [6.4, [-0.04, -0.28, -0.16], 7.6]],
  ladder: [[0, [-0.18, 1.03, -0.08], 6.6], [6.4, [0.25, -0.01, -0.01], 6.6]],
  vortex: [[0, [-0.03, -0.3, -0.55], 7.2], [6.6, [-0.04, -0.98, -0.1], 7.18], [23.4, [0.08, -1.17, 0.15], 7.03]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d8',
  title: 'Choice, and the self that cannot see itself',
  scenes: [
    {
      id: 'whirlpool', dur: 34, title: 'Explained only from above',
      beats: [
        { at: 0.4, say: 'Why is S0=0 no theorem? Its negation is one, and TNT is consistent.' },
        { at: 5.8, say: 'That explanation stays on the slate: it is a TNT-level reason.' },
        { at: 11.0, say: 'G is different: every numeral instance of it is derivable.' },
        { at: 16.6, say: 'Yet neither G nor its negation is a theorem. No step yields G.' },
        { at: 22.2, say: 'The reason exists only through the code: G says no proof is coded.', concept: 'Gödel numbering' },
        { at: 28.0, say: 'Not a long explanation below; none at all. An intrinsically high-level fact.' },
      ],
      camera: [{ at: 3, ...VIEW([-0.4, 2.8, 9.0], [0.2, 0.0, 0], 7.6) }, { at: 15, ...VIEW([0.4, 1.8, 8.6], [0.4, 0.1, 0], 7.4) }, { at: 34, ...VIEW([1.0, 2.0, 8.2], [0.6, 0.7, 0], 7.0) }],
      shots: [{ at: 0.4, dur: 3.2, stagger: 0.6, lift: 0.8 }, { at: 16.6, dur: 2.4, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'causes', dur: 34, title: 'Two causes that agree',
      beats: [
        { at: 0.4, say: 'Below, pebbles in hollows; above, a word the code wheel reads off them.' },
        { at: 5.8, say: 'Physics moves the pebbles; the word is fixed by where they lie.' },
        { at: 11.2, say: 'The rule reads the pattern: under three, one drops in; else one leaves.' },
        { at: 17.0, say: 'Told below or above, each step agrees: two kinds of cause.', concept: 'downward causation' },
        { at: 22.6, say: 'Henkin\'s sentence says it is provable, and so becomes provable: resonance.' },
        { at: 28.4, say: 'Felt red and measured wavelength: one loop, seen from inside and outside.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.0, 8.4], [0, 0.4, 0], 6.8) }, { at: 34, ...VIEW([0.8, 1.6, 8.0], [0, 0.5, 0], 6.8) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'hill', dur: 30, title: 'A marble on a hill',
      beats: [
        { at: 0.4, say: 'Does system X make choices? A less loaded question than free will.' },
        { at: 5.6, say: 'A marble runs down a bumpy hill. Nobody can predict its path.' },
        { at: 11.2, say: 'Every bump doubles a tiny difference: a twin start splits away.' },
        { at: 16.8, say: 'We picture many paths and see one taken. Nature makes no variants.' },
        { at: 22.6, say: 'Pushed by law, it could not have gone otherwise. It does not choose.', concept: 'choice' },
      ],
      camera: [{ at: 3, ...VIEW([4.6, 3.4, 6.4], [0, -0.2, -0.2], 7.6) }, { at: 30, ...VIEW([3.2, 3.8, 7.4], [0, -0.3, 0], 7.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'ladder', dur: 34, title: 'A ladder toward choice',
      beats: [
        { at: 0.4, say: 'A calculator gives the digits of root two, the same every run.' },
        { at: 5.6, say: 'A chess program with a random source: reset it, and the game recurs.' },
        { at: 11.0, say: 'A learner changes; but reset your own brain, would you choose otherwise?' },
        { at: 16.4, say: 'A robot turns left on an even digit, right on an odd one.' },
        { at: 22.0, say: 'It watches itself decide, baffled; its symbols do not touch the turn.' },
        { at: 27.6, say: 'Let its self-symbol shape the turn: meaning enters, and we see a chooser.' },
      ],
      camera: [{ at: 3, ...VIEW([-0.2, 0.8, 8.8], [-0.2, 0.2, 0], 6.6) }, { at: 34, ...VIEW([0.6, 1.2, 8.4], [0.0, 0.2, 0], 6.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'vortex', dur: 34, title: 'The vortex of self',
      beats: [
        { at: 0.4, say: 'Someone suggests L. The suggestion is drawn in, toward the self-symbol.' },
        { at: 5.8, say: 'There it is handed between levels, like a boat in a whirlpool.' },
        { at: 11.4, say: 'The self-model is smaller than the self: it never sees all of it.', concept: 'self-symbol' },
        { at: 17.0, say: 'So a turn comes out, and the system cannot say where from.' },
        { at: 22.6, say: 'Partly known, partly hidden, like an iceberg: there free will is felt.' },
        { at: 28.4, say: 'The author expects this vortex to be the core of minds and machines.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 4.2, 6.8], [0, -1.0, 0], 7.2) }, { at: 34, ...VIEW([1.6, 2.6, 7.0], [0, -0.8, 0], 7.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, FRAMES));

const chalk = (id, text, y, local, a, b, extra = {}) => ({ id, kind: 'text', text, font: 'mono', material: 'chalk', channel: 2, pos: [SL.pos[0], y, SZ], height: 0.3, alpha: fadeIn(local, a, b), ...extra });

const SLATE = { id: 'slate', kind: 'slab', material: 'stone', tint: '#2b3036', channel: 1, ...SL, g: 420 };
const ARROW_WHY = 'an arrow that says which way the cause is told, a diagram beside the bench';
const BENCH = { id: 'bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.55, 0.3], size: [4.8, 0.4, 1.4], g: 360 };
const PANEL = { id: 'panel', kind: 'slab', material: 'iron', channel: 1, pos: [1.0, 1.45, -0.3], size: [4.2, 0.8, 0.1], g: 260 };
/** A thin rod from the floor up to a crossing of a tilted chess board's lattice (local x, y on the board), on its channel and fade. */
const boardLeg = (id, pos, alpha) => { const r = -1.2; const lx = 0.3; const ly = 0.3; return rod(id, [pos[0] + lx, pos[1] + ly * Math.cos(r) - 0.015, pos[2] + ly * Math.sin(r)], { channel: 2, alpha }); };
const SETS = {
  whirlpool: {
    layout: (local) => {
      const twig = spiralAt(POOL, 1.25, Math.min(1, Math.max(0, (local - 4) / 22)), 2.4, 0.6);
      const twigB = spiralAt(POOL, 1.25, Math.min(1, Math.max(0, (local - 4) / 22)) * 0.98, 2.4, 0.55);
      return [
        ...basin('pool', POOL, 1.4),
        tracers('trace', POOL, 1.3),
        floated({ id: 'twig', kind: 'bar', material: 'root', channel: 1, a: twigB, b: [twig[0] + 0.3 * Math.cos(local), twig[1], twig[2] + 0.3 * Math.sin(local)], thick: 0.04, g: 40 }, 'a twig floating on the turning water'),
        SLATE, ...easelRods('whirlpool-slate-rod', SLATE, [-1.2, 1.2]),
        chalk('neg', '~S0=0  theorem', 1.25, local, 1.0, 2.0),
        chalk('pos', 'S0=0   not one', 0.8, local, 5.8, 6.6, { grains: false }),
        chalk('inst', `P(${Math.max(0, instAt(local) - 1)})   true`, 0.35, local, 11.2, 11.8, { grains: false }),
        chalk('gee', 'G      not one', -0.1, local, 16.6, 17.4, { from: 1 }),
        chalk('ngee', '~G     not one', -0.55, local, 17.4, 18.2, { from: 1, grains: false }),
        { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: WHEEL, radius: 0.55, teeth: 14, angle: local * 0.6, from: 1, g: 200 },
        { id: 'arrow', kind: 'tubes', smooth: SMOOTH_ARROW, material: 'chalk', channel: 2, paths: [[[SL.pos[0] + 1.25, -0.1, SZ], [SL.pos[0] + 1.85, 0.6, SZ], [WHEEL[0] + 0.6, WHEEL[1], WHEEL[2] + 0.2], [WHEEL[0] - 0.7, WHEEL[1] + 0.1, WHEEL[2] + 0.2], [SL.pos[0] - 1.3, 1.6, SZ], [SL.pos[0] - 1.45, -0.1, SZ]]], thick: 0.025, alpha: fadeIn(local, 22.2, 23.4), from: 1, g: 160 },
      ];
    },
    labels: (local, end) => {
      const k = instAt(local);
      return [
        { id: 'inside', text: 'explained inside the slate', at: [SL.pos[0], 1.95, SZ], tone: 'gold', size: 'xs', alpha: fadeIn(local, 6.4, 7.0) * (1 - fadeIn(local, 10.6, 11.0)) },
        { id: 'inst', text: k ? `P(${k - 1}) derivable · instances: ${INST.slice(0, k).filter(Boolean).length} of ${k}` : '', at: [SL.pos[0], -0.95, SZ], tone: 'light', size: 'xs', alpha: fadeIn(local, 11.2, 11.6) * (1 - fadeIn(local, 21.6, 22.0)) },
        { id: 'none', text: `codes tried: ${CODES} · proofs of G: ${PROVED_G} · of ~G: ${PROVED_NOT_G}`, at: [SL.pos[0], -0.95, SZ], tone: 'ember', size: 'xs', alpha: fadeIn(local, 22.0, 22.6) * end(0) },
        { id: 'code', text: 'through the code: "no number codes a proof of me"', at: [WHEEL[0] - 0.4, WHEEL[1] + 0.85, WHEEL[2]], tone: 'gold', size: 'xs', alpha: fadeIn(local, 23.0, 23.6) * end(0) },
        { id: 'water', text: 'the water mirrors nothing: the loop needs a code', at: [POOL[0], POOL[1] - 0.4, POOL[2] + 1.5], tone: 'light', size: 'xs', alpha: fadeIn(local, 28.4, 29.0) * end(0) },
        { id: 'susp', text: 'a suspicion: each undecidable is a Gödel sentence in disguise', at: [SL.pos[0], 2.05, SZ], tone: 'light', size: 'xs', alpha: fadeIn(local, 28.6, 29.2) * end(0) },
        { id: 'model', text: 'a toy system: no rule generalizes', at: [SL.pos[0], -1.35, SZ], tone: 'light', size: 'xs', alpha: fadeIn(local, 12.0, 12.6) * end(0) },
      ];
    },
  },
  causes: {
    layout: (local) => {
      const k = stepAt(local); const x = RUN[k]; const b = bits(x);
      const out = [
        BENCH, ...legs('causes-bench', BENCH),
        ...Array.from({ length: 6 }, (_, i) => ({ id: `hole${i}`, kind: 'disc', material: 'stone', tint: '#5a5550', channel: 1, pos: [HOLE(i)[0], -1.34, 0.4], radius: 0.24, thick: 0.04, rot: [Math.PI / 2, 0, 0], g: 40 })),
        { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: [0, 0.35, 0], radius: 0.7, teeth: 16, angle: k * 0.4 + 0.2 * Math.sin(local), g: 220 },
        // the code wheel turns on a post behind its hub, standing on the bench
        rod('causes-wheel-post', [0, 0.35, -0.16], { channel: 2 }, { floorY: -1.35 }),
        floated({ id: 'up', kind: 'tubes', material: 'brass', channel: 2, paths: [[[-2.6, -0.9, 0.3], [-2.6, 1.4, 0.3]], [[-2.6, 1.4, 0.3], [-2.75, 1.15, 0.3]], [[-2.6, 1.4, 0.3], [-2.45, 1.15, 0.3]]], thick: 0.03, g: 60 }, ARROW_WHY),
        floated({ id: 'down', kind: 'tubes', material: 'iron', channel: 2, paths: [[[2.6, 1.4, 0.3], [2.6, -0.9, 0.3]], [[2.6, -0.9, 0.3], [2.45, -0.65, 0.3]], [[2.6, -0.9, 0.3], [2.75, -0.65, 0.3]]], thick: 0.03, g: 60 }, ARROW_WHY),
        { id: 'word', kind: 'text', text: readWord(x), font: 'serif', material: 'gold', channel: 2, pos: [0, 1.55, 0.2], height: 0.62, grains: false },
        { id: 'wordg', kind: 'text', text: 'still', font: 'serif', material: 'gold', channel: 2, pos: [0, 1.55, 0.2], height: 0.62, alpha: 0, g: 600 },
      ];
      const pts = b.map((v, i) => (v ? [HOLE(i)[0], -1.12, 0.4] : null)).filter(Boolean);
      if (pts.length) out.push({ id: 'pebbles', kind: 'spheres', material: 'glass', channel: 3, points: pts, radius: 0.2, grains: false });
      out.push({ id: 'pebg', kind: 'spheres', material: 'glass', channel: 3, points: [[HOLE(0)[0], -1.12, 0.4]], radius: 0.2, alpha: 0, g: 80 });
      return out;
    },
    labels: (local, end) => {
      const k = stepAt(local); const x = RUN[Math.max(0, k - 1)]; const done = Math.max(0, k);
      return [
        { id: 'above', text: 'above: a word', at: [-2.6, 1.7, 0.3], tone: 'gold', size: 'xs', alpha: end(1.0) },
        { id: 'below', text: 'below: pebbles', at: [-2.6, -1.95, 0.6], tone: 'light', size: 'xs', alpha: end(1.0) },
        { id: 'rule', text: `count ${count(x)} → ${riseRule(count(x))}: ${count(x) < 3 ? 'one drops in' : 'one rolls away'}`, at: [0, -0.55, 0.6], tone: 'light', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * end(0) },
        { id: 'agree', text: `steps told both ways: ${Math.min(done, AGREE)} agree of ${done}`, at: [0, 2.35, 0.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 17.2, 17.8) * end(0) },
        { id: 'henkin', text: '"I am provable": and it is (Henkin, Löb)', at: [0, 2.75, 0.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.8, 23.4) * (1 - fadeIn(local, 28.0, 28.4)) },
        { id: 'red', text: 'felt: red · measured: about 650 nm', at: [0, 2.75, 0.2], tone: 'ember', size: 'xs', alpha: fadeIn(local, 28.6, 29.2) * end(0) },
        { id: 'sperry', text: 'Sperry: ideas have causal power, as real as molecules', at: [0, 3.15, 0.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.6, 18.2) * (1 - fadeIn(local, 22.2, 22.6)) },
        { id: 'model', text: 'our model, not a brain', at: [2.6, -1.95, 0.6], tone: 'light', size: 'xs', alpha: end(1.0) },
      ];
    },
  },
  hill: {
    layout: (local) => {
      const out = [
        { id: 'slope', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.34, -0.4], size: [3.8, 0.3, 5.6], rot: [0.56, 0, 0], g: 500 },
        ...Array.from({ length: BUMPS }, (_, k) => ({ id: `bump${k}`, kind: 'spheres', material: 'stone', channel: 1, points: [onHill(0.25, k), onHill(0.75, k)].map((p) => [p[0], p[1] - 0.1, p[2]]), radius: 0.1, g: 16 })),
        { id: 'stem', kind: 'bar', material: 'stone', channel: 1, a: [0, -1.65, 2.1], b: [0, -1.65, 2.81], thick: 0.14, g: 60 },
        { id: 'arms', kind: 'bar', material: 'stone', channel: 1, a: [-1.8, -1.65, 2.95], b: [1.8, -1.65, 2.95], thick: 0.14, g: 80 },
        { id: 'marble', kind: 'spheres', material: 'glass', channel: 3, points: [marbleAt(A, local)], radius: 0.17, g: 60 },
        { id: 'twin', kind: 'spheres', material: 'glass', tint: '#e0b070', channel: 3, points: [marbleAt(B, local, 11.4)], radius: 0.15, alpha: fadeIn(local, 11.2, 11.8), grains: false },
        { id: 'ghosts', kind: 'cloud', material: 'light', body: false, g: 700, points: (j, n) => { const path = j % 14; const u = (j / n) * 14 % 1; const k = u * BUMPS; const spread = (path / 13 - 0.5) * 2.6 * (k / BUMPS) ** 1.3; const p = onHill(0.5, k); return [p[0] + spread + 0.08 * Math.sin(k * 3 + path), p[1] + 0.05, p[2]]; } },
      ];
      return out;
    },
    labels: (local, end) => [
      { id: 'first', text: `run 1: ${A.turn} · run 2 from the same start: ${A2.turn}`, at: [0, 2.3, -2.8], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.0, 6.6) * end(0) },
      { id: 'twin', text: `a twin 2⁻¹⁷ away turns ${B.turn}`, at: [0, 1.8, -2.8], tone: 'ember', size: 'xs', alpha: fadeIn(local, 12.0, 12.6) * end(0) },
      { id: 'ghost', text: 'the paths we picture', at: [1.9, 0.4, 0.2], tone: 'light', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * (1 - fadeIn(local, 22.0, 22.4)) },
      { id: 'law', text: 'one path: no choice, only law', at: [0, -1.25, 3.0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 22.8, 23.4) * end(0) },
    ],
  },
  ladder: {
    layout: (local) => {
      const k = turnAt(local);
      const out = [
        { id: 'rail-l', kind: 'bar', material: 'root', channel: 1, a: [-2.5, -1.9, 0], b: [-2.5, 2.0, 0], thick: 0.06, g: 120 },
        { id: 'rail-r', kind: 'bar', material: 'root', channel: 1, a: [-1.3, -1.9, 0], b: [-1.3, 2.0, 0], thick: 0.06, g: 120 },
        ...RUNGS.map((_, i) => ({ id: `rung${i}`, kind: 'bar', material: 'root', channel: 1, a: [-2.44, -1.5 + i * 0.8, 0], b: [-1.36, -1.5 + i * 0.8, 0], thick: 0.04, g: 40 })),
        PANEL, ...easelRods('ladder-panel-rod', PANEL, [-1.7, 1.75]),
        { id: 'digits', kind: 'text', text: '√2 = 1.414213562373', font: 'mono', material: 'gold', channel: 2, pos: [1.0, 1.45, -0.15], height: 0.36, g: 900 },
        { id: 'stem', kind: 'bar', material: 'stone', channel: 1, a: [1.0, -1.7, 1.2], b: [1.0, -1.7, -0.14], thick: 0.16, g: 60 },
        { id: 'arms', kind: 'bar', material: 'stone', channel: 1, a: [-0.4, -1.7, -0.3], b: [2.4, -1.7, -0.3], thick: 0.16, g: 70 },
        { id: 'robot', kind: 'spheres', material: 'brass', channel: 3, points: [k ? [TURNS[k - 1] === 'L' ? -0.1 : 2.1, -1.45, -0.3] : [1.0, -1.45, 0.9]], radius: 0.2, grains: false },
        { id: 'robotg', kind: 'spheres', material: 'brass', channel: 3, points: [[1.0, -1.45, 0.9]], radius: 0.2, alpha: 0, g: 60 },
      ];
      TURNS.forEach((t, i) => out.push({ id: `turn${i}`, kind: 'text', text: t, font: 'mono', material: t === 'L' ? 'gold' : 'iron', channel: 2, pos: [-0.65 + i * 0.3, 0.6, 0.1], height: 0.32, alpha: i < k ? 1 : 0, grains: false }));
      const boards = fadeIn(local, 5.6, 6.4) * (1 - fadeIn(local, 14.6, 15.2));
      out.push(boardLeg('ladder-board1-leg', [-0.6, -0.55, 0.6], boards), boardLeg('ladder-board2-leg', [1.9, -0.55, 0.6], boards));
      out.push({ id: 'board1', kind: 'grid', material: 'iron', channel: 2, pos: [-0.6, -0.55, 0.6], xs: [0, 0.15, 0.3, 0.45, 0.6, 0.75], ys: [0, 0.15, 0.3, 0.45, 0.6, 0.75], thick: 0.012, rot: [-1.2, 0, 0], alpha: fadeIn(local, 5.6, 6.4) * (1 - fadeIn(local, 14.6, 15.2)), grains: false });
      out.push({ id: 'board2', kind: 'grid', material: 'iron', channel: 2, pos: [1.9, -0.55, 0.6], xs: [0, 0.15, 0.3, 0.45, 0.6, 0.75], ys: [0, 0.15, 0.3, 0.45, 0.6, 0.75], thick: 0.012, rot: [-1.2, 0, 0], alpha: fadeIn(local, 5.6, 6.4) * (1 - fadeIn(local, 14.6, 15.2)), grains: false });
      return out;
    },
    labels: (local, end) => {
      const m = Math.max(0, Math.min(20, Math.floor((local - 6.4) / 0.35)));
      return [
        ...RUNGS.map((r, i) => ({ id: `r${i}`, text: r, at: [-1.9, -1.25 + i * 0.8, 0.2], tone: i === 4 ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 0.8 + i * 0.5, 1.4 + i * 0.5) * end(0) })),
        { id: 'g1', text: m ? `game 1: ${GAME1.slice(0, Math.min(m, 6)).join(' ')}…` : '', at: [-0.3, -0.05, 0.6], tone: 'light', size: 'xs', alpha: fadeIn(local, 6.4, 7.0) * (1 - fadeIn(local, 14.6, 15.2)) },
        { id: 'g2', text: m ? `after reset: ${SAME ? 'the same' : 'different'} ${Math.min(m, 20)} of 20 moves` : '', at: [1.9, 0.3, 0.6], tone: 'gold', size: 'xs', alpha: fadeIn(local, 8.4, 9.0) * (1 - fadeIn(local, 14.6, 15.2)) },
        { id: 'rule', text: 'even digit: L · odd digit: R', at: [1.0, 0.15, 0.1], tone: 'light', size: 'xs', alpha: fadeIn(local, 15.6, 16.2) * end(0) },
        { id: 'box', text: 'to the robot, its decider is a black box', at: [1.0, -0.8, 0.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * (1 - fadeIn(local, 27.2, 27.6)) },
        { id: 'meaning', text: 'deterministic or not: irrelevant', at: [1.0, -0.4, 0.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 28.0, 28.6) * end(0) },
      ];
    },
  },
  vortex: {
    layout: (local) => {
      const u = Math.min(1, Math.max(0, (local - 1.0) / 14));
      const L = spiralAt(POOL5, 1.9, u, 2.0, 2.4);
      const out = [
        ...basin('pool', POOL5, 2.2),
        tracers('trace', POOL5, 2.1, 'salt', 600),
        floated({ id: 'self', kind: 'spheres', material: 'glass', channel: 2, points: [[0, -0.75, 0]], radius: 0.48, g: 160, behindGlass: 'the glass float is clear, so the letter reads through it' }, 'the self-symbol rides the vortex like a glass float on the turning water'),
        floated({ id: 'mirror', kind: 'lens', material: 'glass', tint: '#cfd8e2', channel: 2, pos: [0, -0.75, 0], radius: 0.3, thick: 0.03, rot: [0, local * 0.5, 0], g: 80 }, 'the self\'s mirror, turning inside the glass float that holds it'),
        { id: 'sugg', kind: 'text', text: 'L', font: 'serif', material: 'gold', channel: 3, pos: [L[0], -0.85 + 0.3 * (1 - u), L[2]], height: 0.5, alpha: 1 - fadeIn(local, 14.6, 15.4), grains: false },
        { id: 'out', kind: 'text', text: 'L', font: 'serif', material: 'gold', channel: 3, pos: [0, 0.0 + 0.25 * fadeIn(local, 17.0, 19.0), 0], height: 0.7, alpha: fadeIn(local, 17.0, 17.8), grains: false },
        { id: 'berg', kind: 'slab', material: 'ice', channel: 1, pos: [1.9, -1.75, -2.5], size: [1.1, 1.7, 1.0], rot: [0.1, 0.5, 0.2], g: 160 },
        { id: 'sea', kind: 'water', material: 'water', channel: 3, pos: [1.9, -1.35, -2.5], radius: 1.1, g: 120 },
      ];
      return out;
    },
    labels: (local, end) => [
      { id: 'sugg', text: 'a suggestion from outside', at: [-1.6, 0.4, 1.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 1.0, 1.6) * (1 - fadeIn(local, 10.8, 11.2)) },
      { id: 'depth', text: `self-models: ${DEPTHS.join(' → ')} cells`, at: [0, 1.45, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.6, 12.2) * end(0) },
      { id: 'back', text: 'the mirror cannot show its own back', at: [0, -0.05, 0.9], tone: 'light', size: 'xs', alpha: fadeIn(local, 13.0, 13.6) * (1 - fadeIn(local, 16.6, 17.0)) },
      { id: 'from', text: 'where did L come from? it cannot say', at: [0, 0.95, 0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.4, 18.0) * end(0) },
      { id: 'pred', text: `its ${PRED.length} predictors of itself: ${ALL_WRONG ? 'wrong every time' : 'sometimes right'}`, at: [0, 1.95, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 19.0, 19.6) * end(0) },
      { id: 'berg', text: 'most of it lies below', at: [1.9, -0.55, -2.5], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.8, 23.4) * end(0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Free will; Square root of 2; Hilbert-Bernays provability conditions (Löb\'s theorem); Roger Wolcott Sperry, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/L%C3%B6b%27s_theorem',
  note: 'A deep dive of episode 16. The slate\'s toy system, the pebbles and their word, the hill and the self-model are our own models; every count, turn and depth on screen is computed.',
});

export const ANCHORS = Object.freeze({ domain: 'Stone, glass and brass', anchors: Object.freeze([
  Object.freeze({ noun: 'slate', shares: 'holds every chalked instance yet never the general claim' }),
  Object.freeze({ noun: 'gear', shares: 'carries a turn from one level to another' }),
  Object.freeze({ noun: 'marble', shares: 'rolls where law sends it, unpredictable yet fixed' }),
]) });

const CODES_ALL = Array.from({ length: CODES }, (_, n) => n);
export const PROOFS = Object.freeze({
  'ch20.slate': P('in the toy system no derivation code below 4^7 proves G or ~G, a code proves ~S0=0 and none S0=0, and every instance "n codes no proof of G" holds', () => {
    let cases = 0; let neg = false;
    for (const n of CODES_ALL) {
      cases += 1; const d = decode(n);
      if (d.valid && (d.lines.includes(G) || d.lines.includes(NOT_G) || d.lines.includes('S0=0'))) return fail(cases, `code ${n}`);
      if (d.valid && d.lines.includes('~S0=0')) neg = true;
      if (!instance(n)) return fail(cases, `instance ${n}`);
    }
    return neg && NEG && !POS ? { ok: true, cases } : fail(cases, 'S0=0');
  }, { cases: CODES, domain: 'every derivation code below 4^7' }),
  'ch20.causes': P('for all 64 patterns of six pebbles, the word read after one physical step is the word the high-level rule predicts', () => {
    let cases = 0;
    for (let x = 0; x < 64; x += 1) { cases += 1; if (WORDS.indexOf(readWord(excite(x))) !== riseRule(count(x))) return fail(cases, `pattern ${x}`); }
    return { ok: true, cases };
  }, { cases: 64, domain: 'every pattern of six pebbles' }),
  'ch20.hill': P('for twenty starts, a rerun turns the same way at the foot, and a twin 2^-17 away turns the other way at the foot, sixteen bumps down', () => {
    let cases = 0;
    for (let i = 0; i < 20; i += 1) {
      cases += 1; const x = (i * 0.0487 + 0.013) % 0.9;
      if (hill(x, 16).turn !== hill(x, 16).turn) return fail(cases, `rerun ${x}`);
      const y = x + 2 ** -17; if (y >= 1 || hill(x, 16).turn === hill(y, 16).turn) return fail(cases, `twin ${x}`);
    }
    return { ok: true, cases };
  }),
  'ch20.ladder': P('the robot\'s twelve turns follow the decimals of root two by parity, and twenty chess games replay move for move after their seed is reset', () => {
    let cases = 0; const want = 'LRLLRRRLLRRR';
    if (turnsOf(sqrt2Digits(12)).join('') !== want) return fail(1, 'turns');
    for (let s = 0; s < 20; s += 1) { cases += 1; const a = chessGame(s * 97 + 1); const b = chessGame(s * 97 + 1); if (a.some((m, i) => m !== b[i])) return fail(cases, `seed ${s}`); }
    return { ok: true, cases };
  }),
  'ch20.selfmodel': P('for every system of 1 to 4096 cells, each nested self-model is strictly smaller than its holder, so none holds the whole', () => {
    let cases = 0;
    for (let s = 1; s <= 4096; s += 1) { cases += 1; const d = selfModel(s); for (let i = 1; i < d.length; i += 1) if (d[i] >= d[i - 1]) return fail(cases, `size ${s}`); }
    return { ok: true, cases };
  }, { cases: 4096, domain: 'systems of 1 to 4096 cells' }),
  'ch20.vortex': P('each of the sixteen predictors of a marble\'s next turn from its last two is wrong at every one of twenty turns when the marble acts against it', () => {
    let cases = 0;
    for (const p of predictors(2)) { cases += 1; if (contrarian(p, 20).right !== 0) return fail(cases, 'a predictor was right'); }
    return { ok: true, cases };
  }, { cases: 16, domain: 'all sixteen two-turn predictors' }),
});

export const CAST = Object.freeze([
  part('a level that explains only from inside', 'slate', 'stone', 'whirlpool', 'S0=0 is ruled out on the slate; G\'s instances are all there, G never', 'a dark slate where every instance is chalked and the general claim never appears', 'ch20.slate',
    'a slate is finite and honest; TNT\'s instances are infinitely many, and the gap is no matter of room'),
  part('a code that carries causes between levels', 'gear', 'brass', 'causes', 'the word above is fixed by the pebbles, and the rule below reads the word', 'a brass code wheel turning between pebbles and a word', 'ch20.causes',
    'a gear passes one motion; in a brain the mapping from firings to symbols is vast and unknown'),
  part('a path fixed yet unpredictable', 'marble', 'glass', 'hill', 'every bump doubles a difference, so no finite measure predicts the turn', 'a glass marble on a bumpy stone hill, its twin splitting away', 'ch20.hill',
    'the hill is our doubling map; a real slope adds friction and noise, which only make prediction harder'),
  part('rungs toward choice', 'ladder', 'root', 'ladder', 'marble, calculator, chess program, robot, robot with a self', 'a wooden ladder, each rung a machine nearer to choosing', 'ch20.ladder',
    'a ladder\'s rungs are evenly spaced; the step to a self-symbol that shapes the turn is of another kind'),
  part('a self-model that cannot hold itself', 'mirror tunnel', 'glass', 'vortex', 'each model of the self is smaller than the self, so the source of a turn stays hidden', 'a mirror inside a glass marble, which cannot show its own back', 'ch20.selfmodel',
    'a mirror copies light exactly; a self-symbol is a partial, chunked model, wrong in places'),
  part('a suggestion drawn into the self', 'whirlpool', 'water', 'vortex', 'an outside L spirals in toward the self-symbol and comes out untraceable', 'a stone basin where a gold letter spirals to the centre', 'ch20.vortex',
    'a whirlpool represents nothing; the vortex of self is made of symbols that model their own system'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
