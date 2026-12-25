/**
 * Plate kind "miu-chain": a stated MIU derivation, set out one string per row with the rule between rows, every
 * step checked by js/core/geb/miu.js (a chain that does not follow is a fault of the lesson).
 * plate: { chain: ['MI', 2, 'MII', ...] }      step: how many steps are shown (0 = the first string alone)
 *
 * asks (value):  { what: 'steps' }               how many steps the chain takes
 *                { what: 'count-i', index }      the number of I in the string at row `index` (0 first)
 * asks (pick):   { what: 'rule', index }         the option whose rule number makes row `index` from the row above
 * asks (order):  { what: 'chain' }               as in miu-tree
 */
import { miu } from '../../../core/geb/index.js';
import { marks, sheet, widthOf } from '../draw.js';
import { order as treeOrder } from './miu-tree.js';

export const KIND = 'miu-chain';

const stringsOf = (plate) => plate.chain.filter((_, i) => i % 2 === 0);
const rulesOf = (plate) => plate.chain.filter((_, i) => i % 2 === 1);

export function check(plate) {
  if (!Array.isArray(plate.chain) || plate.chain.length < 3 || plate.chain.length % 2 === 0) return ['a chain is a string, then rule and string pairs'];
  const r = miu.checkChain(plate.chain);
  return r.ok ? [] : [`step ${r.step} (${r.from} by rule ${r.rule} to ${r.to}) does not follow`];
}

export const steps = (plate) => rulesOf(plate).length;

export function answer(plate, ask) {
  if (ask?.what === 'steps') return rulesOf(plate).length;
  if (ask?.what === 'count-i') { const s = stringsOf(plate)[ask.index]; return s === undefined ? null : miu.countI(s); }
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what !== 'rule') return false;
  const ss = stringsOf(plate); const i = ask.index;
  return Number.isInteger(i) && i >= 1 && i < ss.length && miu.apply(ss[i - 1], value).some((x) => x.result === ss[i]);
}

export const order = (plate, ask, values) => treeOrder(plate, ask, values);

export function facts(plate) {
  return [rulesOf(plate).length, ...rulesOf(plate), ...stringsOf(plate).flatMap((s) => [miu.countI(s), s.length]), ...stringsOf(plate).map((_, i) => i + 1)];
}

export function draw(plate, { step = steps(plate), compact = false, hide = null }) {
  const s = sheet(compact); const m = marks('c');
  const ss = stringsOf(plate); const rules = rulesOf(plate);
  const size = 13; const rowH = compact ? 30 : 31; const boxH = 24;
  const away = hide?.what === 'rule' ? hide.index : null;
  if (hide?.what === 'chain') step = 0; // an order asked about this chain: only its first string stands
  const widest = Math.max(...ss.map((x) => widthOf(x, size, true))) + 18;
  const x0 = compact ? s.pad + 30 : (s.w - widest) / 2;
  let y = s.pad + 16;
  ss.forEach((str, i) => {
    const shown = i <= step;
    if (i > 0) {
      const ruleShown = shown && i !== away;
      m.line(`a${i}`, x0 - 14, y - rowH + boxH / 2 + 2, x0 - 14, y - boxH / 2 - 2, { ink: shown ? 'ink-3' : 'rule-soft', width: 1.1 });
      m.text(`r${i}`, x0 - 22, y - rowH / 2 + 4, ruleShown ? rules[i - 1] : '?', { size: s.note, anchor: 'end', ink: ruleShown ? 'ink' : 'accent-ink', weight: 700, role: 'note' });
    }
    m.rect(`b${i}`, x0, y - boxH / 2, widthOf(str, size, true) + 18, boxH, { ink: shown ? 'ink' : 'rule-soft', fill: shown ? (i === ss.length - 1 ? 'b-wash' : 'paper-lit') : 'paper' });
    m.text(`s${i}`, x0 + 9, y + 5, shown ? str : '', { size, ink: 'ink', lang: 'zxx' });
    y += rowH;
  });
  return { w: s.w, h: Math.ceil(y - rowH + 16 + s.pad), objects: m.list.filter((o) => !(o.kind === 'text' && o.text === '')) };
}
