/**
 * Episode 8, deep dive 8: "The long proof and the thin rope" (plan s3.dv6; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the rope: our own 68-line derivation that addition commutes hangs as an iron chain in two spans, one link
 * per line, its cadences (the lemma, the base, the step, the end) in gold; a brass ratchet lists the theorems of two toy
 * systems, one complete (every question answered) and one not (the watcher waits); and the gorge shows why a thin rope
 * of simple reasoning, enough for MIU's tally of I's, cannot hold TNT's consistency.
 */
import { tnt, miu } from '../../core/geb/index.js';
import { checkDerivation, COMMUTE, CADENCES } from '../../core/geb/tnt-derive.js';
import { sceneOf } from './ep08-play.js';
import { BANKS, BANK } from './ep08-forms.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, legs, foot } from './ep08-stand-c.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
const N = tnt.numeral;

// ---- the long derivation --------------------------------------------------------------------------------------------
export const FAULTS = checkDerivation(COMMUTE);
/** Two slips planted in a copy (a wrong axiom, a wrong line reference): the checker must find both. */
export function planted() {
  const d = COMMUTE.map((l) => ({ ...l }));
  d[19] = { ...d[19], f: '∀a:(0+a)=a' };        // line 20 calls a theorem an axiom
  d[22] = { ...d[22], from: [18, 22] };          // line 23 points at the wrong line
  return d;
}
const PIER = Object.freeze([-4.7, 0, 4.7]); const TOP = 0.75; const SAG = 1.15;
/** Where line k (1..68) hangs: lines 1..42 in the left span, 43..68 in the right. */
export function linkAt(k) {
  const left = k <= CADENCES.lemma; const n = left ? CADENCES.lemma : COMMUTE.length - CADENCES.lemma; const j = left ? k - 1 : k - CADENCES.lemma - 1;
  const u = (j + 0.5) / n; const x0 = left ? PIER[0] + 0.3 : PIER[1] + 0.3; const x1 = left ? PIER[1] - 0.3 : PIER[2] - 0.3;
  return [x0 + (x1 - x0) * u, TOP - SAG * 4 * u * (1 - u), 0];
}
const linkPath = (k) => { const c = linkAt(k); const r = 0.055; return upto(12).map((j) => { const a = (j / 12) * 6.2832; return k % 2 ? [c[0] + r * 1.4 * Math.cos(a), c[1], c[2] + r * Math.sin(a)] : [c[0] + r * 1.4 * Math.cos(a), c[1] + r * Math.sin(a), c[2]]; }); };
const GOLD = Object.values(CADENCES);

// ---- the mill: two toy systems -----------------------------------------------------------------------------------------
const MAXA = 3; const MAXC = 7;
/** Theorems of a toy arithmetic of sums, in the order a breadth-first mill turns them out. complete: with its negation rules. */
export function mill(complete) {
  const out = []; const seen = new Set(); let frontier = [];
  const add = (s) => { if (!seen.has(s)) { seen.add(s); out.push(s); frontier.push(s); } };
  for (let a = 0; a <= MAXA; a += 1) { add(`(${N(a)}+0)=${N(a)}`); if (complete) for (let m = 0; m <= MAXC; m += 1) if (m !== a) add(`~(${N(a)}+0)=${N(m)}`); }
  while (frontier.length) {
    const now = frontier; frontier = [];
    for (const s of now) {
      const m = /^(~?)\((S*0)\+(S*0)\)=(S*0)$/.exec(s); const [, neg, a, b, c] = m;
      if (tnt.numberOf(b) >= MAXA) continue;
      if (tnt.numberOf(c) < MAXC) add(`${neg}(${a}+S${b})=S${c}`);
      if (complete) add(`~(${a}+S${b})=0`);
    }
  }
  return out;
}
export const QUESTIONS = Object.freeze(upto(39).map((k) => `(${N(k % 4)}+${N((k >> 2) % 4)})=${N((k * 7) % 8)}`));
/** How many theorems the watcher must see before x or ~x turns up (null: never, in the whole list). */
export const waitFor = (list, x) => { const i = list.findIndex((s) => s === x || s === `~${x}`); return i < 0 ? null : i + 1; };
/** A counting system: axiom 0, rule "put S in front"; the derived rule puts two at once. Steps to reach S^n 0. */
export const steps = (n, derived) => (derived ? Math.ceil(n / 2) : n);

// ---- the gorge --------------------------------------------------------------------------------------------------------
export const PROP_RULES = Object.freeze(['joining', 'separation', 'double tilde', 'fantasy', 'carry-over', 'detachment', 'contrapositive', 'De Morgan', 'switcheroo']);
export const TNT_RULES = Object.freeze([...PROP_RULES, 'specification', 'generalization', 'interchange', 'existence', 'symmetry', 'transitivity', 'add S', 'drop S', 'induction']);
export const miuTheorems = () => miu.layers('MI', 9, { maxLength: 9 }).flat();

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({chain: [[0,[-0.03,1.41,-0.11],11.2], [6.2,[0,0.35,0],10.4]],mill: [[0,[0.05,1.94,-0.05],10.4], [4.4,[0.2,0.5,0],8.6], [16.6,[0.5,1.0,0],6.0]],gorge: [[0,[0.01,1.65,-0.14],10.6], [6.4,[-0.03,0.22,-0.02],10.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d8',
  title: 'The long proof and the thin rope',
  scenes: [
    sceneOf('rope', [
      { at: 0.4, say: 'Can TNT prove every truth? Can it be shown consistent?' },
      { at: 6.0, say: 'First, how far TNT already reaches: a long proof.' },
      { at: 11.6, say: 'Then what completeness would buy, and what the thin rope can hold.' },
      { at: 17.0, say: 'Across the gap, one line at a time.' },
    ]),
    {
      id: 'chain', dur: 42, title: 'Sixty-eight links',
      beats: [
        { at: 0.4, say: `Addition commutes: ∀d:∀c:(c+d)=(d+c), in ${COMMUTE.length} checked lines.` },
        { at: 5.4, say: `Line ${CADENCES.zero} borrows ∀a:(0+a)=a, proved by induction before.` },
        { at: 10.6, say: `Line ${CADENCES.lemma}: an S slips across a sum. A cadence in a related key.` },
        { at: 16.0, say: 'The second span: its base says 0 commutes with every c.' },
        { at: 21.4, say: `Line ${CADENCES.step}: if d commutes with all, so does Sd. Tension at its height.` },
        { at: 26.6, say: 'One induction more, and the end is inevitable: resolution.' },
        { at: 31.6, say: 'Two slips planted in a copy, a false axiom and a wrong line: caught.' },
        { at: 36.6, say: 'TNT keeps no goals or cadences; the phrasing is ours.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 1.0, 0, 0.0, 11.2) }, { at: 42, ...FRONT(10.4, 1.2, 0.3, 0.0, 11.2) }],
      shots: [{ at: 0.4, key: 'dv:d8:chain', dur: 3.4, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'mill', dur: 36, title: 'The mill and the watcher',
      beats: [
        { at: 0.4, say: 'TNT has reached critical mass: number theory\'s theorems fit inside it.' },
        { at: 5.4, say: 'Associativity, products, Euclid\'s primes: each a longer climb, none out of reach.' },
        { at: 10.6, say: 'If TNT were complete, a mill could settle all of number theory.' },
        { at: 15.8, say: 'Translate the question, list the theorems, wait for x or ~x.' },
        { at: 21.0, say: 'A small complete system answers all forty of its questions so.' },
        { at: 26.2, say: 'An incomplete one leaves the watcher waiting, card in hand.' },
        { at: 31.2, say: 'Derived rules speed the mill; they never add a theorem.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.6, 10.4) }, { at: 36, ...FRONT(9.6, 1.1, 0.3, 0.6, 10.4) }],
      shots: [{ at: 0.4, key: 'dv:d8:mill', dur: 3.4, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'gorge', dur: 38, title: 'The thin rope',
      beats: [
        { at: 0.4, say: 'The propositional calculus looked plainly consistent: few rules, nothing hidden.' },
        { at: 5.6, say: 'TNT has twice the rules, and our idea of number might waver.' },
        { at: 10.8, say: 'Prove consistency with all of TNT\'s reasoning? That would be circular.' },
        { at: 16.0, say: 'Hilbert hoped for a thin line: finitistic, simple reasoning.', concept: 'finitistic reasoning' },
        { at: 21.2, say: 'MIU was like that: I\'s counted in threes settle that MU never comes.' },
        { at: 26.4, say: 'Gödel showed TNT\'s consistency needs a rope as strong as TNT.' },
        { at: 32.0, say: 'Stronger systems can still prove it, and that still counts.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 1.2, 0, 0.3, 10.6) }, { at: 38, ...FRONT(10.2, 1.4, 0.3, 0.3, 10.6) }],
      shots: [{ at: 0.4, key: 'dv:d8:gorge', dur: 3.4, stagger: 0.5, lift: 0.8 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const chain = {
  props() {
    const out = PIER.map((x, j) => ({ id: `chain-span-pier${j}`, kind: 'slab', material: 'stone', ch: 1, pos: [x, -0.4, -0.1], size: [0.55, 2.3, 0.7], g: 220 }));
    out.push(...out.flatMap((p, j) => foot(`chain-foot-${j}`, p)));
    const links = upto(COMMUTE.length, 1).filter((k) => !GOLD.includes(k));
    out.push({ id: 'chain-span-linksL', kind: 'tubes', material: 'iron', ch: 1, paths: links.filter((k) => k <= CADENCES.lemma).map(linkPath), thick: 0.018, g: 1300 });
    out.push({ id: 'chain-span-linksR', kind: 'tubes', material: 'iron', ch: 2, paths: links.filter((k) => k > CADENCES.lemma).map(linkPath), thick: 0.018, g: 800, on: 15.6 });
    out.push({ id: 'chain-span-goldL', kind: 'tubes', material: 'brass', ch: 1, paths: GOLD.filter((k) => k <= CADENCES.lemma).map(linkPath), thick: 0.028, g: 120 });
    out.push({ id: 'chain-span-goldR', kind: 'tubes', material: 'brass', ch: 2, paths: GOLD.filter((k) => k > CADENCES.lemma).map(linkPath), thick: 0.028, g: 180, on: 15.6 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    const at = { zero: 5.6, lemma: 10.8, base: 16.2, step: 21.6, end: 26.8 };
    for (const [name, k] of Object.entries(CADENCES)) {
      const p = linkAt(k); const above = name === 'lemma' || name === 'end';
      L(`k${name}`, `${k}  ${COMMUTE[k - 1].f}`, [p[0], p[1] + (above ? 0.75 : -0.45) + (name === 'step' ? -1.0 : 0), 0.2], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, at[name], at[name] + 0.6, end, scene.dur) });
    }
    L('ok', FAULTS.length ? `${FAULTS.length} faults` : `${COMMUTE.length} lines, each follows by its rule`, [0, 2.2, 0], { size: 'sm', tone: FAULTS.length ? 'ember' : 'gold', alpha: fade(local, 1.2, 1.8, end, scene.dur) });
    const slips = checkDerivation(planted());
    slips.filter((f) => /^line (20|23)\b/.test(f)).forEach((f, j) => L(`slip${j}`, `✗ ${f}`, [0, -1.45 - j * 0.5, 0.4], { size: 'xs', tone: 'ember', alpha: fade(local, 32.0 + j * 0.6, 32.6 + j * 0.6, end, scene.dur) }));
    L('aabb', 'two spans, two inductions: a piece in two halves', [0, 2.75, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 26.8, 27.4, 31.4, 31.8) });
  },
};

const GEAR = Object.freeze([-3.3, 0.7, 0]); const SLIPS = 7;
const T1 = mill(true); const T2 = mill(false);
const slipX = (j, local) => -1.9 + ((j + local * 0.35) % SLIPS) * 0.95;
const millP = {
  props(local) {
    const out = [
      { id: 'wheel', kind: 'gear', material: 'brass', ch: 1, pos: GEAR, radius: 1.05, teeth: 14, thick: 0.3, angle: -local * 0.55, g: 700 },
      rod('mill-axle-wheel', [GEAR[0], GEAR[1], -0.182], { ch: 1 }),
      { id: 'belt', kind: 'bar', material: 'root', ch: 1, a: [-2.3, -0.55, 0], b: [4.9, -0.55, 0], thick: 0.06, g: 300 },
      rod('mill-belt-legL', [-2.15, -0.61, 0], { ch: 1 }), rod('mill-belt-legR', [4.75, -0.61, 0], { ch: 1 }),
      { id: 'cardX', kind: 'slab', material: 'iron', ch: 2, pos: [2.3, 2.3, -0.1], size: [2.0, 0.6, 0.1], g: 150 },
      { id: 'cardN', kind: 'slab', material: 'iron', ch: 2, pos: [2.3, 1.5, -0.1], size: [2.0, 0.6, 0.1], g: 150 },
      ...legs('mill-cards', { id: 'cardX', kind: 'slab', ch: 2, pos: [2.3, 2.3, -0.1], size: [2.0, 0.6, 0.1] }, { back: true, spread: 0.4 }),
      { id: 'tx', kind: 'text', text: QUESTIONS[5], pos: [2.3, 2.3, 0.06], height: 0.24, material: 'gold', ch: 3 },
      { id: 'tn', kind: 'text', text: `~${QUESTIONS[5]}`, pos: [2.3, 1.5, 0.06], height: 0.24, material: 'gold', ch: 3 },
    ];
    for (let j = 0; j < SLIPS; j += 1) out.push({ id: `slip${j}`, kind: 'slab', material: 'chalk', ch: 2, pos: [slipX(j, local), -0.25, 0], size: [0.82, 0.42, 0.06], g: 50 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    for (let j = 0; j < SLIPS; j += 1) { const k = Math.floor(local * 0.35 + j) % T1.length; L(`s${j}`, T1[(k * 3 + j) % T1.length], [slipX(j, local), -0.25, 0.2], { lang: 'zxx', size: 'xs', tone: 'dim', alpha: fade(local, 4.0, 4.6, end, scene.dur) }); }
    ['1  translate X into a string x', '2  complete: x or ~x is a theorem', '3  turn out the theorems in order', '4  wait for x or ~x'].forEach((s, j) => L(`arg${j}`, s, [-0.6, 3.25 - j * 0.45, 0], { size: 'xs', tone: j === 1 ? 'gold' : 'light', alpha: fade(local, 15.8 + j * 0.6, 16.4 + j * 0.6, end, scene.dur) }));
    const waits = QUESTIONS.map((q) => waitFor(T1, q)); const answered = waits.filter((w) => w !== null).length;
    L('t1', `complete toy: ${answered} of ${QUESTIONS.length} answered, none waits past ${Math.max(...waits)} theorems`, [-0.3, 0.95, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 21.4, 22.0, end, scene.dur) });
    const left = QUESTIONS.filter((q) => waitFor(T2, q) === null).length;
    L('t2', `without its negation rules: ${left} questions wait forever (all ${T2.length} theorems listed)`, [-0.3, -1.55, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 26.4, 27.0, end, scene.dur) });
    L('d', `derived rule: S⁴⁰0 in ${steps(40, true)} steps, not ${steps(40, false)}; same theorems`, [1.2, -1.0, 0.3], { size: 'xs', tone: 'light', alpha: fade(local, 31.4, 32.0, end, scene.dur) });
    L('mass', 'every theorem of a number theory text, in principle', [-0.6, 0.95, 0.6], { fixed: true, size: 'xs', tone: 'dim', alpha: fade(local, 1.0, 1.6, 10.2, 10.6) });
  },
};

const SNAP = [26.6, 28.4];
function thread(local) {
  const a = [BANKS[0][0] + BANK[0] / 2, 1.3, 0]; const b = [BANKS[1][0] - BANK[0] / 2, 1.3, 0];
  const s = Math.min(1, Math.max(0, (local - SNAP[0]) / (SNAP[1] - SNAP[0])));
  if (s <= 0) return [upto(16).map((k) => { const u = k / 16; return [a[0] + (b[0] - a[0]) * u, a[1] - 0.3 * 4 * u * (1 - u), 0]; })];
  const half = (p, dir) => upto(8).map((k) => { const u = k / 8; return [p[0] + dir * u * ((b[0] - a[0]) / 2) * (1 - 0.85 * s), p[1] - u * 2.0 * s - 0.15 * u * (1 - s), 0]; });
  return [half(a, 1), half(b, -1)];
}
const gorge = {
  props(local) {
    const out = BANKS.map((c, k) => ({ id: `gorge-rock-bank${k}`, kind: 'slab', material: 'stone', ch: 1, pos: c, size: BANK, g: 500 }));
    out.push(...out.flatMap((p, k) => foot(`gorge-foot-${k}`, p)));
    out.push({ id: 'thread', kind: 'tubes', material: 'thread', ch: 2, paths: thread(local), thick: 0.025, g: 300 });
    // the thin line is tied to a short iron stake on each bank's top
    out.push(...BANKS.map((c, k) => rod(`gorge-stake-${k}`, [c[0] + (k ? -1 : 1) * (BANK[0] / 2 - 0.05), 1.32, 0], { ch: 2 }, { floorY: c[1] + BANK[1] / 2 })));
    const a = BANKS[0][0] + BANK[0] / 2; const b = BANKS[1][0] - BANK[0] / 2;
    out.push({ id: 'gorge-rock-cable', kind: 'tubes', material: 'iron', ch: 1, paths: [upto(16).map((k) => { const u = k / 16; return [a + (b - a) * u, 0.2 - 0.4 * 4 * u * (1 - u), 0]; })], thick: 0.11, g: 400 });
    out.push({ id: 'plank', kind: 'tubes', material: 'wood', ch: 1, paths: upto(6).map((j) => [[-0.9 + j * 0.3, -1.05, 1.4], [-0.9 + j * 0.3, -1.05, 1.9]]), thick: 0.05, g: 220 });
    out.push(...legs('gorge-plank', out.at(-1), { spread: 0.45 }));
    const I = 7; out.push({ id: 'gorge-tally-wood', kind: 'bar', material: 'wood', ch: 2, a: [-1.3, 2.4, 0], b: [1.3, 2.4, 0], thick: 0.09, g: 160 });
    out.push(...legs('gorge-tally', out.at(-1), { spread: 0.42, back: true, z: -0.135 }));
    out.push({ id: 'gorge-tally-notch', kind: 'tubes', material: 'iron', ch: 2, paths: upto(I - 1).map((j) => { const x = -1.0 + j * 0.3 + Math.floor(j / 3) * 0.12; return [[x, 2.22, 0.06], [x, 2.58, 0.06]]; }), thick: 0.02, g: 140 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('prop', `propositional calculus: ${PROP_RULES.length} rules`, [0, -1.5, 1.6], { size: 'xs', tone: 'light', alpha: fade(local, 1.0, 1.6, end, scene.dur) });
    L('tnt', `TNT: ${TNT_RULES.length} rules and 5 axioms`, [0, -0.55, 0.3], { size: 'xs', tone: 'gold', alpha: fade(local, 5.8, 6.4, end, scene.dur) });
    L('circ', 'a cable as strong as TNT: circular', [0, 0.65, 0.3], { size: 'xs', tone: 'ember', alpha: fade(local, 11.0, 11.6, end, scene.dur) });
    L('fin', 'finitistic: finite strings, finite checks', [0, 1.75, 0.3], { size: 'xs', tone: 'light', alpha: fade(local, 16.2, 16.8, 26.4, 26.8) });
    const th = miuTheorems(); const bad = th.filter((s) => miu.countI(s) % 3 === 0);
    L('miu', `I's mod 3: never 0 in ${th.length} MIU theorems; MU needs 0`, [0, 2.95, 0], { size: 'xs', tone: bad.length ? 'ember' : 'gold', alpha: fade(local, 21.6, 22.2, end, scene.dur) });
    L('snap', 'Gödel: the thin line cannot hold', [0, 1.75, 0.3], { size: 'sm', tone: 'ember', alpha: fade(local, 27.6, 28.2, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Hilbert\'s program, Gödel\'s incompleteness theorems and Typographical Number Theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hilbert%27s_program',
  note: 'A deep dive of episode 8. Captions are original. The 68-line derivation is our own, in the chapter\'s plan, checked line by line; the two toy systems are ours; that consistency needs a system as strong as TNT is Gödel\'s theorem, stated, not computed.',
});
export const CAST = Object.freeze([
  C('a long derivation', 'chain', 'iron', 'chain', 'each line follows from earlier ones by a rule, and the whole hangs from the axioms', 'one link hooked through the last, link after link, two spans between three piers', 'tnt.long',
    'a chain is as weak as its worst link; a derivation with one bad line is no derivation at all'),
  C('the cadences of a long proof', 'chain', 'brass', 'chain', 'the lemma, the base, the step and the end are the lines where a phrase of the proof resolves', 'brass links set into the iron chain where each span begins to close', 'tnt.long',
    'the brass is our marking; in TNT every line is the same kind of link, none special'),
  C('listing theorems in order', 'ratchet', 'brass', 'mill', 'a mill that turns out every theorem in turn decides a question only if x or ~x must come', 'a wheel that clicks forward one tooth per theorem and never back', 'tnt.mill',
    'a ratchet turns forever without saying when to stop; completeness is what makes the wait finite'),
  C('a weak proof of a strong fact', 'tally stick', 'wood', 'gorge', 'counting I\'s in threes shows MU is no theorem of MIU, by reasoning far weaker than the system', 'a stick with notches grouped in threes, enough to span a small gap', 'tnt.miu',
    'for MIU the stick suffices; for TNT Gödel shows no tool weaker than TNT can carry its consistency'),
]);
export const PROOFS = Object.freeze({
  'tnt.long': P('every one of the 68 lines of the commutativity derivation follows by its rule; the two planted slips are each refused at their line', () => {
    if (FAULTS.length) return { ok: false, cases: COMMUTE.length, fault: FAULTS[0] };
    const slips = checkDerivation(planted());
    const at = slips.map((f) => Number(/line (\d+)/.exec(f)[1]));
    return at.includes(20) && at.includes(23) ? { ok: true, cases: COMMUTE.length + 2 } : { ok: false, cases: COMMUTE.length, fault: `slips at ${at}` };
  }),
  'tnt.mill': P('the complete toy decides all 40 questions (x or ~x turns up) and every theorem it lists is true; without negation rules the false ones never come; a derived rule shortens 20 derivations, adds no theorem', () => {
    const truth = (s) => { const neg = s.startsWith('~'); const x = tnt.parse(neg ? s.slice(1) : s); const t = tnt.value(tnt.show(x.a)) === tnt.value(tnt.show(x.b)); return neg ? !t : t; };
    const r = every(QUESTIONS, (q) => { const w = waitFor(T1, q); if (w === null) return 'undecided'; return truth(T1[w - 1]) || 'a false theorem'; });
    if (!r.ok) return r;
    if (!T1.every(truth) || !T2.every(truth)) return { ok: false, cases: r.cases, fault: 'unsound mill' };
    const r2 = every(QUESTIONS, (q) => ((waitFor(T2, q) === null) === !truth(q)) || 'T2 decides a false one');
    if (!r2.ok) return r2;
    const r3 = every(upto(20, 1), (n) => (steps(n, true) < steps(n, false) || n === 1) || 'not shorter');
    return r3.ok ? { ok: true, cases: r.cases + r2.cases + r3.cases } : r3;
  }),
  'tnt.miu': P('in every MIU theorem reached within eight steps (length 9 or less) the number of I is not a multiple of 3, so MU never comes', () => every(miuTheorems(), (s) => (miu.countI(s) % 3 !== 0 && s !== 'MU') || 'a multiple of three')),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { chain, mill: millP, gorge } });
