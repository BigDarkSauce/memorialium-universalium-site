/**
 * Episode 13, deep dive 5: "The lock, the oath and the fence" (plan s4.dv25; chapter XIV, "TNT says uncle", Gödel's
 * second theorem, omega-incompleteness). An iron vault door says no key on the ring opens it; the keys come one by one
 * and none turns: under soundness neither G nor ~G is a theorem, yet "G or ~G" is. Every sound list of a small language
 * is searched to show it (computed). A wax seal hovers over a scroll that writes "TNT is consistent" in TNT and cannot
 * come down on it; one contradiction would let the press print anything (checked on 40 formulas). A gold mirror shows
 * a face with a gap. A fence of numbered posts runs to the horizon, each tagged "this one is no proof of G" (a finite
 * check, so a theorem), while the iron frame where the summary would hang stays empty.
 */
import { build } from '../../core/cinema/timeline.js';
import { secondWorlds, codeOf, group3 } from '../../core/geb/incompleteness-cinema.js';
import { makeDive, P, every, at, fade, span, textWidth } from './ep13-kit.js';
import { rod, rods, floated, phonedPlay } from './ep13-stand-h.js';

// ---- computed --------------------------------------------------------------------------------------------------
/**
 * A small language: D (the diagonal sentence: "D is not on the list"), ~D, "D or ~D", 0=0, ~0=0. A list is sound when
 * every sentence on it is true (D is true exactly when D is not listed) and it holds the tautology "D or ~D" and 0=0.
 * soundLists() -> every such list among the 32 subsets.
 */
export const SENTENCES = Object.freeze(['D', '~D', 'D∨~D', '0=0', '~0=0']);
export function soundLists() {
  const out = [];
  for (let m = 0; m < 32; m += 1) {
    const list = SENTENCES.filter((_, i) => (m >> i) & 1); const has = (s) => list.includes(s);
    const D = !has('D'); const truth = { D, '~D': !D, 'D∨~D': true, '0=0': true, '~0=0': false };
    if (list.every((s) => truth[s]) && has('D∨~D') && has('0=0')) out.push(list);
  }
  return out;
}
/** Propositional formulas over p, q, r (40), each a function of an assignment; explosion: from P and ~P every one follows. */
const VARS = ['p', 'q', 'r'];
const rowsOf = () => Array.from({ length: 8 }, (_, m) => Object.fromEntries(VARS.map((v, i) => [v, Boolean((m >> i) & 1)])));
export const FORMULAS = Object.freeze((() => {
  const atoms = VARS.map((v) => ({ s: v, f: (a) => a[v] }));
  const neg = atoms.map((x) => ({ s: `~${x.s}`, f: (a) => !x.f(a) }));
  const lits = [...atoms, ...neg]; const out = [...lits];
  for (const x of lits) for (const y of lits) if (x.s < y.s) out.push({ s: `<${x.s}∧${y.s}>`, f: (a) => x.f(a) && y.f(a) }, { s: `<${x.s}∨${y.s}>`, f: (a) => x.f(a) || y.f(a) }, { s: `<${x.s}⊃${y.s}>`, f: (a) => !x.f(a) || y.f(a) });
  return out.slice(0, 40);
})());
/** P, ~P ⊢ Q by addition (P ⊢ P∨Q) and the disjunctive syllogism (P∨Q, ~P ⊢ Q): both rules hold in every row. */
export function explodes(Q, Pf = (a) => a.p) {
  return rowsOf().every((a) => (!Pf(a) || (Pf(a) || Q.f(a))) && (!((Pf(a) || Q.f(a)) && !Pf(a)) || Q.f(a)));
}
/** "No a: Φ(a)" against "every a: not Φ(a)", on every predicate over domains of 1 to 4 elements (30 predicates). */
export function interchangeHolds() {
  let n = 0; let ok = true;
  for (let d = 1; d <= 4; d += 1) for (let m = 0; m < 2 ** d; m += 1) { const phi = (x) => Boolean((m >> x) & 1); const dom = [...Array(d).keys()]; ok &&= (!dom.some(phi)) === dom.every((x) => !phi(x)); n += 1; }
  return { ok, cases: n };
}
const numeral = (k) => `${'S'.repeat(k)}0`;
export const instance = (k) => `~∃a':<PROOF-PAIR{${numeral(k)}/a,a'}∧AQ{u/a″,a'}>`;
const CON = codeOf('~0=0');

// ---- sets --------------------------------------------------------------------------------------------------------
const DOOR = [-1.4, 0.5, 0];
const KEYS = 7;
const keyOn = (k, l) => { const a = -0.9 + (k / (KEYS - 1)) * 1.8; const try_ = span(l, 4 + k * 2.2, 5.0 + k * 2.2) * (1 - span(l, 5.6 + k * 2.2, 6.4 + k * 2.2)); const rest = [3.3 + 0.6 * Math.cos(a), -0.9 + 0.6 * Math.sin(a), 0.3]; const hole = [DOOR[0] + 0.55, DOOR[1] - 0.3, 0.7]; return rest.map((x, d) => x + (hole[d] - x) * try_); };
const vaultSet = [
  { id: 'vault-door-plate', kind: 'disc', material: 'iron', pos: DOOR, radius: 2.3, thick: 0.35, n: 1500 },
  { id: 'vault-door-rim', kind: 'tubes', material: 'brass', paths: [Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [DOOR[0] + 2.35 * Math.cos(a), DOOR[1] + 2.35 * Math.sin(a), 0.2]; })], thick: 0.06, n: 500 },
  { id: 'vault-door-spokes', kind: 'tubes', material: 'brass', paths: [0, 1, 2].map((k) => { const a = k * Math.PI / 3; return [[DOOR[0] - 1.1 * Math.cos(a), DOOR[1] - 1.1 * Math.sin(a), 0.28], [DOOR[0] + 1.1 * Math.cos(a), DOOR[1] + 1.1 * Math.sin(a), 0.28]]; }), thick: 0.07, n: 300 },
  { id: 'vault-door-hub', kind: 'disc', material: 'brass', pos: [DOOR[0], DOOR[1], 0.32], radius: 0.32, thick: 0.15, n: 200 },
  { id: 'sign', kind: 'slab', material: 'stone', pos: [DOOR[0], DOOR[1] + 1.55, 0.3], size: [textWidth('no key on the ring opens me', 0.26, 'serif') + 0.5, 0.5, 0.08], n: 300 },
  { id: 'signt', kind: 'text', text: 'no key on the ring opens me', pos: [DOOR[0], DOOR[1] + 1.55, 0.45], height: 0.26, font: 'serif', material: 'gold', channel: 3, n: 600 },
  { id: 'vault-door-hole', kind: 'disc', material: 'rust', pos: [DOOR[0] + 0.55, DOOR[1] - 0.3, 0.33], radius: 0.13, thick: 0.05, n: 80 },
  { id: 'ring', kind: 'tubes', material: 'iron', paths: [Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [3.3 + 0.35 * Math.cos(a), -0.9 + 0.35 * Math.sin(a), 0.3]; })], thick: 0.04, n: 200, channel: 3 },
  ...Array.from({ length: KEYS }, (_, k) => floated({ id: `key${k}`, kind: 'spheres', material: 'brass', channel: 3, points: [keyOn(k, 0)], radius: 0.12, n: 60, live: (l) => ({ points: [keyOn(k, l)] }) }, 'a key carried to the lock to be tried, by a hand the film does not show, and back to the ring')),
];
vaultSet.push(rod('vault-ring-post', [3.3, -0.9 - 0.35 - 0.04 + 0.004, 0.3], vaultSet.find((p) => p.id === 'ring')));

const SCROLL = [0.6, 0.6, 0];
const oathSet = [
  { id: 'scroll', kind: 'band', material: 'chalk', channel: 1, path: [[-3.6, 0.6, -0.1], [-1.2, 0.75, 0], [1.2, 0.55, 0], [4.4, 0.6, -0.1]], width: 2.2, n: 900, k: 0.35 },
  { id: 'l1', kind: 'text', text: 'TNT is consistent:', pos: [SCROLL[0], 1.25, 0.1], height: 0.36, font: 'serif', material: 'rust', channel: 3, n: 500 },
  { id: 'l2', kind: 'text', text: '~∃a:PROOF-PAIR{a,SSS…S0}', pos: [SCROLL[0], 0.55, 0.1], height: 0.38, material: 'rust', channel: 3, n: 800 },
  { id: 'l3', kind: 'text', text: `${group3(CON)} S's`, pos: [SCROLL[0], -0.1, 0.1], height: 0.3, material: 'rust', channel: 3, n: 450 },
  floated({ id: 'seal', kind: 'disc', material: 'wax', pos: [-2.6, 2.4, 0.4], radius: 0.6, thick: 0.25, n: 500, live: (l) => ({ pos: [-2.6, 2.3 + 0.12 * Math.sin(l * 1.3) - 0.5 * span(l, 4, 7) * (1 - span(l, 8, 9.5)), 0.4] }) }, 'the seal of proof hovering over the scroll: that it cannot come down is what the scene says'),
  { id: 'sealt', kind: 'text', text: 'proved', pos: [-2.6, 2.4, 0.6], height: 0.22, font: 'serif', material: 'rust', channel: 3, n: 200, live: (l) => ({ pos: [-2.6, 2.3 + 0.12 * Math.sin(l * 1.3) - 0.5 * span(l, 4, 7) * (1 - span(l, 8, 9.5)), 0.6] }) },
];
oathSet.push(...rods('oath-scroll-leg', [[-3.4, 0.6, 0], [4.2, 0.6, 0]], oathSet[0]));
const burst = FORMULAS.slice(0, 14).map((f, i) => { const a = (i / 14) * Math.PI * 2; return { id: `f${i}`, kind: 'text', text: f.s, pos: [0.3 + 2.9 * Math.cos(a), 0.1 + 2.0 * Math.sin(a), 0.2], height: 0.3, material: 'chalk', channel: 3, n: 120 }; });
const explodeSet = [
  floated({ id: 'pA', kind: 'slab', material: 'stone', pos: [-0.5, 0.1, 0], size: [1.2, 0.8, 0.15], n: 300 }, 'the premise p as a tablet in the middle of the burst of formulas it implies with ~p: a diagram'),
  { id: 'pAt', kind: 'text', text: 'p', pos: [-0.5, 0.1, 0.2], height: 0.5, material: 'gold', channel: 3, n: 150 },
  floated({ id: 'pB', kind: 'slab', material: 'stone', pos: [1.1, 0.1, 0], size: [1.2, 0.8, 0.15], n: 300 }, 'the premise ~p as a tablet in the middle of the burst of formulas it implies with p: a diagram'),
  { id: 'pBt', kind: 'text', text: '~p', pos: [1.1, 0.1, 0.2], height: 0.5, material: 'gold', channel: 3, n: 200 },
  ...burst,
  { id: 'sparks', kind: 'grains', material: 'ember', n: 700, k: 0.9, pts: (j, g) => { const a = g(80) * Math.PI * 2; const r = 0.4 + 2.6 * Math.sqrt(g(81)); return [0.3 + r * Math.cos(a) * 1.3, 0.1 + r * Math.sin(a), (g(82) - 0.5) * 0.6]; } },
];
const mirrorSet = [
  { id: 'mL', kind: 'slab', material: 'gold', pos: [-1.05, 0.4, 0], size: [1.7, 3.6, 0.15], n: 700 },
  { id: 'mR', kind: 'slab', material: 'gold', pos: [1.15, 0.4, 0], size: [1.5, 3.6, 0.15], n: 700 },
  { id: 'face', kind: 'grains', material: 'light', n: 900, k: 0.7, pts: (j, g) => { const a = g(83) * Math.PI * 2; const r = Math.sqrt(g(84)); let x = 1.0 * r * Math.cos(a); if (x > -0.18 && x < 0.32) x = x < 0.07 ? -0.2 : 0.34; return [x, 0.6 + 1.3 * r * Math.sin(a), 0.2]; } },
];

mirrorSet.push(...rods('oath-mirror-legL', [[-1.75, -1.396, 0], [-1.05, -1.396, 0]], mirrorSet[0]), ...rods('oath-mirror-legR', [[1.05, -1.396, 0], [1.75, -1.396, 0]], mirrorSet[1]));
const FENCE = (k) => [-4.2 + 0.9 * k + 0.02 * k * k, -1.0, -0.6 * k - 0.04 * k * k];
const POSTS = 18;
const fenceSet = [
  { id: 'fence-fence-rails', kind: 'tubes', material: 'root', paths: [0, 0.7].map((h) => Array.from({ length: POSTS }, (_, k) => { const p = FENCE(k); return [p[0], p[1] + 0.35 + h, p[2]]; })), thick: 0.05, n: 800 },
  ...Array.from({ length: POSTS }, (_, k) => { const p = FENCE(k); return { id: `fence-fence-post${k}`, kind: 'bar', material: 'root', a: [p[0], p[1] - 0.9, p[2]], b: [p[0], p[1] + 1.4, p[2]], thick: 0.08, n: 110 }; }),
  ...Array.from({ length: 6 }, (_, k) => { const p = FENCE(k); return { id: `tag${k}`, kind: 'text', text: numeral(k), pos: [p[0], p[1] + 1.7, p[2] + 0.1], height: 0.3, material: 'chalk', channel: 3, n: 30 + 20 * k }; }),
  { id: 'frame', kind: 'tubes', material: 'iron', straight: true, paths: [[[2.2, 0.3, 1.2], [4.6, 0.3, 1.2], [4.6, 1.9, 1.2], [2.2, 1.9, 1.2], [2.2, 0.3, 1.2]]], thick: 0.06, n: 400 },
  { id: 'nail', kind: 'spheres', material: 'brass', channel: 3, points: [[3.4, 2.05, 1.2]], radius: 0.07, n: 40 },
  ...rods('fence-frame-leg', [[2.2, 0.244, 1.2], [4.6, 0.244, 1.2]], {}),
];
const slateSet = (lines) => lines.map((t, i) => ({ id: `in${i}`, kind: 'text', text: t, pos: [-0.8, 3.5 - i * 0.6, 0.6], height: 0.3, material: 'gold', channel: 3, n: Math.min(600, t.length * 16) }));

const SETS = {
  dust: [], vault: vaultSet, 'oath:scroll': oathSet, 'oath:explode': explodeSet, 'oath:mirror': mirrorSet,
  'fence:posts': [...fenceSet, ...slateSet([instance(0), instance(1), instance(2)])],
  'fence:all': [...fenceSet, ...slateSet(["∀a:~∃a':<PROOF-PAIR{a,a'}∧AQ{u/a″,a'}>", '⇕ interchange', "~∃a:∃a':<PROOF-PAIR{a,a'}∧AQ{u/a″,a'}>"])],
};

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({ vault: [[0, [0.17, 1.67, -0.13], 10.3], [7, [0.14, 0.45, -0.02], 8.45]], oath: [[0, [0.37, 2.02, 0.01], 9.59], [6.8, [0.4, 0.27, 0.02], 8.24], [13.7, [0.3, 0.09, 0.01], 9.2], [22.4, [0.05, 0.09, -0.02], 7.65]], fence: [[0, [-0.88, 1.98, -2.09], 9.01], [6.8, [-0.9, 0.69, -1.5], 9.25], [13.9, [0.04, 0.7, -0.96], 9.4], [22.6, [0.5, 0.7, -0.96], 10.6]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d5',
  title: 'The lock, the oath and the fence',
  scenes: [
    {
      id: 'vault', dur: 30, title: 'No key on the ring',
      beats: [
        { at: 0.6, say: 'The door says no key on the ring opens it. Try them.' },
        { at: 6.2, say: 'If G were proved, it would be false: a sound system cannot.' },
        { at: 11.6, say: 'Unproved, G says a truth. So ~G is false, and unproved too.' },
        { at: 17.0, say: 'Yet "G or ~G" is a theorem: true by its form alone.', concept: 'undecidable sentence' },
        { at: 22.4, say: 'Gödel assumed less than truth; Rosser, later, only consistency.' },
      ],
      camera: [at(0, [0.6, 1.4, 12.6], [0.1, 0.4, 0], 10.4), at(12, [2.0, 0.6, 9.8], [0.3, 0, 0], 10), at(30, [0.2, 1.0, 11.6], [0.1, 0.3, 0], 10.4)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'vault', dur: 3.6, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'oath', dur: 32, title: 'An oath it cannot swear',
      beats: [
        { at: 0.4, say: '"TNT is consistent" can be written in TNT: ~0=0 has no proof.' },
        { at: 6.0, say: 'The seal of proof hovers, and cannot come down on it.', concept: 'Gödel\'s second theorem' },
        { at: 11.2, say: 'Why ~0=0? From one contradiction, every formula follows.' },
        { at: 16.6, say: 'So one false theorem would make every formula a theorem.' },
        { at: 21.6, say: 'TNT can say it is consistent, but cannot prove it: Hilbert\'s hope fails.' },
        { at: 27.0, say: 'A mirror shows a face with a gap where its own seal would be.' },
      ],
      camera: [at(2.5, [0, 1.0, 11.4], [0.3, 0.8, 0], 9.6), at(14, [0, 0.6, 11], [0.3, 0.2, 0], 9.2), at(26, [0, 0.8, 10.4], [0.1, 0.5, 0], 7.6), at(32, [0.6, 0.8, 10], [0.1, 0.5, 0], 7.6)],
      shots: [{ at: 0.3, key: 'oath:scroll', dur: 3.4, lift: 0.8, stagger: 0.5 }, { at: 11.0, key: 'oath:explode', dur: 2.0, lift: 0.6, stagger: 0.4 }, { at: 26.6, key: 'oath:mirror', dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'fence', dur: 32, title: 'Every post, no certificate',
      beats: [
        { at: 0.4, say: 'Post 0: "0 is no proof of G." Post S0, post SS0, and on.' },
        { at: 6.0, say: 'Each tag is a finite check, true, so each is a theorem.' },
        { at: 11.6, say: 'The summary: for every a, a is no proof of G.' },
        { at: 16.6, say: 'Swap "for all, not" for "not exists": that is G itself.' },
        { at: 21.8, say: 'So the summary is no theorem. Every post, and no certificate.', concept: 'omega-incompleteness' },
        { at: 27.0, say: 'That gap lets ~G be added without contradiction.' },
      ],
      camera: [at(2.5, [-1.4, 1.2, 9.6], [-1.0, 0.8, -2], 9), at(14, [0.6, 1.4, 10.4], [0.8, 1.0, -1], 9.4), at(32, [1.2, 1.0, 10.8], [0.6, 0.8, -1], 9.4)],
      shots: [{ at: 0.3, key: 'fence:posts', dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 11.4, key: 'fence:all', dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, FRAMES));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'vault') {
    const tried = Math.max(0, Math.min(KEYS, Math.floor((local - 4) / 2.2) + 1));
    L('tried', `keys tried: ${tried} of ${KEYS} · opened: 0`, [3.3, 0.2, 0.3], { tone: 'light', alpha: fade(local, 4.4, 5.0, 20.0, 20.6) });
    const lists = soundLists();
    L('worlds', `sound lists of the five sentences: ${lists.length}\nholding D: ${lists.filter((x) => x.includes('D')).length} · holding ~D: ${lists.filter((x) => x.includes('~D')).length}`, [2.6, 2.4, 0.3], { tone: 'gold', alpha: fade(local, 12.0, 12.8, 20.0, 20.6) });
    L('lem', `"G or ~G": on every sound list (${lists.filter((x) => x.includes('D∨~D')).length} of ${lists.length})`, [2.6, 1.3, 0.3], { tone: 'gold', alpha: fade(local, 17.4, 18.2, 22.0, 22.4) });
    L('rows', 'sound (this film): G, ~G both unprovable\nω-consistent (Gödel, 1931): the same\nconsistent (Rosser, 1936): a sharper sentence', [2.2, 1.3, 0.3], { tone: 'light', alpha: end(22.8, 23.6) });
    L('brk', 'G\'s truth is judged from outside, assuming soundness', [DOOR[0], -2.25, 0.5], { tone: 'dim', size: 'sm', alpha: end(13.0, 13.8) });
  }
  if (scene.id === 'oath') {
    L('code', `~0=0 in our code: ${group3(CON)}`, [SCROLL[0], -1.0, 0.2], { tone: 'light', alpha: fade(local, 2.4, 3.2, 10.6, 11.0) });
    const ok = FORMULAS.filter((f) => explodes(f)).length;
    L('boom', `from p and ~p: ${ok} of ${FORMULAS.length} formulas derived\n(p∨q by addition, then q since ~p)`, [0.3, 2.65, 0.6], { tone: 'gold', alpha: fade(local, 12.4, 13.2, 26.0, 26.6) });
    const w = secondWorlds();
    L('second', `worlds where TNT proves its consistency: ${w.filter((x) => x.provCon).length}`, [0.3, 2.85, 0.3], { tone: 'ember', alpha: fade(local, 21.8, 22.6, 26.0, 26.6) });
    L('express', 'strong in saying, weak in proving', [0.1, -1.95, 0.3], { tone: 'light', alpha: end(27.6, 28.4) });
    L('brk', 'we are not a fixed list of axioms we can inspect: the parallel breaks', [0.1, -2.55, 0.3], { tone: 'dim', size: 'sm', alpha: end(28.4, 29.2) });
  }
  if (scene.id === 'fence') {
    for (let k = 0; k < 4; k += 1) { const p = FENCE(k); L(`ok${k}`, '✓ checked', [p[0], p[1] - (k % 2 ? 1.05 : 0.5), p[2]], { tone: 'gold', size: 'sm', alpha: fade(local, 6.4 + k * 0.5, 7.0 + k * 0.5, 11.0, 11.4) }); }
    const ic = interchangeHolds();
    L('ic', `"no a" = "every a, not": ${ic.ok ? 'holds' : 'fails'} on all ${ic.cases} predicates of 1 to 4 things`, [2.6, -2.0, 0.4], { tone: 'gold', alpha: fade(local, 17.0, 17.8, 26.6, 27.0) });
    L('empty', 'no certificate', [3.4, 1.1, 1.2], { tone: 'ember', alpha: end(22.4, 23.2) });
    L('brk', 'no walk sees all the posts; the missing tag is about proofs, not posts', [0, -2.6, 0.4], { tone: 'dim', size: 'sm', alpha: end(27.4, 28.2) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('an undecidable sentence', 'lock', 'iron', 'vault', 'no theorem settles G, though "G or ~G" is a theorem', 'a door no key on the ring opens', 'oath.vault',
    'a real door could be forced; nothing inside a sound system settles G'),
  part('the oath of consistency', 'rubber stamp', 'wax', 'oath', 'the system can write "I am consistent" but cannot prove it', 'a seal that hovers over its scroll and never comes down', 'oath.seal',
    'a seal is held back by a hand; here the block is a theorem about all proofs'),
  part('introspection with a gap', 'mirror', 'gold', 'oath', 'TNT reflects its own proofs but not its own soundness', 'a mirror whose face has a gap where its seal would be', 'oath.mirror',
    'the human self-knowledge parallel breaks: we are not a fixed list of axioms'),
  part('omega-incompleteness', 'mirage', 'root', 'fence', 'every instance is a theorem, the summary is not', 'a fence seen clearly to the horizon, never walked to its end', 'oath.fence',
    'a real fence ends somewhere; the missing tag is about proofs, not posts'),
]);

export const PROOFS = Object.freeze({
  'oath.vault': P('of the 32 lists of five sentences, every sound list holds neither D nor ~D and holds "D or ~D"', () => {
    let n = 0; const sound = new Set(soundLists().map((x) => x.join('|')));
    for (let m = 0; m < 32; m += 1) { const list = SENTENCES.filter((_, i) => (m >> i) & 1); n += 1; if (sound.has(list.join('|')) && (list.includes('D') || list.includes('~D') || !list.includes('D∨~D'))) return { ok: false, cases: n, fault: list.join(',') }; }
    return sound.size >= 1 ? { ok: true, cases: n } : { ok: false, cases: n, fault: 'no sound list' };
  }, { cases: 32, domain: 'every subset of D, ~D, D∨~D, 0=0, ~0=0' }),
  'oath.seal': P('for 40 formulas Q, the derivation p, ~p, p∨Q, Q is valid row by row; and "~0=0" in our code has the number the scroll shows', () => {
    const r = every(FORMULAS, (f) => explodes(f) || 'does not follow');
    return r.ok && CON === '340300302300' ? r : { ...r, ok: false, fault: r.fault ?? 'the code' };
  }),
  'oath.mirror': P('with "Con implies G" proved inside, detachment and soundness, no world lets the system prove its consistency', () => {
    const w = secondWorlds(); return w.length >= 1 && w.every((x) => !x.provCon) ? { ok: true, cases: 8 } : { ok: false, cases: 8, fault: JSON.stringify(w) };
  }, { cases: 8, domain: 'the 8 assignments of consistency provable?, G provable?, G true?' }),
  'oath.fence': P('the first 20 tags are closed sentences that differ only in the numeral, and "no a" equals "every a, not" on all 30 predicates over 1 to 4 things', () => {
    const r = every(Array.from({ length: 20 }, (_, k) => k), (k) => (instance(k).includes(`{${numeral(k)}/a`) && instance(k).replace(numeral(k), '#') === instance(0).replace(numeral(0), '#')) || 'not one family');
    const ic = interchangeHolds();
    return r.ok && ic.ok ? { ok: true, cases: r.cases + ic.cases } : { ok: false, cases: r.cases, fault: r.fault ?? 'interchange' };
  }),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems; Rosser\'s trick, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Rosser%27s_trick',
  note: 'A deep dive of episode 13. Captions are original; the sound lists, the derivations from a contradiction, the worlds and the interchange checks are computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });
