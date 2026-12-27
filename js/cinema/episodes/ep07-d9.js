/**
 * Episode 7, deep dive 9: "One drop of ink" (plan s2.dv22; Chapter VII, proofs against derivations, and contradictions).
 * It branches from the episode's flood scene. A route inked on a map in one stroke against a strip of chalk footprints
 * counted one by one: a sentence of proof against seven checked lines, and chains of if-thens whose derivations grow by six
 * lines a link. Three glasses of clear water on a stone bench: a drop of ink stains the first entirely at once, as
 * <<P∧~P>⊃Q> is derived line by line; an iron mesh holds the drop in one cell of the second (relevant implication refusing
 * line 10); a brass spoon lifts it from the third (a mind that repairs). Grandi's series and the four irrelevant if-thens
 * are computed (js/core/geb/propcalc-cinema.js), and the printed misprint <P⊃<Q∨~P>> is shown false in a row. Built with
 * the shared kit (js/cinema/dive-kit.js).
 */
import { makeDive, P, every, at, part, indexOf, board, set, tautology, chainOf, restsOn, derivationText, cloud } from './ep07-kit.js';
import { stood, under, rod, floated , phonedPlay } from './ep07-stand.js';
import { checkGEB, theoremsOf, FANTASY, explodeOf, EXPLODE } from './ep07-rigor.js';
import { grandi, cesaro, sharesAtom } from '../../core/geb/propcalc-cinema.js';

const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });

// ---- the numbers ----------------------------------------------------------------------------------------------------------
const KS = Array.from({ length: 24 }, (_, i) => i + 2);
const CHAIN_LEN = Object.fromEntries(KS.map((k) => [k, chainOf(k).length]));
const FANT_LINES = FANTASY.length;
const XS = ['Q', '~Q', 'R', '<P∧Q>', '<Q∨R>', '<R⊃Q>', '~~R', '<Q∧~Q>', 'P', '~P', '<P∨Q>', '<~R⊃Q>', '<<P∧Q>∧R>', '<Q⊃<R⊃Q>>', '~<Q∨R>', '<R∧~R>', '<P⊃R>', '<~Q∨~R>', '~~~Q', '<Q∨<R∨P>>', '<<Q⊃R>∧Q>', '~<P⊃Q>', '<R∨~R>', '<<R∨Q>⊃P>'];
const IRREL = ['<P⊃<Q⊃P>>', '<P⊃<Q∨~Q>>', '<<P∧~P>⊃Q>', '<<P⊃Q>∨<Q⊃P>>'];
const MISPRINT = '<P⊃<Q∨~P>>';
const sides = (s) => { let d = 0; for (let i = 1; i < s.length - 1; i += 1) { const c = s[i]; if (c === '<') d += 1; else if (c === '>') d -= 1; else if (d === 0 && c === '⊃') return [s.slice(1, i), s.slice(i + 1, -1)]; } return null; };
const LINE10 = 10; const PREMISE6 = 6;
const USED = restsOn(EXPLODE, 8); // ~~P rests on these lines

// ---- scene 1: map and footprints ------------------------------------------------------------------------------------------
const route = Array.from({ length: 40 }, (_, k) => { const u = k / 39; return [-4.2 + 3.6 * u, -1.86, 0.9 - 1.5 * u + 0.5 * Math.sin(u * 7)]; });
const foot = (k) => { const u = k / 41; return [0.6 + 4.0 * u, -1.88, 1.2 - 1.6 * u + (k % 2 ? 0.12 : -0.12)]; };
function steps() {
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [10, 0.3, 3.2], g: 380 },
    { kind: 'slab', material: 'wax', channel: 2, pos: [-2.4, -1.88, 0.2], size: [3.8, 0.05, 2.4], g: 200 },
    { kind: 'cloud', material: 'ink', body: false, g: 600, k: 0.75, points: (j, n) => { const u = (j / n) * 39; const i = Math.min(38, Math.floor(u)); const f = u - i; return [0, 1, 2].map((d) => route[i][d] + (route[i + 1][d] - route[i][d]) * f + (d === 1 ? 0.03 : (((j * 0.618) % 1) - 0.5) * 0.06)); } },
    { kind: 'spheres', material: 'gold', channel: 2, points: [route[0], route.at(-1)], radius: 0.12, g: 60 },
    ...Array.from({ length: 42 }, (_, k) => ({ kind: 'slab', material: 'chalk', channel: 2, pos: foot(k), size: [0.14, 0.03, 0.22], g: 14, from: 1 })),
    ...board([-2.4, 1.2, 0], ['"and" does not care', 'about order'], { h: 0.3, font: 'serif', ink: 'chalk', pad: 0.6, g: 220, to: 1 }),
    ...board([2.4, 0.9, 0], derivationText(FANTASY, { numbers: false }), { h: 0.27, ink: 'gold', pad: 0.6, g: 300, to: 1 }),
    ...board([2.6, 1.2, 0], [2, 5, 10, 25].map((k) => `${String(k).padStart(2, ' ')} if-thens: ${CHAIN_LEN[k]} lines`), { h: 0.3, ink: 'gold', pad: 0.6, g: 280, from: 1 }),
    ...board([-2.4, 1.4, 0], ['Gentzen, early 1930s', 'or: one rule, axiom schemata'], { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.6, g: 220, from: 1 }),
  ];
}

// ---- the glasses -------------------------------------------------------------------------------------------------------------
const GX = [-1.2, 1.4, 4.0]; const TOPY = -0.75;
const glassOf = (x, ink, sh = {}) => [
  { kind: 'bar', material: 'glass', channel: 2, a: [x, -1.9, 0.6], b: [x, -0.55, 0.6], thick: 0.5, g: 160, ...sh },
  { kind: 'water', material: ink ? 'ink' : 'water', channel: 2, pos: [x, TOPY, 0.6], radius: 0.44, g: 80, ...sh },
];
/** Ink spread through a whole glass (grains: ink stains, it has no settled shape). */
const stain = (x, sh = {}) => ({ kind: 'cloud', material: 'ink', body: false, g: 700, k: 0.55, ...sh, points: (j) => { const a = ((j * 0.618034) % 1) * Math.PI * 2; const r = 0.42 * Math.sqrt((j * 0.7548777) % 1); return [x + r * Math.cos(a), -1.85 + 1.05 * ((j * 0.5698403) % 1), 0.6 + r * Math.sin(a)]; } });
const BENCH = { kind: 'slab', material: 'stone', channel: 1, pos: [1.4, -2.05, 0.6], size: [7, 0.3, 1.8], g: 300 };
const drop = (x, from, to) => ({ kind: 'cloud', material: 'ink', body: false, g: 300, k: 1.4, from, to, points: (j, n) => { const u = j / n; return [x + (((j * 0.618) % 1) - 0.5) * 0.4 * u, TOPY - 0.05 - 1.0 * u, 0.6 + (((j * 0.7548) % 1) - 0.5) * 0.4 * u]; } });
function dropScene() {
  return [
    BENCH, ...glassOf(GX[0], false, { to: 1 }), ...glassOf(GX[0], true, { from: 1 }), ...glassOf(GX[1], false), ...glassOf(GX[2], false),
    drop(GX[0], 1, 2), stain(GX[0], { from: 1 }),
    { kind: 'cloud', material: 'ink', body: false, g: 120, k: 1.4, to: 1, points: (j) => [GX[0] + (((j * 0.618) % 1) - 0.5) * 0.08, 0.3 + (((j * 0.7548) % 1)) * 0.2, 0.6] },
    ...board([-3.0, 0.84, 0], derivationText(EXPLODE), { h: 0.22, ink: 'gold', align: 'left', pad: 0.5, g: 420, gap: 1.45 }),
    ...board([2.6, 1.4, 0], [`Q replaced by ${XS.length} strings:`, 'every one a theorem'], { h: 0.27, font: 'serif', ink: 'chalk', pad: 0.5, g: 220, from: 1 }),
  ];
}
function mendScene(l) {
  const lift = Math.max(0, Math.min(1, (l - 2) / 3));
  return [
    BENCH, ...glassOf(GX[0], true), stain(GX[0]), ...glassOf(GX[1], false), ...glassOf(GX[2], false),
    { kind: 'grid', material: 'iron', channel: 2, xs: [GX[1] - 0.42, GX[1] - 0.14, GX[1] + 0.14, GX[1] + 0.42], ys: [-1.8, -1.35, -0.9], z: 0.6, thick: 0.015, g: 120 },
    { kind: 'cloud', material: 'ink', body: false, g: 200, k: 0.6, points: (j) => [GX[1] - 0.28 + (((j * 0.618) % 1) - 0.5) * 0.22, -1.12 + (((j * 0.7548) % 1) - 0.5) * 0.36, 0.6 + (((j * 0.5698) % 1) - 0.5) * 0.2] },
    { kind: 'bar', material: 'brass', channel: 2, a: [GX[2] + 0.1, -0.6 + 0.9 * lift, 0.6], b: [GX[2] + 0.9, 0.5 + 0.9 * lift, 0.6], thick: 0.035, g: 60 },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [GX[2], -0.62 + 0.9 * lift, 0.6], radius: 0.16, depth: 0.07, g: 60 },
    { kind: 'cloud', material: 'ink', body: false, g: 80, k: 0.6, points: (j) => [GX[2] + (((j * 0.618) % 1) - 0.5) * 0.14, -0.58 + 0.9 * lift, 0.6 + (((j * 0.7548) % 1) - 0.5) * 0.14] },
    ...board([-3.1, 1.1, 0], ['1 − 1 + 1 − 1 + …', `sums ${grandi(8).join(' ')} …`, `average of 50: ${cesaro(50).toFixed(2)}`], { h: 0.28, ink: 'gold', pad: 0.6, g: 300, to: 1 }),
    ...board([1.6, 1.4, 0], IRREL.map((f) => `${f}  ${tautology(f) ? '✓' : '✗'}`), { h: 0.28, ink: 'gold', pad: 0.6, g: 320, from: 1 }),
    ...board([-3.1, 1.1, 0], ['line 10: <~Q⊃~~P>', `~~P rests on ${[...USED].sort((a, b) => a - b).join(', ')}`, 'not on 6 (~Q): blocked'], { h: 0.27, ink: 'chalk', pad: 0.6, g: 300, from: 1 }),
  ];
}

// ---- the screenplay -----------------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({footsteps: [[0,[-0.63,0.64,-0.34],9.43], [6.4,[0.28,-0.01,-0.14],8.91], [13.6,[0.21,-0.12,-0.11],9.6]],drop: [[0,[-1.41,1.61,0.05],7.5], [6.4,[-0.98,0.67,0.01],7.15], [18.5,[0.03,0.65,-0.05],9.15]],mend: [[0,[0.21,1.05,-0.09],11], [6.4,[-0.83,-0.17,-0.01],9.1]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep07d9',
  title: 'One drop of ink',
  scenes: [
    {
      id: 'footsteps', dur: 33, title: 'A route and its footsteps',
      beats: [
        { at: 0.5, say: 'A proof is a route inked in one stroke, for a reader who understands.' },
        { at: 5.6, say: `A derivation counts every footstep: ${FANT_LINES} checked lines for one sentence.` },
        { at: 11.0, say: `Chain twenty-five if-thens together, and the footsteps number ${CHAIN_LEN[25]}.` },
        { at: 16.4, say: 'Each simplicity costs: language for proofs, sheer length for derivations.' },
        { at: 21.6, say: 'Gentzen\'s system is near this one; others keep detachment as the only rule.' },
        { at: 26.8, say: 'Everyday words resist: maybe, mostly, and then, because. The calculus is rigid.' },
      ],
      camera: [at(2, [-1.0, 1.8, 8.8], [-1.0, -0.6, 0], 9.4), at(10, [1.0, 1.4, 9.2], [1.4, -0.4, 0], 9.6), at(33, [0.4, 1.4, 9.6], [0.4, -0.2, 0], 10)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 10.6, dur: 2.0, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'drop', dur: 27, title: 'From a contradiction',
      beats: [
        { at: 0.5, say: 'Suppose <P∧~P>. Separate it: P, and ~P.' },
        { at: 5.6, say: 'Inside, suppose ~Q; carry P in; double tilde gives ~~P.' },
        { at: 11.0, say: 'Out: <~Q⊃~~P>; contrapositive <~P⊃Q>; detach Q with ~P.' },
        { at: 16.4, say: 'So <<P∧~P>⊃Q>, and Q could be any string at all.' },
        { at: 21.6, say: 'One contradiction makes every string a theorem: the whole glass, at once.' },
      ],
      camera: [at(2, [-1.2, 0.2, 9.4], [-1.4, 0.3, 0], 9.6), at(15, [0.2, 0.3, 10.4], [0.2, 0.0, 0], 10.8), at(27, [0.4, 0.4, 10.4], [0.4, 0.0, 0], 10.8)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 16.0, dur: 1.6, lift: 0.2, stagger: 0.2 }, { at: 21.4, dur: 1.2, lift: 0.1, stagger: 0.1 }],
    },
    {
      id: 'mend', dur: 33, title: 'The mesh and the spoon',
      beats: [
        { at: 0.5, say: 'A person who finds a contradiction does not believe everything: he repairs.' },
        { at: 5.6, say: 'Contradictions drive mathematics: 1−1+1−… was "proved" 0, 1 and 1/2.' },
        { at: 11.0, say: 'Out of that quarrel came a deeper theory of infinite series.' },
        { at: 16.4, say: 'Relevant implication wants the two sides of an if-then to be connected.' },
        { at: 21.6, say: 'It forbids line 10: ~Q played no part in getting ~~P.' },
        { at: 26.8, say: 'Embedded in a consistent larger system, the calculus can still be trusted.' },
      ],
      camera: [at(2, [0, 0.4, 9.8], [0.2, -0.2, 0], 10), at(33, [0.4, 0.6, 9.6], [0.4, 0, 0], 10)],
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.5 }, { at: 16.0, dur: 1.6, lift: 0.2, stagger: 0.2 }],
    },
  ],
}, PHONE));

// What holds the dive up (ep07-stand.js): every board on two thin rods behind it, down to the floor, the map or the bench;
// the mesh is held inside its glass (one object); the spoon is lifted by the mind that mends, left out of the picture.
const zb = (b) => b.pos[2] - b.size[2] / 2 - 0.026;
const at2 = (ps, name, i) => ps.find((p) => p.id === `${name}${i}`);
const legsAt = (id, b, xs, floorY = -1.9) => (b ? xs.map((x, j) => rod(`${id}-leg${'LR'[j]}`, [x, b.pos[1], zb(b)], b, { floorY })) : []);
function fixFootsteps(ps) {
  const b46 = at2(ps, 'footsteps', 46); const b62 = at2(ps, 'footsteps', 62);
  return [...ps, ...legsAt('footsteps-order', b46, [-3.4, -1.4], -1.86), ...(at2(ps, 'footsteps', 49) ? under('footsteps-fantasy', at2(ps, 'footsteps', 49), { back: true }) : []),
    ...legsAt('footsteps-counts', at2(ps, 'footsteps', 57), [1.05, 4.6]), ...legsAt('footsteps-gentzen', b62, [-3.4, -1.4], -1.86)];
}
const fixDrop = (ps) => [...ps, ...(at2(ps, 'drop', 29) ? under('drop-replaced', at2(ps, 'drop', 29), { back: true }) : [])];
const SPOON = 'a spoon lifting the drop out, held by the mind that mends (left out of the picture)';
function fixMend(ps) {
  const out = ps.map((p) => (p.id === 'mend4' ? { ...p, id: 'mend-glass1-cup' } : p.id === 'mend8' ? { ...p, id: 'mend-glass1-mesh' }
    : p.id === 'mend10' ? floated({ ...p, id: 'mend-spoon-handle' }, SPOON) : p.id === 'mend11' ? floated({ ...p, id: 'mend-spoon-bowl' }, SPOON) : p));
  return [...out, ...[[13, 'grandi'], [17, 'irrelevant'], [22, 'line10']].flatMap(([i, k]) => (at2(ps, 'mend', i) ? under(`mend-${k}`, at2(ps, 'mend', i), { back: true }) : []))];
}

const SETS = {
  footsteps: stood('footsteps', () => steps(), (l, end) => [
    lab('brk', 'the line rests on the reader\'s language, the footsteps on counting; neither is how we think', [0, 2.9, 0], { tone: 'dim', alpha: end(17.0) }),
  ], fixFootsteps),
  drop: stood('drop', () => dropScene(), (l, end) => [
    lab('brk', 'real ink dilutes slowly; here nothing dilutes: every string at once', [1.4, -2.7, 0.8], { tone: 'dim', alpha: end(22.0) }),
  ], fixDrop),
  mend: stood('mend', (l) => mendScene(l), (l, end) => [
    lab('date', 'the book places the dispute in the Middle Ages; open sources date it to about 1700', [0, 2.75, 0], { tone: 'dim', alpha: fade2(l, 6.0, 15.4) }),
    lab('mis', `our copy prints ${MISPRINT}: false when P is true and Q false; read <P⊃<Q∨~Q>>`, [0, 2.75, 0], { tone: 'ember', lang: 'zxx', alpha: end(17.0) }),
  ], fixMend),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Routes and stains', anchors: Object.freeze([
  Object.freeze({ noun: 'map', shares: 'one confident line stands for a whole journey' }),
  Object.freeze({ noun: 'trail', shares: 'a journey counted footprint by footprint' }),
  Object.freeze({ noun: 'ink', shares: 'one drop stains all the water it falls into' }),
  Object.freeze({ noun: 'mesh', shares: 'a fine grid keeps what falls in to one cell' }),
]) });
export const CAST = Object.freeze([
  part('a proof', 'map', 'wax', 'footsteps', 'an informal proof: one sentence that a reader understands', 'a route inked on a map in one stroke', 'propcalc.steps',
    'a map line may simply be wrong; an informal proof is usually right but unchecked'),
  part('a derivation', 'trail', 'chalk', 'footsteps', 'every step explicit and trivial, so the whole is long', 'chalk footprints counted one by one', 'propcalc.steps',
    'footprints cost effort; derivation lines cost only length'),
  part('explosion', 'ink', 'ink', 'drop', 'from <P∧~P> every string follows', 'a drop of ink stains the whole glass', 'propcalc.explode',
    'real ink dilutes over time; explosion is total and immediate'),
  part('relevance', 'mesh', 'iron', 'mend', 'relevant implication blocks an if-then whose premise played no part', 'a mesh that holds the drop in one cell', 'propcalc.mend',
    'a mesh slows ink by degrees; the relevance rule simply refuses one line'),
]);
export const PROOFS = Object.freeze({
  'propcalc.steps': P('the commuting fantasy passes the rules in 7 lines, and a chain of k if-thens, for k from 2 to 25, passes in exactly 6k + 4 lines', () => {
    if (checkGEB(FANTASY).length || FANT_LINES !== 7) return { ok: false, cases: 1, fault: 'the fantasy' };
    const r = every(KS, (k) => (!checkGEB(chainOf(k)).length && CHAIN_LEN[k] === 6 * k + 4 && tautology(theoremsOf(chainOf(k))[0])) || `chain ${k}`);
    return r.ok ? { ok: true, cases: r.cases + 1 } : r;
  }),
  'propcalc.explode': P('for 24 strings x, the derivation of <<P∧~P>⊃x> passes every line, and the theorem is a tautology', () => every(XS, (x) => { const d = explodeOf(x); return (!checkGEB(d).length && theoremsOf(d)[0] === `<<P∧~P>⊃${x}>` && tautology(theoremsOf(d)[0])) || checkGEB(d).join('; '); })),
  'propcalc.mend': P('Grandi\'s partial sums alternate 1, 0 for 50 terms and their running averages close in on 1/2; the four irrelevant if-thens are tautologies, the printed <P⊃<Q∨~P>> is not; two of the four share no atom across the ⊃, and line 10 of the explosion rests on nothing from its premise ~Q', () => {
    let cases = 0;
    for (let n = 1; n <= 50; n += 1) { cases += 1; if (grandi(n).at(-1) !== n % 2 || Math.abs(cesaro(n) - 0.5) > 1 / (2 * n) + 1e-12) return { ok: false, cases, fault: `n = ${n}` }; }
    const taut = IRREL.every(tautology) && !tautology(MISPRINT); cases += 5;
    const share = IRREL.map((f) => (sides(f) ? sharesAtom(...sides(f)) : null));
    const blocked = !USED.has(PREMISE6) && EXPLODE[LINE10 - 1].f === '<~Q⊃~~P>';
    return taut && share.filter((x) => x === false).length === 2 && blocked ? { ok: true, cases } : { ok: false, cases, fault: JSON.stringify(share) };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Principle of explosion, Grandi\'s series and Relevance logic, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Principle_of_explosion',
  note: 'A deep dive of episode 7. Captions are original; every derivation is checked line by line, Grandi\'s sums are computed, and the printed misprint is shown false in a row.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
void cloud;
