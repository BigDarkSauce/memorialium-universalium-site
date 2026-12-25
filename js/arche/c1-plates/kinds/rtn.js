/**
 * Plate kind "rtn": recursive transition networks (js/core/geb/rtn.js). Each network is drawn as a row of states with
 * labelled arcs (a token to read, or a network to call, its own included), every arc cut where its label stands; below,
 * the input and the trace of its parse: one column per move, as tall as the stack is deep at that move.
 * plate: { grammar: { main, networks }, input: '(())', base?: [arc index of the main network] }
 * step: how many moves of the trace are shown (0 = the networks and the input alone)
 * shows.marks: 'base' sets the base arcs (those that end without a call) apart.
 *
 * asks (value):  { what: 'depth', input? }   the deepest stack of the parse (of the plate's input, or another)
 *                { what: 'calls' }           how many times a network is called
 *                { what: 'reads' }           how many tokens are read
 * asks (pick):   { what: 'accepts' }         the option (an input) the network accepts
 * asks (order):  { what: 'trace' }           moves "call B 2", "read ( 1", "return B 2" in the order the parse makes them
 */
import { rtn } from '../../../core/geb/index.js';
import { marks, sheet, widthOf, ring, head, say } from '../draw.js';

export const KIND = 'rtn';
const HIDE_TRACE = new Set(['depth', 'calls', 'reads', 'trace']);
const list = (v) => (Array.isArray(v) ? v : []);

const parsed = (plate) => rtn.parse(plate.grammar, rtn.tokens(plate.input));
const eventKey = (e) => `${e.type} ${e.type === 'read' ? e.sym : e.net} ${e.depth}`;

export function check(plate) {
  const out = rtn.check(plate.grammar);
  if (out.length) return out;
  if (typeof plate.input !== 'string' || !parsed(plate).ok) out.push(`the network does not accept the input "${String(plate.input)}"`);
  const arcs = plate.grammar.networks[plate.grammar.main].arcs;
  for (const b of list(plate.base)) if (!(Number.isInteger(b) && b >= 0 && b < arcs.length)) out.push(`base arc ${String(b)} is not an arc of the main network`);
  return out;
}

export const steps = (plate) => parsed(plate).trace.length;

export function answer(plate, ask) {
  const r = ask?.input === undefined ? parsed(plate) : rtn.parse(plate.grammar, rtn.tokens(String(ask.input)));
  if (!r.ok) return null;
  if (ask?.what === 'depth') return r.depth;
  if (ask?.what === 'calls') return r.calls;
  if (ask?.what === 'reads') return r.reads;
  return null;
}

export function test(plate, ask, value) {
  return ask?.what === 'accepts' && typeof value === 'string' && rtn.accepts(plate.grammar, rtn.tokens(value));
}

/** Trace moves in the order the parse makes them; each value must name exactly one move. */
export function order(plate, ask, values) {
  if (ask?.what !== 'trace') return null;
  const keys = parsed(plate).trace.map(eventKey);
  const at = values.map((v) => keys.indexOf(v));
  if (at.some((i, k) => i < 0 || keys.lastIndexOf(values[k]) !== i) || new Set(at).size !== at.length) return null;
  return values.map((v, k) => [at[k], v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

export function facts(plate) {
  const r = parsed(plate); const nets = Object.values(plate.grammar.networks);
  const states = nets.reduce((n, net) => n + new Set([net.start, ...net.arcs.flatMap((a) => [a.from, a.to])]).size, 0);
  return [r.trace.length, r.depth, r.calls, r.reads, rtn.tokens(plate.input).length, states, nets.reduce((n, net) => n + net.arcs.length, 0), nets.length];
}

// --- drawing --------------------------------------------------------------------------------------------------------
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The piece of a cubic between t0 and t1 (de Casteljau, twice). */
function piece(p, t0, t1) {
  const split = (q, t) => {
    const a = lerp(q[0], q[1], t); const b = lerp(q[1], q[2], t); const c = lerp(q[2], q[3], t);
    const d = lerp(a, b, t); const e = lerp(b, c, t); const f = lerp(d, e, t);
    return [[q[0], a, d, f], [f, e, c, q[3]]];
  };
  const left = split(p, t1)[0];
  return split(left, t0 / t1)[1];
}
const at = (p, t) => piece(p, 0, Math.max(t, 1e-6))[3];
const r2 = (n) => Math.round(n * 100) / 100;
const cubic = (q) => `M${r2(q[0][0])} ${r2(q[0][1])} C${q.slice(1).map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' ')}`;

const WORDS = {
  input: { en: 'input', ru: 'вход' },
  legend: { en: 'one column per move: the stack at that move; shaded, a call; dashed, a return', ru: 'столбик на каждый ход: стек в этот ход; тень — вызов, пунктир — возврат' },
  legendShort: { en: 'a column per move: the stack', ru: 'столбик на ход: стек' },
};

function drawNetwork(m, s, compact, name, net, top, { base, showBase, nets }) {
  const ids = [...new Set([net.start, ...net.arcs.flatMap((a) => [a.from, a.to])])].sort((a, b) => a - b);
  const R = 13; const up = 70; const y = top + up;
  const x0 = s.pad + (compact ? 54 : 84); const x1 = s.w - s.pad - 24;
  const gapX = ids.length > 1 ? (x1 - x0) / (ids.length - 1) : 0;
  const pos = new Map(ids.map((id, i) => [id, [x0 + i * gapX, y]]));
  m.text(`nn${name}`, s.pad + 2, y + 5, name, { size: s.text + 2, ink: 'b-ink', weight: 700, lang: 'zxx' });
  m.line(`en${name}`, s.pad + 22, y, x0 - R - 2, y, { ink: 'ink-3', width: 1.25 });
  m.path(`eh${name}`, head(x0 - R - 1, y, 1, 0, 7), { ink: 'ink-3', fill: 'ink-3', width: 0.5 });
  for (const id of ids) {
    const [x] = pos.get(id);
    m.path(`st${name}.${id}`, ring(x, y, R), { ink: 'ink', width: 1.5 });
    if (net.accept.includes(id)) m.path(`sa${name}.${id}`, ring(x, y, R - 4), { ink: 'ink', width: 1.1 });
  }
  net.arcs.forEach((a, i) => {
    const [ax] = pos.get(a.from); const [bx] = pos.get(a.to);
    const ia = ids.indexOf(a.from); const ib = ids.indexOf(a.to);
    let q;
    if (a.from === a.to) q = [[ax - 7, y - R + 2], [ax - 30, y - 58], [ax + 30, y - 58], [ax + 7, y - R + 2]];
    else if (ib === ia + 1) { const p0 = [ax + R, y]; const p3 = [bx - R - 1, y]; q = [p0, lerp(p0, p3, 1 / 3), lerp(p0, p3, 2 / 3), p3]; }
    else { const dir = ib > ia ? -1 : 1; const H = 64 * dir; q = [[ax, y + R * dir], [ax, y + H], [bx, y + H], [bx, y + (R + 1) * dir]]; }
    const isCall = Object.hasOwn(nets, a.label);
    const len = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + 1.2 * Math.abs(q[1][1] - q[0][1]);
    const bw = widthOf(a.label, s.text, true) + 14; const bh = 22;
    const cut = Math.min(0.4, (Math.max(bw, bh) / 2 + 5) / Math.max(len, 1));
    const ink = showBase && base.includes(i) ? 'accent' : isCall ? 'b' : 'ink-3';
    m.path(`a${name}.${i}`, cubic(piece(q, 0, 0.5 - cut)), { ink, width: 1.4 });
    m.path(`b${name}.${i}`, cubic(piece(q, 0.5 + cut, 1)), { ink, width: 1.4 });
    const tip = q[3]; const from = at(q, 0.97);
    m.path(`h${name}.${i}`, head(tip[0], tip[1], tip[0] - from[0], tip[1] - from[1], 7), { ink, fill: ink, width: 0.5 });
    const [mx, my] = at(q, 0.5);
    m.rect(`lb${name}.${i}`, mx - bw / 2, my - bh / 2, bw, bh, { ink, fill: isCall ? 'b-wash' : 'paper-lit', width: 1.1 });
    m.text(`lt${name}.${i}`, mx, my + 5, a.label, { size: s.text, anchor: 'middle', ink: 'ink', weight: isCall ? 700 : undefined, lang: 'zxx' });
  });
  return y + 70;
}

export function draw(plate, { step = steps(plate), compact = false, hide = null, show = [], lang = 'en' }) {
  const s = sheet(compact); const m = marks('r');
  const names = [plate.grammar.main, ...Object.keys(plate.grammar.networks).filter((n) => n !== plate.grammar.main)];
  let y = s.pad;
  for (const name of names) y = drawNetwork(m, s, compact, name, plate.grammar.networks[name], y, { base: list(plate.base), showBase: show.includes('base') && name === plate.grammar.main, nets: plate.grammar.networks }) + 8;
  const r = parsed(plate); const toks = rtn.tokens(plate.input);
  const hidden = HIDE_TRACE.has(hide?.what);
  const shown = hidden ? 0 : Math.max(0, Math.min(step, r.trace.length));
  const read = r.trace.slice(0, shown).filter((e) => e.type === 'read').length;
  // the input, its read tokens shaded
  const label = say(WORDS.input, lang);
  m.text('inl', s.pad, y + 16, label, { size: s.note, ink: 'ink-3', role: 'note' });
  const tw = compact ? 22 : 28; const tx = s.pad + widthOf(label, s.note) + 10;
  toks.forEach((t, i) => {
    m.rect(`in${i}`, tx + i * tw, y, tw - 4, 24, { ink: i < read ? 'b' : 'ink-3', fill: i < read ? 'b-wash' : 'paper-lit', width: 1 });
    m.text(`it${i}`, tx + i * tw + (tw - 4) / 2, y + 17, t, { size: s.text, anchor: 'middle', ink: 'ink', lang: 'zxx' });
  });
  y += 40;
  if (hidden) {
    m.text('q', s.pad + 8, y + 18, '?', { size: 18, ink: 'accent-ink', weight: 700 });
    return { w: s.w, h: Math.ceil(y + 30 + s.pad), objects: m.list };
  }
  if (shown === 0) return { w: s.w, h: Math.ceil(y + s.pad), objects: m.list };
  const n = r.trace.length; const cw = Math.min(40, (s.w - 2 * s.pad - 10) / n); const fh = 14;
  const baseY = y + r.depth * fh + 4;
  r.trace.slice(0, shown).forEach((e, k) => {
    const x = s.pad + 4 + k * cw;
    for (let lv = 0; lv < e.depth; lv += 1) {
      const top = lv === e.depth - 1;
      const fill = top && e.type === 'call' ? 'b-wash' : top && e.type === 'return' ? 'paper-2' : 'paper-lit';
      m.rect(`col${k}.${lv}`, x, baseY - (lv + 1) * fh, cw - 4, fh - 2, { ink: top && e.type === 'call' ? 'b' : 'ink-3', fill, width: 1, ...(top && e.type === 'return' ? { dash: '3 2' } : {}) });
    }
    const text = e.type === 'read' ? e.sym : e.net;
    m.text(`cl${k}`, x + (cw - 4) / 2, baseY + 16, text, { size: s.note, anchor: 'middle', ink: e.type === 'call' ? 'b-ink' : e.type === 'return' ? 'ink-3' : 'ink', weight: e.type === 'call' ? 700 : undefined, role: 'note', lang: 'zxx' });
  });
  const legend = say(compact ? WORDS.legendShort : WORDS.legend, lang);
  m.text('lg', s.pad, baseY + 40, legend, { size: s.note, ink: 'ink-3', role: 'note' });
  return { w: s.w, h: Math.ceil(baseY + 48 + s.pad), objects: m.list };
}
