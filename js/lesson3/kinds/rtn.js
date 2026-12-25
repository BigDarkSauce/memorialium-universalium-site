/**
 * Set for plates of kind `rtn` (js/arche/c1-plates/kinds/rtn.js), built like episode 5's rooms: a network is a row of
 * stone rooms (its states) joined by brass corridors (its arcs), each corridor's label cut in its metal; a corridor that
 * calls a network is glowing thread, and the base arcs (those that end without a call) are chalk. Below, the input lies
 * as stone tiles with their tokens.
 * At step k the parse (js/core/geb/rtn.js) makes its first k moves, one after another as the set settles: a gold bead walks
 * from room to room, a call opens a smaller copy of the network one level down (a thread runs down to it and back up when
 * it returns), each token read turns its tile gold, and a brass bowl is pushed on the stack for every open call.
 * While an act asks about the parse (depth, calls, reads, the trace) the parse is not shown; the trace act's moves lie as
 * loose tablets in the act's own order. Every move is the parse's own; nothing is drawn that the parse did not make.
 */
import { rtn } from '../../core/geb/index.js';

const HIDE_TRACE = new Set(['depth', 'calls', 'reads', 'trace']);
const SHRINK = 0.66; const ROOM = 0.38; const GAP = 2.4; const PACE = 0.75;
const TAPE_Y = -2.55; const TILE = 0.5; const BOWLS = Object.freeze({ x: 4.9, y: -1.9, step: 0.34, r: 0.5, depth: 0.26 });
const WORDS = { en: { input: 'input', stack: 'stack', base: 'base: no call', moves: 'moves to order' }, ru: { input: 'вход', stack: 'стек', base: 'база: без вызова', moves: 'ходы по порядку' } };

export default function make(kit) {
  const { fresh, put, digits, TONE, GATHER, grain, markBody, solidity, settle, span } = kit;
  const parsed = (plate) => rtn.parse(plate.grammar, rtn.tokens(plate.input));
  const toks = (plate) => rtn.tokens(plate.input);
  const isCall = (plate, label) => Object.hasOwn(plate.grammar.networks, label);
  const shownMoves = (plate, step, hide) => (HIDE_TRACE.has(hide?.what) ? 0 : Math.max(0, Math.min(step ?? Infinity, parsed(plate).trace.length)));

  /** Where the parse stands after each move: { depth, net, state }, following the arcs the trace takes. */
  function walkOf(plate) {
    const g = plate.grammar; const out = []; const state = {}; const net = {}; const back = {};
    for (const e of parsed(plate).trace) {
      if (e.type === 'call') {
        const d = e.depth;
        if (d > 1) { const arc = g.networks[net[d - 1]].arcs.find((a) => a.from === state[d - 1] && a.label === e.net); back[d - 1] = arc ? arc.to : state[d - 1]; }
        net[d] = e.net; state[d] = g.networks[e.net].start; out.push({ type: 'call', depth: d, net: e.net, state: state[d] });
      } else if (e.type === 'read') {
        const d = e.depth; const arc = g.networks[net[d]].arcs.find((a) => a.from === state[d] && a.label === e.sym);
        state[d] = arc ? arc.to : state[d]; out.push({ type: 'read', depth: d, net: net[d], state: state[d], sym: e.sym });
      } else if (e.depth > 1) { const d = e.depth - 1; state[d] = back[d]; out.push({ type: 'return', depth: d, net: net[d], state: state[d], from: e.depth }); }
      else out.push({ type: 'return', depth: 1, net: net[1], state: state[1], from: 1 });
    }
    return out;
  }
  /** The networks drawn at each level: level 1 is the main network; level d + 1 is the network first called from level d. */
  function levelsOf(plate, moves) {
    const g = plate.grammar; const trace = parsed(plate).trace.slice(0, moves);
    const deepest = Math.max(1, ...trace.map((e) => e.depth));
    return Array.from({ length: deepest }, (_, i) => (i === 0 ? g.main : trace.find((e) => e.type === 'call' && e.depth === i + 1)?.net ?? g.main));
  }
  const levelGeo = (d) => {
    let y = 2.15; let s = 1;
    for (let k = 1; k < d; k += 1) { y -= 1.85 * s; s *= SHRINK; }
    return { s, y, x0: -3.1 + (d - 1) * 1.05 };
  };
  function netGeo(plate, name, d) {
    const net = plate.grammar.networks[name]; const L = levelGeo(d);
    const ids = [...new Set([net.start, ...net.arcs.flatMap((a) => [a.from, a.to])])].sort((a, b) => a - b);
    const room = new Map(ids.map((id, i) => [id, [L.x0 + i * GAP * L.s, L.y, 0]]));
    const r = ROOM * L.s;
    const arcs = net.arcs.map((a, i) => {
      const p = room.get(a.from); const q = room.get(a.to); const ia = ids.indexOf(a.from); const ib = ids.indexOf(a.to);
      let path;
      if (a.from === a.to) path = Array.from({ length: 17 }, (_, k) => { const t = Math.PI * 0.15 + (k / 16) * Math.PI * 0.7; return [p[0] - 0.55 * r * Math.cos(t) * 1.6, p[1] + r + 0.75 * L.s * Math.sin(t), 0.04]; });
      else {
        const dir = Math.sign(q[0] - p[0]); const adjacent = Math.abs(ib - ia) === 1 && ib > ia;
        const bow = adjacent ? 0 : (ib > ia ? 1 : -1) * (0.62 + 0.12 * Math.abs(ib - ia)) * L.s;
        path = Array.from({ length: 17 }, (_, k) => { const u = k / 16; const x = p[0] + dir * r + (q[0] - p[0] - 2 * dir * r) * u; const lift = bow ? bow * Math.sin(Math.PI * u) + Math.sign(bow) * r * 0.8 * Math.sin(Math.PI * u) : 0; return [x, L.y + lift, 0.04]; });
      }
      const call = isCall(plate, a.label); const base = d >= 1 && name === plate.grammar.main && (plate.base ?? []).includes(i);
      return { ...a, i, path, mid: path[8], call, base };
    });
    return { name, d, L, ids, room, r, arcs, net };
  }
  const beadAt = (plate, w) => { const g = netGeo(plate, w.net, w.depth); const p = g.room.get(w.state); return [p[0], p[1] + g.r + 0.17 * g.L.s, 0.22]; };
  /** The thread of every call and return among the first k moves: a curve from where the bead stood to where it went. */
  function linksOf(plate, k) {
    const walk = walkOf(plate); const out = [];
    for (let q = 1; q < Math.min(k, walk.length); q += 1) {
      const w = walk[q]; if (!(w.type === 'call' || (w.type === 'return' && w.from > 1))) continue;
      const a = beadAt(plate, walk[q - 1]); const b = beadAt(plate, w); const side = w.type === 'call' ? -0.35 : 0.35;
      out.push(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [a[0] + (b[0] - a[0]) * u + side * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u, 0.14 + 0.1 * Math.sin(Math.PI * u)]; }));
    }
    return out;
  }
  const tileAt = (plate, i) => { const n = toks(plate).length; return [-0.9 + (i - (n - 1) / 2) * (TILE + 0.08), TAPE_Y, 0]; };
  const bowlAt = (k) => [BOWLS.x, BOWLS.y + k * BOWLS.step, 0];
  /** When move j happens, in seconds since the step began (the moves play one after another once the set has gathered). */
  const moveTime = (j) => GATHER + 0.7 + PACE * j;
  /** The moves an open trace act asks to order, as the learner has them: the act's own order and labels when the room
   *  passes them; otherwise every move of the parse, said as the act says them, in a fixed shuffle that is never the
   *  parse's own order. */
  const scramble = (m) => { const step = [5, 3, 7, 2].find((k) => m % k !== 0 && m > 2) ?? 1; const out = Array.from({ length: m }, (_, k) => (k * step + 1) % m); return out.every((x, k) => x === k) ? out.reverse() : out; };
  const sayMove = (e) => (e.type === 'read' ? `read ${e.sym} at depth ${e.depth}` : e.type === 'call' ? `call ${e.net}, now at depth ${e.depth}` : `return from depth ${e.depth}`);
  function looseMoves(plate, hide) {
    if (hide?.what !== 'trace') return null;
    if (Array.isArray(hide.order)) return hide.order.map((id) => ({ id, text: hide.labels?.[id] ?? id }));
    const trace = parsed(plate).trace;
    return scramble(trace.length).map((k) => ({ id: `m${k}`, text: sayMove(trace[k]) }));
  }
  const traceOrder = (hide, plate) => (hide?.what === 'trace' ? looseMoves(plate, hide) : null);
  const looseAt = (k, m) => { const per = 3; const row = Math.floor(k / per); const j = k % per; const w = Math.min(per, m - row * per); return [(j - (w - 1) / 2) * 3.55 + (row % 2) * 0.4, 0.55 - row * 0.85, 0.5 + row * 0.25]; };

  function form(plate, step, hide) {
    const f = fresh(); let at = 0; const moves = shownMoves(plate, step, hide); const levels = levelsOf(plate, moves);
    const path = (pts, count, tone, k, mat) => { for (let q = 0; q < count; q += 1) { const u = (q + grain(at + q, 91)) / count; const sI = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(sI)); const v = sI - i; const a = pts[i]; const b = pts[i + 1]; put(f, at + q, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], tone, k, mat); } at += count; };
    const disc = (c, r, count, tone, k, mat) => { for (let q = 0; q < count; q += 1) { const rr = r * Math.sqrt(grain(at + q, 92)); const t = grain(at + q, 93) * Math.PI * 2; put(f, at + q, [c[0] + rr * Math.cos(t), c[1] + rr * Math.sin(t), c[2] + 0.07], tone, k, mat); } at += count; };
    const s1 = at;
    levels.forEach((name, i) => { const g = netGeo(plate, name, i + 1); for (const p of g.room.values()) disc(p, g.r, Math.round(160 * g.L.s + 40), TONE.stone, 0.5, 'stone'); });
    toks(plate).forEach((_, i) => disc(tileAt(plate, i), TILE * 0.5, 60, TONE.stone, 0.4, 'stone'));
    markBody(f, s1, at - s1, 1);
    const s2 = at;
    levels.forEach((name, i) => { const g = netGeo(plate, name, i + 1); g.arcs.forEach((a) => path(a.path, Math.round(150 * g.L.s + 30), a.call ? TONE.thread : a.base ? TONE.chalk : TONE.brass, 1.1, a.call ? 'thread' : a.base ? 'chalk' : 'brass')); });
    markBody(f, s2, at - s2, 2);
    const s3 = at;
    levels.forEach((name, i) => { const g = netGeo(plate, name, i + 1); g.arcs.forEach((a) => { at = digits(f, at, a.label, [a.mid[0], a.mid[1], 0.16], { per: 60, h: 0.42 * g.L.s, gap: 0.3, tone: TONE.light, mat: 'brass' }); }); });
    toks(plate).forEach((t, i) => { const p = tileAt(plate, i); at = digits(f, at, t, [p[0], p[1], 0.2], { per: 60, h: 0.34, gap: 0.3, tone: TONE.light, mat: 'brass' }); });
    const order = traceOrder(hide, plate);
    if (order) order.forEach((_, k) => { const p = looseAt(k, order.length); for (let q = 0; q < 120; q += 1) put(f, at + q, [p[0] + (grain(at + q, 94) - 0.5) * 3.2, p[1] + (grain(at + q, 95) - 0.5) * 0.6, p[2] + 0.16], TONE.stone, 0.4, 'stone'); at += 120; });
    markBody(f, s3, at - s3, 3);
    // The threads of the calls made so far: down from the calling room into the copy, and back up when it returns.
    if (moves) { const L = linksOf(plate, moves); const per = L.length ? Math.floor(500 / L.length) : 0; const l0 = at; L.forEach((l) => path(l, per, TONE.thread, 0.8, 'thread')); markBody(f, l0, at - l0, 2); }
    return f;
  }

  function bodies(plate, step, local, hide) {
    const out = []; const moves = shownMoves(plate, step, hide); const levels = levelsOf(plate, moves);
    const trace = parsed(plate).trace; const walk = walkOf(plate);
    // A level opens when the parse first calls down into it.
    const opened = levels.map((_, i) => (i === 0 ? 0 : moveTime(trace.findIndex((e) => e.type === 'call' && e.depth === i + 1))));
    levels.forEach((name, i) => {
      const g = netGeo(plate, name, i + 1); const t0 = i === 0 ? GATHER + 0.1 : opened[i]; const s = solidity(local, t0);
      for (const [id, p] of g.room) {
        out.push({ id: `room${i}.${id}`, kind: 'disc', material: 'stone', channel: 1, solid: s, pos: [p[0], p[1], -0.04], radius: g.r, thick: 0.14 * g.L.s + 0.04 });
        if (g.net.accept.includes(id)) out.push({ id: `acc${i}.${id}`, kind: 'band', material: 'gold', channel: 1, solid: s, path: Array.from({ length: 40 }, (_, k) => [p[0] + g.r * 1.22 * Math.cos((k / 40) * 2 * Math.PI), p[1] + g.r * 1.22 * Math.sin((k / 40) * 2 * Math.PI), 0.03]), width: 0.05 * g.L.s + 0.01, twist: 0, closed: true });
      }
      const st = g.room.get(g.net.start);
      out.push({ id: `entry${i}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [st[0] - g.r - 0.75 * g.L.s, st[1], 0.04], b: [st[0] - g.r - 0.05, st[1], 0.04], thick: 0.03 * g.L.s + 0.008 });
      const groups = { brass: [], thread: [], chalk: [] };
      g.arcs.forEach((a) => groups[a.call ? 'thread' : a.base ? 'chalk' : 'brass'].push(a.path));
      for (const [m, paths] of Object.entries(groups)) if (paths.length) out.push({ id: `arcs${i}.${m}`, kind: 'tubes', material: m, channel: 2, solid: solidity(local, t0 + 0.2), paths, thick: 0.034 * g.L.s + 0.008 });
      g.arcs.forEach((a) => out.push({ id: `lab${i}.${a.i}`, kind: 'text', text: a.label, pos: [a.mid[0], a.mid[1], 0.16], height: 0.46 * g.L.s, font: 'mono', material: a.call ? 'gold' : a.base ? 'chalk' : 'brass', channel: 3, solid: solidity(local, t0 + 0.4) }));
    });
    // The input: a tile per token, gold once the parse has read it.
    const readBy = (j) => trace.slice(0, j).filter((e) => e.type === 'read').length;
    let readNow = 0; for (let j = 0; j < moves; j += 1) if (local >= moveTime(j)) readNow = readBy(j + 1);
    toks(plate).forEach((t, i) => {
      const p = tileAt(plate, i); const read = i < readNow;
      out.push({ id: `tile${i}`, kind: 'slab', material: read ? 'gold' : 'stone', channel: 1, solid: solidity(local, GATHER + 0.05 * i), pos: [p[0], p[1], -0.05], size: [TILE, TILE, 0.14] });
      out.push({ id: `tok${i}`, kind: 'text', text: t, pos: [p[0], p[1], 0.1], height: 0.38, font: 'mono', material: read ? 'iron' : 'chalk', channel: 3, solid: solidity(local, GATHER + 0.4) });
    });
    const order = traceOrder(hide, plate);
    if (order) order.forEach(({ id, text }, k) => {
      const p = looseAt(k, order.length); const sol = solidity(local, GATHER + 0.3 + 0.15 * k); const rot = [-0.3, (k - 2.5) * 0.06, k % 2 ? 0.05 : -0.04];
      out.push({ id: `move${k}`, kind: 'slab', material: 'stone', channel: 3, solid: sol, pos: p, size: [3.3, 0.6, 0.26], rot });
      out.push({ id: `movet${k}:${id}`, kind: 'text', text, pos: [p[0], p[1] + 0.04, p[2] + 0.2], height: 0.2, font: 'mono', material: 'chalk', channel: 3, solid: sol, rot });
    });
    if (!moves) return out;
    // The walk: which move the set has reached by now, and the bead easing from the last spot to the next.
    let j = -1; for (let q = 0; q < moves; q += 1) if (local >= moveTime(q)) j = q;
    const spot = (q) => beadAt(plate, walk[Math.max(0, q)]);
    const from = spot(j - 1); const to = spot(j); const u = j < 0 ? 0 : settle(0, 1, local - moveTime(j), 5);
    const bead = j < 0 ? spot(0) : from.map((x, i) => x + (to[i] - x) * u + (i === 1 ? 0.35 * Math.sin(Math.PI * u) * (walk[j].depth !== walk[Math.max(0, j - 1)].depth ? 1 : 0.3) : 0));
    out.push({ id: 'bead', kind: 'spheres', material: 'gold', channel: 2, solid: solidity(local, GATHER + 0.4), radius: 0.15, points: [bead] });
    // The threads of the calls made by now: down into each copy, and back up when it returns.
    const links = linksOf(plate, j + 1); if (links.length) out.push({ id: `links${links.length}`, kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, GATHER + 0.4) * 0.9, paths: links, thick: 0.02 });
    // The stack: a bowl for every call still open, pushed down from above and lifted off on return.
    const after = (q) => (q < 0 ? 0 : trace[q].type === 'return' ? trace[q].depth - 1 : trace[q].depth);
    const depthAt = after(j); const prevDepth = after(j - 1);
    const sink = j < 0 ? 0 : settle(1, 0, local - moveTime(j), 4);
    const maxD = Math.max(1, ...trace.map((e) => e.depth));
    for (let k = 0; k < maxD; k += 1) {
      const on = k < depthAt; const leaving = !on && k < prevDepth; if (!on && !leaving) continue;
      const p = bowlAt(k); const lift = on && k >= prevDepth ? sink * 0.9 : leaving ? (1 - sink) * 0.9 : 0;
      out.push({ id: `bowl${k}`, kind: 'bowl', material: 'brass', channel: 2, solid: solidity(local, GATHER + 0.4) * (leaving ? sink : 1), pos: [p[0], p[1] + lift, p[2]], radius: BOWLS.r, depth: BOWLS.depth });
    }
    out.push({ id: 'floor', kind: 'bar', material: 'iron', channel: 2, solid: solidity(local, GATHER + 0.3), a: [BOWLS.x - 0.7, BOWLS.y - BOWLS.depth - 0.04, 0], b: [BOWLS.x + 0.7, BOWLS.y - BOWLS.depth - 0.04, 0], thick: 0.04 });
    return out;
  }

  function labels(plate, step, local, lang, hide, marks = []) {
    const W = WORDS[lang] ?? WORDS.en; const a = span(local, GATHER + 0.4, GATHER + 1.2); const moves = shownMoves(plate, step, hide);
    const out = [{ id: 'input', text: W.input, at: [tileAt(plate, 0)[0] - 0.95, TAPE_Y, 0], tone: 'dim', size: 'sm', alpha: a }];
    levelsOf(plate, moves).forEach((name, i) => { const g = netGeo(plate, name, i + 1); out.push({ id: `net${i}`, text: name, at: [g.L.x0 - 1.3 * g.L.s, g.L.y + 0.05, 0], tone: 'gold', size: i ? 'sm' : 'md', lang: 'zxx', alpha: i ? span(local, moveTime(parsed(plate).trace.findIndex((e) => e.type === 'call' && e.depth === i + 1)) + 0.3, 99) : a }); });
    const g1 = netGeo(plate, plate.grammar.main, 1); const base = g1.arcs.find((x) => x.base);
    if (base && (marks.includes('base') || step === 0) && !traceOrder(hide, plate)) out.push({ id: 'base', text: W.base, at: [base.mid[0], base.mid[1] + 0.42, 0.2], tone: 'light', size: 'xs', alpha: a });
    if (moves) out.push({ id: 'stack', text: W.stack, at: [BOWLS.x, BOWLS.y - 0.65, 0], tone: 'dim', size: 'sm', alpha: a });
    if (traceOrder(hide, plate)) out.push({ id: 'moves', text: W.moves, at: [0, 1.15, 0.6], tone: 'dim', size: 'sm', alpha: a });
    return out;
  }

  return {
    form, bodies, labels,
    camera: () => ({ pos: [0.7, -0.1, 11.6], look: [0.7, -0.2, 0], span: 12.4 }),
    /** The map's picture: the network; the step's last move (the bead's room and the stack); an act on the parse, the tape. */
    focus(plate, step, hide, ask) {
      const moves = shownMoves(plate, step, hide);
      if (traceOrder(hide, plate)) return { pos: [0, -0.2, 8.4], look: [0, -0.3, 0], span: 11 };
      if (HIDE_TRACE.has(ask?.what) || !moves) return { pos: [-0.2, 0.9, 7.4], look: [-0.2, 0.6, 0], span: 9.2 };
      if (moves >= parsed(plate).trace.length) return { pos: [0.7, -0.1, 10.6], look: [0.7, -0.2, 0], span: 11.4 };
      const w = walkOf(plate)[moves - 1]; const b = beadAt(plate, w);
      return { pos: [(b[0] + BOWLS.x) / 2 - 0.6, (b[1] + BOWLS.y) / 2, 8.2], look: [(b[0] + BOWLS.x) / 2 - 0.6, (b[1] + BOWLS.y) / 2 - 0.2, 0], span: 9 };
    },
    cue(plate, step, hide, ask) {
      const r = parsed(plate); const moves = shownMoves(plate, step, hide);
      if (ask?.what === 'depth') return `deepest stack: ${hide ? '?' : r.depth}`;
      if (ask?.what === 'calls') return `calls: ${hide ? '?' : r.calls}`;
      if (ask?.what === 'reads') return `tokens read: ${hide ? '?' : r.reads}`;
      if (ask?.what === 'trace') return hide ? `${traceOrder(hide, plate).length} moves to order` : `${r.trace.length} moves, deepest ${r.depth}`;
      if (ask?.what === 'accepts') return `which string does ${plate.grammar.main} accept?`;
      if (!moves) return `${plate.grammar.main}: ${plate.grammar.networks[plate.grammar.main].arcs.length} arcs · input ${plate.input}`;
      const e = r.trace[moves - 1];
      return `move ${moves} of ${r.trace.length}: ${e.type === 'read' ? `read ${e.sym}` : `${e.type} ${e.net}`}, depth ${e.depth}`;
    },
  };
}
