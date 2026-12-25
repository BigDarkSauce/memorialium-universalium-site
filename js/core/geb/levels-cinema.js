/**
 * Levels of description, computed for the cinema (GEB lesson 10, episode 9). Pure: no DOM, no clock, no randomness.
 * Three small systems whose higher level has laws its parts never mention:
 *
 * The weave: rule 90 (js/core/geb/automaton.js) woven row by row from one lit knot, as a tapestry is woven a row at a time.
 *   weave(rows) -> rows of 0/1, width 2·rows − 1, the lit knot in the middle of row 0
 *   lowLaw(rows) -> true when every knot is the exclusive or of the two knots above it (the knots' own law)
 *   litCount(t) -> 2 ** (ones in t's binary): the higher law, how many knots row t lights
 *   chunk(h) -> the h-row unit (the small triangle) as rows; chunked(k, j) -> the 2^k-row weave rebuilt from the
 *     2^(k−j)-row weave by putting the 2^j-row unit at every lit knot (and nothing at a dark one), compared with the real one
 *
 * The dune: H² grains heaped in a triangle H high, blown one column on per shift. In a shift the top grain of each windward
 * column leaps over the crest to the top of the lee column H further on; every other grain rests.
 *   duneAt(s, H) -> { crest, grains: [{ id, x, y }] } after s shifts (x column, y layer from the floor)
 *   moved(s, H) -> ids of the grains that leap in shift s (from s to s + 1)
 *
 * The swell: deep-water waves (Airy): a parcel of water at rest at (x0, −d) moves on a circle of radius a·e^(−k·d), and
 *   the crest runs on at c = ω / k. With a·k < 1 no parcel ever keeps pace with the crest.
 *   SWELL { a, k, w } · parcel(x0, d, t) -> [x, y] · crestX(t, m) -> the m-th crest's x · crestSpeed()
 */
import { run as runCA, live } from './automaton.js';

// ---- the weave -------------------------------------------------------------------------------------------------------
const WEAVES = new Map();
export function weave(rows) {
  if (!WEAVES.has(rows)) WEAVES.set(rows, Object.freeze(runCA({ rule: 90, width: 2 * rows - 1, start: [rows - 1], steps: rows - 1 }).map((r) => Object.freeze(r))));
  return WEAVES.get(rows);
}

export const ones = (t) => { let n = 0; for (let v = t; v > 0; v >>= 1) n += v & 1; return n; };
export const litCount = (t) => 2 ** ones(t);

export function lowLaw(rows) {
  const w = weave(rows);
  for (let t = 1; t < w.length; t += 1) for (let x = 0; x < w[t].length; x += 1) if (w[t][x] !== ((w[t - 1][x - 1] ?? 0) ^ (w[t - 1][x + 1] ?? 0))) return false;
  return true;
}

/** The h-row unit: the first h rows of the weave, cut to the 2h − 1 columns around the first knot. */
export function chunk(h) {
  const w = weave(Math.max(h, 2)); const mid = w[0].length >> 1;
  return w.slice(0, h).map((r) => r.slice(mid - h + 1, mid + h));
}

/** Rebuild the 2^k-row weave from the 2^(k−j)-row one by stamping the 2^j-row unit on each lit knot. */
export function rebuilt(k, j) {
  const big = 2 ** k; const h = 2 ** j; const small = weave(2 ** (k - j)); const unit = chunk(h);
  const out = Array.from({ length: big }, () => new Array(2 * big - 1).fill(0));
  const smid = small[0].length >> 1; const bmid = big - 1;
  small.forEach((row, t) => row.forEach((on, x) => {
    if (!on) return;
    const cx = bmid + (x - smid) * h; // a knot of the small weave becomes a unit whose apex sits h columns per knot apart
    unit.forEach((ur, dt) => ur.forEach((u, dx) => { if (u) out[t * h + dt][cx - h + 1 + dx] = 1; }));
  }));
  return out;
}

export function chunked(k, j) {
  const real = weave(2 ** k); const re = rebuilt(k, j);
  return real.every((r, t) => r.every((v, x) => v === re[t][x]));
}

export const rowLit = (rows, t) => live(weave(rows)[t]);

// ---- the dune --------------------------------------------------------------------------------------------------------
const DUNES = new Map();
/** Columns (stacks of grain ids, bottom first) after each shift, cached per H up to the shifts asked for. */
function duneStates(H, s) {
  if (!DUNES.has(H)) {
    const cols = new Map(); let id = 0;
    for (let x = -H + 1; x <= H - 1; x += 1) { const h = H - Math.abs(x); const st = []; for (let y = 0; y < h; y += 1) st.push(id++); cols.set(x, st); }
    DUNES.set(H, [{ crest: 0, cols }]);
  }
  const states = DUNES.get(H);
  while (states.length <= s) {
    const { crest, cols } = states.at(-1); const next = new Map([...cols].map(([x, st]) => [x, st.slice()]));
    for (let j = 0; j < H; j += 1) {
      const from = crest - H + 1 + j; const to = crest + 1 + j;
      const g = next.get(from).pop();
      if (!next.get(from).length) next.delete(from);
      if (!next.has(to)) next.set(to, []);
      next.get(to).push(g);
    }
    states.push({ crest: crest + 1, cols: next });
  }
  return states;
}

export function duneAt(s, H) {
  const { crest, cols } = duneStates(H, s)[s];
  const grains = [];
  for (const [x, st] of cols) st.forEach((id, y) => grains.push({ id, x, y }));
  grains.sort((a, b) => a.id - b.id);
  return { crest, grains };
}

export function moved(s, H) {
  const a = duneAt(s, H).grains; const b = duneAt(s + 1, H).grains;
  return a.filter((g, i) => g.x !== b[i].x || g.y !== b[i].y).map((g) => g.id);
}

/** The profile (heights by column) after s shifts. */
export function profile(s, H) {
  const out = new Map(); for (const g of duneAt(s, H).grains) out.set(g.x, (out.get(g.x) ?? 0) + 1);
  return out;
}

// ---- the swell -------------------------------------------------------------------------------------------------------
/** Two trains of deep-water waves (ω² = g·k) laid over each other: they beat into sets of waves. */
export const SWELL = Object.freeze({ g: 2.6, trains: Object.freeze([Object.freeze({ a: 0.17, k: (2 * Math.PI) / 3.6 }), Object.freeze({ a: 0.17, k: (2 * Math.PI) / 4.6 })]) });
const omega = (k, g = SWELL.g) => Math.sqrt(g * k);
/** A parcel at rest at (x0, −d), at time t: the sum of its circles in the two trains. */
export function parcel(x0, d, t, { trains } = SWELL) {
  let x = x0; let y = -d;
  for (const { a, k } of trains) { const r = a * Math.exp(-k * d); const ph = k * x0 - omega(k) * t; x -= r * Math.sin(ph); y += r * Math.cos(ph); }
  return [x, y];
}
/** The furthest a parcel at depth d can stray from rest. */
export const reach = (d, { trains } = SWELL) => trains.reduce((s, { a, k }) => s + a * Math.exp(-k * d), 0);
/** Crest speed of the mean wave, and the speed of the sets (the groups): dω/dk, half the crest speed in deep water. */
const KM = (SWELL.trains[0].k + SWELL.trains[1].k) / 2; const DK = SWELL.trains[0].k - SWELL.trains[1].k;
export const crestSpeed = () => omega(KM) / KM;
export const groupSpeed = () => (omega(SWELL.trains[0].k) - omega(SWELL.trains[1].k)) / DK;
/** The x of a crest (of the mean wave) and of the middle of a set, the m-th of each. */
export const crestX = (t, m = 0) => (omega(KM) * t + 2 * Math.PI * m) / KM;
export const groupX = (t, m = 0) => groupSpeed() * t + (2 * Math.PI * m) / DK;
/** The height of the surface at x, time t (for measuring where the sets are). */
export function surface(x, t, { trains } = SWELL) { return trains.reduce((s, { a, k }) => s + a * Math.cos(k * x - omega(k) * t), 0); }

// ---- two kinds of system ----------------------------------------------------------------------------------------------
/** The weave grown from lit knots `starts` in row 0 (columns), `rows` rows, width 2·rows − 1. */
export function weaveFrom(starts, rows) { return runCA({ rule: 90, width: 2 * rows - 1, start: starts, steps: rows - 1 }); }

// ---- chess: chunks a master sees -------------------------------------------------------------------------------------
/** A small library of patterns a strong player knows, as [piece, file, rank] (white; black is the mirror, lower case). */
export const PATTERNS = Object.freeze([
  Object.freeze({ id: 'castled king', cells: [['K', 6, 0], ['R', 5, 0], ['P', 5, 1], ['P', 6, 1], ['P', 7, 1]] }),
  Object.freeze({ id: 'pawn chain', cells: [['P', 1, 1], ['P', 2, 2], ['P', 3, 3]] }),
  Object.freeze({ id: 'battery', cells: [['Q', 2, 1], ['B', 3, 2]] }),
  Object.freeze({ id: 'guard', cells: [['N', 5, 2], ['B', 4, 1]] }),
]);
const mirror = ([p, f, r]) => [p.toLowerCase(), f, 7 - r];
export const LIBRARY = Object.freeze([...PATTERNS.map((p) => ({ id: `white ${p.id}`, cells: p.cells })), ...PATTERNS.map((p) => ({ id: `black ${p.id}`, cells: p.cells.map(mirror) }))]);
const key = ([p, f, r]) => `${p}${f}${r}`;
/** A position from play: the chosen library patterns laid together (their squares never clash). */
export const gamePosition = (ids) => LIBRARY.filter((p) => ids.includes(p.id)).flatMap((p) => p.cells.map((c) => [...c]));
const h = (i, s) => { let x = Math.imul((i + 1) ^ Math.imul(s + 5, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
/** The same pieces scattered over the board (deterministic per seed). */
export function randomPosition(pieces, seed = 1) {
  const free = Array.from({ length: 64 }, (_, q) => q); const out = [];
  pieces.forEach(([p], i) => { const j = Math.floor(h(i, seed) * free.length); const q = free.splice(j, 1)[0]; out.push([p, q % 8, Math.floor(q / 8)]); });
  return out;
}
/** Chunks a reader with `library` needs to hold the position: each pattern found whole, then each leftover piece. */
export function chunksOf(position, library = LIBRARY) {
  const here = new Set(position.map(key)); const used = new Set(); const chunks = [];
  for (const p of [...library].sort((a, b) => b.cells.length - a.cells.length)) {
    if (p.cells.every((c) => here.has(key(c)) && !used.has(key(c)))) { p.cells.forEach((c) => used.add(key(c))); chunks.push({ id: p.id, cells: p.cells }); }
  }
  for (const c of position) if (!used.has(key(c))) chunks.push({ id: 'piece', cells: [c] });
  return chunks;
}
export const SPAN = 7;
/** Pieces put back after a glance: those in the first SPAN chunks the reader holds. */
export const recalled = (position, library = LIBRARY) => chunksOf(position, library).slice(0, SPAN).flatMap((c) => c.cells);

// ---- one computation at three levels: a line of source, assembly, machine words --------------------------------------
/** The source line the compiler takes, and the assembly it gives (registers m, n, t, out; labels on lines). */
export const SOURCE = 'out = m × n';
export const ASSEMBLY = Object.freeze([
  Object.freeze({ op: 'SET', a: 'out', b: 0 }),
  Object.freeze({ label: 'LOOP', op: 'JZ', a: 'm', b: 'END' }),
  Object.freeze({ op: 'COPY', a: 't', b: 'n' }),
  Object.freeze({ label: 'IN', op: 'JZ', a: 't', b: 'NEXT' }),
  Object.freeze({ op: 'INC', a: 'out' }),
  Object.freeze({ op: 'DEC', a: 't' }),
  Object.freeze({ op: 'JMP', b: 'IN' }),
  Object.freeze({ label: 'NEXT', op: 'DEC', a: 'm' }),
  Object.freeze({ op: 'JMP', b: 'LOOP' }),
  Object.freeze({ label: 'END', op: 'HALT' }),
]);
const OPS = Object.freeze(['HALT', 'SET', 'COPY', 'INC', 'DEC', 'JZ', 'JMP']);
const REGS = Object.freeze(['m', 'n', 't', 'out']);
/** A line of assembly as it is written. */
export const asmText = (ins) => `${ins.label ? `${ins.label}:` : ''}`.padEnd(6) + [ins.op, ins.a, ins.b].filter((x) => x !== undefined).join(' ');
/** The assembler: each line becomes one machine word, opcode × 100 + first operand × 10 + second (a register's number, a line's number, a constant). */
export function assemble(lines = ASSEMBLY) {
  const where = new Map(lines.flatMap((l, i) => (l.label ? [[l.label, i]] : [])));
  const operand = (x) => (x === undefined ? 0 : REGS.includes(x) ? REGS.indexOf(x) : where.has(x) ? where.get(x) : x);
  return lines.map((l) => OPS.indexOf(l.op) * 100 + operand(l.a) * 10 + operand(l.b));
}
/** The machine: runs words on four registers; -> { regs, steps, trace: [pc...] } */
export function execute(words, m, n, limit = 100000) {
  const r = [m, n, 0, 0]; let pc = 0; let steps = 0; const trace = [];
  while (steps < limit) {
    const w = words[pc]; const op = OPS[Math.floor(w / 100)]; const a = Math.floor(w / 10) % 10; const b = w % 10; trace.push(pc); steps += 1;
    if (op === 'HALT') break;
    if (op === 'SET') { r[a] = b; pc += 1; } else if (op === 'COPY') { r[a] = r[b]; pc += 1; } else if (op === 'INC') { r[a] += 1; pc += 1; } else if (op === 'DEC') { r[a] = Math.max(0, r[a] - 1); pc += 1; } else if (op === 'JZ') pc = r[a] === 0 ? b : pc + 1; else if (op === 'JMP') pc = b;
  }
  return { regs: Object.fromEntries(REGS.map((x, i) => [x, r[i]])), steps, trace };
}

// ---- a gas in a box: molecules that only bounce, and a law with words of its own ------------------------------------
/** N molecules in a one-dimensional box of length L, each bouncing between the walls at its own speed (deterministic). */
export function gas({ N = 30, L = 6, heat = 1, seed = 1 } = {}) {
  const h = (i, s) => { let x = Math.imul((i + 1) ^ Math.imul(s + seed, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  return Object.freeze(Array.from({ length: N }, (_, i) => Object.freeze({ x0: L * h(i, 1), v: Math.sqrt(heat) * (0.6 + 1.4 * h(i, 2)) * (h(i, 3) < 0.5 ? -1 : 1), y: h(i, 4), z: h(i, 5) })));
}
/** Where a molecule is at time t: its straight run folded back at each wall (a pure function of t). */
export function at(mol, t, L) { const u = (((mol.x0 + mol.v * t) % (2 * L)) + 2 * L) % (2 * L); return u <= L ? u : 2 * L - u; }
/** Blows on the right wall in [0, T], counted molecule by molecule from the motion itself. */
export function hits(mols, T, L) {
  let k = 0; let push = 0;
  for (const m of mols) { const s = m.v > 0 ? m.x0 : 2 * L - m.x0; const n = Math.floor((s + Math.abs(m.v) * T - L) / (2 * L)) + 1; const c = Math.max(0, n); k += c; push += c * 2 * Math.abs(m.v); }
  return { k, push };
}
/** The chunked law: pressure × length = the sum of the squared speeds (mass 1). */
export const lawPressure = (mols, L) => mols.reduce((s, m) => s + m.v * m.v, 0) / L;
