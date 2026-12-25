// What sits over the sheet and changes with the model's values: the register in the middle footer
// cell (current state and variables, or the interventions in force), the note of the selected
// element, and for a causal plate the up and down marks beside every node an intervention moves.
// Values come from js/core/check (run, solve); nothing is computed here but where to write them.

import { solve } from '../core/check/index.js';
import * as rough from './rough.js';
import { wrap, wrapAll, measure, TYPE } from './labels.js';
import { svg, meterPath } from './svg.js';
import { FOOT, CELLS, ROWS } from './plate.js';

const num = (v) => (typeof v === 'number' ? String(Number(v.toPrecision(3))) : String(v));
const MAX_ROWS = 4;
const NOTE_LINES = 3;

/**
 * The register: up to four "name value" rows, and a note underneath.
 * @param {object} plate from createPlate
 * @param {number} [reserved] the lowest baseline (sheet units) another control (sliders) already
 *   uses at the top of the cell; 0 when the cell is the register's alone
 * @returns {{ rows: (list: { name: string, value: string }[]) => void, note: (title: string, text: string) => void }}
 */
export function createRegister(plate, reserved = 0) {
  const x = CELLS.register.x + 8;
  const w = CELLS.register.w - 16;
  const lineY = (k) => rough.r1(FOOT.y + ROWS.top + k * ROWS.pitch);
  // lines of the cell that sliders already use
  const first = reserved > 0 ? Math.ceil((reserved + 18 - (FOOT.y + ROWS.top)) / ROWS.pitch) : 0;
  const rowRoot = svg('g', { class: 'mu-pl-reg' });
  const noteRoot = svg('g', { class: 'mu-pl-note', 'aria-live': 'polite' });
  plate.layers.over.append(rowRoot, noteRoot);
  let listed = [];
  let noted = ['', ''];
  let last = null;
  // The cell has six lines. Rows take the lines their values need (a value wraps under itself
  // rather than run into the next cell); the note of a selection takes its title and up to three
  // lines at the foot, and the rows that no longer fit above it wait until the selection is cleared.
  const render = () => {
    const key = JSON.stringify([listed, noted]);
    if (key === last) return;
    last = key;
    const [title, text] = noted;
    const total = Math.max(0, ROWS.lines - first);
    const bodyMax = Math.min(NOTE_LINES, Math.max(0, total - 1));
    const body = text && bodyMax > 0 ? wrap(text, w, TYPE, 'serif', bodyMax) : [];
    const noteLines = (title || text) && total > 0 ? 1 + body.length : 0;
    let room = total - noteLines;
    let line = first;
    const rows = [];
    for (const row of reserved > 0 ? [] : listed.slice(0, MAX_ROWS)) {
      const nameW = measure(row.name, TYPE, 'sans') + 8;
      const all = wrapAll(row.value, w - nameW, TYPE, 'sans');
      const lines = all.length <= 2 ? all : wrap(row.value, w - nameW, TYPE, 'sans', 2);
      if (lines.length > room) break;
      rows.push(svg('text', { class: 'mu-pl-t reg', x, y: lineY(line), 'font-size': TYPE }, [svg('tspan', { class: 'reg-name' }, [row.name]), ...lines.map((value, i) => svg('tspan', { class: 'reg-value', x: rough.r1(x + nameW), dy: i === 0 ? 0 : ROWS.pitch }, [value]))]));
      line += lines.length;
      room -= lines.length;
    }
    rowRoot.replaceChildren(...rows);
    const at = ROWS.lines - noteLines;
    noteRoot.replaceChildren(...(noteLines === 0 ? [] : [
      svg('text', { class: 'mu-pl-t note-head', x, y: lineY(at), 'font-size': TYPE }, [wrap(title, w, TYPE, 'strong', 1)[0] ?? '']),
      svg('text', { class: 'mu-pl-t note-body', x, y: lineY(at + 1), 'font-size': TYPE }, body.map((text, i) => svg('tspan', { x, dy: i === 0 ? 0 : ROWS.pitch }, [text]))),
    ]));
  };
  return {
    rows(list) { listed = list.map((row) => ({ name: String(row.name), value: String(row.value) })); render(); },
    note(title, text) { noted = [title ?? '', text ?? '']; render(); },
  };
}

function chartRows(inst, values) {
  const label = (id) => inst.nodes.find((n) => n.id === id)?.label ?? id;
  const rows = [{ name: 'state', value: typeof values.state === 'string' ? label(values.state) : 'not yet started' }];
  for (const [name, def] of Object.entries(inst.vars ?? {})) rows.push({ name, value: `${num(values[name] ?? def.init)}${def.unit ? ` ${def.unit}` : ''}` });
  return rows;
}

function causalDriver(inst, plate, parts, register) {
  const marks = svg('path', { class: 'mu-pl-delta' });
  plate.layers.fx.append(marks);
  const label = (id) => inst.nodes.find((n) => n.id === id)?.label ?? id;
  return (values) => {
    let solved;
    try { solved = solve(inst, values); } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      register.rows([{ name: 'do', value: err.message }]);
      return;
    }
    const forced = Object.entries(values);
    register.rows(forced.length === 0
      ? [{ name: 'do', value: 'nothing held; press “do” on a cause' }]
      : forced.slice(0, MAX_ROWS).map(([id, v]) => ({ name: `do(${label(id)})`, value: v === '+' ? 'raised' : v === '-' ? 'lowered' : `= ${num(v)}` })));
    let d = '';
    for (const n of inst.nodes) {
      const part = parts.get(n.id);
      const text = part.label?.querySelector('[data-key="value"]');
      if (text && solved.values[n.id] !== undefined) text.textContent = num(solved.values[n.id]);
      // the bar under the name is the same value as the numeral: one model, two depictions
      const bar = part.el.meter ? part.body?.querySelector('[data-key="meter"]') : null;
      if (bar && typeof solved.values[n.id] === 'number') bar.setAttribute('d', meterPath(part.el.meter, solved.values[n.id]));
      const sign = solved.signs[n.id];
      if (!sign || sign === '0') continue;
      const { x, y, w } = part.el.box;
      const [mx, my] = [x + w / 2 + 7, y];
      if (sign === '+' || sign === '±') d += `M${rough.r1(mx - 4.5)} ${rough.r1(my - 2)}L${rough.r1(mx)} ${rough.r1(my - 10)}L${rough.r1(mx + 4.5)} ${rough.r1(my - 2)}Z`;
      if (sign === '-' || sign === '±') d += `M${rough.r1(mx - 4.5)} ${rough.r1(my + 2)}L${rough.r1(mx)} ${rough.r1(my + 10)}L${rough.r1(mx + 4.5)} ${rough.r1(my + 2)}Z`;
    }
    marks.setAttribute('d', d);
  };
}

/**
 * Bind a rendered graph plate to live values.
 * @param {object} inst
 * @param {object} plate
 * @param {Map<string, import('./svg.js').Part>} parts
 * @param {ReturnType<typeof createRegister>} register
 * @returns {{ show: (values: Record<string, unknown>) => void, destroy: () => void }}
 */
export function graphDriver(inst, plate, parts, register) {
  if (inst.kind === 'statechart') return { show: (values) => register.rows(chartRows(inst, values)), destroy() {} };
  if (inst.kind === 'causal') return { show: causalDriver(inst, plate, parts, register), destroy() {} };
  return { show() {}, destroy() {} };
}

/**
 * The next intervention when the do() handle of a causal node is pressed: nothing, then up, then
 * down, then nothing again. A node with a declared numeric range is set to its ends, so the
 * engine can report numbers; any other node is pushed with "+" or "-".
 * @param {object} inst
 * @param {Record<string, unknown>} values current interventions
 * @param {string} id node id
 * @returns {Record<string, unknown>} new interventions
 */
export function cycleDo(inst, values, id) {
  const def = inst.vars?.[id];
  const numeric = def && def.type !== 'enum' && typeof def.min === 'number' && typeof def.max === 'number';
  const [up, down] = numeric ? [def.max, def.min] : ['+', '-'];
  const { [id]: now, ...rest } = values;
  if (now === undefined) return { ...rest, [id]: up };
  if (now === up) return { ...rest, [id]: down };
  return rest;
}
