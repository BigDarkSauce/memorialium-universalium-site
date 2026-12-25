/**
 * Episode 8, deep dive 4: "Every post, and not the fence" (plan s3.dv5; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the fence and goes three steps further: each post (0+n)=n is derived from the one before in the same three
 * lines (4+3n lines in all, checked for n to 30), yet no rule given so far reaches the sign over the whole fence; an iron
 * ladder climbs into fog where a model with two supernatural elements keeps every axiom and makes 0+α differ from α; and
 * induction proves the pattern once, its step built inside a fantasy, sixteen lines checked by js/core/geb/tnt-derive.js.
 */
import { tnt } from '../../core/geb/index.js';
import { checkDerivation, cascade, ZERO_PLUS, induct } from '../../core/geb/tnt-derive.js';
import { axiomsHold, plus, ALPHA, BETA, DOMAIN } from '../../core/geb/tnt-model.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, ROW, postX, DOMINOES, fallAngle, fallStart, CONTACT } from './ep08-rigor.js';
import { FENCE, dominoPose } from './ep08-forms.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
export const STAMPED = (k) => 6.0 + 0.85 * k;
export const FALL_START = 11.0;
export const ladderAt = (u) => [-1.7 + 2.1 * u, -1.45 + 5.2 * u, 0];
export const RUNG_U = (k) => 0.05 + k * 0.088;

export const PLAY = Object.freeze({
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
      id: 'step', dur: 38, title: 'One step for all',
      beats: [
        { at: 0.4, say: 'The cascade has one pattern. Prove the pattern once, as a theorem.' },
        { at: 5.4, say: 'X{a} stands for (0+a)=a: shorthand about TNT, not a string of it.' },
        { at: 10.6, say: 'Base, X{0/a}: (0+0)=0, straight from axiom 2. The first domino falls.' },
        { at: 15.8, say: 'Step: whenever one falls, so does the next. One ruler spans every gap.' },
        { at: 21.0, say: 'The step is built in a fantasy: suppose (0+b)=b, then add S.' },
        { at: 26.0, say: 'Carry axiom 3 inside; transitivity gives (0+Sb)=Sb. Close the box.' },
        { at: 31.2, say: 'Generalize, induct, rename: sixteen checked lines end in ∀a:(0+a)=a.' },
        { at: 35.0, say: 'Now one sign stands over every post.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.4, -0.4, 0.2, 10.8, -0.4) }, { at: 19, ...FRONT(9.8, 1.2, -0.6, 0.5, 10.4, -0.6) }, { at: 38, ...FRONT(9.4, 1.3, -0.3, 0.5, 10.4, -0.4) }],
      shots: [{ at: 0.4, key: 'dv:d4:dominoes', dur: 3.0, stagger: 0.5, lift: 0.7 }, { at: 20.4, key: 'dv:d4:fantasy', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
  ],
});

// ---- props ---------------------------------------------------------------------------------------------------------
const POSTS = ROW.count;
const posts = {
  props(local) {
    const out = [];
    for (let k = 0; k < POSTS; k += 1) out.push({ id: `p${k}`, kind: 'bar', material: 'root', ch: 1, a: [postX(k), FENCE.y0, 0], b: [postX(k), FENCE.y1, 0], thick: 0.07, g: 110 });
    FENCE.rails.forEach((y, r) => out.push({ id: `r${r}`, kind: 'bar', material: 'root', ch: 1, a: [postX(0) - 0.3, y, 0.08], b: [postX(POSTS - 1) + 0.3, y, 0.08], thick: 0.04, g: 280 }));
    out.push({ id: 'boardA', kind: 'slab', material: 'wax', ch: 2, pos: [-2.4, 1.75, -0.1], size: [3.4, 0.8, 0.12], g: 260 });
    out.push({ id: 'boardB', kind: 'slab', material: 'wax', ch: 2, pos: [2.4, 1.75, -0.1], size: [3.4, 0.8, 0.12], g: 260 });
    for (let k = 0; k < POSTS; k += 1) out.push({ id: `s${k}`, kind: 'disc', material: 'brass', ch: 2, pos: [postX(k), 0.0, 0.12], radius: 0.15, thick: 0.08, on: STAMPED(k), g: 30 });
    out.push({ id: 'tA', kind: 'text', text: '∀a:(0+a)=a', pos: [-2.4, 1.75, 0.06], height: 0.36, material: 'iron', ch: 3, on: 21.0 });
    out.push({ id: 'tB', kind: 'text', text: '~∀a:(0+a)=a', pos: [2.4, 1.75, 0.06], height: 0.36, material: 'iron', ch: 3, on: 21.0 });
    out.push({ id: 'ghost', kind: 'dust', material: 'shadow', paths: upto(POSTS - 1).map((k) => [[postX(k) + 0.45, FENCE.y0 + 0.1, -2.6], [postX(k) + 0.45, FENCE.y1 + 0.3, -2.6]]), thick: 0.05, g: 500 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    for (let k = 0; k < POSTS; k += 1) L(`n${k}`, String(cascade(k).length), [postX(k), FENCE.y1 + 0.32, 0], { size: 'xs', tone: 'gold', alpha: fade(local, STAMPED(k) + 0.2, STAMPED(k) + 0.6, end, scene.dur) });
    L('lines', 'lines in its derivation', [postX(0) + 1.4, FENCE.y1 + 0.75, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 6.6, 7.2, 20.4, 21.0) });
    for (let k = 0; k < 3; k += 1) L(`i${k}`, `(0+${tnt.numeral(k)})=${tnt.numeral(k)}`, [postX(k), FENCE.y0 - 0.15, 0.3], { lang: 'zxx', size: 'xs', alpha: fade(local, STAMPED(k) + 0.3, STAMPED(k) + 0.8, 15.4, 15.8) });
    const pat = cascade(2).slice(7, 10);
    pat.forEach((l, j) => L(`pat${j}`, `${l.f}   ${l.by}`, [postX(5), -0.55 + j * 0.32, 0.4], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 5.8 + j * 0.4, 6.4 + j * 0.4, 15.4, 15.8) }));
    L('all', 'Rule of All: waits for the last post', [postX(POSTS - 1) - 0.8, FENCE.y1 + 0.75, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 16.0, 16.8, 20.8, 21.2) });
    L('qa', 'not a theorem', [-2.4, 1.15, 0.2], { size: 'xs', tone: 'ember', alpha: fade(local, 22.0, 22.6, end, scene.dur) });
    L('qb', 'not a theorem either', [2.4, 1.15, 0.2], { size: 'xs', tone: 'ember', alpha: fade(local, 22.6, 23.2, end, scene.dur) });
    L('pq', 'shadow: pq never had to prove all sums; geometry left the fifth postulate open', [0, -1.75, -2.6], { size: 'xs', tone: 'dim', alpha: fade(local, 31.4, 32.2, end, scene.dur) });
  },
};

const rails = (side) => { const d = side ? 0.95 : 0; return [[-1.7 + d, -1.45, 0], [-1.7 + d + 2.1 * 0.98, -1.45 + 5.2 * 0.98, 0]]; };
const fog = {
  props() {
    const out = [
      { id: 'railL', kind: 'bar', material: 'iron', ch: 1, a: rails(0)[0], b: ladderAt(0.74), thick: 0.06, g: 300 },
      { id: 'railR', kind: 'bar', material: 'iron', ch: 1, a: rails(1)[0], b: [ladderAt(0.74)[0] + 0.95, ladderAt(0.74)[1], 0], thick: 0.06, g: 300 },
    ];
    for (let k = 0; k < 8; k += 1) { const p = ladderAt(RUNG_U(k)); out.push({ id: `rung${k}`, kind: 'bar', material: 'iron', ch: 1, a: p, b: [p[0] + 0.95, p[1], 0], thick: 0.045, g: 70 }); }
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
const step = {
  props(local, key) {
    const ruler = { id: 'ruler', kind: 'bar', material: 'brass', ch: 2, a: [-5.2, DY + 0.08, 0.6], b: [4.4, DY + 0.08, 0.6], thick: 0.07, g: 400 };
    if (key.endsWith('dominoes')) {
      const out = [];
      for (let k = 0; k < DOMINOES.count; k += 1) { const p = dominoPose(k, fallAngle(k, local, FALL_START)); out.push({ id: `d${k}`, kind: 'slab', material: 'stone', ch: 1, pos: p.pos, rot: p.rot, size: [DOMINOES.w, DOMINOES.h, 0.7], g: 150 }); }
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
    why.forEach((w, j) => L(`w${j}`, w, [-2.0, 1.17 - j * 0.6, 0.1], { size: 'xs', tone: 'dim', alpha: fade(local, 21.6 + j * 1.3, 22.2 + j * 1.3, end, scene.dur) }));
    const faults = checkDerivation(ZERO_PLUS);
    L('chk', `${ZERO_PLUS.length} lines with the brackets: ${faults.length ? `${faults.length} faults` : 'every one follows'}`, [2.4, 0.55, 0], { size: 'xs', tone: faults.length ? 'ember' : 'gold', alpha: fade(local, 32.6, 33.2, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Peano axioms and Non-standard model of arithmetic, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Non-standard_model_of_arithmetic',
  note: 'A deep dive of episode 8. Captions are original. Each derivation is checked line by line by our checker; the model with α and β is ours, checked on every element and pair of 0..12, α, β; it satisfies the five axioms but not induction, which is the point.',
});
export const CAST = Object.freeze([
  ...castOf('fence'),
  C('the pyramidal family, case by case', 'fence', 'root', 'posts', '(0+n)=n is derived from (0+m)=m, m one less, by the same three lines', 'each post set and stamped by looking at the post before', 'tnt.cascade',
    'an inspector could walk a real fence to its end; this fence has no end, and no stamp on the sign'),
  C('a supernatural element', 'ladder', 'iron', 'fog', 'every numeral n obeys 0+n=n, while an element beyond all of them does not', 'every numbered rung is sound; the rungs in the fog above them are not', 'tnt.model',
    'real fog is only far away; these rungs lie above every numbered rung, which no ladder can have'),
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
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { posts, fog, step } });
