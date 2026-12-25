/**
 * Pattern A10: where a lifecycle's stages stand on the plate, computed once at authoring time
 * (tools/lesson-layouts.mjs) and stored in the lesson, in the S4 plate's own layout format
 * (mu-chart-layout/1, js/figure/chart/layout.js). Pure.
 *
 * A life cycle is drawn as textbooks draw it: the stages that come round again stand on a ring, read
 * clockwise from the first; a stage off the ring (a death, an end) stands outside the stage it leaves. On a
 * phone the ring is a column read downward, the move that closes the cycle runs back up the left side, and an
 * off-ring stage stands to the right of the stage it leaves. elk's layered layout (S4) cannot make a ring:
 * this layout is used instead, and says so (`engine`).
 *
 *   ringLayout(chart, { lang, compact }) -> layout   (engine 'ring' wide, 'column' compact)
 *   cycleOf(chart)                       -> { ring: [stage ids], spurs: [{ id, from, key }] }
 */
import { modelOf } from '../../core/chart/index.js';
import { stateText, textWidth, chartHash, FORMAT, PLATE, COMPACT } from '../../figure/chart/layout.js';
import { transitionLines, stateLabel, wrap } from '../../figure/chart/words.js';

const r1 = (n) => Math.round(n * 10) / 10 + 0;
const LINE = 16;

/** The stages a life comes round through (following the first move to a stage not yet passed), and the rest. */
export function cycleOf(chart) {
  const M = modelOf(chart);
  const states = Object.keys(chart.machine.states);
  const first = chart.machine.initial ?? states[0];
  const ring = [];
  for (let s = first; s && !ring.includes(s);) {
    ring.push(s);
    const out = M.transitions.filter((t) => t.src === s && t.target && chart.machine.states[t.target]?.type !== 'final');
    s = (out.find((t) => !ring.includes(t.target)) ?? out.find((t) => t.target === first))?.target;
    if (s === first) break;
  }
  const spurs = states.filter((id) => !ring.includes(id)).map((id) => {
    const t = M.transitions.find((x) => x.target === id && ring.includes(x.src));
    if (!t) throw new RangeError(`the stage "${id}" is reached from no stage of the cycle: the ring layout cannot place it`);
    return { id, from: t.src, key: t.key };
  });
  return { ring, spurs };
}

const sizeOf = (text, lang, D) => {
  const all = text.caption ? [...text.lines, text.caption] : text.lines;
  return { w: r1(Math.max(D.stateMin, Math.max(...all.map((l) => textWidth(l, lang))) + 24)), h: all.length * LINE + 20 };
};

/** The point where the segment from a box's centre towards (tx, ty) leaves the box. */
function border(b, tx, ty) {
  const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;
  const dx = tx - cx; const dy = ty - cy;
  const k = 1 / Math.max(Math.abs(dx) / (b.w / 2) || 0, Math.abs(dy) / (b.h / 2) || 0, 1e-9);
  return [r1(cx + dx * k), r1(cy + dy * k)];
}
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];

function labelBox(lines, lang) {
  return { w: r1(Math.max(...lines.map((l) => textWidth(l, lang))) + 8), h: lines.length * LINE + 4 };
}

/** Where a ray from (ox, oy), inside box b, along (dx, dy) leaves the box. */
function exit(b, ox, oy, dx, dy) {
  const tx = dx > 0 ? (b.x + b.w - ox) / dx : dx < 0 ? (b.x - ox) / dx : Infinity;
  const ty = dy > 0 ? (b.y + b.h - oy) / dy : dy < 0 ? (b.y - oy) / dy : Infinity;
  const t = Math.min(tx, ty);
  return [r1(ox + dx * t), r1(oy + dy * t)];
}

const LOOP_REACH = 30; const LOOP_GAP = 6; const PAIR_OFFSET = 7; const PUSH = 4; const PUSHES = 80;

/**
 * A move from a stage to itself: an arc out of one side of the stage and back into it (the arrow ends on the
 * box), its words beyond the arc on the same side. A chord from a box to itself has no length and no normal.
 */
function loopEdge(b, side, L, lines) {
  const s = side === 'left' ? -1 : 1; const x0 = side === 'left' ? b.x : b.x + b.w; const cy = b.y + b.h / 2;
  const ry = Math.min(b.h / 2 - 4, 14);
  const points = [];
  for (let i = 0; i <= 8; i += 1) {
    const a = -Math.PI / 2 + (Math.PI * i) / 8;
    points.push([r1(x0 + s * LOOP_REACH * Math.cos(a)), r1(cy + ry * Math.sin(a))]);
  }
  const lx = side === 'left' ? x0 - LOOP_REACH - LOOP_GAP - L.w : x0 + LOOP_REACH + LOOP_GAP;
  return { points, label: { x: r1(lx), y: r1(cy - L.h / 2), ...L, lines }, push: [s, 0] };
}

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Does the segment p-q pass through box r? (Liang-Barsky.) */
function crosses([x0, y0], [x1, y1], r) {
  const dx = x1 - x0; const dy = y1 - y0; let t0 = 0; let t1 = 1;
  for (const [p, q] of [[-dx, x0 - r.x], [dx, r.x + r.w - x0], [-dy, y0 - r.y], [dy, r.y + r.h - y0]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t0 < t1;
}

/**
 * Each label in turn moves on along its own way out (its normal, or the side of its loop) until it stands on no
 * stage, no label placed before it and no line of another move. Deterministic: the moves' order is the chart's.
 */
function settle(edges, boxes) {
  const placed = []; const out = {};
  for (const [key, e] of Object.entries(edges)) {
    const lines = Object.entries(edges).filter(([k]) => k !== key).flatMap(([, o]) => o.points.slice(1).map((q, i) => [o.points[i], q]));
    const blocked = (l) => Object.values(boxes).some((b) => overlaps(l, b)) || placed.some((p) => overlaps(l, p)) || lines.some(([p, q]) => crosses(p, q, l));
    let label = e.label;
    for (let i = 0; i < PUSHES && blocked(label); i += 1) label = { ...label, x: label.x + e.push[0] * PUSH, y: label.y + e.push[1] * PUSH };
    label = { ...label, x: r1(label.x), y: r1(label.y) };
    placed.push(label);
    out[key] = { points: e.points, label };
  }
  return out;
}

/** The unit normal of the chord a->b, turned away from the ring's middle (the origin). */
function outward(ax, ay, bx, by) {
  const dx = bx - ax; const dy = by - ay; const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len; let ny = dx / len;
  if (nx * (ax + bx) / 2 + ny * (ay + by) / 2 < 0) { nx = -nx; ny = -ny; }
  return [nx, ny];
}

/**
 * Wide: the ring on an ellipse, labels outside each chord, an off-ring stage outward of the stage it leaves. A
 * move and its reverse between the same two stages are drawn as two chords set apart, each with its words on its
 * own side; a move from a stage to itself is a loop on the stage's outer side.
 */
function placeRing(chart, lang, D, M) {
  const { ring, spurs } = cycleOf(chart);
  const boxes = {}; const n = ring.length;
  const rx = 100 + 40 * n; const ry = 60 + 26 * n;
  const at = (i) => { const a = Math.PI + (2 * Math.PI * i) / n; return [Math.cos(a), Math.sin(a)]; };
  ring.forEach((id, i) => {
    const s = sizeOf(stateText(chart, id, lang, false), lang, D); const [ux, uy] = at(i);
    boxes[id] = { x: ux * rx - s.w / 2, y: uy * ry - s.h / 2, ...s };
  });
  for (const sp of spurs) {
    const s = sizeOf(stateText(chart, sp.id, lang, false), lang, D); const [px, py] = mid(boxes[sp.from]);
    const len = Math.hypot(px, py) || 1;
    boxes[sp.id] = { x: px + (px / len) * (boxes[sp.from].w / 2 + 48 + s.w / 2) - s.w / 2, y: py + (py / len) * 90 - s.h / 2, ...s };
  }
  const edges = {};
  const spurKeys = new Set(spurs.map((s) => s.key));
  const moves = M.transitions.filter((x) => x.target);
  for (const t of moves) {
    const a = boxes[t.src]; const b = boxes[t.target];
    const lines = transitionLines(chart, t, lang, D.edgeChars); const L = labelBox(lines, lang);
    const [ax, ay] = mid(a); const [bx, by] = mid(b);
    if (t.src === t.target) { edges[t.key] = loopEdge(a, ax >= 0 ? 'right' : 'left', L, lines); continue; }
    if (spurKeys.has(t.key)) {
      // A move out of the ring is short: its words stand above both boxes, over the gap between them.
      const p0 = border(a, bx, by); const p1 = border(b, ax, ay);
      const y = Math.min(a.y, b.y) - L.h - 6;
      edges[t.key] = { points: [p0, p1], label: { x: r1((p0[0] + p1[0]) / 2 - L.w / 2), y: r1(y), ...L, lines }, push: [0, -1] };
      continue;
    }
    // The chord's normal, turned away from the ring's middle. A move whose reverse is drawn too takes one side of
    // the pair's common normal (the side of the stage first in the chart's order), the reverse the other.
    const paired = moves.some((u) => u.src === t.target && u.target === t.src);
    let nx; let ny; let off = 0;
    if (paired) {
      const [s0, s1] = [t.src, t.target].sort(); const [p, q] = [mid(boxes[s0]), mid(boxes[s1])];
      [nx, ny] = outward(p[0], p[1], q[0], q[1]);
      if (t.src !== s0) { nx = -nx; ny = -ny; }
      off = PAIR_OFFSET;
    } else [nx, ny] = outward(ax, ay, bx, by);
    const dx = bx - ax; const dy = by - ay; const len = Math.hypot(dx, dy) || 1;
    const p0 = exit(a, ax + nx * off, ay + ny * off, dx / len, dy / len);
    const p1 = exit(b, bx + nx * off, by + ny * off, -dx / len, -dy / len);
    // The label stands clear of the chord by its own half-extent along that normal, so no word sits on the line.
    const mx = (p0[0] + p1[0]) / 2; const my = (p0[1] + p1[1]) / 2;
    const reach = 8 + Math.abs(nx) * L.w / 2 + Math.abs(ny) * L.h / 2;
    const cx = mx + nx * reach; const cy = my + ny * reach;
    edges[t.key] = { points: [p0, p1], label: { x: r1(cx - L.w / 2), y: r1(cy - L.h / 2), ...L, lines }, push: [nx, ny] };
  }
  const first = boxes[ring[0]];
  const dot = { x: r1(first.x + first.w / 2), y: r1(first.y - 46) };
  const initial = { x: dot.x, y: dot.y, r: 6, to: ring[0], points: [[dot.x, r1(dot.y + 6)], [dot.x, r1(first.y)]] };
  return { boxes, edges: settle(edges, boxes), initial };
}

const GAP = 74; const RUN = 22; const LANE = 14; const LANE_STEP = 12; const ENTRY_STEP = 10;

/**
 * Compact: the ring as a column; a move back up the column runs down out of its stage, left to a lane of its
 * own and up into the stage it returns to (a move from a lower stage takes an outer lane); its words stand under
 * its run, left of the column's line when a move goes on down from that stage. A move from a stage to itself is
 * a loop on the stage's right; an off-ring stage stands to the right.
 */
function placeColumn(chart, lang, D, M) {
  const { ring, spurs } = cycleOf(chart);
  const moves = M.transitions.filter((x) => x.target);
  const words = Object.fromEntries(moves.map((t) => { const lines = transitionLines(chart, t, lang, D.edgeChars); return [t.key, { lines, L: labelBox(lines, lang) }]; }));
  const onward = (t) => ring.includes(t.target) && ring.indexOf(t.target) === ring.indexOf(t.src) + 1;
  const back = moves.filter((t) => t.src !== t.target && ring.includes(t.target) && !onward(t))
    .sort((p, q) => ring.indexOf(p.src) - ring.indexOf(q.src));
  const backFrom = (id) => back.filter((t) => t.src === id);
  // Under a stage: each back move's run, 10 apart, then their words stacked under the lowest run.
  const underneath = (id) => { const bs = backFrom(id); return bs.length ? RUN + ENTRY_STEP * (bs.length - 1) + bs.reduce((h, t) => h + 4 + words[t.key].L.h, 0) + 12 : 0; };
  const boxes = {}; const left = 44; const top = 60;
  let y = top; let colW = 0;
  for (const id of ring) colW = Math.max(colW, sizeOf(stateText(chart, id, lang, true), lang, D).w);
  for (const id of ring) {
    const s = sizeOf(stateText(chart, id, lang, true), lang, D);
    boxes[id] = { x: left + (colW - s.w) / 2, y, ...s }; y += s.h + Math.max(GAP, underneath(id));
  }
  for (const sp of spurs) {
    const s = sizeOf(stateText(chart, sp.id, lang, true), lang, D); const from = boxes[sp.from];
    boxes[sp.id] = { x: left + colW + 40, y: from.y, ...s };
  }
  const edges = {};
  const cx = left + colW / 2;
  const goesOn = (id) => moves.some((u) => u.src === id && onward(u));
  // Lanes, inner to outer in the order of the stages the moves leave; a lane stands far enough left for the
  // move's words to fit between it and the column's line when a move goes on down from that stage.
  const lanes = {}; let lane = LANE + LANE_STEP;
  for (const t of back) {
    lane -= LANE_STEP;
    if (goesOn(t.src)) lane = Math.min(lane, cx - 6 - words[t.key].L.w - 8);
    lanes[t.key] = lane;
  }
  const into = (t) => { const all = back.filter((u) => u.target === t.target); return (all.indexOf(t) - (all.length - 1) / 2) * ENTRY_STEP; };
  for (const t of moves) {
    const a = boxes[t.src]; const b = boxes[t.target];
    const { lines, L } = words[t.key];
    if (t.src === t.target) {
      const { points, label } = loopEdge(a, 'right', L, lines);
      edges[t.key] = { points, label };
    } else if (onward(t)) {
      const p0 = [r1(cx), r1(a.y + a.h)]; const p1 = [r1(cx), r1(b.y)];
      edges[t.key] = { points: [p0, p1], label: { x: r1(cx + 8), y: r1((p0[1] + p1[1]) / 2 - L.h / 2), ...L, lines } };
    } else if (ring.includes(t.target)) {
      // Down out of the stage (left of the onward line when there is one), to its lane, up into the stage it returns to.
      const mine = backFrom(t.src); const k = mine.indexOf(t);
      const x0 = goesOn(t.src) ? r1(a.x + Math.min(16, a.w / 4)) : r1(cx);
      const yb = r1(a.y + a.h + RUN + ENTRY_STEP * k); const xl = lanes[t.key]; const ey = r1(b.y + b.h / 2 + into(t));
      const lowest = a.y + a.h + RUN + ENTRY_STEP * (mine.length - 1);
      const ly = lowest + mine.slice(0, k).reduce((h, u) => h + 4 + words[u.key].L.h, 0) + 4;
      const points = [[x0, r1(a.y + a.h)], [x0, yb], [r1(xl), yb], [r1(xl), ey], [r1(b.x), ey]];
      edges[t.key] = { points, label: { x: r1(xl + 8), y: r1(ly), ...L, lines } };
    } else {
      const p0 = [r1(a.x + a.w), r1(a.y + a.h / 2)]; const p1 = [r1(b.x), r1(b.y + b.h / 2)];
      edges[t.key] = { points: [p0, p1], label: { x: r1(a.x + a.w + 4), y: r1(a.y - L.h - 4), ...L, lines } };
    }
  }
  const first = boxes[ring[0]];
  const dot = { x: r1(cx), y: r1(first.y - 40) };
  const initial = { x: dot.x, y: dot.y, r: 6, to: ring[0], points: [[dot.x, r1(dot.y + 6)], [dot.x, r1(first.y)]] };
  return { boxes, edges, initial };
}

/** Every drawn thing's extent, so the sheet can be shifted to start at its margin. */
function extentOf(boxes, edges, initial) {
  const xs = []; const ys = [];
  for (const b of Object.values(boxes)) { xs.push(b.x, b.x + b.w); ys.push(b.y, b.y + b.h); }
  for (const e of Object.values(edges)) { for (const [x, y] of e.points) { xs.push(x); ys.push(y); } xs.push(e.label.x, e.label.x + e.label.w); ys.push(e.label.y, e.label.y + e.label.h); }
  xs.push(initial.x - 6, initial.x + 6); ys.push(initial.y - 6);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** @param {object} chart @param {{ lang?: string, compact?: boolean }} [opts] */
export function ringLayout(chart, { lang = 'en', compact = false } = {}) {
  const D = compact ? COMPACT : PLATE; const M = modelOf(chart);
  const { boxes, edges, initial } = (compact ? placeColumn : placeRing)(chart, lang, D, M);
  const e = extentOf(boxes, edges, initial);
  const top = D.pad + D.rootHead + D.regionHead; const dx = D.pad + 10 - e.x0; const dy = top + 10 - e.y0;
  const sh = (x, y) => [r1(x + dx), r1(y + dy)];
  const states = Object.fromEntries(Object.entries(boxes).map(([id, b]) => [id, { x: r1(b.x + dx), y: r1(b.y + dy), w: b.w, h: b.h, ...stateText(chart, id, lang, compact) }]));
  const outEdges = Object.fromEntries(Object.entries(edges).map(([k, v]) => [k, { points: v.points.map(([x, y]) => sh(x, y)), label: { ...v.label, x: r1(v.label.x + dx), y: r1(v.label.y + dy) } }]));
  const id = chart.machine.id;
  const innerW = r1(e.x1 - e.x0 + 20); const inner = r1(e.y1 - e.y0 + 20);
  const region = { id, x: D.pad, y: D.pad + D.rootHead, w: innerW, h: r1(inner + D.regionHead), inner, lines: [stateLabel(chart, id, lang)] };
  const root = { x: D.pad, y: D.pad, w: innerW, h: r1(D.rootHead + region.h), lines: wrap(stateLabel(chart, id, lang), compact ? 30 : 64) };
  const init = { ...initial, ...Object.fromEntries([['x', r1(initial.x + dx)], ['y', r1(initial.y + dy)]]), points: initial.points.map(([x, y]) => sh(x, y)) };
  return {
    format: FORMAT, chart: chart.id, lang, compact, engine: compact ? 'column' : 'ring', hash: chartHash(chart),
    size: { w: r1(root.w + 2 * D.pad), h: r1(root.h + 2 * D.pad) }, root, regions: [region], dividers: [], states, initials: { [id]: init }, edges: outEdges,
  };
}
