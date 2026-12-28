/**
 * Episode 9, deep dive 10: "When the levels leak" (plan s3.dv18; chapter X, sections G to I, docs/rebuild/geb-study/
 * phase3/ch10.md). The plan branches it from deep dive 1's chunks scene; it is hosted on episode 9's own chunks scene.
 *   mains   a division by zero reported on three levels (an address, an instruction, an expression); a machine without
 *           multiplication emulating one that has it, over 30 inputs; a round-robin operating system sharing one
 *           processor among users, its lamps lit by the computed schedule.
 *   delta   rigid against rubbery translators: 40 misprinted lines read with 0, 2 and 6 correction rules, the readings
 *           counted, ambiguity growing with generosity; the same 20 functions written in a loop language and an array
 *           language agree: higher levels add reach, not power.
 *   screen  level confusion: a puppet talks on while a stagehand's status line overwrites its words; two different
 *           histories leave the very same screen, so the screen cannot say who wrote what; twenty things sorted by the
 *           author's test, "could it be sent over a telephone line?", with the cases that blur it.
 * Every machine, translator and screen here is our own model, computed.
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { stood, legs, rod, bar, floated } from './ep09-stand-f.js';
import { phonedPlay } from './ep07-stand.js';

export const ANCHORS = Object.freeze({
  domain: 'Pipes, sluices and a stage',
  anchors: Object.freeze([
    Object.freeze({ noun: 'labyrinth', shares: 'passages below the street, seen only when one bursts' }),
    Object.freeze({ noun: 'circuit', shares: 'one current switched in turn among many lamps' }),
    Object.freeze({ noun: 'delta', shares: 'channels that make some places easy to reach' }),
    Object.freeze({ noun: 'pebble', shares: 'one small stone that dams everything downstream' }),
    Object.freeze({ noun: 'shadow puppet', shares: 'shapes on one screen, whoever casts them' }),
    Object.freeze({ noun: 'telephone', shares: 'a wire that carries the score, never the piano' }),
  ]),
});

// ---- mains: one fault, three reports; emulation; round robin -------------------------------------------------------------------
export const EXPR = '(A+B)/Z';
export const CODE = Object.freeze(['LOAD A', 'ADD B', 'DIV Z', 'STORE R', 'HALT']);
const ORIGIN = 0x2a40;
/** Runs the compiled expression; a division by zero is caught and told at every level. */
export function evaluate(env) {
  let acc = 0;
  for (let pc = 0; pc < CODE.length; pc += 1) {
    const [op, v] = CODE[pc].split(' ');
    if (op === 'LOAD') acc = env[v]; if (op === 'ADD') acc += env[v]; if (op === 'STORE') return { value: acc };
    if (op === 'DIV') { if (env[v] === 0) return { fault: { address: (ORIGIN + pc).toString(2).padStart(16, '0'), instruction: CODE[pc], expression: EXPR } }; acc = Math.trunc(acc / env[v]); }
  }
  return { value: acc };
}
const FAULT = evaluate({ A: 3, B: 4, Z: 0 }).fault;
/** Machine one multiplies in one instruction; machine two has only ADD and DEC, and a microprogram emulates MUL. */
export const mulNative = (a, b) => a * b;
export function mulEmulated(a, b) { let acc = 0; let n = b; let steps = 0; while (n > 0) { acc += a; n -= 1; steps += 2; } return { value: acc, steps }; }
export const EMU = Object.freeze(Array.from({ length: 30 }, (_, k) => { const r = seeded(k + 600); return [Math.floor(r() * 40), Math.floor(r() * 12)]; }));
/** Round robin: each user's job runs at most QUANTUM ticks before the processor passes on. */
export const QUANTUM = 2;
export function roundRobin(jobs) {
  const left = [...jobs]; const trace = []; let i = 0; let guard = 0;
  while (left.some((x) => x > 0) && guard < 1000) { guard += 1; if (left[i] > 0) { const run = Math.min(QUANTUM, left[i]); for (let k = 0; k < run; k += 1) trace.push(i); left[i] -= run; } i = (i + 1) % jobs.length; }
  return trace;
}
export const USERS = Object.freeze([5, 3, 6, 2]);
const TRACE = roundRobin(USERS);
export const JOBSETS = Object.freeze(Array.from({ length: 20 }, (_, k) => { const r = seeded(k + 700); return Array.from({ length: 2 + (k % 4) }, () => 1 + Math.floor(r() * 7)); }));

// ---- delta: rigid and rubbery translators ----------------------------------------------------------------------------------------
export const NAMES = Object.freeze(['INSIGHT', 'INSIDE', 'INSERT', 'INVERT', 'INSIST', 'ONSET', 'SIGHT', 'INSIGNIA']);
const swaps = (w) => Array.from({ length: w.length - 1 }, (_, i) => w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
const drops = (w) => Array.from({ length: w.length }, (_, i) => w.slice(0, i) + w.slice(i + 1));
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const adds = (w) => Array.from({ length: w.length + 1 }, (_, i) => [...ABC].map((c) => w.slice(0, i) + c + w.slice(i))).flat();
const subs = (w) => Array.from({ length: w.length }, (_, i) => [...ABC].map((c) => w.slice(0, i) + c + w.slice(i + 1))).flat();
const undouble = (w) => Array.from({ length: w.length - 1 }, (_, i) => (w[i] === w[i + 1] ? w.slice(0, i) + w.slice(i + 1) : null)).filter(Boolean);
/** Correction rules, in order of generosity: the first two (swap, drop), then four more (add, change, undouble, case). */
export const RULES = Object.freeze([swaps, drops, adds, subs, undouble, (w) => [w.toUpperCase()]]);
/** All names a written word could stand for under the first k rules (the word itself first). */
export function readings(word, k) {
  if (NAMES.includes(word)) return [word];
  const out = new Set(); for (const rule of RULES.slice(0, k)) for (const c of rule(word)) if (NAMES.includes(c)) out.add(c);
  return [...out];
}
/** Forty misprints of the names, each by one seeded slip. */
export const MISPRINTS = Object.freeze(Array.from({ length: 40 }, (_, k) => {
  const r = seeded(k + 800); const w = NAMES[k % NAMES.length]; const i = Math.floor(r() * (w.length - 1)); const kind = k % 4;
  if (kind === 0) return w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2);
  if (kind === 1) return w.slice(0, i) + w.slice(i + 1);
  if (kind === 2) return w.slice(0, i) + ABC[Math.floor(r() * 26)] + w.slice(i + 1);
  return w.slice(0, i) + w[i] + w.slice(i);
}));
export const tally = (k) => { const rs = MISPRINTS.map((m) => readings(m, k).length); return { refused: rs.filter((n) => n === 0).length, one: rs.filter((n) => n === 1).length, many: rs.filter((n) => n > 1).length }; };
export const TALLY = Object.freeze([0, 2, 6].map((k) => Object.freeze({ k, ...tally(k) })));
/** The same twenty functions in two languages: a loop language and an array language. */
export const loopLang = (k, n) => { let s = 0; for (let i = 1; i <= n; i += 1) s += (i * k) % 7; return s; };
export const arrayLang = (k, n) => Array.from({ length: n }, (_, i) => ((i + 1) * k) % 7).reduce((a, b) => a + b, 0);

// ---- screen: two writers, one screen; the telephone test ------------------------------------------------------------------------
export const PUPPET = 'THE BOOKIES ARE AFTER ME, I TELL YOU';
export const STATUS = 'USERS 14';
/** History one: the puppet writes its line, then the system writes its status over part of it. */
export function historyOne(at) { const s = [...PUPPET]; [...STATUS].forEach((c, j) => { if (at + j < s.length) s[at + j] = c; }); return s.join(''); }
/** History two: the system writes first, then the puppet writes only where the screen is still blank. */
export function historyTwo(at) { const s = Array(PUPPET.length).fill(null); [...STATUS].forEach((c, j) => { if (at + j < s.length) s[at + j] = c; }); return s.map((c, i) => c ?? PUPPET[i]).join(''); }
export const OVERWRITE = 18;
/** Twenty things, and whether each could be sent over a telephone line. Three blur the line. */
export const THINGS = Object.freeze([
  ['a piano', false], ['its printed music', true], ['a telephone set', false], ['a telephone number', true], ['a printer', false], ['a typeface design', true],
  ['a program', true], ['a processor', false], ['a novel\'s text', true], ['a book\'s paper', false], ['a recipe', true], ['a cake', false],
  ['a chess game\'s moves', true], ['a chessboard', false], ['a photograph\'s pixels', true], ['a camera', false], ['a neuron', false], ['a melody', true],
  ['microcode', true, 'blurs'], ['an FPGA bitstream', true, 'blurs'],
].map(([name, wire, note]) => Object.freeze({ name, wire, note: note ?? null })));
/** The test, run on a description of each thing: sendable when it is a finite string of symbols, not matter. */
const NATURE = Object.freeze({ 'a piano': 'matter', 'its printed music': 'symbols', 'a telephone set': 'matter', 'a telephone number': 'symbols', 'a printer': 'matter', 'a typeface design': 'symbols', 'a program': 'symbols', 'a processor': 'matter', 'a novel\'s text': 'symbols', 'a book\'s paper': 'matter', 'a recipe': 'symbols', 'a cake': 'matter', 'a chess game\'s moves': 'symbols', 'a chessboard': 'matter', 'a photograph\'s pixels': 'symbols', 'a camera': 'matter', 'a neuron': 'matter', 'a melody': 'symbols', microcode: 'symbols', 'an FPGA bitstream': 'symbols' });
export const sendable = (t) => NATURE[t.name] === 'symbols';

// ---- the pieces --------------------------------------------------------------------------------------------------------------------
const PIPE = Object.freeze([
  [[-4.6, -1.2, 0], [-1.0, -1.2, 0]], [[-1.0, -1.2, 0], [-1.0, 1.4, 0]], [[-1.0, -1.2, 0], [2.0, -1.2, 0]], [[2.0, -1.2, 0], [2.0, 0.4, 0]], [[2.0, -1.2, 0], [4.4, -1.2, 0]], [[-1.0, 1.4, 0], [-0.2, 1.4, 0]],
]);
const MICRO = Object.freeze(PIPE.map((p) => p.map(([x, y, z]) => [x, y + 0.02, z + 0.02])));
const SPRAY = (j) => { const r = seeded(j + 910); const a = Math.PI * (0.2 + 0.6 * r()); const d = 0.9 * Math.sqrt(r()); return [2.0 + d * Math.cos(a) * 0.8, 0.5 + d * Math.sin(a), (r() - 0.5) * 0.5]; };
const LAMP = (u) => [-3.4 + u * 1.0, 2.5, 0.2];
const TICK0 = 22.0; const TICK = 0.55;
const mainsSet = {
  layout: (local) => {
    const tick = Math.floor((local - TICK0) / TICK); const who = tick >= 0 && tick < TRACE.length ? TRACE[tick] : -1;
    return [
      ...tag([
        { id: 'pipes', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: PIPE, thick: 0.13, g: 500 },
        { id: 'tap', kind: 'bar', material: 'brass', channel: 2, a: [-0.2, 1.4, 0], b: [-0.2, 1.05, 0.0], thick: 0.06, g: 60 },
        { id: 'drop', kind: 'spheres', material: 'water', channel: 2, points: [[-0.2, 0.95 - ((local * 0.9) % 1) * 0.5, 0]], radius: 0.06, g: 30 },
        { id: 'street', kind: 'slab', material: 'stone', channel: 3, pos: [0, -2.0, -0.4], size: [10, 0.3, 1.4], g: 300 },
        { id: 'burst', kind: 'cloud', material: 'water', body: false, g: 300, points: SPRAY },
        ...plate('r1', `valve ${FAULT.address}`, [-2.35, 2.75, 0], { height: 0.22, w: 4.2 }),
        ...plate('r2', `instruction ${FAULT.instruction}`, [2.35, 2.75, 0], { height: 0.22, w: 4.2 }),
        ...plate('r3', `expression ${FAULT.expression}: Z is 0`, [0.4, 1.95, 0.3], { height: 0.26, alpha: fadeIn(local, 7.6, 8.4) }),
      ], 0),
      ...tag([
        { id: 'pipes2', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: PIPE, thick: 0.13, g: 500, alpha: 0.5 },
        { id: 'micro', kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: MICRO, thick: 0.04, g: 260 },
        ...plate('emu', `MUL emulated by ADD:\n${EMU.length} inputs, the same answers`, [2.4, 0.6, 0.5], { height: 0.22 }),
        { id: 'board', kind: 'slab', material: 'iron', channel: 3, pos: [-1.9, 2.5, 0], size: [4.4, 0.8, 0.2], g: 200 },
        ...USERS.map((_, u) => ({ id: `lamp${u}`, kind: 'spheres', material: 'glass', channel: 3, tint: who === u ? '#ffd36b' : '#3a4250', points: [LAMP(u)], radius: 0.2, g: 30 })),
        ...USERS.map((_, u) => words(`u${u}`, `user ${u + 1}`, [LAMP(u)[0], 1.95, 0.3], 0.16, 'gold')),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => {
    const tick = Math.floor((local - TICK0) / TICK);
    return [
      { id: 'one', text: 'one event, three reports', at: [0, -2.45, 0.4], tone: 'gold', alpha: window(local, 4.0, 4.8, 10.6, 11.2) },
      { id: 'gene', text: 'a mutation shows only at the top: in the phenotype', at: [0, -2.45, 0.4], tone: 'light', alpha: window(local, 11.4, 12.2, 15.6, 16.2) },
      { id: 'tick', text: `tick ${Math.max(1, Math.min(TRACE.length, tick + 1))} of ${TRACE.length}: ${QUANTUM} at most, then the next`, at: [-1.9, 3.15, 0.3], tone: 'light', alpha: window(local, TICK0, TICK0 + 0.5, 32.2, 32.8) },
    ];
  },
};

// delta of languages, seen from above
const FY = -1.2;
const at3 = ([x, z], y = FY + 0.03) => [x, y, z];
const CH = Object.freeze([[[-4.4, 0], [-2.0, -1.4], [1.0, -2.0], [4.0, -2.2]], [[-4.4, 0], [-2.0, -0.4], [1.0, -0.7], [4.0, -0.8]], [[-4.4, 0], [-2.0, 0.6], [1.0, 0.8], [4.0, 0.9]], [[-4.4, 0], [-2.0, 1.5], [1.0, 2.0], [4.0, 2.3]]]);
const bed = (j) => { const r = seeded(j + 950); return [-4.8 + r() * 9.6, FY, (r() - 0.5) * 5.4]; };
const ruleShown = (local) => (local < 12 ? 0 : local < 18 ? 2 : 6);
const deltaSet = {
  layout: (local) => {
    const k = ruleShown(local); const dammed = local > 4.5 && k === 0;
    return [
      ...tag([
        { id: 'bed', kind: 'cloud', material: 'sand', body: false, g: 2000, points: bed },
        ...CH.map((c, i) => ({ id: `ch${i}`, kind: 'band', material: 'glass', channel: 1, tint: '#6fb4e8', path: c.map((p) => at3(p)), width: 0.3, twist: 0, flat: true, g: 160, alpha: dammed && i === 1 ? 0.25 : 1 })),
        ...CH.map((c, i) => ({ id: `sl${i}`, kind: 'slab', material: 'iron', channel: 2, pos: at3(c[1], FY + 0.2), size: [0.15, 0.4, 0.5], g: 40 })),
        { id: 'pebble', kind: 'spheres', material: 'stone', channel: 3, points: [at3(CH[1][2], FY + 0.15)], radius: 0.22, g: 50 },
        words('typo', 'INSIHGT', [CH[1][2][0], FY + 0.62, CH[1][2][1]], 0.3, 'chalk'),
        ...TALLY.flatMap((t, i) => plate(`t${i}`, `${t.k} rules: ${t.refused} refused · ${t.one} one reading · ${t.many} several`, [0.6, FY + 1.3 - i * 0.55, -2.5], { height: 0.24, w: 7.6, alpha: local > [4.6, 12.4, 18.4][i] ? 1 : 0.25 })),
      ], 0, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'r', text: `INSIHGT, read with ${ruleShown(local)} rules: ${readings('INSIHGT', ruleShown(local)).join(' or ') || 'refused'}`, at: [1.0, FY + 1.0, 1.6], tone: 'gold', size: 'md', alpha: window(local, 4.6, 5.4, 23.0, 23.6) },
    { id: 'lang', text: '20 functions in a loop language and an array language: equal on every input', at: [0, FY + 0.6, 3.2], tone: 'light', alpha: end(24.0) },
  ],
};

// the shadow theatre
const SCREEN_Z = -0.2;
const horse = (j) => { const r = seeded(j + 990); const t = r(); const s = r(); const body = [[-1.2, 0.2], [0.6, 0.2], [1.0, 0.8], [1.4, 0.5], [0.8, 0.2], [0.6, -0.9], [0.3, 0.2], [-0.8, 0.2], [-1.0, -0.9]]; const k = Math.floor(t * (body.length - 1)); const u = t * (body.length - 1) - k; const p = body[k].map((v, d) => v + (body[k + 1][d] - v) * u); return [p[0] - 1.6 + (s - 0.5) * 0.12, p[1] + 0.6 + (r() - 0.5) * 0.12, SCREEN_Z + 0.05]; };
const hand = (local) => [-3.8 + 7.6 * fadeIn(local, 6.0, 9.0), 0.4, SCREEN_Z + 0.05];
const handShadow = (local) => (j) => { const r = seeded(j + 1010); const c = hand(local); const a = r() * 6.283; const d = 0.45 * Math.sqrt(r()); return [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a) * 1.3, c[2]]; };
const screenSet = {
  layout: (local) => [
    ...tag([
      { id: 'screen', kind: 'slab', material: 'chalk', channel: 2, pos: [0, 0.5, SCREEN_Z - 0.1], size: [9.0, 3.6, 0.06], g: 300 },
      { id: 'puppet', kind: 'cloud', material: 'shadow', body: false, g: 1800, points: horse },
      { id: 'handS', kind: 'cloud', material: 'shadow', body: false, g: 400, points: handShadow(8.0) },
      words('said', historyOne(OVERWRITE), [0, -1.65, 0.2], 0.26, 'gold'),
      
    ], 0),
    ...tag([
      ...plate('h1', `puppet, then system: ${historyOne(OVERWRITE).slice(14, 28)}`, [0, 2.3, 0], { height: 0.24, w: 7.6 }),
      ...plate('h2', `system, then puppet: ${historyTwo(OVERWRITE).slice(14, 28)}`, [0, 1.55, 0], { height: 0.24, w: 7.6 }),
      { id: 'wire', kind: 'tubes', material: 'brass', channel: 1, paths: [[[-2.88, -0.45, 0], [-1.0, -0.2, 0], [1.0, -0.2, 0], [4.2, -0.6, 0]]], thick: 0.025, g: 160 },
      { id: 'score', kind: 'slab', material: 'chalk', channel: 2, pos: [-2.55 + 5.95 * fadeIn(local, 22.0, 26.0), 0.1, 0.1], size: [0.6, 0.45, 0.04], g: 60 },
      { id: 'piano', kind: 'slab', material: 'iron', channel: 3, pos: [-3.6, -0.3, 0], size: [1.4, 0.7, 0.8], g: 140 },
      ...plate('test', `${THINGS.filter(sendable).length} of ${THINGS.length} things could go over a wire;\n${THINGS.filter((t) => t.note).length} of those blur the line`, [1.4, -1.55, 0], { height: 0.24 }),
    ], 1, Infinity),
  ],
  labels: (local, end) => [
    { id: 'ask', text: 'a spectator asks the puppet why it waved', at: [0, 2.65, 0.3], tone: 'ember', alpha: window(local, 9.6, 10.4, 15.2, 15.8) },
    { id: 'same', text: 'both histories leave the same screen: who wrote what is lost', at: [0, 0.75, 0.3], tone: 'gold', alpha: window(local, 17.8, 18.6, 21.6, 22.2) },
    { id: 'notes', text: 'microcode and FPGA bitstreams travel as data, yet remake hardware', at: [0, 3.0, 0.3], tone: 'light', alpha: end(27.0) },
  ],
};

// ---- screenplay ---------------------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
const ABOVE = (at, h = 8.2, x = 0.4, z = 5.8, sp = 12.0) => VIEW(at, [x, h, z], [x + 0.2, FY, 0.2], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({mains: [[0, [0.03, 1.73, -0.05], 10], [5.4, [0, 0.47, -0.03], 9.1], [17.9, [3.0, 0.4, 0.3], 6.0], [22.6, [-1.9, 1.5, 0.2], 4.4]], delta: [[0, [0.69, -0.38, -1.12], 12], [5.6, [0.52, -1.01, -0.49], 8.2]], screen: [[0, [0.03, 1.81, 0.01], 10], [6.2, [0, 0.13, -0.06], 8.45], [17, [0.02, 1.22, 0.02], 9.27], [22.4, [0.25, 0.23, 0.02], 8.4]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d10',
  title: 'When the levels leak',
  scenes: [
    {
      id: 'mains', dur: 34, title: 'Pipes below the tap',
      beats: [
        { at: 0.4, say: 'A running program can be told with or without its machine.' },
        { at: 4.6, say: 'Divide by zero: the halt is told at three levels at once.' },
        { at: 10.4, say: 'Faults are found low down and must be traced back up.' },
        { at: 15.4, say: 'Microcode is pipes inside the pipes: one machine can emulate another.' },
        { at: 21.8, say: 'The operating system shares one processor among many users, in turn.' },
        { at: 27.4, say: 'All these layers stay hidden, until the baggage does not arrive.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.4), V(14, 10.4, 0.6, 0, 0.4), V(34, 10.6, 0.6, 0, 0.5)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 15.2, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'delta', dur: 30, title: 'Rigid and rubbery',
      beats: [
        { at: 0.4, say: 'Compilers demand exact syntax; people talk with loose constraints.' },
        { at: 4.8, say: 'Misspell INSIGHT once, and a rigid compiler refuses it.' },
        { at: 10.0, say: 'A permitted slip is no longer a slip: it has joined the rules.' },
        { at: 14.6, say: 'More rules, more readings: some slips now mean several things.' },
        { at: 20.0, say: 'Even the translator\'s author may not foresee its reading.' },
        { at: 25.0, say: 'Higher languages add no power; they channel us toward ideas.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.5), ABOVE(3.0), ABOVE(30, 8.4, 0.6, 6.0)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'screen', dur: 32, title: 'Who is talking?',
      beats: [
        { at: 0.4, say: 'A puppet talks of horses and bookies, its words on the screen.' },
        { at: 5.4, say: 'The system writes its status over the puppet\'s words.' },
        { at: 10.4, say: 'Asking the puppet why is like asking why your blood cells dawdle.' },
        { at: 16.2, say: 'One screen, many levels: the screen keeps no record of who.' },
        { at: 21.6, say: 'Software is what can be sent down a wire: the score, not the piano.' },
        { at: 26.6, say: 'All flexibility bottoms out in rigid hardware, in brains as in machines.' },
      ],
      camera: [ABOVE(0, 8.4, 0.6, 6.0), V(3.0, 10.4, 0.6, 0, 0.5), V(16, 10.2, 0.6, 0, 0.5), V(32, 10.6, 0.5, 0, 0.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 16.0, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('one fault on three levels', 'labyrinth', 'iron', 'mains', 'a division by zero told as an address, an instruction and an expression', 'pipes under the street that show only when one bursts',
    'levels.leak-report', 'pipes are one physical flow; program levels are descriptions of one process'),
  part('the operating system', 'circuit', 'glass', 'mains', 'one processor shared in turn among users', 'a switchboard whose lamps light one at a time',
    'levels.leak-schedule', 'a switchboard connects callers; the system also guards the machine from them'),
  part('a rubbery translator', 'pebble', 'stone', 'delta', 'each tolerated slip joins the rules, and readings multiply', 'one misplaced stone that blocks or diverts the flow',
    'levels.leak-parse', 'a pebble only blocks; a generous translator guesses, sometimes wrongly'),
  part('languages that channel', 'delta', 'sand', 'delta', 'every language reaches every function; each makes some regions easy', 'channels cut in sand that send water one way',
    'levels.leak-langs', 'water obeys gravity; programmers choose, and no language forbids a region'),
  part('level confusion', 'shadow puppet', 'shadow', 'screen', 'the screen shows every level\'s output with no signature', 'a stagehand\'s hand and a puppet cast the same kind of shadow',
    'levels.leak-screen', 'shadows are all one kind; a program and its system are not'),
  part('the telephone test', 'telephone', 'brass', 'screen', 'software is what can be sent as a string of symbols', 'the wire carries the score while the piano stays',
    'levels.leak-wire', 'firmware and FPGA bitstreams travel as data yet reconfigure hardware'),
]);

export const PROOFS = Object.freeze({
  'levels.leak-report': P('with Z = 0 the run halts at the DIV, and the fault names the address, the instruction and the expression; with Z from 1 to 9 it computes (A+B)/Z; and MUL emulated by repeated ADD equals the native MUL on 30 inputs', () => {
    let cases = 0; const f = evaluate({ A: 3, B: 4, Z: 0 }).fault;
    if (!f || f.instruction !== 'DIV Z' || f.expression !== EXPR || parseInt(f.address, 2) !== ORIGIN + 2) return fail(1, 'fault');
    for (let z = 1; z <= 9; z += 1) { cases += 1; if (evaluate({ A: 3, B: 4, Z: z }).value !== Math.trunc(7 / z)) return fail(cases, `Z = ${z}`); }
    for (const [a, b] of EMU) { cases += 1; if (mulEmulated(a, b).value !== mulNative(a, b)) return fail(cases, `${a} x ${b}`); }
    return { ok: true, cases };
  }),
  'levels.leak-schedule': P('for 20 sets of jobs, round robin gives every user exactly its job\'s ticks, never more than the quantum in a row while another user waits, and finishes in the total time', () => {
    let cases = 0;
    for (const jobs of JOBSETS) {
      cases += 1; const tr = roundRobin(jobs);
      if (tr.length !== jobs.reduce((a, b) => a + b, 0) || jobs.some((n, u) => tr.filter((x) => x === u).length !== n)) return fail(cases, jobs.join());
      let run = 1; for (let i = 1; i < tr.length; i += 1) { run = tr[i] === tr[i - 1] ? run + 1 : 1; const waiting = jobs.some((n, u) => u !== tr[i] && tr.slice(i + 1).includes(u)); if (run > QUANTUM && waiting) return fail(cases, 'a user kept the processor'); }
    }
    return { ok: true, cases };
  }),
  'levels.leak-parse': P('of 40 misprints, a rigid reader refuses every one; with two correction rules some are read once; with six, more are read and more have several readings, and every reading offered is a real name', () => {
    let cases = 0;
    for (const m of MISPRINTS) { cases += 1; for (const k of [0, 2, 6]) if (readings(m, k).some((x) => !NAMES.includes(x))) return fail(cases, m); }
    const [a, b, c] = TALLY;
    if (a.one + a.many !== MISPRINTS.filter((m) => NAMES.includes(m)).length) return fail(cases, 'rigid');
    return b.one + b.many > a.one + a.many && c.one + c.many >= b.one + b.many && c.many > b.many ? { ok: true, cases } : fail(cases, JSON.stringify(TALLY));
  }),
  'levels.leak-langs': P('twenty functions written once with a loop and once with whole-array operations give the same value for every n from 0 to 30', () => {
    let cases = 0;
    for (let k = 1; k <= 20; k += 1) { cases += 1; for (let n = 0; n <= 30; n += 1) if (loopLang(k, n) !== arrayLang(k, n)) return fail(cases, `f${k}(${n})`); }
    return { ok: true, cases };
  }),
  'levels.leak-screen': P('for 20 positions of the status line, the history "puppet, then system" and the history "system, then puppet" leave the same screen, so the screen alone cannot tell who wrote each character', () => {
    let cases = 0;
    for (let at = 0; at < 20; at += 1) { cases += 1; if (historyOne(at) !== historyTwo(at)) return fail(cases, `at ${at}`); }
    return { ok: true, cases };
  }),
  'levels.leak-wire': P('each of twenty things is sorted by the test "a finite string of symbols, not matter", and the test agrees with whether it could be sent down a wire; the blurred cases are all sendable', () => {
    let cases = 0;
    for (const t of THINGS) { cases += 1; if (sendable(t) !== t.wire || (t.note && !t.wire)) return fail(cases, t.name); }
    return { ok: true, cases };
  }, { cases: 20, domain: 'the twenty things on the list' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Microcode; Round-robin scheduling; PARRY, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Microcode',
  note: 'A deep dive of episode 9 (planned to branch from deep dive 1). Captions are original; the fault report, emulation, scheduler, translators, two languages and the two writers of one screen are our own models, computed.',
});

// ---- what holds it up (ep09-stand-f.js): posts under the pipes down to the street, rods behind the plates and the board, legs under
// the piano and the screen; the delta lies on its sand bed, which is grains
const STREET_TOP = -1.84;
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const BED = 'rests on the sand bed of the delta, which is grains (a map seen from above)';
const POSTS = [-4.2, -2.6, 0.5, 3.6];
const mainsStood = stood(mainsSet, (ps) => {
  const m = byId(ps); const out = ps.map((p) => (p.id === 'drop' ? floated(p, 'a drop falling from the tap') : p));
  for (const id of ['pipes', 'pipes2']) if (m.has(id)) out.push(...POSTS.map((x, k) => rod(`mains-${id}-post${k}`, [x, -1.32, 0], m.get(id), { floorY: STREET_TOP, thick: 0.03 })));
  for (const [id, z, floorY] of [['r1-plate', -0.16, STREET_TOP], ['r2-plate', -0.16, STREET_TOP], ['r3-plate', 0.22, STREET_TOP], ['emu-plate', 0.42, -1.9], ['board', -0.16, STREET_TOP]]) {
    if (!m.has(id)) continue; const L = legs(`mains-${id.replace('-plate', '')}`, m.get(id), { back: true, z, floorY }); out.push(...L);
    // the plates over the pipes stand clear of them: a short pin from each plate's back to its rod
    if (z === -0.16 && id !== 'board') out.push(...L.map((r) => bar(`${r.id}-pin`, [r.a[0], r.a[1], m.get(id).pos[2] - 0.05], [r.a[0], r.a[1], z], m.get(id))));
  }
  return out;
});
const deltaStood = stood(deltaSet, (ps) => {
  const out = ps.map((p) => (/^sl\d$/.test(p.id) ? floated({ ...p, pos: [p.pos[0], p.pos[1] + 0.035, p.pos[2]] }, BED) : /^ch\d$/.test(p.id) || p.id === 'pebble' ? floated(p, BED) : p));
  const m = byId(ps);
  [['t0-plate', 0.42], ['t1-plate', 0.38], ['t2-plate', 0.34]].forEach(([id, spread]) => { if (m.has(id)) out.push(...legs(`delta-${id.replace('-plate', '')}`, m.get(id), { back: true, spread })); });
  return out;
});
const screenStood = stood(screenSet, (ps) => {
  const m = byId(ps); const out = ps.map((p) => (p.id === 'score' ? floated(p, 'the score travelling down the wire') : p));
  if (m.has('screen')) out.push(...legs('screen-cloth', m.get('screen'), { back: true, spread: 0.34 }));
  if (m.has('piano')) out.push(...legs('screen-piano', m.get('piano'), { spread: 0.34 }));
  [['h1-plate', 0.29], ['h2-plate', 0.184]].forEach(([id, spread]) => { if (m.has(id)) out.push(...legs(`screen-${id.replace('-plate', '')}`, m.get(id), { back: true, spread })); });
  return out;
});
const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { mains: mainsStood, delta: deltaStood, screen: screenStood }, credit: CREDIT, index: INDEX, glyph, n });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  mains: "our toy machine, fault report and emulation",
  delta: "our toy translators and two languages",
  screen: "our toy: two writers on one screen",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
