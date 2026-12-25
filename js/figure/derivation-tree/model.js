/**
 * Figure type derivation-tree (plan 3.13, P4.4): the honest capstone of a lesson with no persisting states.
 * The conclusion stands at the top; what it rests on stands below, joined by lines; a consequence drawn
 * beside its step is joined by a dashed line. A step shows its title, its compiled formula (or a short
 * expression), its number from the model and the claim that licenses it. Pure. Read FORM.md.
 *
 *   pictureOf({ tree, folded: Set, selected?, formulas: { id: compiled } }) -> { fig, boxes }
 *   tree: stepsOf(...) of ./steps.js; a folded step hides what it rests on and says how many steps.
 */
import { objectsOf as formulaObjects } from '../formula/model.js';
import { wrap } from '../chart/words.js';
import { moreSteps } from './steps.js';
import { ratioBars } from '../_core/instruments-data.js';
import { placePicture, pictureGaps } from '../_core/node.js';

export const ID = 'derivation-tree';
const W = 270; const GAP = 34; const ROW_GAP = 46; const PAD = 16; const LINE = 17;
// Tall enough that a formula's indices (script size, about 0.7 em) read at 12 px: an em of 17 units or more.
const FORMULA_H = 58;
const CHARS = 36; const NARROW_CHARS = 30; const NARROW_W = 240; const INDENT = 14;
const r1 = (n) => Math.round(n * 10) / 10 + 0;
const text = (id, x, y, s, o = {}) => ({ id, kind: 'text', x: r1(x), y: r1(y), text: s, size: o.size ?? 13, weight: o.weight ?? 400, anchor: o.anchor ?? 'start', ink: o.ink ?? 'ink', shown: true });
const rounded = (b, r = 10) => `M ${r1(b.x + r)} ${r1(b.y)} H ${r1(b.x + b.w - r)} Q ${r1(b.x + b.w)} ${r1(b.y)} ${r1(b.x + b.w)} ${r1(b.y + r)} V ${r1(b.y + b.h - r)} Q ${r1(b.x + b.w)} ${r1(b.y + b.h)} ${r1(b.x + b.w - r)} ${r1(b.y + b.h)} H ${r1(b.x + r)} Q ${r1(b.x)} ${r1(b.y + b.h)} ${r1(b.x)} ${r1(b.y + b.h - r)} V ${r1(b.y + r)} Q ${r1(b.x)} ${r1(b.y)} ${r1(b.x + r)} ${r1(b.y)} Z`;

function claimLines(step, chars = CHARS) {
  if (!step.claim) return [];
  return wrap(`${step.claim.provenance}: ${step.claim.text}`, chars);
}
const heightOf = (step, chars = CHARS) => 14 + LINE + (step.formula ? FORMULA_H : step.expr ? LINE + 4 : 0) + LINE + 6 + claimLines(step, chars).length * 15 + 10;

const descendants = (tree, id) => tree.steps[id].children.flatMap((k) => [k, ...descendants(tree, k)]);

/** Rows: the root, its children, their children; a step after another stands to the right in that step's row. */
function placeOf(tree, folded) {
  const rows = []; const rowOf = {};
  const visit = (id, depth) => {
    (rows[depth] ??= []).push(id); rowOf[id] = depth;
    if (!folded.has(id)) for (const k of tree.steps[id].children) visit(k, depth + 1);
  };
  visit(tree.root, 0);
  for (const s of Object.values(tree.steps)) if (s.after && rowOf[s.after] !== undefined) { rows[rowOf[s.after]].push(s.id); rowOf[s.id] = rowOf[s.after]; }
  const widest = Math.max(...rows.map((r) => r.length));
  const total = widest * W + (widest - 1) * GAP;
  const boxes = {}; let y = PAD;
  for (const row of rows) {
    const h = Math.max(...row.map((id) => heightOf(tree.steps[id])));
    const span = row.length * W + (row.length - 1) * GAP; let x = PAD + (total - span) / 2;
    for (const id of row) { boxes[id] = { x: r1(x), y: r1(y), w: W, h }; x += W + GAP; }
    y += h + ROW_GAP;
  }
  return { boxes, size: { w: r1(total + 2 * PAD), h: r1(y - ROW_GAP + PAD) } };
}

/** Where a step's compiled formula is fitted inside its box `b`. */
export const formulaBoxOf = (b) => ({ x: b.x + 12, y: b.y + 14 + 12 + 6, w: b.w - 24, h: FORMULA_H - 6 });

/**
 * A step's picture, from the model's numbers (docs/research/43 R4b): the interval's two ends, the rule's σ against
 * the standard error it gives, the size against four times it. Other steps are their number and are reported.
 */
export function stepPicture(step) {
  const v = step.nums;
  const say = (en, r) => ({ en, ru: r });
  if (!v) return null;
  if (step.id === 'interval') return ratioBars({ bars: [{ v: v.lo, ink: 'a' }, { v: v.hi, ink: 'b' }], binds: [{ name: 'ci', from: 'model' }], says: say('the two ends, to one scale from zero', 'два конца в одном масштабе от нуля'), max: v.hi });
  if (step.id === 'se') return ratioBars({ bars: [{ v: v.sigma, ink: 'a' }, { v: v.se, ink: 'b' }], binds: [{ name: 'se_rule', from: 'model' }], says: say('σ against the standard error it gives', 'σ и стандартная ошибка из неё') });
  if (step.id === 'half') return ratioBars({ bars: [{ v: v.n, ink: 'a' }, { v: v.half, ink: 'b' }], binds: [{ name: 'n', from: 'model' }], says: say('the size against four times it', 'объём и вчетверо больший') });
  return null;
}
export const gapsOf = (tree, lang = 'en') => pictureGaps(Object.values(tree.steps).map((s) => ({ id: s.id, family: 'derivation', picture: stepPicture(s) })), lang);

function stepObjects(step, b, { folded, selected, formulas, hidden, chars, lang, root }) {
  const m = `step-${step.id}`; const on = selected === step.id;
  // The root is the question's answer: the focal step, drawn heavier (never by colour alone).
  const out = [{ id: m, kind: 'path', d: rounded(b), ink: on ? 'accent' : 'ink', width: on || root ? 2.4 : 1.4, fill: on ? 'accent-wash' : 'paper-lit', dash: step.after ? '6 4' : '', stands: [`step:${step.id}`], shown: true }];
  let y = b.y + 14 + 12;
  out.push(text(`${m}.title`, b.x + 12, y, step.title, { weight: 600 }));
  y += 6;
  if (step.formula && formulas[step.formula]) {
    out.push(...formulaObjects({ compiled: formulas[step.formula], restInk: 'ink' }, formulaBoxOf(b)).map((o) => ({ ...o, shown: true })));
    y += FORMULA_H;
  } else if (step.expr) { y += LINE; out.push(text(`${m}.expr`, b.x + 12, y, step.expr, { ink: 'ink-2' })); y += 4; }
  y += LINE;
  out.push(text(`${m}.value`, b.x + 12, y, step.value, { size: 15, weight: 600, ink: 'accent-ink' }));
  const pic = stepPicture(step);
  if (pic) out.push(...placePicture(m, pic, { x: b.x + b.w - 12 - 64, y: y - 13, w: 64, h: 14 }).map((o) => ({ ...o, shown: true })));
  y += 6;
  claimLines(step, chars).forEach((l, i) => out.push(text(`${m}.claim${i}`, b.x + 12, y + 15 + i * 15, l, { size: 12, ink: 'ink-2' })));
  // Under the box, in the gap where what it rests on would hang: clear of a long title in any language.
  if (folded.has(step.id) && hidden > 0) out.push(text(`${m}.more`, b.x + 12, b.y + b.h + 18, moreSteps(hidden, lang), { size: 13, weight: 600, ink: 'accent-ink' }));
  return out;
}

/** A phone's column: the conclusion first, then depth-first what it rests on, each indented under its step. */
function columnOf(tree, folded) {
  const order = [];
  const visit = (id, depth) => { order.push([id, depth]); if (!folded.has(id)) for (const k of tree.steps[id].children) visit(k, depth + 1); };
  visit(tree.root, 0);
  for (const s of Object.values(tree.steps)) {
    const i = order.findIndex(([id]) => id === s.after);
    if (i < 0) continue;
    let j = i + 1; while (j < order.length && order[j][1] > order[i][1]) j += 1;
    order.splice(j, 0, [s.id, order[i][1]]);
  }
  const boxes = {}; let y = PAD; let right = 0;
  for (const [id, depth] of order) {
    const x = PAD + depth * INDENT; const h = heightOf(tree.steps[id], NARROW_CHARS);
    boxes[id] = { x, y: r1(y), w: NARROW_W, h }; y += h + 18; right = Math.max(right, x + NARROW_W);
  }
  return { boxes, size: { w: r1(right + PAD), h: r1(y - 18 + PAD) } };
}

/**
 * The inference bar under a conclusion (docs/research/38 §4.5, 43 R4b): its premises meet it from below, the
 * conclusion stands on it, and the licence is named at its right end ("⊢" and the claim's provenance). A bar marks
 * only that the step follows from what stands under it; it says nothing of whether those premises are true.
 */
function barOf(tree, id, b, boxes, folded) {
  const kids = folded.has(id) ? [] : tree.steps[id].children.map((k) => boxes[k]).filter(Boolean);
  if (!kids.length) return [];
  const y = r1((b.y + b.h + kids[0].y) / 2);
  const xs = kids.map((c) => c.x + c.w / 2);
  const x = r1(Math.min(...xs, b.x + b.w / 2) - 24); const x2 = r1(Math.max(...xs, b.x + b.w / 2) + 24);
  const rule = `⊢ ${tree.steps[id].claim?.provenance ?? ''}`.trim();
  return [
    { id: `bar-${id}.stem`, kind: 'path', d: `M ${r1(b.x + b.w / 2)} ${r1(b.y + b.h)} V ${y}`, ink: 'ink-2', width: 1.4, shown: true },
    { id: `bar-${id}`, kind: 'line', x, y, x2, y2: y, ink: 'ink', width: 2.4, shown: true },
    text(`bar-${id}.rule`, x2 + 6, y + 4, rule, { size: 12, ink: 'ink-2' }),
  ];
}

function linksOf(tree, boxes, folded, narrow) {
  const out = [];
  const link = (id, d, dash) => out.push({ id, kind: 'path', d, ink: 'ink-2', width: 1.4, dash, shown: true });
  for (const [id, b] of Object.entries(boxes)) {
    const s = tree.steps[id];
    for (const k of folded.has(id) ? [] : s.children) {
      const c = boxes[k]; if (!c) continue;
      if (narrow) link(`link-${id}-${k}`, `M ${r1(b.x + 8)} ${r1(b.y + b.h)} V ${r1(c.y + 20)} H ${r1(c.x)}`, '');
      // A premise stands on the conclusion's inference bar: a plain line up to it, no head (derivation, note 38).
      else link(`link-${id}-${k}`, `M ${r1(c.x + c.w / 2)} ${r1(c.y)} V ${r1((b.y + b.h + c.y) / 2)}`, '');
    }
    if (!narrow) out.push(...barOf(tree, id, b, boxes, folded));
    const a = s.after ? boxes[s.after] : null;
    if (a && narrow) link(`link-${s.after}-${id}`, `M ${r1(a.x + 4)} ${r1(a.y + a.h)} V ${r1(b.y + 20)} H ${r1(b.x)}`, '6 4');
    else if (a) link(`link-${s.after}-${id}`, `M ${r1(a.x + a.w)} ${r1(a.y + 30)} H ${r1(b.x)}`, '6 4');
  }
  return out;
}

export function pictureOf({ tree, folded = new Set(), selected = null, formulas = {}, narrow = false }) {
  const placed = narrow ? columnOf(tree, folded) : placeOf(tree, folded);
  const { boxes } = placed;
  // Room under the lowest box for its "+2 steps", when the folded step is the lowest.
  const size = folded.size ? { ...placed.size, h: placed.size.h + 24 } : placed.size;
  const objects = linksOf(tree, boxes, folded, narrow);
  for (const [id, b] of Object.entries(boxes)) objects.push(...stepObjects(tree.steps[id], b, { folded, selected, formulas, hidden: descendants(tree, id).length, chars: narrow ? NARROW_CHARS : CHARS, lang: tree.lang, root: id === tree.root }));
  const fig = { format: 'mu-fig/1', id: 'derivation-tree', size, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'rest', anims: [], hold: 0 }] };
  return { fig, boxes };
}
