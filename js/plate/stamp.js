// The words engraved around a plate: the epistemic stamp (bottom right), the imprint (bottom left),
// the plate number, the legend. The stamp is composed only from the checker's report: what was
// explored and how each check came out. Nothing in it is the lesson author's sentence about their
// own model, so an author cannot write a stamp the engine did not earn. Pure; no DOM.

import { measure, wrap, wrapAll, fitItems, TYPE } from './labels.js';
import { WORDS } from './words.js';

const list = (v) => (Array.isArray(v) ? v : []);

const NUMERALS = Object.freeze([[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]);

/** Roman numeral for a plate number. @param {number} n whole number from 1 to 3999 */
export function roman(n) {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new RangeError(`roman: need a whole number from 1 to 3999, got ${n}`);
  let left = n;
  let out = '';
  for (const [value, mark] of NUMERALS) while (left >= value) { out += mark; left -= value; }
  return out;
}

const SOUND = new Set(['deadlock-free', 'deterministic', 'range-safe']);
const GENERIC = new Set(['can-finish', 'acyclic']);

/** Facts that say the same kind of thing are reported together. */
function familyOf(kind, id) {
  if (kind === 'statechart' && SOUND.has(id)) return 'sound';
  if (kind === 'statechart' && (id.startsWith('reach:') || id.startsWith('fires:'))) return 'graph';
  const cut = id.indexOf(':');
  if (cut > 0) { const head = id.slice(0, cut); if (head !== 'prop' && head !== 'bounded' && head !== 'stands' && head !== 'loop') return head; }
  return `one:${id}`;
}

/**
 * One line for a family of findings that all hold, in the plate's words (./words.js `together`).
 * A chart's reachability line counts states and transitions apart; every other family is "ok of n".
 */
function togetherLine(w, key, held, all) {
  const say = w.together[key];
  if (key !== 'statechart:graph') return say(held.length, all.length);
  const count = (facts, head) => facts.filter((f) => f.id.startsWith(head)).length;
  return say(count(held, 'reach:'), count(all, 'reach:'), count(held, 'fires:'), count(all, 'fires:'));
}

const headOf = (kind, report, w) => w.head(kind, report.stats ?? {});

/**
 * @typedef {{ verdict: 'holds'|'violated'|'bounded'|'vacuous', text: string, now?: boolean }} StampRow
 *   now: the view is pointing at this finding in the present step
 */

/**
 * @typedef {object} Stage what a view has put before the reader, for a stamp that does not run ahead of the lesson
 * @property {Set<string>} shown ids on stage (elements, and loops the plate draws a badge for)
 * @property {Set<string>} known every id the instrument can put on stage
 * @property {boolean} all the whole instrument is on stage
 * @property {Set<string>} props ids of the claims the author asked the checker to decide
 * @property {Set<string>} told findings a view has pointed at so far (marked or focused)
 * @property {Set<string>} [now] findings the present view points at
 */

/**
 * Whether a finding may be printed yet. A finding is about something: an element, an author's
 * claim, or the whole model. It is printed once its subject is before the reader: the element is
 * on stage, the lesson has pointed at the claim, or everything is on stage. Until then the stamp
 * says only that findings are waiting, so it never answers a question the lesson has still to ask.
 * @param {{ id: string }} fact
 * @param {Stage|null} stage null prints everything
 * @returns {boolean}
 */
export function factOnStage(fact, stage) {
  if (!stage || stage.told.has(fact.id)) return true;
  if (stage.props.has(fact.id)) return false;
  const cut = fact.id.indexOf(':');
  const subject = cut > 0 ? fact.id.slice(cut + 1) : null;
  if (stage.shown.has(fact.id)) return true; // a loop with a badge of its own on the plate
  return subject !== null && stage.known.has(subject) ? stage.shown.has(subject) : stage.all;
}

/**
 * Makes the Stage of each view in turn, and remembers in `told` every finding a view has pointed
 * at: a claim the lesson has shown once stays on the stamp for the rest of the lesson.
 * @param {object} instrument
 * @param {{ facts: { id: string }[] }} report
 * @param {ReturnType<typeof import('./viewstate.js').indexElements>} index
 * @param {Set<string>} told carried between views (and between mounts of the same instrument)
 * @returns {(state: import('./viewstate.js').ViewState | null) => Stage} null: nothing is on stage yet
 */
export function stageMaker(instrument, report, index, told) {
  const facts = new Set(report.facts.map((f) => f.id));
  const drawn = index.order.filter((id) => index.type.get(id) !== 'derived');
  const base = { known: new Set(index.order), props: new Set(list(instrument.props).map((p) => p?.id).filter((id) => typeof id === 'string')), told };
  return (state) => {
    if (!state) return { ...base, shown: new Set(), all: false, now: new Set() };
    const shown = new Set(state.shown);
    const now = new Set([...state.marks.map((m) => m.id), ...state.focus].filter((id) => facts.has(id)));
    for (const id of now) told.add(id);
    return { ...base, shown, all: drawn.every((id) => shown.has(id)), now };
  };
}

/** A finding in the author's words when the checker carries them, otherwise in the checker's. */
const said = (f) => (typeof f.says === 'string' && f.says !== '' ? f.says : f.claim);

/** What the checker tested about a relation of an analogy, and how the same relation reads once it has failed. */
const BROKEN = Object.freeze([[' carries over', ' does not carry over'], [' has a source counterpart', ' has no counterpart in the source']]);

/**
 * A finding that did not hold, as one statement. The checker words a fact as the hypothesis it
 * tested ("X carries over") and puts the refutation in the detail ("Break: ..."); printed one
 * after the other they read as a contradiction. A break is stated as a break:
 * "X does not carry over: the target has no ...". A counterexample keeps the claim it refutes.
 * @param {{ claim: string, says?: string, verdict: string, detail?: string }} f
 * @returns {string}
 */
export function failedText(f) {
  const detail = typeof f.detail === 'string' ? f.detail : '';
  if (f.verdict !== 'violated') return said(f);
  if (detail.startsWith('Break: ')) {
    const reason = detail.slice('Break: '.length);
    const turn = BROKEN.find(([held]) => f.claim.endsWith(held));
    if (!turn) return `${said(f)}: not so. ${reason[0].toUpperCase()}${reason.slice(1)}`;
    const stated = `${f.claim.slice(0, -turn[0].length)}${turn[1]}`;
    // "nothing in the source corresponds to it" only repeats "has no counterpart in the source"
    return /^nothing in the (source|target) corresponds/.test(reason) ? stated : `${stated}: ${reason}`;
  }
  return detail.startsWith('Counterexample') ? `${said(f)}. ${detail}` : said(f);
}

function rowsOf(kind, report, stage, w) {
  const rows = [];
  const faults = list(report.faults);
  if (faults.length > 0) rows.push({ verdict: 'violated', text: w.faults(faults.length, faults[0].message) });
  const families = new Map();
  for (const f of report.facts) {
    const key = familyOf(kind, f.id);
    if (!families.has(key)) families.set(key, []);
    families.get(key).push(f);
  }
  const now = (f) => stage?.now?.has(f.id) === true;
  for (const [key, facts] of families) {
    const seen = facts.filter((f) => factOnStage(f, stage));
    const held = seen.filter((f) => f.verdict === 'holds');
    for (const f of seen) if (f.verdict !== 'holds') rows.push({ verdict: f.verdict, text: failedText(f), now: now(f) });
    if (held.length === 0) continue;
    const together = Object.hasOwn(w.together, `${kind}:${key}`);
    if (together && (facts.filter((f) => f.verdict === 'holds').length > 1 || key === 'sound')) {
      // a count is a statement about the whole family: it waits until the whole family is on stage
      if (seen.length < facts.length) continue;
      if (key === 'sound' && held.length < facts.length) held.forEach((f) => rows.push({ verdict: 'holds', text: said(f) }));
      else rows.push({ verdict: 'holds', text: togetherLine(w, `${kind}:${key}`, held, facts), rank: 2 });
    } else held.forEach((f) => rows.push({ verdict: 'holds', text: said(f), rank: GENERIC.has(f.id) ? 3 : 1, now: now(f) }));
  }
  // What a reader must not miss comes first: anything that did not simply hold, then the claims
  // particular to this model, then the counts, then the checks every model of the kind gets.
  // Within a rank, what the present step points at leads.
  const rank = (r) => (r.verdict !== 'holds' ? 0 : r.rank ?? 1);
  return rows.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || Number(b.r.now === true) - Number(a.r.now === true) || a.i - b.i).map(({ r }) => ({ verdict: r.verdict, text: r.text, ...(r.now ? { now: true } : {}) }));
}

/**
 * The epistemic stamp of an instrument, from its checker report.
 * @param {string} kind instrument kind
 * @param {{ ok: boolean, facts: { id: string, claim: string, verdict: string, detail: string }[], stats: object, faults: { message: string }[] }} report
 * @param {number} [maxRows]
 * @param {Stage|null} [stage] what is before the reader; without it every finding is printed
 * @returns {{ head: string, sub: string, rows: StampRow[], more: number, withheld: number, ok: boolean }}
 *   more: rows that did not fit; withheld: rows that wait for the lesson to reach their subject
 */
export function stampOf(kind, report, maxRows = 6, stage = null, w = WORDS) {
  if (report === null || typeof report !== 'object' || !Array.isArray(report.facts)) throw new TypeError('stampOf: need a checker report ({ ok, facts, stats, faults })');
  const [head, sub] = headOf(kind, report, w);
  const ranked = rowsOf(kind, report, stage, w);
  const withheld = stage ? Math.max(0, rowsOf(kind, report, null, w).length - ranked.length) : 0;
  return { head: report.ok ? head : w.notAccepted, sub, rows: ranked.slice(0, maxRows), more: Math.max(0, ranked.length - maxRows), withheld, ok: report.ok === true };
}

const ROW_LINES = 3; // the most lines one finding takes

/**
 * Set a stamp in its cell: every row wrapped whole into at most three lines, as many rows as the
 * cell has lines for, and a last line for what is waiting.
 * @param {ReturnType<typeof stampOf>} stamp built with maxRows = Infinity
 * @param {{ w: number, lines: number, headW: number }} cell text width of a row, lines under the head, width of the head line
 * @returns {{ head: string, sub: string, rows: { verdict: string, lines: string[], now: boolean }[], more: number, waiting: string }}
 */
export function layoutStamp(stamp, cell, w = WORDS) {
  const waiting = stamp.withheld > 0 ? w.waiting(stamp.withheld) : '';
  let room = cell.lines - (waiting ? 1 : 0);
  const rows = [];
  for (const row of stamp.rows) {
    const all = wrapAll(row.text, cell.w, TYPE, 'sans');
    const lines = all.length <= ROW_LINES ? all : wrap(row.text, cell.w, TYPE, 'sans', ROW_LINES);
    if (lines.length > room) break;
    rows.push({ verdict: row.verdict, lines, now: row.now === true });
    room -= lines.length;
  }
  const more = stamp.more + stamp.rows.length - rows.length;
  const tail = more > 0 ? w.more(more) : '';
  const subW = cell.headW - measure(stamp.head, TYPE, 'strong') - 10 - (tail ? measure(tail, TYPE, 'serif') + 12 : 0);
  return { head: stamp.head, sub: measure(stamp.sub, TYPE, 'sans') <= subW ? stamp.sub : fitItems(stamp.sub, ', ', subW, TYPE, 'sans'), rows, more, tail, waiting };
}

/**
 * The imprint: where the plate's content comes from. Uses the lesson's claims when the caller
 * supplies them (ctx.claims), otherwise what the model itself declares.
 * @param {object} inst
 * @param {{ id: string, basis: string, anchor?: { loc?: unknown } }[]} [claims]
 * @param {string} [unit] "p." or "slide", from the source document
 * @returns {string}
 */
export function imprintOf(inst, claims, unit = 'p.', w = WORDS) {
  const cited = new Set();
  for (const n of list(inst?.nodes)) list(n.claims).forEach((c) => cited.add(c));
  const vars = Object.values(inst?.vars ?? {});
  vars.forEach((v) => { if (typeof v?.claim === 'string') cited.add(v.claim); });
  const parts = [];
  const known = list(claims).filter((c) => cited.has(c.id));
  if (known.length > 0) {
    const locs = [...new Set(known.filter((c) => c.basis === 'document' && c.anchor?.loc !== undefined).map((c) => c.anchor.loc))].sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));
    if (locs.length > 0) parts.push(w.afterDocument(unit, locs.length > 2 ? `${locs[0]}–${locs[locs.length - 1]}` : locs.join(', ')));
    const outside = known.filter((c) => c.basis === 'outside').length;
    const own = known.filter((c) => c.basis === 'author').length;
    if (outside > 0) parts.push(w.outsideRecords(outside));
    if (own > 0) parts.push(w.authorStatements(own));
  } else if (cited.size > 0) parts.push(w.restsOn(cited.size));
  const bySource = (s) => vars.filter((v) => v?.source === s).length;
  const values = ['document', 'outside', 'illustrative'].filter((s) => bySource(s) > 0).map((s) => w.valuesFrom[s](bySource(s)));
  if (values.length > 0) parts.push(w.values(values.join(', ')));
  const units = new Set([...list(inst?.nodes).flatMap((n) => list(n.from)), ...list(inst?.edges).flatMap((e) => list(e.units))]);
  if (units.size > 0) parts.push(w.drawnFrom(units.size));
  if (parts.length === 0) return w.noSource;
  const line = parts.join('; ');
  return `${line[0].toUpperCase()}${line.slice(1)}`;
}

const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);

/** Tone of every group: its own, or the next free hue. @returns {Map<string, string>} */
export function groupTones(inst) {
  const out = new Map();
  list(inst?.groups).forEach((g, i) => out.set(g.id, TONES.includes(g.tone) ? g.tone : TONES[i % TONES.length]));
  return out;
}

/**
 * Seat legend entries in their cell: one column with every title whole, wrapped where it must be;
 * two columns when one has not lines enough. A title is shortened only when two lines of a half
 * column cannot hold it.
 * @param {{ title: string }[]} entries
 * @param {{ w: number, half: number, lines: number }} cell text width of one column and of each of two, lines per column
 * @returns {{ entry: object, col: number, row: number, lines: string[] }[]} row counts lines from the top of the column
 */
export function layoutLegend(entries, cell) {
  const fit = (width, max) => entries.map((entry) => { const all = wrapAll(entry.title, width, TYPE, 'sans'); return { entry, lines: all.length <= max ? all : wrap(entry.title, width, TYPE, 'sans', max) }; });
  const one = fit(cell.w, 3);
  const single = one.reduce((sum, r) => sum + r.lines.length, 0) <= cell.lines;
  const out = [];
  let [col, row] = [0, 0];
  for (const r of single ? one : fit(cell.half, 2)) {
    if (row + r.lines.length > cell.lines) { col += 1; row = 0; }
    if (col > (single ? 0 : 1)) break;
    out.push({ ...r, col, row });
    row += r.lines.length;
  }
  return out;
}

/** The signs each kind of plate explains in its key; their titles are in ./words.js `legend`. */
const KEYS = Object.freeze({ statechart: ['initial', 'terminal'], argument: ['in', 'out', 'undecided'], analogy: ['parallel', 'break'], causal: ['plus', 'minus'], proof: ['given', 'derived'] });

/**
 * Legend entries: one per group (hue and hatch), then the signs this kind of plate uses.
 * @param {object} inst
 * @param {{ ghost?: boolean, dead?: boolean }} [found] what the checker found, so the key explains it
 * @returns {{ id?: string, swatch: string, tone?: string, title: string }[]}
 */
export function legendOf(inst, found = {}, w = WORDS) {
  const tones = groupTones(inst);
  const out = list(inst?.groups).map((g) => ({ id: g.id, swatch: 'group', tone: tones.get(g.id), title: g.title }));
  if (inst?.kind === 'plot') list(inst.fns).forEach((f, i) => out.push({ id: f.id, swatch: 'curve', tone: TONES[i % TONES.length], title: f.label }));
  const has = (k) => list(inst?.nodes).some((n) => n.kind === k);
  for (const swatch of KEYS[inst?.kind] ?? []) {
    if ((swatch === 'terminal' || swatch === 'initial') && !has(swatch)) continue;
    out.push({ swatch, title: w.legend[swatch] });
  }
  if (found.ghost) out.push({ swatch: 'ghost', title: w.legend.ghost });
  if (found.dead) out.push({ swatch: 'dead', title: w.legend.dead });
  return out.slice(0, 7);
}
