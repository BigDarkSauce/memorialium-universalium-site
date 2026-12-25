/**
 * Plate kind "machine": a tiny Turing machine run step by step (its rules, then the tape at every step with the head
 * and the state), or a would-be decider's halting table with its diagonal and the contrary program
 * (js/core/geb/machine.js). Lesson 9.
 *
 * plate: { machine: { start, halt, rules }, tape?: [0, 1, ...], limit? }   step k: the tape after k steps
 *    or: { halting: [[1, 0, ...], ...] }   row i: does program i halt on input j (1 halts, 0 runs forever);
 *                                          step 0 table, 1 diagonal, 2 the contrary program C, 3 where C differs
 * A run plate's machine must halt within its limit (default 60): its steps are then a number the plate computes.
 *
 * asks (value):  { what: 'steps' }            steps the machine takes to halt
 *                { what: 'ones', after: n }   how many 1 are on the tape after n steps
 * asks (pick):   { what: 'contrary', at: e }  the option whose value is what C does on input e (1 halts, 0 runs on)
 */
import { machine } from '../../../core/geb/index.js';
import { marks, sheet, say } from '../draw.js';
import { drawTable } from './diagonal.js';

export const KIND = 'machine';
const LIMIT = 60;

const isRun = (plate) => plate?.machine !== undefined;
const isHalting = (plate) => Array.isArray(plate?.halting);
const runOf = (plate) => machine.run(plate.machine, { tape: plate.tape ?? [], limit: plate.limit ?? LIMIT });

export function check(plate) {
  if (isRun(plate)) {
    const out = machine.checkMachine(plate.machine);
    if (out.length) return out;
    const r = runOf(plate);
    if (!r.halted) return [`the machine does not halt within ${plate.limit ?? LIMIT} steps`];
    return r.steps > 30 ? ['a plate shows at most 30 steps'] : [];
  }
  if (isHalting(plate)) {
    if (plate.halting.length > 7) return ['a halting table has at most 7 rows'];
    const t = plate.halting;
    if (t.length < 2 || !t.every((r) => Array.isArray(r) && r.length === t.length && r.every((d) => d === 0 || d === 1))) return ['a halting table is square, of 0 and 1, with two rows or more'];
    return [];
  }
  return ['a machine plate has a machine or a halting table'];
}

export const steps = (plate) => (isRun(plate) ? runOf(plate).steps : 3);

export function answer(plate, ask) {
  if (isRun(plate)) {
    const r = runOf(plate);
    if (ask?.what === 'steps') return r.halted ? r.steps : null;
    if (ask?.what === 'ones' && Number.isInteger(ask.after) && ask.after >= 0 && ask.after <= r.steps) return machine.ones(r.frames[ask.after]);
    return null;
  }
  if (isHalting(plate) && ask?.what === 'contrary' && Number.isInteger(ask.at) && ask.at >= 1 && ask.at <= plate.halting.length) return machine.contrary(plate.halting)[ask.at - 1];
  return null;
}

export function test(plate, ask, value) {
  return ask?.what === 'contrary' && answer(plate, ask) !== null && value === answer(plate, ask);
}

export const order = () => null;

export function facts(plate) {
  if (isHalting(plate)) {
    const t = plate.halting; const c = machine.contrary(t);
    return [t.length, ...t.map((_, i) => i + 1), ...t.flat(), ...c, 0, 1];
  }
  const r = runOf(plate);
  return [r.steps, plate.limit ?? LIMIT, ...r.frames.map((_, i) => i), ...r.frames.map(machine.ones), plate.machine.rules.length];
}

const WORDS = Object.freeze({
  rules: { en: 'rules: state, read → write, move, next', ru: 'правила: состояние, читает → пишет, шаг, далее' },
  rulesShort: { en: 'rules', ru: 'правила' },
  done: { en: (n, k) => `halts after ${n} steps with ${k} ones`, ru: (n, k) => `остановилась: шагов ${n}, единиц ${k}` },
  unknown: { en: 'halts after how many steps?', ru: 'сколько шагов до остановки?' },
  legend: { en: '1 halts, 0 runs forever; C does the opposite', ru: '1 — остановится, 0 — вечно; C делает обратное' },
});

function drawRun(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('m');
  const r = runOf(plate);
  const rules = plate.machine.rules.map(([st, read, write, move, next]) => `${st} ${read} → ${write} ${move} ${next}`);
  let last = Math.min(step, r.steps); let asked = null;
  if (hide?.what === 'steps') { last = 0; asked = 1; }
  if (hide?.what === 'ones' && Number.isInteger(hide.after)) { last = Math.min(last, hide.after - 1); asked = hide.after; }
  const low = Math.min(...r.frames.map((f) => Math.min(f.low, f.head))) - 1;
  const high = Math.max(...r.frames.map((f) => Math.max(f.low + f.cells.length - 1, f.head))) + 1;
  const cs = compact ? 26 : 30; const rh = compact ? 28 : 30;
  // the rules: a column on the wide sheet, two columns on the phone
  let y = s.pad + 14;
  m.text('rt', s.pad, y, say(compact ? WORDS.rulesShort : WORDS.rules, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 10;
  const colW = compact ? (s.w - 2 * s.pad) / 2 : 190;
  rules.forEach((txt, i) => {
    const cx = compact ? s.pad + (i % 2) * colW : s.pad; const cy = compact ? y + Math.floor(i / 2) * 26 : y + i * 26;
    m.rect(`rb${i}`, cx, cy, colW - 10, 22, { ink: 'rule', width: 0.8, fill: 'paper-lit' });
    m.text(`r${i}`, cx + 8, cy + 16, txt, { size: 13, ink: 'ink', lang: 'zxx' });
  });
  const tapeX = compact ? s.pad + 56 : 300;
  let top = compact ? y + Math.ceil(rules.length / 2) * 26 + 18 : s.pad + 24;
  const rowY = (k) => top + k * rh;
  for (let k = 0; k <= last; k += 1) {
    const f = r.frames[k]; const yy = rowY(k);
    m.text(`f${k}.k`, tapeX - 36, yy + rh / 2 + 5, k, { size: s.note, anchor: 'end', ink: 'ink-3', role: 'note' });
    m.text(`f${k}.s`, tapeX - 12, yy + rh / 2 + 5, f.state, { size: s.text, anchor: 'end', ink: f.state === plate.machine.halt ? 'b-ink' : 'c-ink', weight: 700, lang: 'zxx' });
    machine.cellsOf(f, low, high).forEach((d, i) => {
      const atHead = low + i === f.head;
      m.rect(`f${k}.c${i}`, tapeX + i * cs, yy + 2, cs, rh - 4, { ink: atHead ? 'accent' : 'rule', width: atHead ? 2 : 0.8, fill: atHead ? 'accent-wash' : 'paper-lit' });
      m.text(`f${k}.d${i}`, tapeX + i * cs + cs / 2, yy + rh / 2 + 5, d, { size: s.text, anchor: 'middle', ink: d === 1 ? 'ink' : 'ink-3', lang: 'zxx' });
    });
  }
  let bottom = rowY(last + 1);
  if (asked !== null) {
    m.text('q', tapeX - 12, bottom + rh / 2 + 5, '?', { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700 });
    if (hide?.what === 'steps') m.text('qn', tapeX, bottom + rh / 2 + 5, say(WORDS.unknown, lang), { size: s.note, ink: 'accent-ink', role: 'note' });
    bottom += rh;
  } else if (last === r.steps) {
    m.text('done', tapeX, bottom + 18, WORDS.done[lang === 'ru' ? 'ru' : 'en'](r.steps, machine.ones(r.frames[r.steps])), { size: s.note, ink: 'b-ink', weight: 700, role: 'note' });
    bottom += 26;
  }
  const rulesBottom = compact ? 0 : y + rules.length * 26;
  return { w: s.w, h: Math.ceil(Math.max(bottom, rulesBottom) + s.pad), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  if (isRun(plate)) return drawRun(plate, { step, compact, lang, hide });
  const tableHide = hide?.what === 'contrary' ? { what: 'flip', row: hide.at } : null;
  return drawTable(plate.halting, { step, compact, lang, hide: tableHide, names: { row: 'P', new: 'C' }, legend: WORDS.legend });
}
