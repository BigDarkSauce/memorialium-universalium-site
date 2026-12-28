/**
 * Episode 8, deep dive 4: "Every post, and not the fence" (plan s3.dv5; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the fence and goes three steps further: each post (0+n)=n is derived from the one before in the same three
 * lines (4+3n lines in all, checked for n to 30), yet no rule given so far reaches the sign over the whole fence; an iron
 * ladder climbs into fog where a model with two supernatural elements keeps every axiom and makes 0+α differ from α; and
 * induction proves the pattern once, its step built inside a fantasy, sixteen lines checked by js/core/geb/tnt-derive.js.
 */
import { tnt, miu } from '../../core/geb/index.js';
import { checkDerivation, cascade, ZERO_PLUS, induct, topLevel, PEANO4, NOT_ALL_SUCC } from '../../core/geb/tnt-derive.js';
import { axiomsHold, plus, times, S as succ, ALPHA, BETA, DOMAIN, trueIn } from '../../core/geb/tnt-model.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, ONE_PLUS_ONE, ROW, postX, DOMINOES, dominoX, fallAngle, fallStart, CONTACT } from './ep08-rigor.js';
import { FENCE, dominoPose } from './ep08-forms.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import { stand, legs, pin, rod, rail, byId } from './ep08-stand-b.js';
import { leanLimit } from './ep08-stand.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
export const STAMPED = (k) => 6.0 + 0.85 * k;
export const FALL_START = 11.0;
export const ladderAt = (u) => [-1.7 + 2.1 * u, -1.45 + 5.2 * u, 0];
export const RUNG_U = (k) => 0.05 + k * 0.088;
/** The step scene opens with twelve seconds on the two things induction needs (Telephone, MU) before its old beats. */
export const STEP_OFF = 12;

// ---- soundness: every rule but induction carries truth in the model to truth -------------------------------------------
/** Derivations without induction (each must be true line by line in the model) and the induction derivation itself. */
export const SOUND_SETS = Object.freeze([
  { id: 'cascade', name: 'cascade to 3', lines: cascade(3) }, { id: 'one', name: '1+1=2', lines: ONE_PLUS_ONE },
  { id: 'peano', name: 'Peano 4', lines: PEANO4 }, { id: 'succ', name: 'not all succ.', lines: NOT_ALL_SUCC }, { id: 'induct', name: 'induction', lines: ZERO_PLUS },
].map(Object.freeze));
/** For each line outside a fantasy: is it true in the model (every assignment of its free letters, quantifiers over the domain)? */
export function inModel(lines, k = 6) {
  const top = topLevel(lines); const dom = DOMAIN(k);
  return lines.map((l, j) => (top[j] ? { n: j + 1, by: l.by, f: l.f, ok: trueIn(tnt.parse(l.f), tnt.freeVars(l.f), dom) } : null)).filter(Boolean);
}
let soundCache = null;
export const soundness = () => (soundCache ??= Object.freeze(SOUND_SETS.map((s) => Object.freeze({ ...s, rows: inModel(s.lines) }))));
/** Where the meanings stay: on numerals S, + and · agree with the numbers; α and β equal no numeral's value. */
export function meaningKept(k = 12) {
  let cases = 0;
  for (let a = 0; a <= k; a += 1) { cases += 1; if (succ(a) !== a + 1) return { ok: false, cases }; for (let b = 0; b <= k; b += 1) { cases += 1; if (plus(a, b) !== a + b || times(a, b) !== a * b) return { ok: false, cases }; } }
  for (const e of [ALPHA, BETA]) for (let n = 0; n <= k; n += 1) { cases += 1; if (e === n) return { ok: false, cases }; }
  return { ok: true, cases };
}
export const miuKept = () => miu.layers('MI', 9, { maxLength: 9 }).flat();

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay); the scene
// borrowed from the episode takes the episode's own frames (ep08-play.js FRAMES)
const PHONE = Object.freeze({posts: [[0,[-0.03,1.86,-0.07],11.8], [6.2,[-2.6,0.01,0.05],5.6], [11.4,[0.05,0.01,0.05],11.5], [16.6,[0.45,0.01,0.05],11.3], [21.8,[0.05,-0.09,0.05],11.6]],fog: [[0,[0.84,2.84,-0.04],10], [6.4,[0.97,0.49,0.03],8.4], [17,[0.97,0.49,0.03],7.7]],sound: [[0,[0.02,2,-0.09],8.4], [5.4,[-0.05,0.47,-0.03],6.9], [22,[-0.05,1.07,-0.03],6.7], [25.9,[0.05,-0.31,0.07],8.2]],step: [[0,[-0.43,1.58,-0.16],10.8], [5.4,[-0.36,0.3,-0.02],8.77], [9.6,[-0.36,0.3,-0.02],7.5], [18.2,[-0.36,0.3,-0.02],8.77], [28.6,[0.01,0.3,0.03],8.78], [33.4,[-0.65,0.45,0.05],6.3], [44,[1.17,-0.05,0.06],9.3]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d4',
  title: 'Every post, and not the fence',
  scenes: [
    sceneOf('fence', [
      { at: 0.4, say: 'Post after post, each case of (0+a)=a holds.' },
      { at: 6.0, say: 'Can a proof get from the posts to the sign over them?' },
      { at: 12.4, say: 'Walk the fence with an inspector, then climb past its end.' },
      { at: 19.0, say: 'Three looks: the cascade, a model, and induction.' },
    ]),
    {
      id: 'posts', dur: 36, title: 'The inspector',
      beats: [
        { at: 0.4, say: 'Each post is one case of (0+a)=a, proved from the one before.' },
        { at: 5.4, say: 'The pattern never changes: specify axiom 3, add S, transitivity.' },
        { at: 10.6, say: 'So post n takes 4+3n lines: every post can be reached.' },
        { at: 15.8, say: 'A Rule of All would need every post finished first: never.' },
        { at: 21.0, say: 'So far neither ∀a:(0+a)=a nor its denial is a theorem.' },
        { at: 26.4, say: 'Every case proved, the summary not: omega-incompleteness.', concept: 'omega-incompleteness' },
        { at: 31.0, say: 'Like Euclid\'s fifth postulate: undecided means the system can grow.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 1.1, 0, 0.35, 11.8) }, { at: 36, ...FRONT(10.4, 1.3, 0.4, 0.35, 11.8) }],
      shots: [{ at: 0.4, key: 'dv:d4:posts', dur: 3.2, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'fog', dur: 36, title: 'Rungs in the fog',
      beats: [
        { at: 0.4, say: 'Add ~∀a:(0+a)=a as a sixth axiom: is that a contradiction?' },
        { at: 5.6, say: 'Every numbered rung still obeys 0+n=n: none is a counterexample.' },
        { at: 10.8, say: 'The counterexample sits above every rung, in fog: a supernatural number.', concept: 'supernatural numbers' },
        { at: 16.2, say: 'A model: two extra elements, α and β, each its own successor.' },
        { at: 21.4, say: 'There 0+α is β. All five axioms still hold, checked.' },
        { at: 26.4, say: 'Each case and a denial of all: omega-inconsistent, not inconsistent.' },
        { at: 31.2, say: 'The axioms never pinned down what + and the numbers are.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 1.8, 0.8, 1.55, 10.0, 0.8) }, { at: 36, ...FRONT(10.4, 2.1, 0.4, 1.65, 10.0, 0.8) }],
      shots: [{ at: 0.4, key: 'dv:d4:fog', dur: 3.4, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'sound', dur: 40, title: 'Why no chain reaches the sign',
      beats: [
        { at: 0.4, say: 'Why can no rule reach ∀a:(0+a)=a? The model answers.' },
        { at: 4.6, say: 'Soundness: if the axioms are true there, each rule keeps truth.' },
        { at: 8.8, say: 'So every theorem is true in the model, line after line.' },
        { at: 13.0, say: 'Each chain hangs from the axioms; every link holds there.' },
        { at: 17.2, say: '∀a:(0+a)=a is false there, so no chain can end in it.' },
        { at: 21.2, say: 'Only induction breaks it: true base, true step, false conclusion.' },
        { at: 25.4, say: 'α and β have no numerals, so no pyramidal family names them.' },
        { at: 29.6, say: 'The Labyrinth\'s GOD, a djinn above all djinns, is that picture.' },
        { at: 33.6, say: 'On numerals, S, + and · keep their meaning; ∀ reaches further.' },
        { at: 37.0, say: 'Chapter XIV forks again: G undecided, supernatural numbers reading ~G.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 1.1, 0, 0.6, 11.0) }, { at: 40, ...FRONT(10.2, 1.3, 0.3, 0.6, 11.0) }],
      shots: [{ at: 0.4, key: 'dv:d4:chains', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 25.0, key: 'dv:d4:meaning', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'step', dur: 50, title: 'One step for all',
      beats: [
        { at: 0.4, say: 'The cascade has one pattern. Prove the pattern once, as a theorem.' },
        { at: 4.6, say: 'Two things to show: the first case, and that each passes it on.' },
        { at: 8.8, say: 'Telephone: Genie starts the message; each djinn hands it to its meta.' },
        { at: 13.0, say: 'Like the MU proof: the axiom has the property, each rule keeps it.' },
        { at: 17.4, say: 'X{a} stands for (0+a)=a: shorthand about TNT, not a string of it.' },
        { at: 22.6, say: 'Base, X{0/a}: (0+0)=0, straight from axiom 2. The first domino falls.' },
        { at: 27.8, say: 'Step: whenever one falls, so does the next. One ruler spans every gap.' },
        { at: 33.0, say: 'The step is built in a fantasy: suppose (0+b)=b, then add S.' },
        { at: 38.0, say: 'Carry axiom 3 inside; transitivity gives (0+Sb)=Sb. Close the box.' },
        { at: 43.2, say: 'Generalize, induct, rename: sixteen checked lines end in ∀a:(0+a)=a.' },
        { at: 47.0, say: 'Now one sign stands over every post.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.4, -0.4, 0.2, 10.8, -0.4) }, { at: 31, ...FRONT(9.8, 1.2, -0.6, 0.5, 10.4, -0.6) }, { at: 50, ...FRONT(9.4, 1.3, -0.3, 0.5, 10.4, -0.4) }],
      shots: [{ at: 0.4, key: 'dv:d4:dominoes', dur: 3.0, stagger: 0.5, lift: 0.7 }, { at: 32.4, key: 'dv:d4:fantasy', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const POSTS = ROW.count;
const posts = {
  props(local) {
    const out = [];
    for (let k = 0; k < POSTS; k += 1) out.push({ id: `p${k}`, kind: 'bar', material: 'wood', ch: 1, a: [postX(k), FENCE.y0, 0], b: [postX(k), FENCE.y1, 0], thick: 0.07, g: 110 });
    FENCE.rails.forEach((y, r) => out.push({ id: `r${r}`, kind: 'bar', material: 'wood', ch: 1, a: [postX(0) - 0.3, y, 0.11], b: [postX(POSTS - 1) + 0.3, y, 0.11], thick: 0.04, g: 280 }));
    out.push({ id: 'boardA', kind: 'slab', material: 'wax', ch: 2, pos: [-2.4, 1.75, -0.1], size: [3.4, 0.8, 0.12], g: 260 });
    out.push({ id: 'boardB', kind: 'slab', material: 'wax', ch: 2, pos: [2.4, 1.75, -0.1], size: [3.4, 0.8, 0.12], g: 260 });
    for (let k = 0; k < POSTS; k += 1) out.push({ id: `s${k}`, kind: 'disc', material: 'brass', ch: 2, pos: [postX(k), 0.0, 0.2], radius: 0.15, thick: 0.08, on: STAMPED(k), g: 30 });
    out.push({ id: 'tA', kind: 'text', text: '∀a:(0+a)=a', pos: [-2.4, 1.75, 0.06], height: 0.36, material: 'iron', ch: 3, on: 21.0 });
    out.push({ id: 'tB', kind: 'text', text: '~∀a:(0+a)=a', pos: [2.4, 1.75, 0.06], height: 0.36, material: 'iron', ch: 3, on: 21.0 });
    out.push({ id: 'ghost', kind: 'dust', material: 'shadow', paths: upto(POSTS - 1).map((k) => [[postX(k) + 0.45, FENCE.y0 + 0.1, -2.6], [postX(k) + 0.45, FENCE.y1 + 0.3, -2.6]]), thick: 0.05, g: 500 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    for (let k = 0; k < POSTS; k += 1) L(`n${k}`, String(cascade(k).length), [postX(k), FENCE.y1 + 0.32, 0], { size: 'xs', tone: 'gold', alpha: fade(local, STAMPED(k) + 0.2, STAMPED(k) + 0.6, end, scene.dur) });
    L('lines', 'lines in its derivation', [postX(0) + 1.4, FENCE.y1 + 0.95, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 6.6, 7.2, 15.4, 15.8) });
    for (let k = 0; k < 3; k += 1) L(`i${k}`, `(0+${tnt.numeral(k)})=${tnt.numeral(k)}`, [postX(k), FENCE.y0 - (k === 1 ? 0.45 : 0.15), 0.3], { lang: 'zxx', size: 'xs', alpha: fade(local, STAMPED(k) + 0.3, STAMPED(k) + 0.8, 10.2, 10.6) });
    const pat = cascade(2).slice(7, 10);
    pat.forEach((l, j) => L(`pat${j}`, `${l.f}   ${l.by}`, [postX(5), -0.55 + j * 0.32, 0.4], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 5.8 + j * 0.4, 6.4 + j * 0.4, 10.2, 10.6) }));
    L('all', 'Rule of All: waits for the last post', [postX(POSTS - 1) - 0.8, FENCE.y1 + 0.95, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 16.0, 16.8, 20.8, 21.2) });
    L('qa', 'not a theorem', [-2.4, 1.27, 0.2], { size: 'xs', tone: 'ember', alpha: fade(local, 22.0, 22.6, end, scene.dur) });
    L('qb', 'not a theorem either', [2.4, 1.27, 0.2], { size: 'xs', tone: 'ember', alpha: fade(local, 22.6, 23.2, end, scene.dur) });
    L('pq', 'shadow: pq never had to prove all sums; geometry left the fifth postulate open', [0, -1.75, -2.6], { size: 'xs', tone: 'dim', alpha: fade(local, 31.4, 32.2, end, scene.dur) });
  },
};

const RUNG_IN = 0.08; // a rung ends at the faces of its rails, not inside them
const rails = (side) => { const d = side ? 0.95 : 0; return [[-1.7 + d, -1.45, 0], [-1.7 + d + 2.1 * 0.98, -1.45 + 5.2 * 0.98, 0]]; };
const fog = {
  props() {
    const out = [
      { id: 'railL', kind: 'bar', material: 'iron', ch: 1, a: rails(0)[0], b: ladderAt(0.74), thick: 0.06, g: 300 },
      { id: 'railR', kind: 'bar', material: 'iron', ch: 1, a: rails(1)[0], b: [ladderAt(0.74)[0] + 0.95, ladderAt(0.74)[1], 0], thick: 0.06, g: 300 },
    ];
    for (let k = 0; k < 8; k += 1) { const p = ladderAt(RUNG_U(k)); out.push({ id: `rung${k}`, kind: 'bar', material: 'iron', ch: 1, a: [p[0] + RUNG_IN, p[1], 0], b: [p[0] + 0.95 - RUNG_IN, p[1], 0], thick: 0.045, g: 70 }); }
    const ghost = [0.86, 0.95].map((u) => { const p = ladderAt(u); return [[p[0], p[1], 0], [p[0] + 0.95, p[1], 0]]; });
    out.push({ id: 'ghostrails', kind: 'dust', material: 'light', paths: [[ladderAt(0.78), ladderAt(1.0)], [[ladderAt(0.78)[0] + 0.95, ladderAt(0.78)[1], 0], [ladderAt(1.0)[0] + 0.95, ladderAt(1.0)[1], 0]], ...ghost], thick: 0.06, g: 700 });
    out.push({ id: 'fog', kind: 'cloud', material: 'smoke', pos: [0.6, 3.6, -0.4], size: [5.5, 1.4, 1.6], g: 1400 });
    out.push({ id: 'plusTag', kind: 'slab', material: 'iron', ch: 2, pos: [3.4, 2.6, -0.05], size: [0.8, 0.8, 0.1], g: 120 });
    out.push({ id: 'plus', kind: 'text', text: '+', pos: [3.4, 2.6, 0.12], height: 0.6, material: 'gold', ch: 3, g: 120 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    for (let k = 0; k < 8; k += 1) { const p = ladderAt(RUNG_U(k)); L(`r${k}`, k < 4 ? `0+${tnt.numeral(k)} = ${tnt.numeral(k)}` : `0+${k} = ${plus(0, k)}`, [p[0] - 0.85, p[1], 0], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 5.8 + k * 0.25, 6.3 + k * 0.25, end, scene.dur) }); }
    [[0.86, ALPHA], [0.95, BETA]].forEach(([u, e], j) => { const p = ladderAt(u); L(`g${j}`, `0+${e} = ${plus(0, e)}`, [p[0] - 0.85, p[1], 0], { size: 'xs', tone: 'ember', alpha: fade(local, 11.6 + j * 0.4, 12.2 + j * 0.4, end, scene.dur) }); });
    const ok = axiomsHold(DOMAIN(12));
    const rows = [`S${ALPHA} = ${ALPHA},  S${BETA} = ${BETA}`, `${ALPHA}+n = ${ALPHA},  ${BETA}+n = ${BETA}`, `x+${ALPHA} = ${BETA},  x+${BETA} = ${ALPHA}`, `0+${ALPHA} = ${plus(0, ALPHA)}, not ${ALPHA}`, `axioms 1–5: ${ok.cases} checks ${ok.ok ? '✓' : '✗'}`];
    rows.forEach((r, j) => L(`m${j}`, r, [3.4, 1.7 - j * 0.42, 0], { size: 'xs', tone: j === 3 ? 'ember' : j === 4 ? 'gold' : 'light', alpha: fade(local, 16.6 + j * 0.9, 17.2 + j * 0.9, end, scene.dur) }));
    L('plusSays', local < 21 ? 'on numerals: plain adding' : 'beyond them: something stranger', [3.4, 3.2, 0], { size: 'xs', tone: local < 21 ? 'light' : 'ember', alpha: fade(local, 6.0, 6.6, end, scene.dur) });
    L('sixth', '~∀a:(0+a)=a', [0.6, 4.4, -0.4], { lang: 'zxx', size: 'md', tone: 'ember', alpha: fade(local, 1.0, 1.8, end, scene.dur) });
  },
};

const DY = -1.45;
const stepBase = {
  props(local, key) {
    const ruler = { id: 'ruler', kind: 'bar', material: 'brass', ch: 2, a: [-5.2, DY + 0.08, 0.6], b: [4.4, DY + 0.08, 0.6], thick: 0.07, g: 400 };
    if (key.endsWith('dominoes')) {
      const out = [];
      // the shown lean is capped where the next domino stops it (as in the episode); fallAngle itself is unchanged
      const th = Array.from({ length: DOMINOES.count }, (_, k) => fallAngle(k, local, FALL_START));
      for (let k = 0; k < DOMINOES.count; k += 1) { const lean = k < DOMINOES.count - 1 ? Math.min(th[k], leanLimit(dominoX(k), dominoX(k + 1), th[k + 1], DOMINOES.w, DOMINOES.h)) : th[k]; const p = dominoPose(k, lean); out.push({ id: `d${k}`, kind: 'slab', material: 'stone', ch: 1, pos: p.pos, rot: p.rot, size: [DOMINOES.w, DOMINOES.h, 0.7], g: 150 }); }
      out.push(ruler);
      out.push({ id: 'placard', kind: 'slab', material: 'stone', ch: 2, pos: [-1.4, 1.95, -0.2], size: [5.0, 1.55, 0.12], g: 300 });
      const X = '(0+a)=a'; const r = induct(X, 'a');
      [`X{a}  :  ${X}`, `X{0/a}  :  ${r.base}`, `X{Sa/a}  :  ${tnt.show(tnt.substitute(X, 'a', 'Sa'))}`].forEach((s, j) => out.push({ id: `x${j}`, kind: 'text', text: s, pos: [-1.4, 2.4 - j * 0.45, 0.05], height: 0.27, material: 'chalk', ch: 3 }));
      return out;
    }
    const box = [[-4.6, -0.55], [0.6, -0.55], [0.6, 1.85], [-4.6, 1.85]];
    const out = box.map((p, j) => { const q = box[(j + 1) % 4]; return { id: `box${j}`, kind: 'bar', material: 'chalk', ch: 1, a: [p[0], p[1], 0], b: [q[0], q[1], 0], thick: 0.035, g: 160 }; });
    const inside = ZERO_PLUS.slice(4, 8);
    inside.forEach((l, j) => out.push({ id: `in${j}`, kind: 'text', text: l.f, pos: [-2.0, 1.45 - j * 0.6, 0.05], height: 0.32, material: 'chalk', ch: 3 }));
    out.push(ruler);
    out.push({ id: 'stepT', kind: 'text', text: ZERO_PLUS[10].f, pos: [0.0, -1.0, 0.6], height: 0.3, material: 'brass', ch: 2, on: 28.0 });
    out.push({ id: 'done', kind: 'text', text: ZERO_PLUS.at(-1).f, pos: [2.4, 1.2, 0.05], height: 0.46, material: 'gold', ch: 2, on: 32.0 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('meta', 'shorthand about TNT: not a string of TNT', [-1.4, 1.0, 0.1], { size: 'xs', tone: 'ember', alpha: fade(local, 6.0, 6.6, 19.8, 20.4) });
    L('base', 'base: axiom 2, specified', [-5.0, -0.1, 0.3], { size: 'xs', tone: 'gold', alpha: fade(local, 10.8, 11.4, 19.8, 20.4) });
    L('stepL', 'step: one theorem, every gap', [0.0, DY + 0.35, 0.6], { size: 'xs', tone: 'gold', alpha: fade(local, 16.0, 16.6, 19.8, 20.4) });
    const why = ['premise', 'add S', 'carry over axiom 3, specified', 'transitivity'];
    why.forEach((w, j) => L(`w${j}`, w, [-2.0, 1.17 - j * 0.6, 0.1], { size: 'xs', tone: 'dim', alpha: fade(local, 21.6 + j * 1.3, 22.2 + j * 1.3, end, scene.dur), ...(local >= 31.2 ? { phone: false } : {}) }));   // on a phone the wide frame for the theorem (from 31.2 here) leaves the notes out: there they would lie on the lines
    const faults = checkDerivation(ZERO_PLUS);
    L('chk', `${ZERO_PLUS.length} lines with the brackets: ${faults.length ? `${faults.length} faults` : 'every one follows'}`, [2.4, 2.0, 0], { size: 'xs', tone: faults.length ? 'ember' : 'gold', alpha: fade(local, 32.6, 33.2, end, scene.dur) });
  },
};

const shiftOn = (p) => ({ ...p, ...(p.on !== undefined ? { on: p.on + STEP_OFF } : {}), ...(p.off !== undefined ? { off: p.off + STEP_OFF } : {}) });
const step = {
  props: (local, key) => stepBase.props(local - STEP_OFF, key).map(shiftOn),
  labels(local, L, scene) {
    stepBase.labels(local - STEP_OFF, L, { ...scene, dur: scene.dur - STEP_OFF });
    L('two', '1. X{0/a} is a theorem     2. ∀a:<X{a}⊃X{Sa/a}> is a theorem', [-1.4, 0.75, 0.2], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 5.0, 5.6, 16.6, 17.2) });
    L('tel', 'Genie whispers first; every djinn tells its meta: all of GOD hears', [-1.4, 0.35, 0.2], { size: 'xs', tone: 'light', alpha: fade(local, 9.2, 9.8, 16.6, 17.2) });
    const th = miuKept(); const bad = th.filter((x) => miu.countI(x) % 3 === 0).length;
    L('mu', `MU: MI has one I; each rule keeps the count off multiples of 3 (${th.length} theorems, ${bad} exceptions)`, [-1.4, -0.05, 0.2], { size: 'xs', tone: bad ? 'ember' : 'gold', alpha: fade(local, 13.4, 14.0, 16.6, 17.2) });
  },
};

const CHAIN_X = (k) => -3.8 + k * 1.9;
const linkPath = (x, y, k) => { const r = 0.11; return upto(12).map((j) => { const a = (j / 12) * 6.2832; return k % 2 ? [x, y + r * 1.3 * Math.sin(a), r * Math.cos(a)] : [x + r * Math.cos(a), y + r * 1.3 * Math.sin(a), 0]; }); };
const LINK_DY = 0.27;
const sound = {
  props(local, key) {
    if (key.endsWith('chains')) {
      const out = [{ id: 'beam', kind: 'bar', material: 'brass', ch: 1, a: [-4.8, 2.73, 0], b: [4.8, 2.73, 0], thick: 0.08, g: 400 }];
      soundness().forEach((s, k) => {
        const good = []; const badL = [];
        s.rows.forEach((r, j) => (r.ok ? good : badL).push(linkPath(CHAIN_X(k), 2.5 - j * LINK_DY, j)));
        if (good.length) out.push({ id: `cg${k}`, kind: 'tubes', material: 'iron', ch: 2, paths: good, thick: 0.032, g: 30 * good.length });
        if (badL.length) out.push({ id: `cb${k}`, kind: 'tubes', material: 'chalk', ch: 2, paths: badL, thick: 0.032, g: 30 * badL.length });
      });
      return out;
    }
    const out = [];
    upto(4).forEach((n) => { const x = -4.2 + n * 1.0; out.push({ id: `ts${n}`, kind: 'bar', material: 'wood', ch: 1, a: [x, -1.3, 0], b: [x, -0.8 + n * 0.25, 0], thick: 0.07, g: 80 }); });
    out.push({ id: 'sup', kind: 'cloud', material: 'smoke', pos: [2.6, 1.2, -0.3], size: [3.0, 1.6, 1.2], g: 1000 });
    out.push({ id: 'god', kind: 'text', text: 'α  β', pos: [2.6, 1.2, 0.3], height: 0.6, material: 'gold', ch: 3 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8; const sets = soundness();
    sets.forEach((s, k) => {
      const okN = s.rows.filter((r) => r.ok).length; const first = s.rows.find((r) => !r.ok);
      L(`sn${k}`, s.name, [CHAIN_X(k), k % 2 ? 3.38 : 2.98, 0], { size: 'xs', tone: 'light', alpha: fade(local, 1.0 + 0.3 * k, 1.6 + 0.3 * k, 24.4, 24.8) });
      L(`sv${k}`, first ? `false from line ${first.n}` : `${okN}/${s.rows.length} true`, [CHAIN_X(k), k % 2 ? -1.7 : -1.25, 0], { size: 'xs', tone: first ? 'ember' : 'gold', alpha: fade(local, (first ? 21.4 : 13.2) + 0.3 * k, (first ? 22.0 : 13.8) + 0.3 * k, 24.4, 24.8) });
    });
    L('ax', `axioms true in the model: ${axiomsHold(DOMAIN(6)).ok ? '✓' : '✗'}`, [0, 3.85, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 4.8, 5.4, 24.4, 24.8) });
    L('lemma', 'lemma: true in, true out, for every rule but induction', [0, -2.05, 0], { size: 'xs', tone: 'light', alpha: fade(local, 5.4, 6.0, 24.4, 24.8) });
    L('gl', '∀a:(0+a)=a is false here: no theorem without induction', [0, -2.45, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 17.4, 18.0, 24.4, 24.8) });
    const mk = meaningKept();
    upto(4).forEach((n) => L(`tn${n}`, tnt.numeral(n), [-4.2 + n * 1.0, -1.6, 0.2], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 25.6 + 0.2 * n, 26.1 + 0.2 * n, end, scene.dur) }));
    L('nonum', 'no numeral reaches them', [2.6, 0.3, 0.3], { size: 'xs', tone: 'ember', alpha: fade(local, 26.0, 26.6, end, scene.dur) });
    L('god', 'GOD: a djinn above every djinn', [2.6, 2.3, 0.3], { size: 'xs', tone: 'light', alpha: fade(local, 30.0, 30.6, end, scene.dur) });
    L('kept', `S, +, · on numerals as in N: ${mk.ok ? '✓' : '✗'} (${mk.cases} checks)   ∀ now ranges over α, β too`, [-1.6, 2, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 34.0, 34.6, end, scene.dur) });
    L('xiv', 'Chapter XIV: add ~G, read it with supernatural numbers', [0, 3.2, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 37.4, 38.0, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Peano axioms and Non-standard model of arithmetic, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Non-standard_model_of_arithmetic',
  note: 'A deep dive of episode 8. Captions are original. Each derivation is checked line by line by our checker; the model with α and β is ours, checked on every element and pair of 0..12, α, β; it satisfies the five axioms but not induction, which is the point.',
});
export const CAST = Object.freeze([
  ...castOf('fence'),
  C('the pyramidal family, case by case', 'fence', 'wood', 'posts', '(0+n)=n is derived from (0+m)=m, m one less, by the same three lines', 'each post set and stamped by looking at the post before', 'tnt.cascade',
    'an inspector could walk a real fence to its end; this fence has no end, and no stamp on the sign'),
  C('a supernatural element', 'ladder', 'iron', 'fog', 'every numeral n obeys 0+n=n, while an element beyond all of them does not', 'every numbered rung is sound; the rungs in the fog above them are not', 'tnt.model',
    'real fog is only far away; these rungs lie above every numbered rung, which no ladder can have'),
  C('soundness', 'chain', 'iron', 'sound', 'if the axioms are true in a model and each rule but induction keeps truth, every line of such a derivation is true there', 'chains hung from a true beam: every link holds, so nothing hung there can be false', 'tnt.sound',
    'a chain is checked link by link by looking; the lemma is proved once, rule by rule, and our looking covers only the lines shown'),
  C('induction', 'domino', 'stone', 'step', 'X{0/a} and ∀a:<X{a}⊃X{Sa/a}> give ∀a:X{a}', 'the first domino knocked, and each fall reaching the next', 'tnt.induct',
    'the dominoes take time and stop at the frame; the theorem is about every number at once'),
  C('the step theorem', 'ruler', 'brass', 'step', 'one theorem, ∀b:<(0+b)=b⊃(0+Sb)=Sb>, covers every gap at once', 'one brass ruler laid along the whole row, the same length between every pair', 'tnt.induct',
    'a ruler measures gaps that exist; the step theorem is a string, and says nothing until induction uses it'),
]);
const XS = Object.freeze(['(0+a)=a', '(a+0)=a', '(a·0)=0', '(0·a)=0', '(a·S0)=a', '(S0·a)=a', '~Sa=0', '~Sa=a', '(a+S0)=Sa', '(S0+a)=Sa', '<a=0∨~a=0>', '(a+a)=(SS0·a)', '(a·SS0)=(a+a)', '~(SS0·a)=S0', '(SS0+a)=SSa', '((a+S0)+S0)=SSa', '(0+(a+0))=a', '~S(a+S0)=0', '((a·a)+0)=(a·a)', '(a·a)=a']);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.cascade': P('for n = 0..30 the cascade derives (0+n)=n in 4+3n lines, every line following by its rule', () => every(upto(30), (n) => {
    const d = cascade(n); const f = checkDerivation(d);
    if (f.length) return f[0];
    return (d.length === 4 + 3 * n && d.at(-1).f === `(0+${tnt.numeral(n)})=${tnt.numeral(n)}`) || 'wrong length or end';
  })),
  'tnt.model': P('with two supernatural elements the five axioms hold on every element and pair, every numeral obeys 0+n=n, and 0+α is not α', () => {
    const r = axiomsHold(DOMAIN(12)); if (!r.ok) return r;
    for (let n = 0; n <= 12; n += 1) if (plus(0, n) !== n) return { ok: false, cases: r.cases, fault: `0+${n}` };
    return plus(0, ALPHA) !== ALPHA ? { ok: true, cases: r.cases + 13 } : { ok: false, cases: r.cases, fault: '0+α is α' };
  }),
  'tnt.sound': P('in the model (0..6, α, β) every line outside a fantasy of four induction-free derivations is true, while the induction derivation turns false exactly at its induction line; S, + and · agree with N on 0..12', () => {
    const sets = soundness(); let cases = 0;
    for (const s of sets) {
      cases += s.rows.length; const first = s.rows.find((r) => !r.ok);
      if (s.id !== 'induct' && first) return { ok: false, cases, fault: `${s.id} line ${first.n}` };
      if (s.id === 'induct' && (!first || first.by !== 'induction')) return { ok: false, cases, fault: 'induction did not break' };
    }
    const mk = meaningKept(); return mk.ok ? { ok: true, cases: cases + mk.cases } : mk;
  }),
  'tnt.induct': P('the sixteen-line derivation of ∀a:(0+a)=a passes the checker; for 20 formulas X the base and step are checked to 30, and only (a·a)=a has a failing step', () => {
    const f = checkDerivation(ZERO_PLUS); if (f.length) return { ok: false, cases: 1, fault: f[0] };
    const r = every(XS, (x) => {
      const { base } = induct(x, 'a'); const at = (n) => tnt.evaluate(tnt.substitute(x, 'a', tnt.numeral(n)), {}, [0, 1]);
      const steps = upto(29).every((n) => !at(n) || at(n + 1));
      return (tnt.evaluate(base, {}, [0, 1]) && steps) === (x !== '(a·a)=a') || `${x}: step ${steps}`;
    });
    if (!r.ok) return r;
    for (let k = 1; k < DOMINOES.count; k += 1) if (Math.abs(fallAngle(k - 1, fallStart(k, FALL_START), FALL_START) - CONTACT) > 1e-9) return { ok: false, cases: r.cases, fault: `domino ${k}` };
    return { ok: true, cases: r.cases + ZERO_PLUS.length + DOMINOES.count };
  }),
});
export const INDEX = indexOf(PLAY);
// ---- what holds them up (ep08-stand-b.js): iron spikes under the posts, rods behind boards, a gallows for the chains -------
const postsStood = stand(posts, (ps) => { const m = byId(ps); const out = [];
  for (let k = 0; k < POSTS; k += 1) out.push(pin(`posts-p${k}`, m.get(`p${k}`)));
  for (const b of ['boardA', 'boardB']) out.push(...legs(`posts-${b}`, m.get(b), { back: true, spread: 0.36 }));
  return out; });
const fogStood = stand(fog, (ps) => { const m = byId(ps); return [pin('fog-railL', m.get('railL'), { x: rails(0)[0][0] }), pin('fog-railR', m.get('railR'), { x: rails(1)[0][0] }), ...legs('fog-plusTag', m.get('plusTag'), { back: true, spread: 0.3 })]; });
const soundStood = stand(sound, (ps, local, key) => { const m = byId(ps);
  if (key.endsWith('chains')) { const b = m.get('beam'); return [rod('sound-beam-postL', [b.a[0] + 0.12, b.a[1] - b.thick + 0.004, 0], b), rod('sound-beam-postR', [b.b[0] - 0.12, b.b[1] - b.thick + 0.004, 0], b)]; }
  return upto(4).map((n) => pin(`sound-ts${n}`, m.get(`ts${n}`))); });
// the dominoes stand on a thin iron rail at the foot of the row, the ruler and boards on rods
const stepStood = stand(step, (ps, local, key) => { const m = byId(ps); const ruler = m.get('ruler'); const out = [{ ...pin('step-ruler', ruler, { x: ruler.a[0] + 0.3 }), id: 'step-ruler-pinL' }, { ...pin('step-ruler', ruler, { x: ruler.b[0] - 0.3 }), id: 'step-ruler-pinR' }];
  if (key.endsWith('dominoes')) {
    // under each domino's tipping edge a short tie across the row (just under the sand), the ties on one rail, the rail on rods
    const d0 = m.get('d0'); const x0 = DOMINOES.x0 - 0.3; const x1 = DOMINOES.x0 + (DOMINOES.count - 1) * DOMINOES.gap + 0.6; const yt = DY - 0.02; const y = yt - 0.02 - 0.026;
    for (let k = 0; k < DOMINOES.count; k += 1) { const x = DOMINOES.x0 + k * DOMINOES.gap + DOMINOES.w / 2; out.push(rail(`step-row-tie${k}`, [x, yt, -0.34], [x, yt, 0.34], d0)); }
    out.push(rail('step-row-rail', [x0, y, 0], [x1, y, 0], d0, { thick: 0.025 }), ...[x0 + 0.1, (x0 + x1) / 2, x1 - 0.1].map((x, i) => rod(`step-row-rod${i}`, [x, y - 0.025, 0], d0)));
    out.push(...legs('step-placard', m.get('placard'), { back: true, spread: 0.36 }));
  } else out.push(...legs('step-box', m.get('box0'), { spread: 0.36 }));
  return out; });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { posts: postsStood, fog: fogStood, sound: soundStood, step: stepStood } });
