/**
 * Episode 8, deep dive 7: "The rules at work" (plan s3.dv4; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It branches from
 * the stamps and puts the rules through their paces, every line checked by js/core/geb/tnt-derive.js: a net of thread
 * lifted and thrown back is specification and generalization, then interchange and existence; two brass odometer wheels
 * stay level through the derivations of 1+1 (7 lines) and 1·1 (14 lines); and a stone dam with a fence on top shows the
 * shortcut to ∀a:a=a refused, the legal route, and the captured variable that would make ∃b:b=Sb.
 */
import { tnt } from '../../core/geb/index.js';
import { checkDerivation, AXIOMS } from '../../core/geb/tnt-derive.js';
import { holds } from '../../core/geb/tnt-cinema.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, ONE_PLUS_ONE } from './ep08-rigor.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, foot } from './ep08-stand-c.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });

// ---- the quantifier rules -------------------------------------------------------------------------------------------
export const NET_LINES = Object.freeze([
  { f: AXIOMS[0], by: 'axiom' },
  { f: '~S0=0', by: 'specification', from: [1], v: 'a', term: '0' },
  { f: '~S(c+SS0)=0', by: 'specification', from: [1], v: 'a', term: '(c+SS0)' },
  { f: '∀c:~S(c+SS0)=0', by: 'generalization', from: [3] },
  { f: '~∃c:S(c+SS0)=0', by: 'interchange', from: [4] },
  { f: '∃b:∀a:~Sa=b', by: 'existence', from: [1], term: '0' },
].map(Object.freeze));
export const CAPTURE = Object.freeze([
  { f: '∀a:∃b:b=Sa', by: 'theorem' }, { f: '∃b:b=Sb', by: 'specification', from: [1], v: 'a', term: 'b' },
].map(Object.freeze));
const NET_T = Object.freeze([0.4, 6.0, 11.0, 16.0, 21.0, 26.0, 31.0]);
/** Twenty-four specifications of axioms and theorems: those whose term has a variable quantified inside are refused. */
export const SPECS = Object.freeze([
  ...upto(5).map((n) => ['∀a:~Sa=0', tnt.numeral(n)]), ...['(c+SS0)', 'b', 'Sc', '(b·c)'].map((t) => ['∀a:~Sa=0', t]),
  ...['0', 'S0', 'c', 'Sd'].map((t) => ['∀a:∃b:b=Sa', t]), ...['b', 'Sb', '(b+S0)', '(a·b)'].map((t) => ['∀a:∃b:b=Sa', t]),
  ...['0', 'c', 'SSc'].map((t) => ['∀a:∀b:(a+Sb)=S(a+b)', t]), ...['b', '(b+b)', 'Sb'].map((t) => ['∀a:∀b:(a+Sb)=S(a+b)', t]),
]);
export const specify = ([f, t]) => { const src = tnt.parse(f); return checkDerivation([{ f, by: 'theorem' }, { f: tnt.show(tnt.substitute(src.a, src.v, t)), by: 'specification', from: [1], v: src.v, term: t }], { known: [f] }); };

// ---- the equality and successor rules ---------------------------------------------------------------------------------
export const ONE_TIMES_ONE = Object.freeze([
  { f: AXIOMS[4], by: 'axiom' },
  { f: '∀b:(S0·Sb)=((S0·b)+S0)', by: 'specification', from: [1], v: 'a', term: 'S0' },
  { f: '(S0·S0)=((S0·0)+S0)', by: 'specification', from: [2], v: 'b', term: '0' },
  { f: AXIOMS[2], by: 'axiom' },
  { f: '∀b:((S0·0)+Sb)=S((S0·0)+b)', by: 'specification', from: [4], v: 'a', term: '(S0·0)' },
  { f: '((S0·0)+S0)=S((S0·0)+0)', by: 'specification', from: [5], v: 'b', term: '0' },
  { f: AXIOMS[1], by: 'axiom' },
  { f: '((S0·0)+0)=(S0·0)', by: 'specification', from: [7], v: 'a', term: '(S0·0)' },
  { f: AXIOMS[3], by: 'axiom' },
  { f: '(S0·0)=0', by: 'specification', from: [9], v: 'a', term: 'S0' },
  { f: '((S0·0)+0)=0', by: 'transitivity', from: [8, 10] },
  { f: 'S((S0·0)+0)=S0', by: 'add S', from: [11] },
  { f: '((S0·0)+S0)=S0', by: 'transitivity', from: [6, 12] },
  { f: '(S0·S0)=S0', by: 'transitivity', from: [3, 13] },
].map(Object.freeze));
const ONE_PLUS = ONE_PLUS_ONE;
export const LINE_T = (k) => (k < ONE_PLUS.length ? 4.0 + k * 1.5 : 16.0 + (k - ONE_PLUS.length) * 1.0);
const ALL_LINES = [...ONE_PLUS, ...ONE_TIMES_ONE];
/** The two sides' values of a line when it is a closed equation (else null): what the wheels show. */
export const sides = (f) => { const x = tnt.parse(f); if (x.f !== 'eq' || tnt.freeVars(f).length) return null; return [tnt.value(tnt.show(x.a)), tnt.value(tnt.show(x.b))]; };
export const firstNotInstance = (d) => d.findIndex((l) => !['axiom', 'specification'].includes(l.by)) + 1;

// ---- the dam ----------------------------------------------------------------------------------------------------------
export const SHORTCUT = Object.freeze([{ f: AXIOMS[1], by: 'axiom' }, { f: '∀a:a=(a+0)', by: 'symmetry', from: [1] }, { f: '∀a:a=a', by: 'transitivity', from: [2, 1] }].map(Object.freeze));
export const ROUTE = Object.freeze([
  { f: AXIOMS[1], by: 'axiom' }, { f: '(a+0)=a', by: 'specification', from: [1], v: 'a', term: 'a' }, { f: 'a=(a+0)', by: 'symmetry', from: [2] },
  { f: 'a=a', by: 'transitivity', from: [3, 2] }, { f: '∀a:a=a', by: 'generalization', from: [4] }, { f: '0=0', by: 'specification', from: [5], v: 'a', term: '0' },
].map(Object.freeze));
export const DISASTER = Object.freeze([
  { f: '∀a:a=a', by: 'theorem' }, { f: 'Sa=Sa', by: 'specification', from: [1], v: 'a', term: 'Sa' }, { f: '∃b:b=Sa', by: 'existence', from: [2], term: 'Sa' },
  { f: '∀a:∃b:b=Sa', by: 'generalization', from: [3] }, { f: '∃b:b=Sb', by: 'specification', from: [4], v: 'a', term: 'b' },
].map(Object.freeze));
/** The line numbers a checker refuses (from its faults). */
const refusedLines = (faults) => faults.map((f) => Number(/line (\d+)/.exec(f)?.[1])).filter(Boolean);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({net: [[0,[0.01,1.77,-0.16],10], [7.3,[0.07,-1.2,0.3],10], [36.6,[0.07,0.6,0],9.2]],wheels: [[0,[0.06,1.8,-0.05],10], [4.4,[0,0.9,0],8.6]],dam: [[0,[-0.07,1.84,-0.1],10.2], [6.4,[0.7,-0.98,0.11],8.77]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d7',
  title: 'The rules at work',
  scenes: [
    sceneOf('derive', [
      { at: 0.4, say: 'Axioms are stamps; the rules say where a stamp may press.' },
      { at: 5.4, say: 'Here every rule is put to work, line by line.' },
      { at: 10.2, say: 'Quantifier rules first, then equality, then the fences.' },
      { at: 14.6, say: 'Every line below is checked by machine.' },
      { at: 19.6, say: 'Nothing is accepted for what it means.' },
      { at: 24.0, say: 'Only for its shape.' },
    ]),
    {
      id: 'net', dur: 40, title: 'Lifting and throwing the net',
      beats: [
        { at: 0.4, say: 'Axiom 1, ∀a:~Sa=0: the net lies over every number.' },
        { at: 6.0, say: 'Specification lifts it off one term: ~S0=0.' },
        { at: 11.0, say: 'Any term will do, even an open one: ~S(c+SS0)=0.' },
        { at: 16.0, say: 'Generalization throws the net back, over c.' },
        { at: 21.0, say: 'Interchange: ∀c:~ becomes ~∃c:. No c makes it zero.' },
        { at: 26.0, say: 'Existence makes a term a new letter: ∃b:∀a:~Sa=b.' },
        { at: 31.0, say: 'But put b into ∀a:∃b:b=Sa, and the mesh tears.' },
        { at: 36.0, say: 'b is captured; the checker refuses the line.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 2.0, 0, 0.5, 10.0) }, { at: 40, ...FRONT(9.8, 2.2, 0.4, 0.5, 10.0) }],
      shots: NET_T.map((t, k) => ({ at: t, key: `dv:d7:net:${k}`, dur: k ? 0.6 : 3.2, stagger: k ? 0.2 : 0.5, lift: k ? 0.3 : 0.8 })),
    },
    {
      id: 'wheels', dur: 40, title: 'Two wheels, always level',
      beats: [
        { at: 0.4, say: 'Equality and successor rules: symmetry, transitivity, add S, drop S.' },
        { at: 5.4, say: 'One plus one: axiom 3 specified twice, axiom 2 once, add S.' },
        { at: 10.6, say: 'Each line leaves both wheels level, though no wheel is consulted.' },
        { at: 16.0, say: 'One times one takes fourteen lines: axioms 5, 3, 2 and 4.' },
        { at: 21.6, say: 'Its line 11 is the first that is not an axiom\'s instance.' },
        { at: 27.0, say: 'TNT is a slow calculator; it was never meant to be one.' },
        { at: 31.8, say: 'Drop S is Peano\'s fourth postulate: equal successors, equal numbers.' },
        { at: 36.0, say: 'Try: derive ∀a:∀b:<~a=b⊃~Sa=Sb> with drop S and a contrapositive.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.5, 10.0) }, { at: 40, ...FRONT(9.6, 1.1, 0.3, 0.5, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d7:wheels', dur: 3.2, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'dam', dur: 40, title: 'Fences on the rules',
      beats: [
        { at: 0.4, say: 'A shortcut: symmetry, then transitivity, on ∀a:(a+0)=a. ∀a:a=a?' },
        { at: 5.6, say: 'Refused: symmetry and transitivity work only on bare equations.' },
        { at: 12.0, say: 'The legal route: specify, use the equality rules, then generalize.' },
        { at: 17.4, say: 'Meaning found the route; the rules still had to walk it.' },
        { at: 22.4, say: 'One more specification gives 0=0: reflexivity, derived, not given.' },
        { at: 27.0, say: 'Second disaster: legal steps reach ∀a:∃b:b=Sa.' },
        { at: 32.4, say: 'Then b is put for a, captured by ∃b, giving ∃b:b=Sb.' },
        { at: 36.6, say: 'False for every b. The fence on specification forbids it.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.1, 0, 0.5, 10.2) }, { at: 40, ...FRONT(9.8, 1.2, -0.3, 0.5, 10.2) }],
      shots: [{ at: 0.4, key: 'dv:d7:dam:short', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 11.6, key: 'dv:d7:dam:route', dur: 1.2, stagger: 0.4, lift: 0.5 }, { at: 26.6, key: 'dv:d7:dam:capture', dur: 1.2, stagger: 0.4, lift: 0.5 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const WATER_Y = -1.35;
const NETS = (lift, tear) => {
  const xs = upto(10).map((j) => -4.5 + j * 0.9); const zs = upto(4).map((j) => -1.6 + j * 0.8);
  const y = (x, z) => WATER_Y + 0.12 + lift * (1 - (x / 4.8) ** 2 * 0.3) + 0.08 * Math.sin(x * 1.7 + z);
  const cut = (x, z) => tear && Math.abs(x - 0.9) < 0.5 && Math.abs(z) < 0.5;
  return [...zs.map((z) => xs.filter((x) => !cut(x, z)).map((x) => [x, y(x, z), z])), ...xs.map((x) => zs.filter((z) => !cut(x, z)).map((z) => [x, y(x, z), z]))].filter((p) => p.length > 1);
};
const LIFTS = [0, 1.6, 1.6, 0, 0, 0.5, 0.9];
/** The net's four corners, where thin stakes hold it (the same height formula as NETS). */
const corners = (lift) => [[-4.5, -1.6], [4.5, -1.6], [-4.5, 1.6], [4.5, 1.6]].map(([x, z]) => [x, WATER_Y + 0.12 + lift * (1 - (x / 4.8) ** 2 * 0.3) + 0.08 * Math.sin(x * 1.7 + z), z]);
const net = {
  props(local, key) {
    const k = Number(key.split(':').at(-1));
    const line = k < NET_LINES.length ? NET_LINES[k].f : CAPTURE[1].f;
    const mesh = { id: `net${k}`, kind: 'tubes', material: 'thread', ch: 2, paths: NETS(LIFTS[k], k === 6), thick: 0.02, g: 900 };
    return [
      { id: 'water', kind: 'water', material: 'water', ch: 1, pos: [0, WATER_Y, 0], radius: 6.5, ripples: 2, g: 900 },
      { id: 'slate', kind: 'slab', material: 'stone', ch: 2, pos: [0, 2.5, -0.6], size: [6.4, 1.1, 0.14], g: 400 },
      mesh,
      { id: `l${k}`, kind: 'text', text: line, pos: [0, 2.5, -0.46], height: 0.48, material: k === 6 ? 'rust' : 'chalk', ch: 3 },
      ...corners(LIFTS[k]).map((c, j) => rod(`net-stake${k}-c${j}`, c, mesh, { thick: 0.018 })),
    ];
  },
  labels(local, L, scene) {
    const k = Math.max(0, NET_T.findIndex((t) => t > local) - 1 < 0 ? NET_T.length - 1 : NET_T.findIndex((t) => t > local) - 1);
    const faults = checkDerivation(NET_LINES); const cap = checkDerivation(CAPTURE, { known: [CAPTURE[0].f] });
    const next = NET_T[k + 1] ?? scene.dur;
    if (k < NET_LINES.length) {
      const l = NET_LINES[k];
      L('by', `${l.by}${l.term ? `, ${l.v ?? 'new letter'} ⟵ ${l.term}` : ''}  ${faults.some((f) => f.startsWith(`line ${k + 1}:`)) ? '✗' : '✓'}`, [0, 1.65, 0], { size: 'sm', tone: 'gold', alpha: fade(local, NET_T[k] + 0.6, NET_T[k] + 1.1, next - 0.3, next) });
    } else {
      L('from', `from ${CAPTURE[0].f}, put b for a:`, [0, 3.35, 0], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 31.6, 32.2, scene.dur - 0.8, scene.dur) });
      L('ref', `✗ ${cap[0]?.replace(/^line \d+: /, '') ?? 'accepted'}`, [0, 1.65, 0], { size: 'sm', tone: 'ember', alpha: fade(local, 36.2, 36.8, scene.dur - 0.8, scene.dur) });
      L('false', `and it is false: no b from 0 to 50 equals Sb`, [0, 1.2, 0], { size: 'xs', tone: 'ember', alpha: holds('∃b:b=Sb', {}, { base: 50 }) ? 0 : fade(local, 37.0, 37.6, scene.dur - 0.8, scene.dur) });
    }
    const ok = SPECS.filter((s) => !specify(s).length).length;
    L('specs', `${SPECS.length} specifications tried: ${ok} pass, ${SPECS.length - ok} refused`, [0, 0.9, 0.5], { size: 'xs', tone: 'dim', alpha: fade(local, 27.0, 27.6, 30.6, 31.0) });
  },
};

const WHEEL = Object.freeze({ r: 0.85, teeth: 10, L: Object.freeze([-3.3, 0.5, 0]), R: Object.freeze([-0.9, 0.5, 0]) });
const lineNow = (local) => { let k = -1; ALL_LINES.forEach((_, j) => { if (LINE_T(j) <= local) k = j; }); return k; };
/** The wheels' values at local time: the last closed equation's two sides, eased over 0.6 s from the one before. */
function wheelValues(local) {
  let prev = [0, 0]; let cur = [0, 0]; let t0 = 0;
  ALL_LINES.forEach((l, j) => { const s = sides(l.f); if (s && LINE_T(j) <= local) { prev = cur; cur = s; t0 = LINE_T(j); } });
  const u = Math.min(1, Math.max(0, (local - t0) / 0.6)); const e = u * u * (3 - 2 * u);
  return [prev[0] + (cur[0] - prev[0]) * e, prev[1] + (cur[1] - prev[1]) * e];
}
const wheels = {
  props(local) {
    const [a, b] = wheelValues(local); const tooth = (2 * Math.PI) / WHEEL.teeth;
    return [
      { id: 'wl', kind: 'gear', material: 'brass', ch: 1, pos: WHEEL.L, radius: WHEEL.r, teeth: WHEEL.teeth, thick: 0.28, angle: -a * tooth, g: 600 },
      { id: 'wr', kind: 'gear', material: 'brass', ch: 1, pos: WHEEL.R, radius: WHEEL.r, teeth: WHEEL.teeth, thick: 0.28, angle: -b * tooth, g: 600 },
      { id: 'pl', kind: 'bar', material: 'iron', ch: 1, a: [WHEEL.L[0], WHEEL.L[1] + WHEEL.r + 0.5, 0.1], b: [WHEEL.L[0], WHEEL.L[1] + WHEEL.r - 0.05, 0.1], thick: 0.04, g: 60 },
      { id: 'pr', kind: 'bar', material: 'iron', ch: 1, a: [WHEEL.R[0], WHEEL.R[1] + WHEEL.r + 0.5, 0.1], b: [WHEEL.R[0], WHEEL.R[1] + WHEEL.r - 0.05, 0.1], thick: 0.04, g: 60 },
      ...[['L', WHEEL.L], ['R', WHEEL.R]].map(([s, c]) => rod(`wheels-axle-${s}`, [c[0], c[1], -0.172], { ch: 1 })),
      { id: 'eq', kind: 'text', text: '=', pos: [(WHEEL.L[0] + WHEEL.R[0]) / 2, WHEEL.L[1], 0.1], height: 0.7, material: 'chalk', ch: 3 },
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    const k = lineNow(local); const [a, b] = wheelValues(local);
    L('va', String(Math.round(a)), [WHEEL.L[0], WHEEL.L[1] - WHEEL.r - 0.35, 0], { size: 'md', tone: 'gold', alpha: fade(local, 3.8, 4.4, end, scene.dur) });
    L('vb', String(Math.round(b)), [WHEEL.R[0], WHEEL.R[1] - WHEEL.r - 0.35, 0], { size: 'md', tone: 'gold', alpha: fade(local, 3.8, 4.4, end, scene.dur) });
    const block = k < ONE_PLUS.length ? ONE_PLUS : ONE_TIMES_ONE; const off = k < ONE_PLUS.length ? 0 : ONE_PLUS.length;
    const faults = checkDerivation(block);
    const first = Math.max(0, k - off - 6);
    for (let j = first; j <= k - off && k >= 0; j += 1) {
      const l = block[j]; const ok = !faults.some((f) => f.startsWith(`line ${j + 1} `) || f.startsWith(`line ${j + 1}:`));
      L(`ln${off + j}`, `${j + 1}  ${l.f}   ${l.by} ${ok ? '✓' : '✗'}`, [2.75, 2.3 - (j - first) * 0.42, 0], { lang: 'zxx', size: 'xs', tone: j === k - off ? 'gold' : 'light', alpha: fade(local, LINE_T(off + j) + 0.1, LINE_T(off + j) + 0.4, (block === ONE_PLUS ? 15.6 : end), (block === ONE_PLUS ? 16.0 : scene.dur)) });
    }
    L('title', k < ONE_PLUS.length ? 'deriving (S0+S0)=SS0' : 'deriving (S0·S0)=S0', [2.75, 2.85, 0], { size: 'sm', tone: 'light', alpha: fade(local, 3.8, 4.4, end, scene.dur) });
    L('first', `first line not an axiom's instance: ${firstNotInstance(ONE_TIMES_ONE)}`, [2.75, -0.75, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 22.0, 22.6, 31.4, 31.8) });
    L('p4', '∀a:∀b:<~a=b⊃~Sa=Sb>', [-2.1, 2.95, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, 36.4, 37.0, end, scene.dur) });
  },
};

const BLOCK = (k) => [-1.6, -1.15 + k * 0.56, 0];
const dam = {
  props(local, key) {
    const v = key.split(':').at(-1);
    const lines = v === 'short' ? SHORTCUT : v === 'route' ? ROUTE : DISASTER;
    const bad = refusedLines(v === 'capture' ? checkDerivation(DISASTER, { known: ['∀a:a=a'] }) : checkDerivation(lines));
    const out = [{ id: 'water', kind: 'water', material: 'water', ch: 1, pos: [2.6, -1.4, -2.2], radius: 4.2, ripples: v === 'capture' ? 3 : 1, g: 700 }];
    upto(4).forEach((j) => out.push({ id: `dam-fence-post${j}`, kind: 'bar', material: 'wood', ch: 1, a: [-3.4 + j * 0.9, 1.95, -0.3], b: [-3.4 + j * 0.9, 2.7, -0.3], thick: 0.06, g: 70 }));
    out.push({ id: 'dam-fence-rail', kind: 'bar', material: 'wood', ch: 1, a: [-3.6, 2.5, -0.25], b: [0.4, 2.5, -0.25], thick: 0.04, g: 160 });
    // the fence's end posts stand on thin iron rods beside the dam, which grows under it line by line
    [0, 4].forEach((j) => out.push(rod(`dam-fencerod-${j}`, [-3.4 + j * 0.9, 1.95, -0.3], { ch: 1 })));
    lines.forEach((l, j) => {
      const refused = bad.includes(j + 1); const p = BLOCK(j);
      out.push({ id: `b${v}${j}`, kind: 'slab', material: 'stone', ch: 2, pos: [p[0], p[1], -0.1], size: [3.2, 0.5, 0.3], g: 130 });
      if (!j) out.push(...foot(`dam-foot-${v}`, out.at(-1)));
      out.push({ id: `t${v}${j}`, kind: 'text', text: l.f, pos: [p[0], p[1], 0.17], height: 0.27, material: refused ? 'rust' : 'chalk', ch: 3 });
    });
    return out;
  },
  labels(local, L, scene) {
    const v = local < 11.6 ? 'short' : local < 26.6 ? 'route' : 'capture';
    const lines = v === 'short' ? SHORTCUT : v === 'route' ? ROUTE : DISASTER;
    const faults = v === 'capture' ? checkDerivation(DISASTER, { known: ['∀a:a=a'] }) : checkDerivation(lines);
    const start = v === 'short' ? 0.4 : v === 'route' ? 11.6 : 26.6; const stop = v === 'short' ? 11.6 : v === 'route' ? 26.6 : scene.dur;
    lines.forEach((l, j) => {
      const f = faults.find((x) => x.startsWith(`line ${j + 1}:`) || x.startsWith(`line ${j + 1} `));
      const when = v === 'capture' && j === lines.length - 1 ? 33.0 : start + 2.0 + j * 0.5 + (v === 'short' && j > 0 ? 3.4 : 0);
      L(`r${v}${j}`, f ? `✗ ${f.replace(/^line \d+:? ?/, '')}` : `✓ ${l.by}`, [0.35, BLOCK(j)[1] + ((v === 'short' && (j === 1 || j === 2)) || (v === 'capture' && j === 4) ? 0.3 : 0), 0.3], { size: 'xs', tone: f ? 'ember' : 'gold', alpha: fade(local, when, when + 0.5, stop - 0.4, stop) });
    });
    const lie = !holds('∃b:b=Sb', {}, { base: 50 });
    L('lie', lie ? 'unguarded, this line is accepted, and it is false for b = 0 … 50' : '', [2.2, 2.4, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 37.0, 37.6, scene.dur - 0.8, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions are original; the derivations of 1+1 and 1·1 follow the shape the chapter describes and are checked line by line by our checker, as are the shortcut, the repaired route and the capture.',
});
export const CAST = Object.freeze([
  ...castOf('derive'),
  C('specification and generalization', 'net', 'thread', 'net', 'specification takes ∀ off for one term; generalization puts it back on a free letter', 'a net lifted off the water over one catch, then thrown back over all', 'tnt.qrules',
    'a net catches what is there; a rule only rewrites a string already written'),
  C('an equation, line by line', 'odometer', 'brass', 'wheels', 'every line of the two derivations is a closed equation whose sides have equal value, and add S adds one to both', 'two wheels kept level, each click of add S turning both one tooth', 'tnt.eqrules',
    'the wheels show truth at a glance; TNT may not look at them, only at the rules'),
  C('a rule with its restriction', 'fence', 'wood', 'dam', 'specification may not put in a term whose letter is quantified inside', 'a fence on the dam: the legal route passes, the captured line is stopped', 'tnt.fences',
    'a fence can be climbed; the checker simply refuses the line, and nothing floods'),
]);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.qrules': P('the net\'s six lines pass the checker; of 24 specifications exactly those putting in a letter quantified inside are refused; the capture line is refused', () => {
    if (checkDerivation(NET_LINES).length) return { ok: false, cases: 6, fault: checkDerivation(NET_LINES)[0] };
    const r = every(SPECS, ([f, t]) => {
      const inner = tnt.parse(f).a; const bound = new Set(); const go = (x) => { if (!x || typeof x !== 'object') return; if (x.f === 'all' || x.f === 'some') bound.add(x.v); for (const k of ['a', 'b']) if (x[k]) go(x[k]); }; go(inner);
      const captured = [...tnt.parseTerm(t) && t.matchAll(/[a-e]/g)].some((m) => bound.has(m[0]));
      return (specify([f, t]).length > 0) === captured || `${f} with ${t}`;
    });
    if (!r.ok) return r;
    return checkDerivation(CAPTURE, { known: [CAPTURE[0].f] }).length ? { ok: true, cases: r.cases + NET_LINES.length + 1 } : { ok: false, cases: r.cases, fault: 'capture accepted' };
  }),
  'tnt.eqrules': P('both derivations pass (7 and 14 lines), every closed line has equal sides; symmetry, transitivity, add S and drop S keep 100 true equations true', () => {
    if (checkDerivation(ONE_PLUS).length || checkDerivation(ONE_TIMES_ONE).length || ONE_TIMES_ONE.length !== 14) return { ok: false, cases: 2, fault: 'a derivation fails' };
    const lines = every(ALL_LINES, (l) => { const s = sides(l.f); return !s || s[0] === s[1] || `${l.f} unequal`; });
    if (!lines.ok) return lines;
    const eqs = upto(9).flatMap((a) => upto(9).map((b) => ({ a, b }))).slice(0, 100);
    const r = every(eqs, ({ a, b }) => {
      const e = `(${tnt.numeral(a)}+${tnt.numeral(b)})=${tnt.numeral(a + b)}`; const x = tnt.parse(e); const L2 = tnt.show(x.a); const R = tnt.show(x.b);
      const outs = [`${R}=${L2}`, `S${L2}=S${R}`];
      const viaRules = [[{ f: e, by: 'theorem' }, { f: outs[0], by: 'symmetry', from: [1] }], [{ f: e, by: 'theorem' }, { f: outs[1], by: 'add S', from: [1] }, { f: e, by: 'drop S', from: [2] }]];
      if (viaRules.some((d) => checkDerivation(d, { known: [e] }).length)) return 'a rule refused a true line';
      return outs.every((o) => holds(o)) || 'a rule made a false line';
    });
    return r.ok ? { ok: true, cases: lines.cases + r.cases } : r;
  }),
  'tnt.fences': P('the three-line shortcut is refused at its symmetry line; the six-line route passes and ends in 0=0; the capture is refused guarded, accepted unguarded, and its end is false for b to 50', () => {
    const s = checkDerivation(SHORTCUT); const r = checkDerivation(ROUTE);
    const g = checkDerivation(DISASTER, { known: ['∀a:a=a'] }); const u = checkDerivation(DISASTER, { known: ['∀a:a=a'], guarded: false });
    const cases = SHORTCUT.length + ROUTE.length + 2 * DISASTER.length + 51;
    if (!s.length || !s[0].startsWith('line 2')) return { ok: false, cases, fault: 'shortcut passed' };
    if (r.length || ROUTE.at(-1).f !== '0=0') return { ok: false, cases, fault: 'route refused' };
    if (refusedLines(g).join() !== '5' || u.length) return { ok: false, cases, fault: `capture: ${g} / ${u}` };
    return upto(50).every((b) => b !== b + 1) && !holds('∃b:b=Sb', {}, { base: 50 }) ? { ok: true, cases } : { ok: false, cases, fault: 'true' };
  }, { cases: 3 + 6 + 10 + 51, domain: 'every line of the shortcut, the route and the capture (guarded and not), and b = 0..50' }),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { net, wheels, dam } });
