/**
 * Episode 15, deep dive 14: "The Magnificrab's jokes, shown" (plan s5.dv15, the wordplay and asides ep15d4 and ep08d11
 * left as captions: dl-magnificrab.A.1, A.2, A.4, B.1, B.4, C.2, C.3, E.4; docs/rebuild/geb-study/phase4/audit.md gap 10).
 * A companion to ep15d4 (which is near the 200-second bound for a dive), branching from the same church scene: the
 * ladder of praise and the bent doxology, a name walking backwards, a charlatan weighed against a genius by base rates,
 * the Peano postulate on piano keys, a rhythm every such string shares, a jumble sorted from failures, and the monochord on
 * which √2 finds no ratio. Every count is computed in js/core/geb/ch17-cinema.js and crab-cinema.js; the Magnificat's
 * words are the King James Version (public domain); the dialogue's lines are not copied.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { crabPosterior, rhythmTriples, noiseFaults, monochord, nearMisses } from '../../core/geb/ch17-cinema.js';
import { PIECES, truthOf, wellFormed, twoSquaresNoSquare } from '../../core/geb/crab-cinema.js';
import { formCheck } from '../../core/geb/church-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { withModels } from '../dive-kit.js';
import { rod, post, floated, phonedScenes } from './ep15-stand-n.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

export const ANCHORS = Object.freeze({
  domain: 'A music room',
  anchors: Object.freeze([
    Object.freeze({ noun: 'ladder', shares: 'one more rung always, and no top' }),
    Object.freeze({ noun: 'mirror', shares: 'gives back a word with its letters reversed' }),
    Object.freeze({ noun: 'sieve', shares: 'lets through only what passes a check' }),
    Object.freeze({ noun: 'metronome', shares: 'beats a pattern regardless of what is played' }),
    Object.freeze({ noun: 'string', shares: 'sounds a fifth or an octave at whole-number ratios' }),
  ]),
});

// ---- computed ----------------------------------------------------------------------------------------------------------
const NAME = 'RAMANUJAN'; const BACK = [...NAME].reverse().join('');
const pct = (x) => `${Math.round(x * 100)}%`;
const CRAB_PRIOR = 0.1; const HARDY_PRIOR = 10;
const POST = { crabBefore: crabPosterior(CRAB_PRIOR, false), crabAfter: crabPosterior(CRAB_PRIOR, true), hardyAfter: crabPosterior(HARDY_PRIOR, true) };
const RHY = rhythmTriples(20);
const POSTULATE = PIECES.find((p) => p.id === 'postulate'); const SQUARES = PIECES.find((p) => p.id === 'squares'); const NOISE = PIECES.find((p) => p.id === 'noise');
const PFORM = formCheck(POSTULATE.text); const NFORM = formCheck(NOISE.text); const FAULTS = noiseFaults(NOISE.text);
const KINDS = (() => { const k = { ill: 0, false: 0, true: 0, open: 0 }; for (const p of PIECES) { if (!wellFormed(p) && p.kind !== 'minimal') { k.ill += 1; continue; } const v = truthOf(p).value; if (v === true) k.true += 1; else if (v === false) k.false += 1; else k.open += 1; } return k; })();
const MC = monochord(); const MISS = nearMisses(6);
const NEAR20 = (() => { const out = [[1n, 1n]]; while (out.length < 20) { const [a, b] = out.at(-1); out.push([a + 2n * b, a + b]); } return out; })();

// ---- scene 1: the ladder of praise --------------------------------------------------------------------------------------------
const RUNG = (k) => [-2.6, -1.6 + k * 0.55, 0];
const TOWER = ['TNT', 'TNT+G', 'TNT+G+G′', 'TNT+G+G′+G″', '...'];
const magnify = {
  id: 'magnify', dur: 28.5, title: 'How you magnify the Crab',
  beats: [
    { at: 0.4, say: 'Achilles praises the Crab: two times as smart as any crab, no, three.' },
    { at: 3.7, say: 'The Tortoise: how you magnify the Crab! The Magnificat\'s opening, Luke 1:46.' },
    { at: 7.0, say: 'Bach set that canticle as his Magnificat in D; hence the Magnificrab.' },
    { at: 10.3, say: 'At the end Achilles resumes: four times, maybe five. The ladder has no top.' },
    { at: 13.6, say: 'The Magnificat\'s doxology says \'world without end\'; the Tortoise bends it to \'words\'.' },
    { at: 16.9, say: 'Like the tower TNT, TNT+G, TNT+G′...: each rung outdoes the last, none final.' },
    { at: 20.2, say: 'Not a strange loop: nothing brings the top rung back to the first.' },
    { at: 23.5, say: 'A hymn around a mind above rules; the dialogue mocks that soulist view.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.9, 0, 10.2, [0, 0.4, 0]) }, { at: 28.5, ...FRONT(10.0, 1.4, 0.6, 10.2, [0, 0.6, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const rungs = local < 10.3 ? 2 : Math.min(8, 2 + Math.floor((local - 10.3) * 1.2));
    const world = fade(local, 13.6, 14.2, 15.4, 16.0); const words = fade(local, 15.4, 16.0);
    const plaques = TOWER.map((t, k) => ({ id: `plaque${k}`, kind: 'slab', material: 'glass', channel: 2, solid: s * fade(local, 16.9 + k * 0.4, 17.5 + k * 0.4), pos: [1.6, -1.4 + k * 0.62, -0.2], size: [2.6, 0.48, 0.08], tint: '#9fc4ff', grains: 60 }));
    return [
      ...[-1, 1].map((d) => ({ id: `rail${d}`, kind: 'bar', material: 'gold', channel: 2, solid: s, a: [-2.6 + d * 0.55, -1.8, 0], b: [-2.6 + d * 0.55, 2.8, 0], thick: 0.05, grains: 150 })),
      ...Array.from({ length: 8 }, (_, k) => ({ id: `rung${k}`, kind: 'bar', material: 'gold', channel: 2, solid: s * (k < rungs ? 1 : 0.12), a: X(RUNG(k), -0.52, 0, 0), b: X(RUNG(k), 0.52, 0, 0), thick: 0.035, grains: 30 })),
      ...Array.from({ length: Math.min(rungs, 8) }, (_, k) => textProp(`x${k}`, `${k + 2}×`, X(RUNG(k), -1.15, 0.05, 0.1), { height: 0.26, material: 'gold', channel: 3, solid: s * fade(local, k < 2 ? 0.6 + k * 1.2 : 10.3 + (k - 2) * 0.83, (k < 2 ? 1.0 + k * 1.2 : 10.7 + (k - 2) * 0.83)) })),
      textProp('soul', 'My soul doth magnify the Lord', [1.6, 2.4, 0], { height: 0.28, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 3.7, 4.4, 13.2, 13.6) }),
      textProp('world', 'world without end', [1.6, 2.4, 0], { height: 0.34, font: 'serif', material: 'gold', channel: 3, solid: s * world }),
      textProp('words', 'words without end', [1.6, 2.4, 0], { height: 0.34, font: 'serif', material: 'gold', channel: 3, solid: s * words }),
      ...plaques,
      // each plaque on two thin pegs standing on the plaque below (the lowest on the ground)
      ...plaques.flatMap((q, k) => [0.4, 2.8].map((x, i) => (k ? rod(`plaque${k}-peg${i}`, [x, -1.4 + (k - 1) * 0.62 + 0.24, -0.2], [x, -1.4 + k * 0.62 - 0.24, -0.2], q) : post(`plaque${k}-peg${i}`, [x, -1.64, -0.2], q)))),
      { id: 'loopghost', kind: 'band', material: 'glass', channel: 1, solid: s * 0.5 * fade(local, 20.2, 21.0), path: [[-2.6, 2.8, 0], [-0.8, 3.3, -0.6], [0.4, 0.6, -0.9], [-0.8, -2.0, -0.6], [-2.6, -1.8, 0]], width: 0.06, twist: 0, closed: false, grains: 0 },
    ];
  },
  labels(local) {
    return [
      ...TOWER.map((t, k) => L(`t${k}`, t, [1.6, -1.4 + k * 0.62, 0.1], { tone: 'light', size: 'xs', alpha: fade(local, 17.3 + k * 0.4, 17.9 + k * 0.4, this.dur - 0.8, this.dur) })),
      L('bach', 'Bach, Magnificat in D, BWV 243', [1.6, 1.8, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 7.2, 7.8, 13.2, 13.6) }),
      L('noloop', 'a loop would need this path: no rung leads back', [-0.6, 3.0, 0.4], { tone: 'ember', size: 'xs', alpha: fade(local, 20.6, 21.2, 23.2, 23.6) }),
    ];
  },
};

// ---- scene 2: a name walks backwards --------------------------------------------------------------------------------------------
const slot = (i) => [-2.4 + i * 0.6, 0.6, 0];
const najunamar = {
  id: 'najunamar', dur: 22, title: 'Najunamar',
  beats: [
    { at: 0.4, say: 'The fan letter from India is signed Najunamar: Ramanujan written backwards.' },
    { at: 3.8, say: 'Letters walk back to front, as the Crab\'s voice runs in the Crab Canon.' },
    { at: 7.4, say: 'Untrained, from India, astonishing results: the real man\'s letter to Hardy, 1913.' },
    { at: 11.0, say: 'Distorted here, told straight in Ch XVII: Hardy\'s packet, taxi 1729.' },
    { at: 14.6, say: 'Caricature first, history next: the book\'s rule, dialogue before chapter.' },
    { at: 18.2, say: 'Mysticism is given to the Crab, whose judgment the dialogue ridicules.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.7, 0, 9.6, [0, 0.3, 0]) }, { at: 22, ...FRONT(9.6, 1.0, 0.5, 9.6, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const u = ease((local - 4.0) / 2.6);
    const pane = { id: 'glass', kind: 'slab', material: 'glass', channel: 1, solid: s, pos: [0, 0.6, -0.4], size: [6.0, 1.3, 0.06], tint: '#cfd8e8', grains: 200 };
    const letter = { id: 'letter', kind: 'slab', material: 'chalk', channel: 2, solid: s * fade(local, 7.4, 8.0), pos: [-2.6, -1.1, 0], size: [1.6, 1.1, 0.04], grains: 100 };
    return [
      pane, ...[-2.9, 2.9].map((x, i) => post(`glass-post${i}`, [x, -0.05, -0.4], pane)),
      ...[...NAME].map((c, i) => { const j = NAME.length - 1 - i; const a = slot(i); const b = slot(j); const arc = Math.sin(u * Math.PI) * (i % 2 ? 0.9 : -0.9); return textProp(`c${i}`, c, vlerp(a, b, u).map((x, d) => (d === 1 ? x + arc : x)), { height: 0.52, font: 'serif', material: 'gold', channel: 3, solid: s }); }),
      letter, ...[-3.2, -2.0].map((x, i) => post(`letter-leg${i}`, [x, -1.65, 0], letter)),
      textProp('taxi', '1729', [2.4, -1.1, 0], { height: 0.5, material: 'brass', channel: 3, solid: s * fade(local, 11.0, 11.6) }),
    ];
  },
  labels(local) {
    return [
      L('rev', `${NAME} reversed: ${BACK}`, [0, 1.75, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 6.8, 7.4, this.dur - 0.8, this.dur) }),
      L('lt', 'India, 1913: results sent to Hardy', [-2.6, -1.85, 0.2], { tone: 'sand', size: 'xs', alpha: fade(local, 7.8, 8.4, this.dur - 0.8, this.dur) }),
      L('tx', '1729 = 1³+12³ = 9³+10³ (Ch XVII)', [2.4, -1.85, 0.2], { tone: 'sand', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: charlatan or genius ----------------------------------------------------------------------------------------------
const JAR = (i) => [-2.4 + i * 4.8, -0.3, 0];
const heap = (i, frac, n) => Array.from({ length: n }, (_, k) => { const a = k * 2.4; const r = 0.12 + 0.55 * Math.sqrt((k % 37) / 37); return X(JAR(i), r * Math.cos(a), -0.9 + (k / n) * 1.8 * frac, r * Math.sin(a) * 0.5); });
const charlatan = {
  id: 'charlatan', dur: 22, title: 'Charlatan or genius', model: 'our numbers, not the book\'s',
  beats: [
    { at: 0.4, say: 'The Crab: a charlatan of rare ingenuity, or a genius? Probability favours the charlatan.' },
    { at: 3.8, say: 'Hardy reasoned the other way: great mathematicians are commoner than frauds that skilled.' },
    { at: 7.4, say: `The inverted premise is the base rate; with the Crab's, genius gets ${pct(POST.crabBefore)}.` },
    { at: 11.0, say: `Then every result checks out: even the Crab's prior now gives genius ${pct(POST.crabAfter)}.` },
    { at: 14.6, say: 'He prefers odds to proof; the Tortoise checks anyway, and checking wins.' },
    { at: 18.2, say: 'The Tortoise: every method has an orthodox parallel; Hardy\'s version, the isomorphism version.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.8, 0, 9.8, [0, 0.0, 0]) }, { at: 22, ...FRONT(9.6, 1.1, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const after = ease((local - 11.0) / 1.4);
    const g = lerp(POST.crabBefore, POST.crabAfter, after);
    const sieveSolid = s * fade(local, 10.6, 11.2);
    return [
      // two thin legs under each jar (its underside at x ± 0.4 lies 0.9·√(1 − 0.4²) below the centre)
      ...[0, 1].flatMap((i) => [-0.4, 0.4].map((dx, j) => post(`jar${i}-leg${j}`, X(JAR(i), dx, -0.9 * Math.sqrt(1 - 0.16), 0), { channel: 2, solid: s }))),
      ...[-1, 1].map((d, i) => rod(`sieve-strut${i}`, [d * 1.2, 1.5, 0], [d * 2.4, 0.6, 0], { channel: 2, solid: sieveSolid })),
      ...[0, 1].map((i) => ({ id: `jar${i}`, kind: 'lens', material: 'glass', channel: 2, solid: s, pos: JAR(i), radius: 1.0, thick: 0.9, rot: [Math.PI / 2, 0, 0], tint: '#cfe0f0', grains: 200 })),
      { id: 'charl', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.09, points: heap(0, 1 - g + 0.05, 60), tint: '#7a6a5a', grains: 150 },
      { id: 'genius', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.09, points: heap(1, g + 0.05, 60), grains: 150 },
      { id: 'sieve', kind: 'grid', material: 'brass', channel: 2, solid: sieveSolid, xs: [-1.2, -0.6, 0, 0.6, 1.2], ys: [1.5, 1.8, 2.1], z: 0, grains: 0 },
      textProp('chk', 'every result checks', [0, 2.45, 0], { height: 0.24, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 11.0, 11.6) }),
    ];
  },
  labels(local) {
    const after = local >= 12.4;
    return [
      L('c', 'charlatans', X(JAR(0), 0, -1.3, 0.6), { tone: 'sand', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) }),
      L('g', 'geniuses', X(JAR(1), 0, -1.3, 0.6), { tone: 'gold', size: 'xs', alpha: fade(local, 3.0, 3.6, this.dur - 0.8, this.dur) }),
      L('pr', `Crab's base rate: 1 genius per 10 charlatans → genius ${pct(after ? POST.crabAfter : POST.crabBefore)}`, [0, 1.05, 0], { tone: 'light', size: 'xs', alpha: fade(local, 7.6, 8.2, this.dur - 0.8, this.dur) }),
      L('hd', `Hardy's base rate (10 to 1), results checked: ${(POST.hardyAfter * 100).toFixed(1)}%`, [0, 0.5, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 12.0, 12.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: a postulate for piano -------------------------------------------------------------------------------------------
const SYMS = [...POSTULATE.text]; const KEY = (i) => [-3.2 + i * 0.8, -1.0, 0.4];
const piano = {
  id: 'piano', dur: 22, title: 'A Piano Postulate',
  beats: [
    { at: 0.4, say: 'On the Crab\'s flute: ∀a:~Sa=0, zero is no number\'s successor.' },
    { at: 3.8, say: 'The third Peano postulate, in the Crab\'s count; he calls it a Piano Postulate.' },
    { at: 7.4, say: 'One string, two readings: music for the Crab, arithmetic for Achilles.' },
    { at: 11.0, say: 'As Ch IV\'s records were music and a message at once.' },
    { at: 14.6, say: 'Achilles watches the Crab\'s eyes: they read the formula, so the symbols drive him.' },
    { at: 18.2, say: 'He claims no mathematics; Ch XVII says he calls any match with truth accidental.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 9.8, [0, 0.1, 0]) }, { at: 22, ...FRONT(9.6, 1.5, 0.5, 9.8, [0, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const k = Math.floor((local - 3.0) * 2.5) % (SYMS.length + 3);
    const box = { id: 'case', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.5, 0], size: [7.4, 0.4, 1.6], tint: '#3a2a20', grains: 300 };
    const eye = { id: 'eye', kind: 'lens', material: 'glass', channel: 2, solid: s * fade(local, 14.6, 15.2), pos: [3.2, 2.0, 0.6], radius: 0.35, thick: 0.25, rot: [0, -0.5, 0.3], tint: '#9fe6c0', grains: 0 };
    return [
      box, ...[-3.5, 3.5].flatMap((x, i) => [-0.65, 0.65].map((z, j) => post(`case-leg${i}${j}`, [x, -1.7, z], box))),
      ...SYMS.map((c, i) => rod(`key${i}-pin`, [KEY(i)[0], -1.3, 0.1], [KEY(i)[0], (i === k ? -1.12 : -1.0) - 0.09, 0.1], { channel: 2, solid: s })),
      eye, rod('eye-stalk', [3.2, 1.62, 0.6], [3.2, -1.3, 0.6], eye),
      ...SYMS.map((c, i) => ({ id: `key${i}`, kind: 'slab', material: 'ice', channel: 2, solid: s, pos: X(KEY(i), 0, i === k ? -0.12 : 0, 0), size: [0.7, 0.18, 1.1], tint: i === k ? '#ffd88a' : '#f4f0e8', grains: 60 })),
      ...SYMS.map((c, i) => textProp(`s${i}`, c, X(KEY(i), 0, 0.3, 0.3), { height: 0.36, material: 'gold', channel: 3, solid: s })),
      textProp('sheet', POSTULATE.text, [0, 1.2, 0], { height: 0.5, material: 'chalk', channel: 3, solid: s }),
      { id: 'gaze', kind: 'bar', material: 'glass', channel: 2, solid: s * 0.6 * fade(local, 14.8, 15.4), a: [3.0, 1.9, 0.6], b: [0.6, 1.25, 0.1], thick: 0.02, grains: 0 },
    ];
  },
  labels(local) {
    return [
      L('ok', `form: ${PFORM.ok ? 'well formed' : 'not a formula'} (${PFORM.looks} symbols read) · truth: ${truthOf(POSTULATE).how}`, [0, 2.2, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 3.4, 4.0, this.dur - 0.8, this.dur) }),
      L('two', 'for the Crab: a tune · for Achilles: arithmetic', [0, 0.35, 0.4], { tone: 'light', size: 'xs', alpha: fade(local, 7.6, 8.2, this.dur - 0.8, this.dur) }),
      L('pun', 'Peano → piano', [-2.8, 1.7, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 4.4, 5.0, 7.0, 7.4) }),
    ];
  },
};

// ---- scene 5: a rhythm every such string shares -------------------------------------------------------------------------------
const SQ = (n, ox) => Array.from({ length: n * n }, (_, k) => [ox + (k % n) * 0.24, -1.6 + Math.floor(k / n) * 0.24, 0]);
const rhythms = {
  id: 'rhythms', dur: 22, title: 'Strange rhythms', model: { text: 'our count of strings', up: 0.92 },
  beats: [
    { at: 0.4, say: 'Achilles composes (3·3)+(4·4)=(5·5): 9 plus 16 is 25, true.' },
    { at: 3.8, say: 'The Crab hears rhythms shifting from 3/3 to 4/4 to 5/5.' },
    { at: 7.4, say: `Every such string up to 20 has that rhythm: ${RHY.all} of them.` },
    { at: 11.0, say: `Only ${RHY.true.length} are true: the rhythm is surface, the truth is arithmetic.` },
    { at: 14.6, say: 'His words track syntax, his verdict tracks meaning; composing truths needs arithmetic, not melody.' },
    { at: 18.2, say: 'Ch XVII: syntactic qualities have terminating tests; semantic ones, in general, do not.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.6, 0, 9.8, [0, 0.0, 0]) }, { at: 22, ...FRONT(9.6, 1.0, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const u = ease((local - 1.0) / 2.4);
    const target = SQ(5, 1.2);
    const nine = SQ(3, -3.8).map((p, k) => vlerp(p, target[k], u)); const sixteen = SQ(4, -2.6).map((p, k) => vlerp(p, target[9 + k], u));
    const beat = Math.floor(local * 3) % 12; const sig = beat < 3 ? 3 : beat < 7 ? 4 : 5; const pos = beat < 3 ? beat : beat < 7 ? beat - 3 : beat - 7;
    const metro = { id: 'metronome', kind: 'bar', material: 'iron', channel: 2, solid: s * fade(local, 3.8, 4.4), a: [-1.0, 0.6, 0], b: [-1.0 + 0.7 * Math.sin(local * 9.42), 2.0, 0], thick: 0.04, grains: 40 };
    return [
      rod('rhythms-rail', [-3.95, -1.78, 0], [2.4, -1.78, 0], { channel: 2, solid: s }),
      metro, rod('metronome-post', [-1.0, 0.58, 0], [-1.0, FLOOR_Y, -0.4], metro),
      { id: 'nine', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.1, points: nine, grains: 90 },
      { id: 'sixteen', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.1, points: sixteen, grains: 160 },
      { id: 'frame', kind: 'tubes', material: 'chalk', channel: 1, solid: s * fade(local, 3.0, 3.6), straight: true, paths: [[[1.08, -1.72, 0], [2.32, -1.72, 0], [2.32, -0.48, 0], [1.08, -0.48, 0], [1.08, -1.72, 0]]], thick: 0.02, grains: 0 },
      floated({ id: 'bars', kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 3.8, 4.4), radius: 0.12, points: Array.from({ length: sig }, (_, i) => [0.6 + i * 0.36, 1.4 + (i === pos ? 0.15 : 0), 0]), tint: '#9fc4ff', grains: 0 }, 'beat dots: a diagram of the bar the metronome counts'),
      textProp('piece', '(3·3)+(4·4)=(5·5)', [0, 2.5, 0], { height: 0.34, material: 'chalk', channel: 3, solid: s }),
    ];
  },
  labels(local) {
    return [
      L('sum', '9 + 16 = 25', [1.7, -0.25, 0.2], { tone: 'gold', size: 'xs', alpha: fade(local, 3.4, 4.0, this.dur - 0.8, this.dur) }),
      L('sig', 'heard as 3/3 · 4/4 · 5/5', [1.4, 0.85, 0], { tone: 'light', size: 'xs', alpha: fade(local, 4.2, 4.8, this.dur - 0.8, this.dur) }),
      L('cnt', `(a·a)+(b·b)=(c·c), a ≤ b, all ≤ 20: ${RHY.all} strings, ${RHY.true.length} true`, [-1.8, 0.2, 0.2], { tone: 'gold', size: 'xs', alpha: fade(local, 7.6, 8.2, this.dur - 0.8, this.dur) }),
      L('tr', RHY.true.map((t) => t.join('-')).join(' · '), [-1.8, -0.7, 0.2], { tone: 'sand', size: 'xs', alpha: fade(local, 11.2, 11.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 6: cacophony ----------------------------------------------------------------------------------------------------------
const BIN = (i) => [-3.0 + i * 3.0, -1.2, 0];
const cacophony = {
  id: 'cacophony', dur: 25, title: 'Cacophony, and an anti-composer',
  beats: [
    { at: 0.4, say: 'Achilles writes a jumble to probe the notation; the Crab calls it cacophony.' },
    { at: 3.8, say: 'It breaks the formation rules: unpaired brackets, a quantifier without its variable.' },
    { at: 7.2, say: 'Ill-formed is not music; well-formed and false is only a failed piece.' },
    { at: 10.6, say: 'The Tortoise asks if Cage is his favourite composer; Achilles: his favourite anti-composer.' },
    { at: 14.0, say: 'Cage\'s 4′33″ (1952) is silence framed as music; the jumble is noise framed so.' },
    { at: 17.4, say: 'A black box probed with odd input; form has a test that always halts.' },
    { at: 20.8, say: 'The Crab: no automatic music machine, he. Ch XVII asks whether he could be.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.9, 0, 9.8, [0, 0.1, 0]) }, { at: 25, ...FRONT(9.6, 1.3, 0.5, 9.8, [0, 0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const drop = ease((local - 7.2) / 1.6);
    const sheets = (i, n) => Array.from({ length: n }, (_, k) => ({ id: `sh${i}${k}`, kind: 'slab', material: 'chalk', channel: 2, solid: s * fade(local, 7.2, 7.6), pos: X(BIN(i), (k - (n - 1) / 2) * 0.14, lerp(2.2, -0.95 + k * 0.05, drop), 0), size: [0.9, 0.03, 0.6], rot: [0, 0, (k - 1) * 0.1], grains: 20 }));
    return [
      textProp('noise', NOISE.text, [0, 2.3, 0], { height: 0.4, material: 'rust', channel: 3, solid: s * (1 - fade(local, 6.8, 7.2)) }),
      ...[0, 1, 2].map((i) => ({ id: `bin${i}`, kind: 'bowl', material: 'brass', channel: 2, solid: s, pos: BIN(i), radius: 0.9, depth: 0.3, grains: 200 })),
      // two thin legs under each bin, from its underside at x ± 0.5 (0.3·(1 − 0.5²/0.9²) below the rim)
      ...[0, 1, 2].flatMap((i) => [-0.5, 0.5].map((dx, j) => post(`bin${i}-leg${j}`, X(BIN(i), dx, -0.3 * (1 - 0.25 / 0.81), 0), { channel: 2, solid: s }))),
      rod('checker-axle', [3.6, 1.6, 0.05], [3.6, 1.6, -1.0], { channel: 2, solid: s * fade(local, 17.4, 18.0) }),
      post('checker-post', [3.6, 1.578, -1.0], { channel: 2, solid: s * fade(local, 17.4, 18.0) }),
      ...sheets(0, KINDS.ill), ...sheets(1, KINDS.false), ...sheets(2, KINDS.true),
      { id: 'checker', kind: 'gear', material: 'brass', channel: 2, solid: s * fade(local, 17.4, 18.0), pos: [3.6, 1.6, 0], radius: 0.4, teeth: 12, angle: local * 1.4, thick: 0.12, grains: 0 },
    ];
  },
  labels(local) {
    const a = fade(local, 8.6, 9.2, this.dur - 0.8, this.dur);
    return [
      L('f', FAULTS.slice(0, 3).join(' · '), [0, 1.6, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 4.0, 4.6, 6.8, 7.2) }),
      L('b0', `ill-formed: ${KINDS.ill}`, X(BIN(0), 0, -0.6, 0.6), { tone: 'ember', size: 'xs', alpha: a }),
      L('b1', `false: ${KINDS.false}`, X(BIN(1), 0, -0.6, 0.6), { tone: 'sand', size: 'xs', alpha: a }),
      L('b2', `true: ${KINDS.true}`, X(BIN(2), 0, -0.6, 0.6), { tone: 'gold', size: 'xs', alpha: a }),
      L('cage', 'Cage, 4′33″ (1952): four and a half minutes of silence', [0, 1.6, 0], { tone: 'light', size: 'xs', alpha: fade(local, 14.2, 14.8, 17.0, 17.4) }),
      L('halt', `form check: ${NFORM.looks} symbols read, then "${NFORM.ok ? 'yes' : 'no'}", every time`, [1.6, 2.3, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 17.8, 18.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 7: the monochord -------------------------------------------------------------------------------------------------------
const FLOOR_Y = -1.9;
const SX = (f) => -3.6 + 7.2 * f; // a point on the string at fraction f of its length
const RATIOS = [['1:2 octave', MC.octave], ['2:3 fifth', MC.fifth], ['3:4 fourth', MC.fourth]];
const monochordScene = {
  id: 'monochord', dur: 30, title: 'The Song of Pythagoras',
  beats: [
    { at: 0.4, say: 'The Song of Pythagoras: if a·a = 2·b·b, then a is 0.' },
    { at: 3.6, say: 'So no ratio of whole numbers squares to 2: √2 is irrational.' },
    { at: 6.8, say: 'It must allow a = b = 0, the one true solution.' },
    { at: 10.0, say: 'Proof by descent: a is even, then b, giving a smaller solution, forever.' },
    { at: 13.2, say: 'Near misses never land: 7/5, 17/12, 41/29 miss by exactly one.' },
    { at: 16.4, say: 'No finite check settles it; the Crab finds an \'irrational appeal\'.' },
    { at: 19.6, say: 'The Pythagoreans heard octave, fifth and fourth as 1:2, 2:3 and 3:4.' },
    { at: 22.8, say: '√2 fits no ratio: a flaw in number, as Gödel\'s was in arithmetic.' },
    { at: 26.0, say: 'The scandal\'s details, Hippasus drowned at sea, are largely legend.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.2, 0]) }, { at: 30, ...FRONT(9.8, 1.2, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const vib = 0.04 * Math.sin(local * 40) * fade(local, 19.6, 20.0);
    const desc = Math.max(0, Math.min(4, Math.floor((local - 10.0) * 1.2)));
    const box = { id: 'box', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [0, -1.25, 0], size: [7.8, 0.35, 1.0], tint: '#5a4030', grains: 300 };
    return [
      box, ...[-3.7, 3.7].flatMap((x, i) => [-0.4, 0.4].map((z, j) => post(`box-leg${i}${j}`, [x, -1.425, z], box))),
      ...[0, 1].map((f, i) => rod(`string-nut${i}`, [SX(f), -1.075, 0.2], [SX(f), -0.95 - 0.025, 0.2], { channel: 2, solid: s }, { thick: 0.03 })),
      { id: 'string', kind: 'bar', material: 'brass', channel: 2, solid: s, a: [SX(0), -0.95 + vib, 0.2], b: [SX(1), -0.95 - vib, 0.2], thick: 0.025, grains: 150 },
      ...RATIOS.map(([, f], i) => ({ id: `bridge${i}`, kind: 'bar', material: 'iron', channel: 2, solid: s * fade(local, 19.6 + i * 0.6, 20.2 + i * 0.6), a: [SX(f), -1.05, 0.25], b: [SX(f), -0.75, 0.25], thick: 0.04, grains: 0 })),
      { id: 'root', kind: 'bar', material: 'rust', channel: 2, solid: s * fade(local, 22.8, 23.4), a: [SX(MC.root), -1.075, 0.3], b: [SX(MC.root), -0.4, 0.3], thick: 0.05, grains: 0 },
      ...MISS.slice(2, 5).map((m, i) => floated({ id: `miss${i}`, kind: 'spheres', material: 'glass', channel: 2, solid: s * fade(local, 13.2 + i * 0.6, 13.8 + i * 0.6), radius: 0.07, points: [[SX(m.b / m.a), -0.55 + i * 0.1, 0.3]], tint: '#9fe6c0', grains: 0 }, 'a near-miss ratio marked above the string: a diagram')),
      ...Array.from({ length: 4 }, (_, k) => floated({ id: `sq${k}`, kind: 'slab', material: 'glass', channel: 2, solid: s * fade(local, 10.0, 10.6) * (k <= desc ? 1 : 0.15), pos: [2.4, 1.2, -0.1 - k * 0.02], size: [1.6 / (1 + k * 0.6), 1.6 / (1 + k * 0.6), 0.02], tint: ['#ffd88a', '#f0b860', '#e09040', '#c06030'][k], grains: 30 }, 'the descent drawn as ever smaller squares: a diagram')),
      textProp('song', '∀a:∀b:<(a·a)=(SS0·(b·b))⊃a=0>', [-1.2, 2.3, 0], { height: 0.3, material: 'chalk', channel: 3, solid: s }),
    ];
  },
  labels(local) {
    return [
      ...RATIOS.map(([t, f], i) => L(`r${i}`, t, [SX(f) + [-0.75, -0.4, 0.5][i], -1.75, 0.5], { tone: 'light', size: 'xs', alpha: fade(local, 20.0 + i * 0.6, 20.6 + i * 0.6, this.dur - 0.8, this.dur) })),
      L('rt', `1/√2 = ${MC.root.toFixed(4)}: no whole-number ratio`, [SX(MC.root), 0.5, 0.4], { tone: 'ember', size: 'xs', alpha: fade(local, 23.0, 23.6, this.dur - 0.8, this.dur) }),
      L('ms', MISS.slice(2, 5).map((m) => `${m.a}²−2·${m.b}² = ${m.miss}`).join(' · '), [-1.2, 1.25, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 13.4, 14.0, this.dur - 0.8, this.dur) }),
      L('ds', 'a = 2c, then b² = 2c²: a smaller pair, without end', [2.4, 2.85, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 10.2, 10.8, 19.2, 19.6) }),
      L('zero', 'a = b = 0 solves it: hence "a = 0", not "no solution"', [-1.2, 1.7, 0], { tone: 'light', size: 'xs', alpha: fade(local, 7.0, 7.6, 12.8, 13.2) }),
    ];
  },
};

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  magnify: [[0, [0.03, 1.75, -0.09], 10.2], [4.5, [-0.18, 0.49, -0.03], 8.61], [15.4, [-0.6, 0.49, 0], 8.5]],
  najunamar: [[0, [0, 1.56, -0.02], 9.64], [4.6, [0.06, -0.27, 0.05], 9.6], [7.8, [-0.1, -0.27, 0.05], 8.4]],
  charlatan: [[0, [-0.07, 1.28, -0.12], 9.79], [4.6, [-0.03, -0.73, 0.03], 9.8], [11.8, [0, 0.25, -0.05], 7.8]],
  piano: [[0, [-0.01, 1.38, -0.1], 9.8], [4.6, [-0.05, -0.32, 0.07], 9.8], [15.4, [-0.02, 0.11, 0.01], 9.8]],
  rhythms: [[0, [0.06, 1.25, -0.09], 9.8], [4.6, [0.1, 0.35, -0.05], 7.2]],
  cacophony: [[0, [0.01, 1.39, -0.1], 9.8], [4.6, [0.02, 0.11, 0.02], 9.8], [8, [0.04, -1.31, 0.16], 9.8], [18.2, [-0.03, -0.24, 0.05], 9.8]],
  monochord: [[0, [-0.04, 1.48, -0.09], 9.98], [4.4, [-0.02, 0.19, -0.02], 9.75], [20.0, [0, -0.3, 0], 8]],
});

// ---- rigor ------------------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d14.ladder': P('the praise 2×, 3×, 4×, ... over twenty rungs only rises: no rung repeats or leads back to the first', () => {
    const rungs = Array.from({ length: 20 }, (_, i) => i + 2); let cases = 0;
    for (let i = 1; i < rungs.length; i += 1) { cases += 1; if (!(rungs[i] > rungs[i - 1]) || rungs[i] === rungs[0]) return { ok: false, cases, fault: String(rungs[i]) }; }
    return { ok: true, cases: cases + 1 };
  }),
  'halting.d14.mirror': P('reversing RAMANUJAN letter by letter gives NAJUNAMAR, and reversing twice restores each of twenty names', () => {
    const names = ['RAMANUJAN', 'HARDY', 'LITTLEWOOD', 'TURING', 'CHURCH', 'TARSKI', 'GODEL', 'BACH', 'ESCHER', 'PEANO', 'CAGE', 'DASE', 'ULAM', 'ROSZAK', 'LUCAS', 'BABBAGE', 'LOVELACE', 'PYTHAGORAS', 'HIPPASUS', 'MAHALANOBIS'];
    let cases = 0; for (const n of names) { cases += 1; if ([...[...n].reverse()].reverse().join('') !== n) return { ok: false, cases, fault: n }; }
    return BACK === 'NAJUNAMAR' ? { ok: true, cases } : { ok: false, cases, fault: BACK };
  }),
  'halting.d14.bayes': P('for twenty base rates from 1 genius per 20 charlatans to 20 per 1, results that all check raise the chance of genius, and above 1 per 10 it passes 89%', () => {
    let cases = 0;
    for (let k = 0; k < 20; k += 1) { cases += 1; const r = 0.05 * 1.37 ** k; const before = crabPosterior(r, false); const after = crabPosterior(r, true); if (!(after > before) || (r >= 0.1 && after < 0.89)) return { ok: false, cases, fault: `r=${r}` }; }
    return { ok: true, cases };
  }),
  'halting.d14.rhythm': P('every one of the 4200 strings (a·a)+(b·b)=(c·c) with 1 ≤ a ≤ b, c ≤ 20 has the same shape; exactly six are true', () => {
    let cases = 0; let tru = 0;
    for (let a = 1; a <= 20; a += 1) for (let b = a; b <= 20; b += 1) for (let c = 1; c <= 20; c += 1) { cases += 1; if (a * a + b * b === c * c) tru += 1; }
    return tru === 6 && cases === RHY.all ? { ok: true, cases } : { ok: false, cases, fault: `${tru}` };
  }),
  'halting.d14.root': P('no b up to 1000 has 2·b·b a square, and twenty Pell near misses a/b each miss a² = 2b² by exactly one', () => {
    let cases = 0; for (const [a, b] of NEAR20) { cases += 1; const m = a * a - 2n * b * b; if (m !== 1n && m !== -1n) return { ok: false, cases, fault: `${a}/${b}` }; }
    return twoSquaresNoSquare(1000) === 0 ? { ok: true, cases: cases + 1000 } : { ok: false, cases, fault: 'a square' };
  }),
};

const CAST = [
  part('Achilles\' praise', 'ladder', 'gold', 'magnify', 'two times, three, then four, five: a sequence with no last term', 'a golden ladder whose rungs keep appearing', 'halting.d14.ladder',
    'a ladder has a top somewhere; the praise and the tower of extensions have none'),
  part('the reversed name', 'mirror', 'glass', 'najunamar', 'Najunamar is Ramanujan read back to front', 'letters crossing a pane to their mirror places', 'halting.d14.mirror',
    'a mirror flips left and right of each letter too; the joke only reverses their order'),
  part('checking the results', 'sieve', 'brass', 'charlatan', 'evidence that every result checks overturns a base rate', 'a sieve over two jars, the genius jar filling', 'halting.d14.bayes',
    'the rates are ours, not the book\'s; real judgments of genius are not single numbers'),
  part('the Crab\'s rhythm', 'metronome', 'iron', 'rhythms', 'a surface pattern every such string shares, true or not', 'a metronome beating three, four, five', 'halting.d14.rhythm',
    'a metronome makes sound; the Crab\'s rhythm is only his name for the string\'s form'),
  part('the song of Pythagoras', 'string', 'brass', 'monochord', 'whole-number ratios give the octave, fifth and fourth; √2 is none of them', 'a monochord string with bridges at 1/2, 2/3, 3/4', 'halting.d14.root',
    'a string\'s pitch is physical and approximate; irrationality is exact and no ear can hear it'),
];

const DIVE = makeDive({
  id: 'ep15d14', title: 'The Magnificrab\'s jokes, shown',
  scenes: phonedScenes('ep15d14', 'The Magnificrab\'s jokes, shown', [magnify, najunamar, charlatan, piano, rhythms, cacophony, monochordScene], FRAMES),
  credit: { text: 'Magnificat; Srinivasa Ramanujan; Peano axioms; 4′33″; Square root of 2; Hippasus, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Magnificat', note: 'A deep dive of episode 15, a companion to dive 4. Captions are original; the Magnificat\'s words are the King James Version; base rates are our own numbers and badged so; every count is computed (js/core/geb/ch17-cinema.js, crab-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
const MODELS = Object.freeze(Object.fromEntries([charlatan, rhythms].map((s) => [s.id, s.model])));
export const { PLAY, INDEX, CREDIT } = DIVE;
export const makeEpisode = (o) => withModels(DIVE.makeEpisode(o), MODELS);
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS, MODELS, KINDS };
