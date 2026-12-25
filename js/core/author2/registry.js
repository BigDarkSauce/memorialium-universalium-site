// The compiler registry (plan 3.15, S6 wave 2). A pattern is compilable when its module exports `FILL`
// ({ id, prompt, schema }) and `fromSpec(spec, unit, { lang })`. A compiled lesson must pass the same check
// as a hand-authored lesson (the caller passes `checkLesson` from js/arche); if it does not, the faults go
// back to the unit, which falls to the ladder. Pure: the patterns and the check are passed in, so the core
// imports no pattern.

import { normalise, unitText, verifyQuote } from './quotes.js';
import { repairNames, mixedFaults } from './script.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * The one haystack every pattern and every check reads (review HIGH 3): the unit's blocks in its range, their
 * text normalised, their pages, and the unit's whole text from those blocks; plus the document's hash.
 */
export function unitOf(ctx) {
  const range = ctx.range ?? { from: 0, to: list(ctx.blocks).length };
  const blocks = list(ctx.blocks).filter((b) => b.i >= range.from && b.i < range.to && !b.hidden).map((b) => ({ ...b, text: normalise(b.text) }));
  const pages = Object.fromEntries(blocks.filter((b) => b.loc !== undefined).map((b) => [String(b.i), b.loc]));
  const hash = ctx.source?.hash ?? null;
  return { ...ctx.unit, blocks, range, pages, text: unitText(ctx.blocks ?? [], range), hash, docHash: hash, source: ctx.source, attribution: ctx.attribution ?? ctx.source?.attribution ?? null };
}

const ELLIPSIS = /\s*(?:\.\.\.|…)\s*/u;

/**
 * A quote a model elided ("A ... B") is not verbatim. It is cut to its longest fragment that stands, word for word,
 * in the unit's text (at least QUOTE_MIN characters); fragments are never joined. Every cut is noted.
 */
export function elided(spec, text, path = '', notes = []) {
  const hay = normalise(text);
  const walk = (v, p) => {
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${p}[${i}]`));
    if (!isObj(v)) return v;
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      const here = p ? `${p}.${k}` : k;
      // A capitalised first letter on a fragment taken from mid-sentence: the text's own casing, nothing else changed.
      if (k === 'quote' && typeof x === 'string' && !hay.includes(normalise(x)) && x.length >= 12) {
        const flipped = (x[0] === x[0].toUpperCase() ? x[0].toLowerCase() : x[0].toUpperCase()) + x.slice(1);
        if (hay.includes(normalise(flipped))) { out[k] = flipped; notes.push(`${here}: first letter put in the text's case`); continue; }
      }
      if (k === 'quote' && typeof x === 'string' && ELLIPSIS.test(x)) {
        // Each fragment as written, and without trailing punctuation (still a verbatim substring).
        const tries = x.split(ELLIPSIS).map((s) => s.trim()).flatMap((s) => [s, s.replace(/[.,;:!?]+$/u, '')]);
        const best = tries.filter((s) => s.length >= 12 && hay.includes(normalise(s))).sort((a, b) => b.length - a.length)[0];
        if (best) { out[k] = best; notes.push(`${here}: elided quote cut to a verbatim fragment`); continue; }
      }
      out[k] = walk(x, here);
    }
    return out;
  };
  return { spec: walk(spec, path), notes };
}

/** Every claim with a quote takes its anchor from the block its quote stands on (content review 3). */
function anchored(lesson, unit) {
  if (!isObj(lesson?.know) || !Array.isArray(lesson.know.nodes)) return lesson;
  const nodes = lesson.know.nodes.map((n) => {
    if (typeof n?.quote !== 'string' || n.quote === '') return n;
    // The quote takes the haystack's typography (dashes, quote marks, spacing; never words), so the check
    // compares like with like.
    const quote = normalise(n.quote);
    const at = verifyQuote(unit.blocks, quote, unit.range);
    const page = at.ok ? unit.blocks.find((b) => b.i === at.block)?.loc : undefined;
    return { ...n, quote, ...(page === undefined ? {} : { anchor: { ...(isObj(n.anchor) ? n.anchor : {}), page } }) };
  });
  return { ...lesson, know: { ...lesson.know, nodes } };
}

/** The lesson's source names the document (its hash) and the lesson id is the document's (review 13). */
function owned(lesson, unit) {
  const tag = String(unit.hash ?? '').slice(0, 8);
  const id = tag && !String(lesson.id ?? '').includes(tag) ? `${lesson.id}-${tag}` : lesson.id;
  const source = { ...(isObj(lesson.source) ? lesson.source : {}), hash: unit.hash ?? lesson.source?.hash ?? null, ...(Object.keys(unit.pages).length ? { pages: { ...unit.pages, ...(lesson.source?.pages ?? {}) } } : {}) };
  return { ...lesson, id, source, ...(unit.attribution ? { attribution: unit.attribution } : {}) };
}

/** A name whose Russian mixes scripts is rebuilt from its English by rule; the lesson's contract notes each one. */
function scripted(lesson) {
  const { value, notes } = repairNames(lesson);
  if (!notes.length) return lesson;
  return { ...value, contract: { ...(isObj(value.contract) ? value.contract : {}), scriptRepairs: notes } };
}

/**
 * @param {Record<string, object>} patterns the registry's PATTERNS (pattern modules)
 * @param {(lesson: object, opts: { sourceText?: string }) => object[]} check the shared lesson check
 * @param {{ lang?: string }} [opts]
 * @returns {Record<string, (spec: object, ctx: object) => ({ lesson: object } | { faults: object[] })>} keyed by FILL.id
 */
export function compilersOf(patterns, check, opts = {}) {
  const out = {};
  for (const p of Object.values(patterns ?? {})) {
    if (!isObj(p?.FILL) || typeof p.FILL.id !== 'string' || typeof p.fromSpec !== 'function') continue;
    out[p.FILL.id] = (spec, ctx) => {
      const unit = unitOf(ctx);
      const cut = elided(spec, unit.text);
      const made = p.fromSpec(cut.spec, unit, { lang: opts.lang ?? 'en' });
      if (!made?.lesson) return { faults: Array.isArray(made?.faults) && made.faults.length ? made.faults : [{ code: 'compile-empty', id: '', message: 'the pattern made no lesson and gave no reason' }] };
      const lesson = scripted(owned(anchored(made.lesson, unit), unit));
      // The check reads the unit's own text and blocks, never the whole document's; a Russian word that mixes
      // scripts is a fault of every pattern alike.
      const faults = [...check(lesson, { sourceText: unit.text, blocks: unit.blocks }), ...mixedFaults(lesson)];
      return faults.length ? { faults } : { lesson };
    };
  }
  return out;
}

/**
 * The ranking with every pattern that has no compiler marked as not offered (selection may choose only a
 * pattern that can be built), best first again.
 * @param {{ id: string, score: number, ok: boolean, reasons: string[] }[]} rank from rankPatterns
 * @param {Record<string, unknown>} compilers
 */
export function compilableRank(rank, compilers) {
  const always = new Set(['fallback', 'matter']);
  const marked = rank.map((r) => (always.has(r.id) || Object.hasOwn(compilers ?? {}, r.id) || !r.ok ? r : { ...r, ok: false, reasons: [...r.reasons, 'no compiler is built for it'] }));
  const order = (r) => (r.ok ? 1 : 0) * 100 + r.score;
  return marked.sort((a, b) => order(b) - order(a) || a.id.localeCompare(b.id));
}
