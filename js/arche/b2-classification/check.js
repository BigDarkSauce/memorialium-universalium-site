/**
 * Pattern B2, classification matrix: the checker of a mu-class/1 model (FORM.md "Rules"). Pure.
 *
 *   classFaults(model, blocks, { anyBlock }) -> [{ code, id, message }]   empty when the matrix stands
 *
 * Every class, band, row value, boundary and mistake stands on a quote found word for word in its block
 * (runs of white space are one space; nothing else is forgiven). The classes are computed from the
 * criteria, and the stated class of every item must be the computed one, unless the document's own
 * exception is quoted.
 */
import { classOf, classesAt, probeValues, inBand } from './classify.js';
import { quoteFound, numbersIn } from '../b3-evidence/check.js';

const list = (v) => (Array.isArray(v) ? v : []);
const DECIDES = Object.freeze(['cols', 'rows', 'clue']);

function quoteFaults(m, blocks, out, opts) {
  const where = (q) => (opts.anyBlock ? 'in the source' : `in block ${q.block}`);
  const need = (id, q, what) => {
    if (!q) out.push({ code: 'class-quote', id, message: `${id}: ${what} stands on a quote` });
    else if (!quoteFound(blocks, q, opts)) out.push({ code: 'class-quote', id, message: `${id}: the quote is not, word for word, ${where(q)}` });
  };
  for (const b of list(m.cols?.bands)) need(b.id, b.quote, 'a band');
  for (const r of list(m.rows?.values)) need(r.id, r.quote, 'a row');
  if (m.rows?.hedge && !quoteFound(blocks, m.rows.hedge, opts)) out.push({ code: 'class-quote', id: 'rows', message: 'rows: the hedge is not, word for word, in the source' });
  for (const c of list(m.classes)) need(c.id, c.quote, 'a class');
  for (const i of list(m.items)) {
    if (i.basis === 'stated') need(i.id, i.quote, 'an item the document names');
    if (i.exception && !quoteFound(blocks, i.exception, opts)) out.push({ code: 'class-quote', id: i.id, message: `${i.id}: the exception is not, word for word, in the source` });
  }
}

/** A band's edges are numbers of its own quote. */
function numberFaults(m, out) {
  for (const b of list(m.cols?.bands)) {
    const said = new Set(numbersIn(b.quote?.text));
    for (const n of [b.min, b.max]) if (!said.has(n)) out.push({ code: 'class-number', id: b.id, message: `${b.id}: the edge ${n} is in no number of its quote` });
  }
}

function idFaults(m, out) {
  const bands = new Set(list(m.cols?.bands).map((b) => b.id));
  const rows = new Set(list(m.rows?.values).map((r) => r.id));
  const classes = new Set(list(m.classes).map((c) => c.id));
  const items = new Set(list(m.items).map((i) => i.id));
  const dangling = (id, what) => out.push({ code: 'class-dangling', id, message: `${id}: ${what}` });
  for (const c of list(m.classes)) {
    if (!bands.has(c.col)) dangling(c.id, `no band "${c.col}"`);
    if (!rows.has(c.row)) dangling(c.id, `no row "${c.row}"`);
  }
  for (const i of list(m.items)) {
    const row = i.values?.[m.rows?.attr];
    if (!rows.has(row)) dangling(i.id, `no row "${row}"`);
    if (i.class && !classes.has(i.class)) dangling(i.id, `no class "${i.class}"`);
  }
  for (const b of list(m.boundaries)) if (!items.has(b.item)) dangling(b.id, `no item "${b.item}"`);
  for (const k of list(m.mistakes)) {
    if (!items.has(k.item)) dangling(k.id, `no item "${k.item}"`);
    if (!classes.has(k.wrong)) dangling(k.id, `no class "${k.wrong}"`);
  }
}

/** Every value of the column and every row meets exactly one class; overlaps and gaps are faults. */
function coverFaults(m, out) {
  const seen = new Set();
  const once = (code, key, message) => { if (!seen.has(key)) { seen.add(key); out.push({ code, id: '', message }); } };
  for (const r of list(m.rows?.values)) {
    for (const v of probeValues(m)) {
      const at = classesAt(m, { [m.cols.attr]: v, [m.rows.attr]: r.id });
      if (at.length > 1 && !m.overlap) once('class-overlap', `o:${r.id}:${at.map((c) => c.id).join()}`, `${v} ${m.cols.unit ?? ''} ${r.id} meets ${at.map((c) => c.id).join(' and ')}: the classes overlap`);
      if (at.length === 0) once('class-gap', `g:${r.id}:${v}`, `${v} ${m.cols.unit ?? ''} ${r.id} meets no class`);
    }
  }
  // A number two bands both quote as an edge is named, with the band that owns it.
  const bands = list(m.cols?.bands);
  for (const a of bands) for (const b of bands) {
    if (a !== b && a.max === b.min && !list(m.edges).some((e) => e.at === a.max && (e.owner === a.id || e.owner === b.id))) {
      once('class-edge', `e:${a.max}`, `${a.id} and ${b.id} both end at ${a.max}: say which owns it, and whether the document decides`);
    }
  }
  for (const e of list(m.edges)) {
    const owner = bands.find((b) => b.id === e.owner);
    if (!owner || !inBand(owner, e.at)) once('class-edge', `o:${e.at}`, `${e.at}: the band "${e.owner}" does not hold it; the edge's owner and the bands disagree`);
    else if (e.resolved === true && !e.quote) once('class-edge', `q:${e.at}`, `${e.at}: a resolved edge quotes the document that decides it`);
    else if (e.resolved !== true && !e.text?.en) once('class-edge', `t:${e.at}`, `${e.at}: an edge the document leaves open says so`);
  }
}

function itemFaults(m, out) {
  const members = new Map();
  for (const i of list(m.items)) {
    const c = classOf(m, i.values);
    if (c) members.set(c.id, (members.get(c.id) ?? 0) + 1);
    if (i.class && c?.id !== i.class && !i.exception) out.push({ code: 'class-item', id: i.id, message: `${i.id}: stated as ${i.class}, but its values put it in ${c?.id ?? 'no class'}` });
  }
  for (const c of list(m.classes)) if (!members.get(c.id)) out.push({ code: 'class-empty', id: c.id, message: `${c.id}: a class with no member teaches nothing` });
}

function caseFaults(m, out) {
  const items = new Map(list(m.items).map((i) => [i.id, i]));
  for (const b of list(m.boundaries)) {
    const bad = (why) => out.push({ code: 'class-boundary', id: b.id, message: `${b.id}: ${why}` });
    if (b.decides !== null && !DECIDES.includes(b.decides)) bad(`decides is one of ${DECIDES.join(', ')}, or null when the text does not decide`);
    else if (b.resolved === true && (!b.quote || b.decides === null)) bad('a resolved case says what decides it and quotes the document');
    else if (!b.text?.en) bad('a boundary case says how it is resolved, or that it is not');
  }
  for (const k of list(m.mistakes)) {
    const it = items.get(k.item);
    if (!k.quote) out.push({ code: 'class-mistake', id: k.id, message: `${k.id}: a mistake to avoid is the document's own warning` });
    else if (it && classOf(m, it.values)?.id === k.wrong) out.push({ code: 'class-mistake', id: k.id, message: `${k.id}: ${k.wrong} is the right class, not a mistake` });
  }
}

/** @returns {{ code: string, id: string, message: string }[]} */
export function classFaults(model, blocks, opts = {}) {
  if (model?.format !== 'mu-class/1') return [{ code: 'class-format', id: '', message: 'the model is not mu-class/1' }];
  const out = [];
  const o = { anyBlock: opts.anyBlock === true };
  quoteFaults(model, blocks, out, o);
  numberFaults(model, out);
  idFaults(model, out);
  coverFaults(model, out);
  itemFaults(model, out);
  caseFaults(model, out);
  // The mistake's own quote is also looked up (caseFaults checks that it is there).
  for (const k of list(model.mistakes)) if (k.quote && !quoteFound(blocks, k.quote, o)) out.push({ code: 'class-quote', id: k.id, message: `${k.id}: the warning is not, word for word, in the source` });
  for (const b of [...list(model.boundaries), ...list(model.edges)]) if (b.quote && !quoteFound(blocks, b.quote, o)) out.push({ code: 'class-quote', id: b.id ?? String(b.at), message: `${b.id ?? b.at}: the quote is not, word for word, in the source` });
  return out;
}
