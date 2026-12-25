/**
 * Plate kind "miu-tree": everything the MIU system yields from a start string, layer by layer, each new string
 * under the string it came from with the rule that made it (js/core/geb/miu.js).
 * plate: { start: 'MI', depth: 4, goal: 'MU' }    step: how many layers are shown (1 = the start alone)
 * shows.marks: 'mod' puts each string's count of I modulo 3 beside it; 'goal' sets the goal apart, never reached.
 *
 * asks (value):  { what: 'layer', layer: k }      strings first reached in exactly k steps
 *                { what: 'count-i', string }      the number of I in a string
 *                { what: 'reached', steps: n }    strings reached within n steps
 * asks (pick):   { what: 'derivable' }            the option whose string the system can derive
 *                { what: 'rule', from, to }       the option whose rule number turns `from` into `to`
 * asks (order):  { what: 'chain' }                the strings in the one order in which each follows from the last
 */
import { miu } from '../../../core/geb/index.js';
import { marks, sheet, widthOf, ring } from '../draw.js';

export const KIND = 'miu-tree';
const MAX_DEPTH = 5;

export function check(plate) {
  const out = [];
  if (!/^M[IU]*$/.test(String(plate.start))) out.push('the start is an MIU string beginning with M');
  if (!(Number.isInteger(plate.depth) && plate.depth >= 2 && plate.depth <= MAX_DEPTH)) out.push(`depth is a whole number from 2 to ${MAX_DEPTH}`);
  if (plate.goal !== undefined && !/^M[IU]*$/.test(String(plate.goal))) out.push('the goal is an MIU string');
  return out;
}

/** The tree: rows of { s, parent, rule }, each string placed where it is first reached. */
export function treeOf(plate) {
  const rows = [[{ s: plate.start, parent: null, rule: null }]]; const seen = new Set([plate.start]);
  while (rows.length < plate.depth) {
    const next = [];
    rows.at(-1).forEach((node, pi) => { for (const st of miu.successors(node.s)) if (!seen.has(st.result)) { seen.add(st.result); next.push({ s: st.result, parent: pi, rule: st.rule }); } });
    rows.push(next);
  }
  return rows;
}

export const steps = (plate) => plate.depth;

export function answer(plate, ask) {
  if (ask?.what === 'layer') return Number.isInteger(ask.layer) && ask.layer >= 0 ? miu.layers(plate.start, ask.layer + 1)[ask.layer]?.length ?? null : null;
  if (ask?.what === 'count-i') return /^M[IU]*$/.test(String(ask.string)) ? miu.countI(ask.string) : null;
  if (ask?.what === 'reached') return Number.isInteger(ask.steps) && ask.steps >= 0 && ask.steps <= 8 ? miu.layers(plate.start, ask.steps + 1).flat().length : null;
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what === 'derivable') return miu.derivable(String(value));
  if (ask?.what === 'rule') return Number.isInteger(value) && miu.RULES.includes(value) && miu.apply(String(ask.from), value).some((s) => s.result === ask.to);
  return false;
}

/** The one order of the strings in which each follows from the one before by some rule; null if none or many. */
export function order(plate, ask, values) {
  if (ask?.what !== 'chain' || values.length > 8) return null;
  const follows = (a, b) => miu.successors(a).some((s) => s.result === b);
  const found = [];
  const walk = (path, rest) => {
    if (found.length > 1) return;
    if (!rest.length) { found.push(path); return; }
    rest.forEach((v, i) => { if (!path.length || follows(path.at(-1), v)) walk([...path, v], [...rest.slice(0, i), ...rest.slice(i + 1)]); });
  };
  walk([], values);
  return found.length === 1 ? found[0] : null;
}

/** Every number this plate computes, for the cards' number check. */
export function facts(plate) {
  const rows = treeOf(plate); const out = [];
  rows.forEach((row, k) => { out.push(k, row.length); for (const n of row) out.push(miu.countI(n.s), miu.countI(n.s) % 3); });
  out.push(rows.flat().length, ...miu.RULES);
  return out;
}

function hidden(ask) { return ask?.what === 'layer' ? ask.layer : null; }

export function draw(plate, { step = plate.depth, compact = false, hide = null, show = [], lang = 'en' }) {
  const s = sheet(compact); const m = marks('t');
  const rows = treeOf(plate).slice(0, Math.max(1, step));
  const away = hidden(hide);
  const mod = show.includes('mod'); const goal = show.includes('goal') && plate.goal;
  const size = compact ? 13 : 13; const boxH = 26; const badge = mod ? 22 : 0;
  const boxW = (str) => widthOf(str, size, true) + 18 + badge;
  const pos = rows.map((row) => row.map(() => [0, 0]));
  let bottom;
  if (compact) {
    let y = s.pad + 16; const order = [];
    const walk = (r, i) => { order.push([r, i]); (rows[r + 1] ?? []).forEach((c, j) => { if (c.parent === i) walk(r + 1, j); }); };
    walk(0, 0);
    for (const [r, i] of order) { if (r === away) continue; pos[r][i] = [s.pad + 4 + r * 46, y]; y += 34; }
    if (away !== null && away < rows.length) { m.text('q', s.pad + 4 + away * 46, y + 4, '?', { size: s.text, ink: 'accent-ink', weight: 700 }); y += 30; }
    bottom = y;
  } else {
    rows.forEach((row, r) => { row.forEach((_, i) => { pos[r][i] = [s.w * (i + 1) / (row.length + 1), s.pad + 24 + r * 92]; }); });
    bottom = s.pad + 24 + (rows.length - 1) * 92 + 30;
  }
  rows.forEach((row, r) => row.forEach((node, i) => {
    if (node.parent === null || r === away) return;
    const [x1, y1] = pos[r - 1][node.parent]; const [x2, y2] = pos[r][i];
    let rx; let ry; const gap = 11;
    if (compact) {
      // the parent's trunk runs down to this row; the branch to the box is cut where the rule's disc stands
      rx = x1 + 25; ry = y2;
      m.path(`e${r}.${i}`, `M${x1 + 10} ${y1 + boxH / 2} V${y2} H${rx - gap}`, { ink: 'ink-3', width: 1.1 });
      m.line(`f${r}.${i}`, rx + gap, y2, x2 - 8, y2, { ink: 'ink-3', width: 1.1 });
    } else {
      // two straight strokes from the parent to the child, cut where the rule's disc stands
      const ax = x1; const ay = y1 + boxH / 2; const bx = x2; const by = y2 - boxH / 2;
      rx = (ax + bx) / 2; ry = (ay + by) / 2;
      const len = Math.hypot(bx - ax, by - ay); const ux = (bx - ax) / len; const uy = (by - ay) / len;
      m.line(`e${r}.${i}`, ax, ay, rx - ux * gap, ry - uy * gap, { ink: 'ink-3', width: 1.1 });
      m.line(`f${r}.${i}`, rx + ux * gap, ry + uy * gap, bx, by, { ink: 'ink-3', width: 1.1 });
    }
    m.path(`rc${r}.${i}`, ring(rx, ry, 9), { ink: 'ink-3', width: 1 });
    m.text(`rn${r}.${i}`, rx, ry + 4, node.rule, { size: s.note, anchor: 'middle', ink: 'ink', weight: 700, role: 'note' });
  }));
  if (away !== null && !compact && away < rows.length) m.text('q', s.w / 2, pos[away][0][1] + 5, '?', { size: 18, anchor: 'middle', ink: 'accent-ink', weight: 700 });
  rows.forEach((row, r) => row.forEach((node, i) => {
    if (r === away) return;
    const [x, y] = pos[r][i]; const w = boxW(node.s); const x0 = compact ? x - 8 : x - w / 2;
    m.rect(`b${r}.${i}`, x0, y - boxH / 2, w, boxH, { ink: r === rows.length - 1 && r > 0 ? 'b-ink' : 'ink', fill: r === rows.length - 1 && r > 0 ? 'b-wash' : 'paper-lit' });
    m.text(`s${r}.${i}`, x0 + 9, y + 5, node.s, { size, ink: 'ink', lang: 'zxx' });
    if (mod) {
      const k = miu.countI(node.s) % 3;
      m.path(`m${r}.${i}`, ring(x0 + w - 13, y, 8), { ink: k === 1 ? 'b' : 'd', width: 1.5 });
      m.text(`mn${r}.${i}`, x0 + w - 13, y + 4, k, { size: s.note, anchor: 'middle', ink: k === 1 ? 'b-ink' : 'd-ink', weight: 700, role: 'note' });
    }
  }));
  if (goal) {
    const gx = compact ? s.pad + 4 : s.w - s.pad - 230; const gy = bottom + 20;
    m.rect('g', gx, gy - boxH / 2, widthOf(plate.goal, size, true) + 18 + (mod ? 22 : 0), boxH, { ink: 'a', fill: 'paper-2', dash: '5 3' });
    m.text('gs', gx + 9, gy + 5, plate.goal, { size, ink: 'a-ink', lang: 'zxx' });
    if (mod) { const gw = widthOf(plate.goal, size, true) + 40; m.path('gm', ring(gx + gw - 13, gy, 8), { ink: 'a', width: 1.5 }); m.text('gmn', gx + gw - 13, gy + 4, miu.countI(plate.goal) % 3, { size: s.note, anchor: 'middle', ink: 'a-ink', weight: 700, role: 'note' }); }
    m.text('gl', gx + widthOf(plate.goal, size, true) + 52, gy + 5, lang === 'ru' ? 'цель: не появляется' : 'the goal: never appears', { size: s.note, ink: 'a-ink', role: 'note' });
    bottom = gy + 20;
  }
  return { w: s.w, h: Math.ceil(bottom + s.pad), objects: m.list };
}
