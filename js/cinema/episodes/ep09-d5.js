/**
 * Episode 9, deep dive 5: "Down in the machine" (plan s3.dv17; chapter X, sections D to F, docs/rebuild/geb-study/phase3/
 * ch10.md). It branches from the microscope scene and goes below it:
 *   street   sixteen numbered iron boxes of 16-bit words; the postman (the CPU's pointer) walks door to door unless a JUMP
 *            sends him back; one instruction rewrites a card he will read again (self-modifying code summing a list);
 *            one box read as a number, as two letters and as an instruction that does not exist; the book's 65,536 words
 *            of 36 bits computed.
 *   punches  the assembler as a punch set: each mnemonic one row of pits, one to one, checked over 30 random lines and
 *            back; a cell handed paper does nothing; G-E-B-E-G-B is also an E minor arpeggio; two labels both "running".
 *   tongs    compiler and interpreter on the same 20 programs give the same answers; the interpreter's path through the
 *            words is recorded; a three-stage bootstrap: stage 0 cannot read stage 2's source, stage 1 can, and stage 2
 *            compiled by itself comes out identical.
 * All the machines here are our own small models.
 */
import { withModels } from '../dive-kit.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded, lerp3 } from './ep09-parts.js';
import { phonedPlay, stood, holdUp, under, rod } from './ep09-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Street and forge',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lock', shares: 'a row of numbered fittings, each opened by address' }),
    Object.freeze({ noun: 'stamp', shares: 'one face strikes one fixed mark, every time' }),
    Object.freeze({ noun: 'anvil', shares: 'where crude tools forge the better tools' }),
    Object.freeze({ noun: 'tree of rivers', shares: 'branches a path can run through and back' }),
  ]),
});

// ---- the machine: 16 words of 16 bits; an instruction is op * 256 + address -------------------------------------------
export const OPS = Object.freeze(['HALT', 'LOAD', 'ADD', 'SUB', 'STORE', 'JUMP', 'JZ']);
const W = (op, a = 0) => OPS.indexOf(op) * 256 + a;
const HI = 0x4849;
/** The program: sum the list at 11.. until a zero, by rewriting its own first card to step along the list. */
export const MEMORY = Object.freeze([
  W('LOAD', 11), W('JZ', 9), W('ADD', 15), W('STORE', 15), W('LOAD', 0), W('ADD', 14), W('STORE', 0), W('JUMP', 0),
  HI, W('HALT'), 0, 7, 5, 0, 1, 0,
]);
export const decode = (w) => ({ op: OPS[w >> 8] ?? null, a: w & 255 });
export const show = (w) => { const d = decode(w); return d.op ? (d.op === 'HALT' ? 'HALT' : `${d.op} ${d.a}`) : String(w); };
/** Runs the street: every step's pointer, accumulator and memory. A word whose leading byte names no operation stops it. */
export function run(memory = MEMORY, start = 0, limit = 60) {
  const mem = [...memory]; let pc = start; let acc = 0; const steps = [];
  for (let k = 0; k < limit; k += 1) {
    const { op, a } = decode(mem[pc]); steps.push({ pc, acc, mem: [...mem], op });
    if (!op) return { steps, fault: `word ${pc} (${mem[pc]}) names no operation`, mem, acc };
    if (op === 'HALT') return { steps, mem, acc };
    let next = pc + 1;
    if (op === 'LOAD') acc = mem[a]; if (op === 'ADD') acc = (acc + mem[a]) & 0xffff; if (op === 'SUB') acc = (acc - mem[a]) & 0xffff;
    if (op === 'STORE') mem[a] = acc; if (op === 'JUMP') next = a; if (op === 'JZ' && acc === 0) next = a;
    pc = next;
  }
  return { steps, fault: 'did not halt', mem, acc };
}
export const RUN = run();
export const STRAY = run(MEMORY, 8);
const bits16 = (w) => w.toString(2).padStart(16, '0');
export const CAPACITY = Object.freeze({ words: 2 ** 16, bits: 2 ** 16 * 36, bytes: (2 ** 16 * 36) / 8, states: 2 ** 36 });

// ---- the assembler: one line, one word, and back ---------------------------------------------------------------------------
export const assembleLine = (line) => { const [op, a = '0'] = line.split(' '); const i = OPS.indexOf(op); if (i < 0) throw new RangeError(op); return i * 256 + Number(a); };
export const LINES = Object.freeze(Array.from({ length: 30 }, (_, k) => { const r = seeded(k + 40); const op = OPS[Math.floor(r() * OPS.length)]; return op === 'HALT' ? 'HALT' : `${op} ${Math.floor(r() * 16)}`; }));
export const ARPEGGIO = Object.freeze(['G', 'E', 'B', 'E', 'G', 'B']);
export const E_MINOR = Object.freeze(['E', 'G', 'B']);

// ---- compiler, interpreter and bootstrap over a tiny stack language --------------------------------------------------------
const PRIMS = Object.freeze(['DUP', 'SWAP', 'ADD', 'SUB', 'MUL', 'DROP']);
const isNum = (w) => /^\d+$/.test(w);
export const SRC1 = Object.freeze(['DOUBLE: DUP ADD', 'SQUARE: DUP MUL', 'INC: 1 ADD']);
export const SRC2 = Object.freeze([...SRC1, 'QUAD: DOUBLE DOUBLE', 'CUBE: DUP SQUARE MUL', 'POLY: DUP SQUARE SWAP DOUBLE ADD INC']);
export const STAGE0 = Object.freeze(Object.fromEntries(PRIMS.map((p) => [p, Object.freeze([p])])));
/** A compiler is a dictionary from words to primitives; it compiles a source only from words it already knows. */
export function compileWith(dict, source) {
  const out = { ...dict };
  for (const line of source) {
    const [name, body] = line.split(':'); const code = [];
    for (const w of body.trim().split(/\s+/)) { if (isNum(w)) code.push(w); else if (dict[w]) code.push(...dict[w]); else return { ok: false, unknown: w, at: name }; }
    out[name.trim()] = Object.freeze(code);
  }
  return { ok: true, dict: Object.freeze(out) };
}
export const STAGE1 = compileWith(STAGE0, SRC1).dict;
export const STAGE2 = compileWith(STAGE1, SRC2).dict;
const sameDict = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => b[k] && a[k].join() === b[k].join());
function exec(code, x) {
  const s = [1, 1, 2, 3, x];
  for (const w of code) {
    if (isNum(w)) s.push(Number(w));
    else if (w === 'DUP') s.push(s.at(-1)); else if (w === 'SWAP') s.push(s.pop(), s.pop()); else if (w === 'DROP') s.pop();
    else { const b = s.pop(); const a = s.pop(); s.push(w === 'ADD' ? a + b : w === 'SUB' ? a - b : a * b); }
  }
  return s.at(-1);
}
/** Compile then run: the whole program expanded to primitives first. */
export const compiled = (prog, x, dict = STAGE2) => exec(prog.flatMap((w) => (isNum(w) ? [w] : dict[w])), x);
/** Interpret: walk the program word by word, opening each defined word from its source as it is met; the path is recorded. */
export function interpret(prog, x, source = SRC2) {
  const defs = Object.fromEntries(source.map((l) => { const [n, b] = l.split(':'); return [n.trim(), b.trim().split(/\s+/)]; }));
  const s = [1, 1, 2, 3, x]; const path = [];
  const step = (w, depth) => {
    path.push(`${'.'.repeat(depth)}${w}`);
    if (defs[w]) { for (const u of defs[w]) step(u, depth + 1); return; }
    if (isNum(w)) s.push(Number(w)); else if (w === 'DUP') s.push(s.at(-1)); else if (w === 'SWAP') s.push(s.pop(), s.pop()); else if (w === 'DROP') s.pop();
    else { const b = s.pop(); const a = s.pop(); s.push(w === 'ADD' ? a + b : w === 'SUB' ? a - b : a * b); }
  };
  for (const w of prog) step(w, 0);
  return { value: s.at(-1), path };
}
const VOCAB = Object.freeze(['DOUBLE', 'SQUARE', 'INC', 'QUAD', 'CUBE', 'POLY', 'DUP', 'ADD', '2', 'MUL']);
export const PROGRAMS = Object.freeze(Array.from({ length: 20 }, (_, k) => { const r = seeded(k + 70); const n = 2 + Math.floor(r() * 3); return Object.freeze(Array.from({ length: n }, () => VOCAB[Math.floor(r() * VOCAB.length)])); }));

// ---- the pieces ------------------------------------------------------------------------------------------------------------
const BOX = (i) => [-4.0 + (i % 8) * 1.14, i < 8 ? 1.0 : -0.75, 0];
const STEP0 = 4.0; const DT = 0.95;
const stepAt = (local) => Math.max(0, Math.min(RUN.steps.length - 1, Math.floor((local - STEP0) / DT)));
const cardOf = (i, w) => (i >= 11 ? String(w) : i === 8 ? String(w) : show(w));
const streetSet = {
  layout: (local) => {
    const k = stepAt(local); const st = RUN.steps[k]; const prev = RUN.steps[Math.max(0, k - 1)];
    const u = fadeIn(local, STEP0 + k * DT, STEP0 + k * DT + 0.5);
    const man = lerp3(BOX(prev.pc).map((v, d) => v + [0, 0.62, 0.35][d]), BOX(st.pc).map((v, d) => v + [0, 0.62, 0.35][d]), u);
    const mem = local < STEP0 ? MEMORY : st.mem;
    return [
      ...tag([
        ...MEMORY.flatMap((_, i) => [
          { id: `box${i}`, kind: 'slab', material: 'iron', channel: 2, pos: BOX(i), size: [1.02, 0.62, 0.5], g: 110 },
          words(`n${i}`, String(i), [BOX(i)[0] - 0.36, BOX(i)[1] + 0.18, 0.42], 0.22, 'brass'),
          words(`c${i}`, cardOf(i, mem[i]), [BOX(i)[0] + 0.02, BOX(i)[1] - 0.08, 0.42], 0.215, 'gold', { g: 120 }),
        ]),
        { id: 'street', kind: 'slab', material: 'stone', channel: 1, pos: [0, 0.12, -0.4], size: [9.6, 0.5, 0.3], g: 200 },
        { id: 'man', kind: 'spheres', material: 'brass', channel: 1, points: [man], radius: 0.13, g: 60 },
      ], 0),
      ...tag([
        { id: 'box8', kind: 'slab', material: 'iron', channel: 2, pos: [-2.6, 0.9, 0], size: [1.6, 1.0, 0.5], g: 160 },
        words('hi', bits16(HI).replace(/(.{8})/, '$1 '), [-2.6, 1.95, 0.1], 0.3, 'gold'),
        ...plate('num', `as a number: ${HI}`, [2.0, 1.95, 0], { height: 0.28, w: 4.6 }),
        ...plate('txt', `as two letters: ${String.fromCharCode(HI >> 8, HI & 255)}`, [2.0, 0.95, 0], { height: 0.28, w: 4.6 }),
        ...plate('ins', `as an instruction: op ${HI >> 8}?`, [2.0, -0.05, 0], { height: 0.28, w: 4.6 }),
        ...plate('cap', `${CAPACITY.words.toLocaleString('en-US')} words × 36 bits = ${CAPACITY.bits.toLocaleString('en-US')} bits`, [0, -1.55, 0], { height: 0.28, slab: 'stone' }),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => {
    const k = stepAt(local); const st = RUN.steps[k];
    return [
      { id: 'pc', text: `step ${k + 1} of ${RUN.steps.length} · box ${st.pc}: ${show(st.mem[st.pc])} · acc ${st.acc}`, at: [0, 2.1, 0.4], tone: 'gold', size: 'md', alpha: window(local, STEP0, STEP0 + 0.6, 23.4, 23.9) },
      { id: 'self', text: 'card 0 rewritten: LOAD 11, then 12, then 13', at: [0, -1.75, 0.4], tone: 'ember', alpha: window(local, 11.0, 11.8, 23.4, 23.9) },
      { id: 'sum', text: `halts: box 15 holds ${RUN.mem[15]} (7 + 5)`, at: [0, -2.2, 0.4], tone: 'light', size: 'md', alpha: window(local, 22.6, 23.0, 23.6, 24.0) },
      { id: 'crash', text: `jump into box 8 by mistake: ${STRAY.fault}`, at: [-0.8, -0.75, 0.4], tone: 'ember', alpha: window(local, 29.6, 30.4, 33.4, 34.0) },
      { id: 'st', text: `one word of 36 bits: ${CAPACITY.states.toLocaleString('en-US')} settings`, at: [0, -2.3, 0.4], tone: 'light', alpha: end(33.0) },
    ];
  },
};

const PROG10 = MEMORY.slice(0, 10).map((w, i) => (i === 8 ? null : w));
const ROWS = PROG10.map((w, i) => ({ w, i })).filter((r) => r.w !== null);
const PIT_X = (b) => -1.3 + b * 0.27; const PIT_Y = (r) => 2.05 - r * 0.46;
const pits = (upto) => ROWS.slice(0, upto).flatMap((r, ri) => [...bits16(r.w)].map((c, b) => (c === '1' ? [PIT_X(b), PIT_Y(ri), 0.13] : null)).filter(Boolean));
const ROW_AT = (ri) => 2.0 + ri * 1.1;
const punchSet = {
  layout: (local) => {
    const done = ROWS.filter((_, ri) => local > ROW_AT(ri) + 0.6).length; const cur = Math.min(ROWS.length - 1, ROWS.filter((_, ri) => local > ROW_AT(ri)).length);
    const hit = Math.abs(Math.sin((local - ROW_AT(cur)) * Math.PI / 1.1));
    return [
      ...tag([
        { id: 'tablet', kind: 'slab', material: 'wax', channel: 2, pos: [0.75, 0.2, -0.05], size: [4.8, 4.5, 0.2], g: 500 },
        { id: 'pits', kind: 'spheres', material: 'stone', channel: 1, tint: '#2a1d14', points: done ? pits(done) : [[PIT_X(0), PIT_Y(0), -0.3]], radius: 0.075, g: 400 },
        ...ROWS.map((r, ri) => words(`mn${ri}`, show(r.w), [-3.3, PIT_Y(ri), 0.1], 0.26, 'gold')),
        { id: 'punch', float: 'the punch bar in mid-stroke above the card', kind: 'bar', material: 'brass', channel: 3, a: [PIT_X(0) - 0.15, PIT_Y(cur) + 0.55 + 0.3 * hit, 0.3], b: [PIT_X(15) + 0.15, PIT_Y(cur) + 0.55 + 0.3 * hit, 0.3], thick: 0.07, g: 160, alpha: local < 22 ? 1 : 0 },
      ], 0),
      ...tag([
        ...ARPEGGIO.map((n, k) => ({ id: `note${k}`, kind: 'disc', material: 'gold', channel: 1, pos: [-3.6 + k * 0.9, -0.3 + ['E', 'G', 'B'].indexOf(n) * 0.45, 0], radius: 0.28, thick: 0.08, g: 80, alpha: fadeIn(local, 23.6 + k * 0.4, 24.0 + k * 0.4) })),
        ...plate('arp', 'G E B E G B = E minor arpeggio', [-1.35, 1.35, 0], { height: 0.28 }),
        ...plate('r1', 'running: JUMP 0', [2.8, -0.2, 0], { height: 0.28, w: 3.9 }),
        ...plate('r2', `running: ${bits16(W('JUMP', 0)).replace(/(.{8})/, '$1 ')}`, [2.8, -1.2, 0], { height: 0.22, w: 3.9 }),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'one', text: `one line, one word: ${LINES.length} random lines assembled and read back unchanged`, at: [0.75, -2.45, 0.4], tone: 'gold', alpha: window(local, 7.0, 7.8, 21.6, 22.2) },
    { id: 'cell', text: 'a cell handed letters on paper: nothing happens', at: [0, 2.85, 0.3], tone: 'light', alpha: window(local, 13.2, 14.0, 21.6, 22.2) },
  ],
};

// tongs: three stages of the compiler as ever better tongs, then the interpreter's path
const tongs = (id, x, s, n) => [
  { id: `${id}-arm-a`, kind: 'bar', material: 'iron', channel: 2, a: [x - 0.5 * s, -1.6, 0], b: [x + 0.35 * s, 1.1 * s - 0.6, 0.05], thick: 0.05 + 0.02 * n, g: 120 },
  { id: `${id}-arm-b`, kind: 'bar', material: 'iron', channel: 2, a: [x + 0.5 * s, -1.6, 0], b: [x - 0.35 * s, 1.1 * s - 0.6, -0.05], thick: 0.05 + 0.02 * n, g: 120 },
  { id: `${id}-arm-pin`, kind: 'spheres', material: 'brass', channel: 3, points: [[x, -1.6 + 0.62 * (1.1 * s + 1.0), 0]], radius: 0.06 + 0.02 * n, g: 40 },
];
const DEMO = Object.freeze(['POLY']); const DEMO_X = 3;
const PATH = interpret(DEMO, DEMO_X).path;
const node = (k) => { const depth = PATH[k].match(/^\.*/)[0].length; return [-4.1 + k * (8.2 / (PATH.length - 1)), 1.4 - depth * 1.1, 0]; };
const treePaths = () => { const out = []; PATH.forEach((p, k) => { const d = p.match(/^\.*/)[0].length; if (!d) return; let j = k - 1; while (j >= 0 && PATH[j].match(/^\.*/)[0].length !== d - 1) j -= 1; out.push([node(j), node(k)]); }); return out; };
const tongsSet = {
  layout: (local) => {
    const lit = Math.max(1, Math.min(PATH.length, Math.floor((local - 21.0) / 0.7) + 1));
    return [
      ...tag([
        { id: 'anvil', kind: 'slab', material: 'iron', channel: 1, pos: [0, -1.85, 0], size: [8.0, 0.35, 1.2], g: 300 },
        ...tongs('t0', -2.8, 0.9, 0), ...tongs('t1', 0, 1.3, 1), ...tongs('t2', 2.8, 1.7, 2),
        ...plate('s0', `stage 0: ${Object.keys(STAGE0).length} words`, [-2.8, 1.75, 0], { height: 0.24, w: 2.7 }),
        ...plate('s1', `stage 1: ${Object.keys(STAGE1).length} words`, [0, 2.35, 0], { height: 0.24, w: 2.7 }),
        ...plate('s2', `stage 2: ${Object.keys(STAGE2).length} words`, [2.8, 2.95, 0], { height: 0.24, w: 2.7 }),
      ], 0),
      ...tag([
        { id: 'tree', kind: 'tubes', material: 'root', channel: 2, straight: true, paths: treePaths(), thick: 0.025, g: 300 },
        { id: 'lit', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: treePaths().slice(0, Math.max(1, lit - 1)), thick: 0.045, g: 200 },
        ...PATH.map((p, k) => words(`w${k}`, p.replace(/^\.*/, ''), [node(k)[0], node(k)[1] - 0.3, 0.1], 0.21, k < lit ? 'gold' : 'chalk', { g: 50 })),
        ...plate('poly', `POLY on ${DEMO_X}: compiled ${compiled(DEMO, DEMO_X)} · interpreted ${interpret(DEMO, DEMO_X).value}`, [0, 2.55, 0], { height: 0.26 }),
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'no0', text: `stage 0 reading stage 2's source: "${compileWith(STAGE0, SRC2).unknown}" is unknown`, at: [0, -2.55, 0.4], tone: 'ember', alpha: window(local, 6.0, 6.8, 11.0, 11.6) },
    { id: 'fix', text: 'stage 2 compiling its own source: identical, word for word', at: [0, -2.55, 0.4], tone: 'gold', size: 'md', alpha: window(local, 11.8, 12.6, 18.0, 18.4) },
    { id: 'same', text: `${PROGRAMS.length} programs × 5 inputs: compiler and interpreter agree`, at: [0, -2.45, 0.4], tone: 'light', alpha: end(28.0) },
  ],
};

// ---- screenplay ------------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  street: [[0, [0.08, 0.15, 0], 9.3], [25.6, [0.1, 0.4, 0], 9.0]],
  punches: [[0, [-0.4, 0.3, 0], 8.0], [24.2, [0.32, 0.1, 0], 9.3]],
  tongs: [[0, [0, 0.5, 0], 8.8], [21.8, [0, 0.8, 0], 8.8]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d5',
  title: 'Down in the machine',
  scenes: [
    {
      id: 'street', dur: 36, title: 'A street of words',
      beats: [
        { at: 0.4, say: 'Memory is a street of words, each at its own address.' },
        { at: 4.6, say: 'The postman takes each card in turn as an instruction.' },
        { at: 9.6, say: 'This one rewrites card zero: the next pass reads a new box.' },
        { at: 15.2, say: 'A JUMP sends him back up the street to the first box.' },
        { at: 20.4, say: 'A word means only what its use makes of it.' },
        { at: 24.8, say: 'Box eight: a number, two letters, or an order that does not exist.' },
        { at: 30.0, say: 'Jump there by mistake and the machine stops dead.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.3), V(12, 10.2, 0.8, 0.3, 0.3), V(24, 10.6, 0.4, 0, 0.3), V(36, 10.8, 0.4, 0, 0.3)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.4 }, { at: 24.4, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'punches', dur: 32, title: 'The assembler',
      beats: [
        { at: 0.4, say: 'Writing in bits is like spelling DNA atom by atom.' },
        { at: 5.4, say: 'An assembler lets us write LOAD 11 instead of its bits.' },
        { at: 10.2, say: 'Each line becomes exactly one word: labels, nothing reorganized.' },
        { at: 14.6, say: 'The hardware cannot read letters, as a cell cannot read paper.' },
        { at: 18.8, say: 'So the assembler, itself a program in memory, does the translating.' },
        { at: 23.4, say: 'G E B E G B is also an E minor arpeggio.' },
        { at: 27.6, say: 'Running JUMP 0, or running its bits: both are true.' },
      ],
      camera: [V(0, 10.6, 0.4, 0, 0.3), V(16, 10.2, 0.5, 0.2, 0.3), V(32, 10.6, 0.4, 0, 0.3)],
      shots: [{ at: 0.4, dur: 2.8, lift: 0.6, stagger: 0.4 }, { at: 22.8, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'tongs', dur: 34, title: 'Compilers, interpreters, bootstrapping',
      beats: [
        { at: 0.4, say: 'Higher languages name whole groups of instructions as one chunk.' },
        { at: 5.6, say: 'Crude tongs forge better tongs: a small compiler builds a bigger one.' },
        { at: 11.6, say: 'In the end the compiler compiles itself, and nothing changes.' },
        { at: 16.8, say: 'A compiler translates the whole sheet first, then it runs.' },
        { at: 21.0, say: 'An interpreter reads and acts as it goes, word by word.' },
        { at: 26.0, say: 'Each statement is a path lit through the running interpreter.' },
        { at: 30.4, say: 'Unlike tongs, a compiler reads a description of a compiler.' },
      ],
      camera: [V(0, 10.6, 0.5, 0, 0.4), V(16, 10.2, 0.6, 0, 0.5), V(34, 10.6, 0.5, 0, 0.5)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.4 }, { at: 19.4, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

// ---- cast and proofs ---------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('memory and the pointer', 'lock', 'iron', 'street', 'numbered words read as instructions in turn unless a jump intervenes', 'a row of numbered boxes a postman visits in order',
    'levels.street', 'the CPU understands nothing; a box holds switch settings, not letters'),
  part('the assembler', 'stamp', 'brass', 'punches', 'each mnemonic becomes exactly one word', 'a punch engraved ADD strikes one fixed row of pits',
    'levels.assembler', 'the assembler is itself a program in the memory it fills'),
  part('bootstrapping', 'anvil', 'iron', 'tongs', 'a small compiler compiles a larger one, which compiles itself unchanged', 'crude tongs forge better tongs on the anvil',
    'levels.bootstrap', 'tongs do not read plans; a compiler reads a text describing a compiler'),
  part('the interpreter\'s path', 'tree of rivers', 'root', 'tongs', 'a statement runs as a path through the interpreter\'s words', 'a branching bed through which the flow is traced',
    'levels.interpret', 'a river carves its bed; the interpreter\'s words exist before the path'),
]);

export const PROOFS = Object.freeze({
  'levels.street': P('the street sums 7 and 5 by rewriting its first card (LOAD 11, 12, 13) and halts with 12 in box 15 after 19 steps, never touching box 8; started at box 8 it stops at once, because 72 names no operation; and the street moves the pointer to the next box on every step but a jump', () => {
    let cases = 0;
    for (let k = 1; k < RUN.steps.length; k += 1) {
      cases += 1; const a = RUN.steps[k - 1]; const b = RUN.steps[k]; const { op, a: to } = decode(a.mem[a.pc]);
      const want = op === 'JUMP' || (op === 'JZ' && a.acc === 0) ? to : a.pc + 1; if (b.pc !== want) return fail(cases, `step ${k}`);
      if (b.pc === 8) return fail(cases, 'box 8 was run');
    }
    cases += 1; if (RUN.mem[15] !== 12 || RUN.mem[0] !== W('LOAD', 13) || RUN.fault) return fail(cases, 'the sum');
    cases += 1; if (!STRAY.fault || STRAY.steps.length !== 1) return fail(cases, 'box 8');
    return { ok: true, cases };
  }),
  'levels.assembler': P('every one of 30 random assembly lines assembles to one 16-bit word that decodes back to the same line, the seven mnemonics take seven distinct codes, and G E B E G B uses exactly the notes of E minor', () => {
    let cases = 0;
    for (const l of LINES) { cases += 1; if (show(assembleLine(l)) !== l) return fail(cases, l); }
    if (new Set(OPS.map((o) => assembleLine(o === 'HALT' ? 'HALT' : `${o} 0`) >> 8)).size !== OPS.length) return fail(cases, 'codes');
    if ([...new Set(ARPEGGIO)].sort().join() !== [...E_MINOR].sort().join()) return fail(cases, 'arpeggio');
    return { ok: true, cases };
  }),
  'levels.bootstrap': P('stage 0 (primitives only) cannot compile stage 2\'s source, stage 1 compiles it, and stage 2 compiling its own source gives itself word for word; every word of every stage expands to primitives only', () => {
    let cases = 0;
    cases += 1; if (compileWith(STAGE0, SRC2).ok) return fail(cases, 'stage 0 read stage 2');
    cases += 1; if (!compileWith(STAGE1, SRC2).ok) return fail(cases, 'stage 1');
    cases += 1; if (!sameDict(compileWith(STAGE2, SRC2).dict, STAGE2)) return fail(cases, 'not a fixed point');
    for (const d of [STAGE1, STAGE2]) for (const [k, code] of Object.entries(d)) { cases += 1; if (!code.every((w) => isNum(w) || PRIMS.includes(w))) return fail(cases, k); }
    return { ok: true, cases };
  }),
  'levels.interpret': P('each of 20 programs, on inputs 0 to 4, gives the same value compiled (expanded first, then run) as interpreted (opened word by word as met)', () => {
    let cases = 0;
    for (const p of PROGRAMS) { cases += 1; for (let x = 0; x <= 4; x += 1) if (compiled(p, x) !== interpret(p, x).value) return fail(cases, `${p.join(' ')} at ${x}`); }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: '36-bit computing; Assembly language; Bootstrapping (compilers), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Bootstrapping_(compilers)',
  note: 'A deep dive of episode 9. Captions are original; the 16-word street, the assembler, the stack language with its compiler, interpreter and bootstrap are our own models, computed.',
});

// What holds it all up (ep09-stand-e.js): thin iron rods behind each box, plate and the street, on the channel of what they hold.
const STREET_TOP = 0.12 + 0.25 + 0.004;
const streetStood = stood(streetSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(MEMORY.map((_, i) => [`box${i}`, (p) => (p.size[0] > 1.2 ? under('street-box8big', p, { back: true })
    : under(`street-box${i}`, p, { back: true, floorY: i < 8 ? STREET_TOP : undefined }))])),
  street: (p) => under('street-band', p, { back: true }),
  man: () => 'the pointer: a brass marker hovering over the box being read, moving door to door',
  'num-plate': (p) => under('street-num', p, { back: true, spread: 0.4 }),
  'txt-plate': (p) => under('street-txt', p, { back: true, spread: 0.34 }),
  'ins-plate': (p) => under('street-ins', p, { back: true, spread: 0.28 }),
}));
const punchStood = stood(punchSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(ARPEGGIO.map((_, k) => [`note${k}`, (p) => [rod(`punches-note${k}-pin`, [p.pos[0], p.pos[1], -0.07], p)]])),
  'arp-plate': (p) => under('punches-arp', p, { back: true }),
  'r1-plate': (p) => under('punches-r1', p, { back: true, spread: 0.4 }),
  'r2-plate': (p) => under('punches-r2', p, { back: true, spread: 0.3 }),
}));
const ANVIL_TOP = -1.85 + 0.175 + 0.004;
const tongsStood = stood(tongsSet, (ps) => holdUp(ps, {
  's0-plate': (p) => under('tongs-s0', p, { back: true, floorY: ANVIL_TOP }),
  's1-plate': (p) => under('tongs-s1', p, { back: true, floorY: ANVIL_TOP }),
  's2-plate': (p) => under('tongs-s2', p, { back: true, spread: 0.4, floorY: ANVIL_TOP }),
  tree: () => 'the interpreter\'s path drawn as a diagram of branches, not a thing that stands',
  lit: () => 'the lit part of the same diagram of the interpreter\'s path',
  'poly-plate': (p) => under('tongs-poly', p, { back: true }),
}));

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { street: streetStood, punches: punchStood, tongs: tongsStood }, credit: CREDIT, index: INDEX, glyph, n });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  street: "our toy: a street of 16 words",
  punches: "our toy assembler",
  tongs: "our toy stack language and compiler",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
