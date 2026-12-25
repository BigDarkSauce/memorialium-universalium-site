/**
 * Plate kind "loops": bounded and free loops (js/core/geb/loops.js). Lesson 14. Four plates:
 *
 *   { program: 'mul', inputs: [3, 4] }   a bounded program drawn as its nest of loops, each with its bound, beside a
 *                                        trace of its counters after every pass of the outer loop; step k: k passes
 *   { ladder: ['succ', 'add', 'mul', 'pow'], inputs: [2, 3] }   the build-up, each rung one loop deeper than the last;
 *                                        step k: rungs 0 to k
 *   { growth: [[m, n], ...] }            the Ackermann rules and a table of m + n, m · n, mⁿ and A(m, n); step k: k rows
 *   { search: 'square' | 'odd-double', a, limit }   a free loop's tries until it finds, or its limit; step k: k tries
 *
 * asks (value):  { what: 'steps' } | { what: 'out' }   a program's steps in all, its result
 *                { what: 'A', m, n }                   a value of the Ackermann function (small enough to write)
 *                { what: 'tries' }                     tries until a search stops (only if it does)
 * asks (pick):   { what: 'unbounded' }                 the option (a function name) no bounded program computes
 * asks (order):  { what: 'build' }                     rungs by how deeply their loops nest
 */
import { loops } from '../../../core/geb/index.js';
import { marks, sheet, say, head } from '../draw.js';

export const KIND = 'loops';
const NEST_INKS = ['b', 'c', 'd', 'e'];
const isWhole = (k) => Number.isInteger(k) && k >= 0;
const lng = (lang) => (lang === 'ru' ? 'ru' : 'en');

const variant = (p) => (p?.program !== undefined ? 'program' : p?.ladder !== undefined ? 'ladder' : p?.growth !== undefined ? 'growth' : p?.search !== undefined ? 'search' : null);
const runOf = (p) => loops.run(loops.PROGRAMS[p.program], p.inputs);
const searchOf = (p) => loops.search(p.search, p.a, { limit: p.limit });
/** A(m, n) as the table writes it: the number, or its count of digits. */
const aValue = (m, n) => loops.ackermann(m, n);

/** 19729 -> "19,729" (en) or "19 729" (ru). */
const grouped = (x, lang) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? ' ' : ',');

export function check(plate) {
  const v = variant(plate);
  if (v === 'program') {
    if (!loops.bounded(plate.program)) return [`"${String(plate.program)}" is no bounded program of the core`];
    const p = loops.PROGRAMS[plate.program];
    if (!Array.isArray(plate.inputs) || plate.inputs.length !== p.inputs.length || !plate.inputs.every((k) => isWhole(k) && k <= 6)) return [`the program takes ${p.inputs.length} inputs, each 0 to 6`];
    const r = runOf(plate);
    if (r.steps > 200 || r.passes.length > 8) return ['a plate shows at most 8 passes'];
    return [];
  }
  if (v === 'ladder') {
    const l = plate.ladder;
    if (!Array.isArray(l) || l.length < 3 || l.length > 4 || !l.every(loops.bounded)) return ['a ladder has 3 or 4 rungs, each a bounded program of the core'];
    if (!l.every((k, i) => i === 0 || loops.depth(loops.PROGRAMS[k]) > loops.depth(loops.PROGRAMS[l[i - 1]]))) return ['a ladder climbs: each rung nests its loops deeper than the one below'];
    if (!Array.isArray(plate.inputs) || plate.inputs.length !== 2 || !plate.inputs.every((k) => isWhole(k) && k <= 4)) return ['a ladder is shown at two inputs m and n, each 0 to 4'];
    return [];
  }
  if (v === 'growth') {
    const g = plate.growth;
    if (!Array.isArray(g) || g.length < 1 || g.length > 8) return ['a growth table has 1 to 8 rows'];
    return g.flatMap((r, i) => (Array.isArray(r) && r.length === 2 && r.every(isWhole) && (aValue(r[0], r[1]) !== null || loops.digits(r[0], r[1]) !== null) ? []
      : [`row ${i + 1}: A(m, n) cannot be written down`]));
  }
  if (v === 'search') {
    if (!Object.hasOwn(loops.FINDS, plate.search)) return [`no search "${String(plate.search)}"`];
    if (!isWhole(plate.a) || plate.a > 150 || !isWhole(plate.limit) || plate.limit < 1 || plate.limit > 12) return ['a search has a whole a up to 150 and a limit of 1 to 12'];
    return [];
  }
  return ['a loops plate has a program, a ladder, a growth table or a search'];
}

export function steps(plate) {
  const v = variant(plate);
  if (v === 'program') return runOf(plate).passes.length;
  if (v === 'ladder') return plate.ladder.length - 1;
  if (v === 'growth') return plate.growth.length;
  return searchOf(plate).tries;
}

export function answer(plate, ask) {
  const v = variant(plate);
  if (v === 'program') {
    const r = runOf(plate);
    if (ask?.what === 'steps') return r.steps;
    if (ask?.what === 'out') return r.out;
    return null;
  }
  if (ask?.what === 'A' && isWhole(ask.m) && isWhole(ask.n)) return aValue(ask.m, ask.n);
  if (v === 'search' && ask?.what === 'tries') { const s = searchOf(plate); return s.found ? s.tries : null; }
  return null;
}

export function test(plate, ask, value) {
  return ask?.what === 'unbounded' && typeof value === 'string' && Object.hasOwn(loops.FUNCTIONS, value) && !loops.bounded(value);
}

export function order(plate, ask, values) {
  if (ask?.what !== 'build' || variant(plate) !== 'ladder' || !values.every((k) => typeof k === 'string' && loops.bounded(k))) return null;
  const d = values.map((k) => loops.depth(loops.PROGRAMS[k]));
  if (new Set(d).size !== d.length) return null;
  return values.map((k, i) => [k, d[i]]).sort((a, b) => a[1] - b[1]).map(([k]) => k);
}

const RUNG = Object.freeze({
  succ: { en: 'successor', ru: 'следующее', at: ([, n]) => [`${n} + 1`, n + 1], formula: 'n + 1' },
  add: { en: 'addition', ru: 'сложение', at: ([m, n]) => [`${m} + ${n}`, m + n], formula: 'm + n' },
  mul: { en: 'multiplication', ru: 'умножение', at: ([m, n]) => [`${m} · ${n}`, m * n], formula: 'm · n' },
  pow: { en: 'power', ru: 'степень', at: ([m, n]) => [`${m}${sup(n)}`, m ** n], formula: 'mⁿ' },
});
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => String(n).split('').map((d) => SUP[Number(d)]).join('');

export function facts(plate) {
  const v = variant(plate);
  if (v === 'program') {
    const r = runOf(plate); const p = loops.PROGRAMS[plate.program];
    return [...plate.inputs, r.steps, r.out, loops.depth(p), r.passes.length, ...r.passes.map((_, i) => i + 1), ...r.passes.flatMap((x) => [x.steps, x.regs.out])];
  }
  if (v === 'ladder') return [...plate.inputs, ...plate.ladder.flatMap((k) => [RUNG[k].at(plate.inputs)[1], loops.depth(loops.PROGRAMS[k])])];
  if (v === 'growth') {
    return [0, 1, ...plate.growth.flatMap(([m, n]) => [m, n, m + n, m * n, m ** n, ...[aValue(m, n), loops.digits(m, n)].filter((x) => x !== null)])];
  }
  const s = searchOf(plate);
  return [plate.a, plate.limit, s.tries, ...s.trace.flatMap((t) => [t.n, t.shown]), ...(s.found ? [s.value] : [])];
}

const WORDS = Object.freeze({
  repeat: { en: (r) => `repeat ${r} times`, ru: (r) => `повторить ${r} раз` },
  onEntry: { en: 'bound read on entry', ru: 'граница при входе' },
  trace: { en: (i) => `trace at ${i}`, ru: (i) => `ход при ${i}` },
  pass: { en: 'pass', ru: 'проход' },
  stepsCol: { en: 'steps so far', ru: 'шагов всего' },
  halts: { en: (s, o) => `halts after ${s} steps; out = ${o}`, ru: (s, o) => `остановка: шагов ${s}, out = ${o}` },
  stepsAll: { en: 'steps in all:', ru: 'всего шагов:' },
  depth: { en: (d) => `loops nested: ${d}`, ru: (d) => `вложенных циклов: ${d}` },
  repeats: { en: 'repeats the rung below', ru: 'повторяет нижнюю' },
  rules: { en: 'the three rules', ru: 'три правила' },
  digitsOf: { en: (d) => `${grouped(d, 'en')} digits`, ru: (d) => `${grouped(d, 'ru')} цифр` },
  head: {
    square: { en: (a) => `search, no bound: the least n with n² ≥ ${a}`, ru: (a) => `поиск без границы: наименьшее n, где n² ≥ ${a}` },
    'odd-double': { en: () => 'search, no bound: an n whose double 2n is odd', ru: () => 'поиск без границы: n, у которого 2n нечётно' },
  },
  shownRow: { square: 'n²', 'odd-double': '2n' },
  okRow: { en: 'fits?', ru: 'годно?' },
  yes: { en: 'yes', ru: 'да' },
  no: { en: 'no', ru: 'нет' },
  found: { en: (v, t) => `found n = ${v} after ${t} tries`, ru: (v, t) => `найдено n = ${v}, проверок ${t}` },
  never: { en: (t) => `${t} tries and no n: none will ever fit`, ru: (t) => `проверок ${t}, подходящего n нет и не будет` },
  triesQ: { en: 'tries until it stops:', ru: 'проверок до остановки:' },
});

// --- a program: its nest of loops and its trace --------------------------------------------------------------------
function lineText(ins) {
  const [op, r, x] = ins;
  if (op === 'set') return `${r} ← ${x}`;
  if (op === 'copy') return `${r} ← ${x}`;
  return `${r} ← ${r} + 1`;
}

function drawCode(m, p, inputs, { x0, y0, w, lang, s }) {
  const lh = 26; const ind = 22; let y = y0; let li = 0;
  const known = new Map(p.inputs.map((r, i) => [r, inputs[i]]));
  const walk = (body, d) => {
    for (const ins of body) {
      const x = x0 + d * ind;
      if (ins[0] !== 'loop') {
        m.text(`c${li}`, x + 10, y + 18, lineText(ins), { size: s.text, lang: 'zxx' }); li += 1; y += lh; continue;
      }
      const id = li; li += 1;
      const top = y; y += lh;
      m.text(`c${id}`, x + 10, top + 18, WORDS.repeat[lng(lang)](ins[1]), { size: s.text, ink: `${NEST_INKS[d]}-ink`, weight: 700 });
      const tag = known.has(ins[1]) ? `${ins[1]} = ${known.get(ins[1])}` : say(WORDS.onEntry, lang);
      m.text(`t${id}`, x0 + w - 8, top + 18, tag, { size: s.note, anchor: 'end', ink: 'accent-ink', role: 'note' });
      walk(ins[2], d + 1);
      y += 6;
      m.rect(`b${id}`, x, top + 2, w - d * ind, y - top - 4, { ink: NEST_INKS[d], width: 1.5 });
    }
  };
  walk(p.body, 0);
  return y;
}

function drawProgram(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l');
  const p = loops.PROGRAMS[plate.program]; const r = runOf(plate);
  const codeW = compact ? s.w - 2 * s.pad : 340;
  const codeEnd = drawCode(m, p, plate.inputs, { x0: s.pad, y0: s.pad, w: codeW, lang, s });
  const tx = compact ? s.pad : 400; const tw = compact ? s.w - 2 * s.pad : s.w - s.pad - tx;
  let y = compact ? codeEnd + 26 : s.pad + 18;
  const names = p.inputs.map((k, i) => `${k} = ${plate.inputs[i]}`).join(', ');
  m.text('tt', tx, y, WORDS.trace[lng(lang)](names), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 10;
  const showOut = hide?.what !== 'out'; const showSteps = hide?.what !== 'steps';
  const cols = [['pass', tx + 6, 'start'], ...(showOut ? [['out', tx + tw * 0.45, 'middle']] : []), ...(showSteps ? [['steps', tx + tw - 6, 'end']] : [])];
  const headWords = { pass: say(WORDS.pass, lang), out: 'out', steps: say(WORDS.stepsCol, lang) };
  const rh = 24;
  for (const [k, x, anchor] of cols) m.text(`h.${k}`, x, y + 16, headWords[k], { size: s.note, anchor, ink: 'ink-3', role: 'note', ...(k === 'out' ? { lang: 'zxx' } : {}) });
  m.line('hl', tx, y + rh, tx + tw, y + rh, { ink: 'rule', width: 0.8 });
  const shown = Math.min(step, r.passes.length);
  for (let k = 0; k < shown; k += 1) {
    const yy = y + rh * (k + 1) + 17; const pass = r.passes[k];
    m.text(`r${k}.pass`, tx + 6, yy, k + 1, { size: s.text, ink: 'ink-3' });
    if (showOut) m.text(`r${k}.out`, tx + tw * 0.45, yy, pass.regs.out, { size: s.text, anchor: 'middle', weight: 700, lang: 'zxx' });
    if (showSteps) m.text(`r${k}.steps`, tx + tw - 6, yy, pass.steps, { size: s.text, anchor: 'end', ink: 'c-ink' });
  }
  let bottom = y + rh * (shown + 1) + 10;
  if (hide?.what === 'steps' || hide?.what === 'out') {
    const label = hide.what === 'steps' ? say(WORDS.stepsAll, lang) : 'out =';
    m.text('qn', tx + 6, bottom + 14, label, { size: s.note, ink: 'accent-ink', role: 'note', ...(hide.what === 'out' ? { lang: 'zxx' } : {}) });
    m.text('q', tx + tw - 6, bottom + 14, '?', { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700 });
    bottom += 26;
  } else if (shown === r.passes.length) {
    m.text('done', tx + 6, bottom + 14, WORDS.halts[lng(lang)](r.steps, r.out), { size: s.note, ink: 'b-ink', weight: 700, role: 'note' });
    bottom += 26;
  }
  return { w: s.w, h: Math.ceil(Math.max(bottom, codeEnd) + s.pad), objects: m.list };
}

// --- the ladder --------------------------------------------------------------------------------------------------
function nestIcon(m, k, x, y, d) {
  for (let i = 0; i < d; i += 1) { const r = 4 + i * 5; m.rect(`${k}.n${i}`, x - r, y - r, 2 * r, 2 * r, { ink: NEST_INKS[d - 1 - i], width: 1.2 }); }
  if (d === 0) m.dot(`${k}.n0`, x, y, 3, { ink: 'ink-3' });
}

function drawLadder(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l');
  const n = plate.ladder.length; const last = Math.min(step, n - 1);
  const masked = hide?.what === 'build';
  const gap = compact ? 20 : 26;
  const bw = compact ? s.w - 2 * s.pad : (s.w - 2 * s.pad - gap * (n - 1)) / n;
  const bh = compact ? 78 : 128;
  const at = (i) => (compact ? [s.pad, s.pad + i * (bh + gap)] : [s.pad + i * (bw + gap), s.pad]);
  for (let i = 0; i <= last; i += 1) {
    const k = plate.ladder[i]; const [x, y] = at(i); const id = `k${i}`;
    const open = !masked || i === 0;
    m.rect(id, x, y, bw, bh, { ink: open ? 'ink-3' : 'rule', width: 1.2, fill: 'paper-lit' });
    if (i > 0) {
      if (compact) { const ax = x + bw / 2; m.line(`${id}.a`, ax, y - gap + 3, ax, y - 4, { ink: 'ink-3' }); m.path(`${id}.h`, head(ax, y - 2, 0, 1, 6), { ink: 'ink-3', fill: 'ink-3', width: 0.5 }); }
      else { const ay = y + bh / 2; m.line(`${id}.a`, x - gap + 3, ay, x - 4, ay, { ink: 'ink-3' }); m.path(`${id}.h`, head(x - 2, ay, 1, 0, 6), { ink: 'ink-3', fill: 'ink-3', width: 0.5 }); }
    }
    if (!open) { m.text(`${id}.q`, x + bw / 2, y + bh / 2 + 6, '?', { size: s.text, anchor: 'middle', ink: 'accent-ink', weight: 700 }); continue; }
    const d = loops.depth(loops.PROGRAMS[k]); const [expr, val] = RUNG[k].at(plate.inputs);
    m.text(`${id}.t`, x + 10, y + 22, RUNG[k][lng(lang)], { size: s.text, weight: 700 });
    if (compact) {
      m.text(`${id}.f`, x + 150, y + 22, RUNG[k].formula, { size: s.text, ink: 'c-ink', lang: 'zxx' });
      m.text(`${id}.d`, x + 10, y + 44, WORDS.depth[lng(lang)](d), { size: s.note, ink: 'ink-3', role: 'note' });
      m.text(`${id}.v`, x + 10, y + 66, `${expr} = ${val}`, { size: s.text, lang: 'zxx' });
      if (i > 0 && !masked) m.text(`${id}.r`, x + 150, y + 66, say(WORDS.repeats, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      nestIcon(m, id, x + bw - 30, y + bh / 2, d);
    } else {
      m.text(`${id}.f`, x + 10, y + 46, RUNG[k].formula, { size: s.text, ink: 'c-ink', lang: 'zxx' });
      m.text(`${id}.d`, x + 10, y + 68, WORDS.depth[lng(lang)](d), { size: s.note, ink: 'ink-3', role: 'note' });
      m.text(`${id}.v`, x + 10, y + 92, `${expr} = ${val}`, { size: s.text, lang: 'zxx' });
      if (i > 0 && !masked) m.text(`${id}.r`, x + 10, y + 116, say(WORDS.repeats, lang), { size: s.note, ink: 'ink-3', role: 'note' });
      nestIcon(m, id, x + bw - 26, y + 34, d);
    }
  }
  const [, ly] = at(last);
  return { w: s.w, h: Math.ceil((compact ? ly + bh : s.pad + bh) + s.pad), objects: m.list };
}

// --- the growth table ----------------------------------------------------------------------------------------------
const RULES = ['A(0, n) = n + 1', 'A(m + 1, 0) = A(m, 1)', 'A(m + 1, n + 1) = A(m, A(m + 1, n))'];

function drawGrowth(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l');
  let y = s.pad + 12;
  m.text('rt', s.pad, y, say(WORDS.rules, lang), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  RULES.forEach((r, i) => m.text(`rule${i}`, s.pad + 8, y + 22 + i * 22, r, { size: s.text, lang: 'zxx' }));
  y += 22 * RULES.length + 22;
  const xs = compact ? [25, 55, 105, 160, 215, 300] : [50, 100, 190, 290, 390, 580];
  const heads = ['m', 'n', 'm + n', 'm · n', 'mⁿ', 'A(m, n)'];
  const keys = ['m', 'n', 's', 'p', 'e', 'a'];
  heads.forEach((h, i) => m.text(`h${i}`, xs[i], y, h, { size: s.text, anchor: 'middle', ink: i === 5 ? 'accent-ink' : 'ink-3', weight: 700, lang: 'zxx' }));
  m.line('hl', s.pad, y + 8, s.w - s.pad, y + 8, { ink: 'rule', width: 0.8 });
  const asked = hide?.what === 'A' ? plate.growth.findIndex(([a, b]) => a === hide.m && b === hide.n) : -1;
  const shown = Math.max(Math.min(step, plate.growth.length), asked + 1);
  const rh = 26;
  for (let i = 0; i < shown; i += 1) {
    const [a, b] = plate.growth[i]; const yy = y + 8 + rh * (i + 1) - 7;
    const val = aValue(a, b);
    const cells = [a, b, a + b, a * b, a ** b, i === asked ? '?' : val !== null ? String(val) : WORDS.digitsOf[lng(lang)](loops.digits(a, b))];
    cells.forEach((c, j) => m.text(`g${i}.${keys[j]}`, xs[j], yy, c, { size: s.text, anchor: 'middle', ink: j === 5 ? 'accent-ink' : j < 2 ? 'ink-3' : 'ink', weight: j === 5 ? 700 : undefined }));
  }
  return { w: s.w, h: Math.ceil(y + 8 + rh * shown + s.pad + 4), objects: m.list };
}

// --- the free search -----------------------------------------------------------------------------------------------
function drawSearch(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('l'); const r = searchOf(plate);
  let y = s.pad + 12;
  m.text('st', s.pad, y, WORDS.head[plate.search][lng(lang)](plate.a), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
  y += 14;
  const per = compact ? 7 : 13; const cw = compact ? 44 : 52; const lw = compact ? 48 : 60; const ch = 74;
  const shown = hide?.what === 'tries' ? 0 : Math.min(step, r.tries);
  const rowsN = Math.max(1, Math.ceil(r.tries / per));
  for (let row = 0; row < rowsN; row += 1) {
    const top = y + row * (ch + 10);
    m.text(`ln${row}`, s.pad, top + 18, 'n', { size: s.note, ink: 'ink-3', role: 'note', lang: 'zxx' });
    m.text(`lv${row}`, s.pad, top + 42, WORDS.shownRow[plate.search], { size: s.note, ink: 'ink-3', role: 'note', lang: 'zxx' });
    m.text(`lk${row}`, s.pad, top + 64, say(WORDS.okRow, lang), { size: s.note, ink: 'ink-3', role: 'note' });
  }
  for (let k = 0; k < shown; k += 1) {
    const t = r.trace[k]; const row = Math.floor(k / per); const col = k % per;
    const x = s.pad + lw + col * cw; const top = y + row * (ch + 10);
    m.rect(`c${k}`, x, top, cw - 4, ch, { ink: t.ok ? 'accent' : 'rule', width: t.ok ? 2 : 0.8, fill: t.ok ? 'accent-wash' : 'paper-lit' });
    m.text(`c${k}.n`, x + (cw - 4) / 2, top + 18, t.n, { size: s.text, anchor: 'middle', weight: 700 });
    m.text(`c${k}.v`, x + (cw - 4) / 2, top + 42, t.shown, { size: s.text, anchor: 'middle', ink: 'c-ink' });
    m.text(`c${k}.k`, x + (cw - 4) / 2, top + 64, say(t.ok ? WORDS.yes : WORDS.no, lang), { size: s.note, anchor: 'middle', ink: t.ok ? 'accent-ink' : 'ink-3', role: 'note' });
  }
  let bottom = y + rowsN * (ch + 10) + 4;
  if (hide?.what === 'tries') {
    m.text('qn', s.pad, bottom + 14, say(WORDS.triesQ, lang), { size: s.note, ink: 'accent-ink', role: 'note' });
    m.text('q', s.w - s.pad, bottom + 14, '?', { size: s.text, anchor: 'end', ink: 'accent-ink', weight: 700 });
    bottom += 26;
  } else if (shown === r.tries) {
    const words = r.found ? WORDS.found[lng(lang)](r.value, r.tries) : WORDS.never[lng(lang)](r.tries);
    m.text('done', s.pad, bottom + 14, words, { size: s.note, ink: r.found ? 'b-ink' : 'e-ink', weight: 700, role: 'note' });
    bottom += 26;
  }
  return { w: s.w, h: Math.ceil(bottom + s.pad), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  const v = variant(plate); const o = { step, compact, lang, hide };
  if (v === 'program') return drawProgram(plate, o);
  if (v === 'ladder') return drawLadder(plate, o);
  if (v === 'growth') return drawGrowth(plate, o);
  return drawSearch(plate, o);
}
