/**
 * Shared helpers for episode 7's later deep dives (ep07-d3 and on), on top of the shared dive kit (js/cinema/dive-kit.js:
 * a scene is a list of pieces, and the kit derives grains and bodies from them). Here: pieces the dives reuse (a board of
 * text lines on stone, a balance, a flame, a cloud) and derivations in the book's rules, checked by ep07-rigor.js checkGEB:
 * GANTO, deMorgan2Of, chainOf, searchSmall, exportOf, restsOn.
 */
import { checkGEB, theoremsOf, tildeVariants, isWellFormed, parseG, showG } from './ep07-rigor.js';
import { logic } from '../../core/geb/index.js';
import { span } from '../../core/cinema/timeline.js';
export { makeDive, fade, part, P, indexOf, textWidth } from '../dive-kit.js';
export { span };

export function every(cases, test) {
  for (const c of cases) { let r; try { r = test(c); } catch (e) { r = String(e.message ?? e); } if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 120)}: ${r}` }; }
  return { ok: true, cases: cases.length };
}
/** A camera key. */
export const at = (t, pos, look, span0 = 7) => ({ at: t, pos, look, span: span0 });
/** A scene's set for the dive kit: every piece gets a stable id (the renderer keeps bodies by id), by its place in the list. */
export const set = (name, layout, labels) => ({ layout: (l) => layout(l).map((p, i) => (p.id ? p : { ...p, id: `${name}${i}` })), ...(labels ? { labels } : {}) });
const tw = (text, height, font = 'mono') => [...text].length * height * (font === 'serif' ? 0.5 : 0.6);

// ---- pieces the dives share (dive-kit pieces: a body spec with g grains, from/to shots, alpha) -------------------------
/** A slab carrying lines of text on its face (light or gold letters on stone or iron read; dark on gold do not). */
export function board(pos, lines, { h = 0.3, gap = 1.55, font = 'mono', mat = 'stone', ink = 'gold', w = null, pad = 0.6, align = 'center', z = 0.1, k = 0.5, g = 260, from, to, alphas = [], depth = 0.14 } = {}) {
  const width = w ?? Math.max(1.4, ...lines.map((t) => tw(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7;
  const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const x = align === 'left' ? pos[0] - width / 2 + pad / 2 : pos[0];
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g, k, ...sh },
    ...lines.map((t, i) => (t ? ({ kind: 'text', text: t, pos: [x, top - i * h * gap, pos[2] + depth / 2 + z], height: h, font, align, material: ink, channel: 3, ...sh, ...(alphas[i] !== undefined ? { alpha: alphas[i] } : {}) }) : null)).filter(Boolean),
  ];
}
/** Lines of a derivation as wall text: number, indentation by depth, the string (brackets shown as [ and ]). */
export function derivationText(lines, { from = 1, to = lines.length, numbers = true } = {}) {
  let depth = 0; const out = [];
  lines.forEach((l, i) => {
    if (l.by === 'pop') depth -= 1;
    const body = l.by === 'push' ? '[' : l.by === 'pop' ? ']' : l.f;
    if (i + 1 >= from && i + 1 <= to) out.push(`${numbers ? `${String(i + 1).padStart(2, ' ')}  ` : ''}${'  '.repeat(Math.max(0, l.by === 'push' ? depth : depth))}${body}`);
    if (l.by === 'push') depth += 1;
  });
  return out;
}
/** A balance: post, beam tilted by tilt (radians, positive: right pan down), two pans hung from its ends. */
export function balance(c, tilt = 0, { arm = 1.6, mat = 'brass', pr = 0.55, drop = 0.95, post = 2.3, from, to } = {}) {
  const l = [c[0] - arm * Math.cos(tilt), c[1] - arm * Math.sin(tilt)]; const r = [c[0] + arm * Math.cos(tilt), c[1] + arm * Math.sin(tilt)];
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { kind: 'bar', material: mat, channel: 2, a: [c[0], c[1] - post, c[2]], b: [c[0], c[1] + 0.1, c[2]], thick: 0.09, ...sh },
    { kind: 'slab', material: 'stone', channel: 1, pos: [c[0], c[1] - post - 0.1, c[2]], size: [Math.max(1, arm), 0.2, 0.9], ...sh },
    { kind: 'bar', material: mat, channel: 2, a: [l[0], l[1], c[2]], b: [r[0], r[1], c[2]], thick: 0.06, ...sh },
    { kind: 'tubes', material: mat, channel: 2, paths: [[[l[0], l[1], c[2]], [l[0], l[1] - drop + 0.05, c[2]]], [[r[0], r[1], c[2]], [r[0], r[1] - drop + 0.05, c[2]]]], thick: 0.015, g: 40, ...sh },
    { kind: 'bowl', material: mat, channel: 2, pos: [l[0], l[1] - drop, c[2]], radius: pr, depth: pr * 0.36, ...sh },
    { kind: 'bowl', material: mat, channel: 2, pos: [r[0], r[1] - drop, c[2]], radius: pr, depth: pr * 0.36, ...sh },
  ];
}
/** Fire grains of a small flame at c (a match head, a lantern's wick): grains only. */
export const flame = (c, { g = 360, h = 0.5, w = 0.14, mat = 'fire', from, to, seed = 0 } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k: 1.2, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), points: (j, n) => { const u = ((j * 0.618034 + seed) % 1); const v = ((j * 0.7548777) % 1); const q = ((j * 0.5698403) % 1); const r = w * (1 - u) * Math.sqrt(v); const a = q * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + u * h, c[2] + r * Math.sin(a)]; } });
/** Loose grains in a box (dust, ash, ink): grains only. */
export const cloud = (mat, c, size, { g = 300, k = 0.6, from, to } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), points: (j) => [c[0] + (((j * 0.618034) % 1) - 0.5) * size[0], c[1] + (((j * 0.7548777) % 1) - 0.5) * size[1], c[2] + (((j * 0.5698403) % 1) - 0.5) * size[2]] });

// ---- derivations in the book's rules -----------------------------------------------------------------------------------
const L = (f, by, from) => Object.freeze(from ? { f, by, from } : { f, by });
const PUSH = Object.freeze({ by: 'push' }); const POP = Object.freeze({ by: 'pop' });
/** Ganto's Ax, all 25 lines, with lines 14 and 17 as the rules require (the printed text has them wrong). */
export const GANTO = Object.freeze([
  PUSH, L('<<P⊃Q>∧<~P⊃Q>>', 'premise'), L('<P⊃Q>', 'separation', [2]), L('<~Q⊃~P>', 'contrapositive', [3]), L('<~P⊃Q>', 'separation', [2]), L('<~Q⊃~~P>', 'contrapositive', [5]),
  PUSH, L('~Q', 'premise'), L('<~Q⊃~P>', 'carry', [4]), L('~P', 'detachment', [8, 9]), L('<~Q⊃~~P>', 'carry', [6]), L('~~P', 'detachment', [8, 11]),
  L('<~P∧~~P>', 'joining', [10, 12]), L('~<P∨~P>', 'De Morgan', [13]), POP, L('<~Q⊃~<P∨~P>>', 'fantasy'), L('<<P∨~P>⊃Q>', 'contrapositive', [16]),
  PUSH, L('~P', 'premise'), POP, L('<~P⊃~P>', 'fantasy'), L('<P∨~P>', 'switcheroo', [21]), L('Q', 'detachment', [22, 17]), POP, L('<<<P⊃Q>∧<~P⊃Q>>⊃Q>', 'fantasy'),
]);
/** The two lines as our copy prints them: line 14 as a disjunction, line 17 with a bracket missing. */
export const GANTO_PRINTED = Object.freeze({ 14: '<~P∨~~P>', 17: '<~P∨~P>⊃Q>' });
/** The second De Morgan rule, derived with whole-line rules only: from ~<x∧y>, <~x∨~y>. */
export const deMorgan2Of = (x, y) => Object.freeze([
  PUSH, L(`~<${x}∧${y}>`, 'premise'), PUSH, L(x, 'premise'), PUSH, L(y, 'premise'), L(x, 'carry', [4]), L(`<${x}∧${y}>`, 'joining', [7, 6]), POP,
  L(`<${y}⊃<${x}∧${y}>>`, 'fantasy'), L(`<~<${x}∧${y}>⊃~${y}>`, 'contrapositive', [10]), L(`~<${x}∧${y}>`, 'carry', [2]), L(`~${y}`, 'detachment', [12, 11]), POP,
  L(`<${x}⊃~${y}>`, 'fantasy'), L(`<~~${x}⊃~${y}>`, 'double-tilde', [15]), L(`<~${x}∨~${y}>`, 'switcheroo', [16]), POP, L(`<~<${x}∧${y}>⊃<~${x}∨~${y}>>`, 'fantasy'),
]);
/** Distinct strings for a chain of k + 1 links (atoms with tildes, no primes). */
export const chainAtoms = (k) => Array.from({ length: k + 1 }, (_, i) => `${'~'.repeat(Math.floor(i / 3) * 2)}${'PQR'[i % 3]}`);
/** A chain of k if-thens x1⊃x2, …, xk⊃xk+1 turned into <c1⊃<c2⊃…<x1⊃xk+1>…>> by fantasies, carry-over and detachment. */
export function chainOf(k) {
  const x = chainAtoms(k); const c = Array.from({ length: k }, (_, i) => `<${x[i]}⊃${x[i + 1]}>`); const out = []; const at = [];
  for (let i = 0; i < k; i += 1) { out.push(PUSH); out.push(L(c[i], 'premise')); at.push(out.length); }
  out.push(PUSH); out.push(L(x[0], 'premise')); let have = out.length;
  for (let i = 0; i < k; i += 1) { out.push(L(c[i], 'carry', [at[i]])); out.push(L(x[i + 1], 'detachment', [have, out.length])); have = out.length; }
  let concl = `<${x[0]}⊃${x[k]}>`; out.push(POP); out.push(L(concl, 'fantasy'));
  for (let i = k - 1; i >= 0; i -= 1) { concl = `<${c[i]}⊃${concl}>`; out.push(POP); out.push(L(concl, 'fantasy')); }
  return Object.freeze(out);
}
/** Taking a line out of a fantasy: the move the rules forbid. */
export const exportOf = (x) => Object.freeze([PUSH, L(x, 'premise'), POP, L(x, 'carry', [2])]);
/** The lines a line rests on, all the way back (by its from links). */
export function restsOn(lines, k) { const out = new Set(); const go = (m) => { for (const i of lines[m - 1]?.from ?? []) if (!out.has(i)) { out.add(i); go(i); } }; go(k); return out; }

const isTaut = (s) => logic.isTautology(String(s).replaceAll('<', '(').replaceAll('>', ')'));
export const tautology = isTaut;
/**
 * Every derivation of up to `max` lines from a small move set (suppose P, Q or ~P; step out; double tilde in front or
 * out; join; separate; carry in; detach), each line checked by the rules. Returns the derivations and their theorems.
 */
export function searchSmall(max = 6) {
  const out = []; const SUPPOSE = ['P', 'Q', '~P'];
  const open = (ls) => { const st = []; ls.forEach((l, k) => { if (l.by === 'premise') st.push(k + 1); if (l.by === 'pop') st.pop(); }); return st; };
  const visible = (ls) => { const vis = []; const sc = [[]]; ls.forEach((l, k) => { if (l.by === 'push') sc.push([]); else if (l.by === 'pop') sc.pop(); else sc.at(-1).push(k + 1); }); for (const s of sc) vis.push(...s); return { vis, inner: sc.at(-1), depth: sc.length - 1 }; };
  const ok = (ls) => checkGEB(ls).filter((f) => f !== 'a fantasy is left open').length === 0;
  function grow(ls) {
    out.push(ls);
    if (ls.length >= max) return;
    const { vis, inner, depth } = visible(ls); const op = open(ls); const cands = [];
    if (ls.length + 2 <= max) for (const x of SUPPOSE) cands.push([PUSH, L(x, 'premise')]);
    if (op.length && ls.length + 2 <= max) { const last = ls.at(-1); if (last.f && inner.length) cands.push([POP, L(`<${ls[op.at(-1) - 1].f}⊃${ls[inner.at(-1) - 1].f}>`, 'fantasy')]); }
    for (const k of vis) {
      const f = ls[k - 1].f;
      for (const t of tildeVariants(f)) if (t.length <= 8 && (t === `~~${f}` || t.length < f.length)) cands.push([L(t, 'double-tilde', [k])]);
      const tr = parseG(f); if (tr?.op === 'and') for (const s of [showG(tr.a), showG(tr.b)]) cands.push([L(s, 'separation', [k])]);
      if (depth > 0 && !inner.includes(k)) cands.push([L(f, 'carry', [k])]);
      for (const m of vis) { const g = ls[m - 1].f; const j = `<${f}∧${g}>`; if (j.length <= 8) cands.push([L(j, 'joining', [k, m])]); const tm = parseG(g); if (tm?.op === 'imp' && showG(tm.a) === f) cands.push([L(showG(tm.b), 'detachment', [k, m])]); }
    }
    for (const add of cands) { const next = [...ls, ...add]; if (next.length <= max && ok(next)) grow(next); }
  }
  grow([]);
  return out.map((ls) => ({ lines: ls, theorems: theoremsOf(ls) }));
}
export { isWellFormed };
