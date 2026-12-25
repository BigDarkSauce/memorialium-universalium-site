// One unit of a document, from its blocks to what the course shows (plan 3.15): at most one selection
// call, one fill call and one patch call. The ranking decides without a model; a pattern is used only
// when a compiler for it exists and its lesson passes the same checks as a hand-authored lesson;
// otherwise the unit takes the highest honest rung of the fallback ladder.
import { unitText, verifyQuote } from './quotes.js';
import { featuresOf, rankPatterns, decide } from './select.js';
import { readClaimSpec, readSelectSpec, readA7Spec } from './spec.js';
import { rungFor, MIN } from './ladder.js';
import { callModel, PATTERN_MAX_TOKENS } from './call.js';
import { compilableRank } from './registry.js';
import { figureFor } from './figures.js';
import { repairGraph, repairSpan } from './graph-rules.js';

const PATCH_REASONS = /^quote-/;

function patchNote(dropped) {
  const bad = dropped.filter((d) => PATCH_REASONS.test(d.reason)).map((d) => `- ${d.id}: quote not found word for word in the text`);
  return bad.length ? `${bad.join('\n')}\nCopy each quote exactly from the text, or leave the claim out.` : '';
}

async function fill(unit, ctx, prompt, env) {
  const input = { text: ctx.text };
  const first = await callModel({ prompt, input, unit: unit.id, stage: 'fill' }, env);
  if ('error' in first) return { error: first.error };
  let spec = readClaimSpec(first.json, ctx);
  let raw = first.json;
  const note = patchNote(spec.dropped);
  if (note && spec.claims.length < MIN.claims + 1) {
    const second = await callModel({ prompt, input, unit: unit.id, stage: 'patch', patch: note }, env);
    if (!('error' in second)) {
      const again = readClaimSpec(second.json, ctx);
      if (again.claims.length > spec.claims.length) { spec = again; raw = second.json; }
    }
  }
  return { spec, raw };
}

/** The checker's faults as a patch note: code, where and why, at most twelve. */
const faultNote = (faults) => `${faults.slice(0, 12).map((f) => `- ${f.code} at ${f.id || 'the lesson'}: ${f.message}`).join('\n')}\nFix these in the same JSON, keeping every quote word for word.`;

/**
 * What a pattern's spec may quote: the unit, and the unit before it in its chapter when the outline names
 * one (`unit.contextFrom`), since a unit often uses what the one before it defines (a formula, a term).
 */
function patternContext(unit, blocks, range) {
  const from = Number.isInteger(unit.contextFrom) && unit.contextFrom < range.from ? unit.contextFrom : range.from;
  const wide = { from, to: range.to };
  return { blocks, range: wide, text: unitText(blocks, wide) };
}

// A7's spec is read here (its compiler predates pattern-owned specs); every other pattern owns its spec
// and its fromSpec validates the model's answer as it came (quotes, links, numbers).
const readPattern = (id, json, ctx) => (id === 'A7' ? { ...readA7Spec(json, ctx), claims: readClaimSpec(json, ctx) } : json);

/** A spec that carries its own reasoning nodes is repaired mechanically (graph-rules.js); others pass as they are. */
function repaired(id, spec) {
  if (id === 'A7' || !Array.isArray(spec?.nodes) || spec.nodes.length === 0) return { spec, repairs: [] };
  const framed = repairSpan(spec);
  const graph = repairGraph(framed.spec);
  return { spec: graph.spec, repairs: [...framed.repairs, ...graph.repairs] };
}
const failedQuotes = (spec) => [...(spec.dropped ?? []), ...(spec.claims?.dropped ?? [])].filter((d) => PATCH_REASONS.test(d.reason));

/** A pattern's fill, and one patch round when quotes did not verify. */
async function fillPattern(id, unit, ctx, env) {
  const prompt = `fill-${id}`;
  const input = { text: ctx.text };
  const first = await callModel({ prompt, input, unit: unit.id, stage: 'fill', maxTokens: PATTERN_MAX_TOKENS }, env);
  if ('error' in first) return first;
  const spec = readPattern(id, first.json, ctx);
  const note = patchNote(failedQuotes(spec));
  if (!note) return { spec };
  const second = await callModel({ prompt, input, unit: unit.id, stage: 'patch', patch: note, maxTokens: PATTERN_MAX_TOKENS }, env);
  if ('error' in second) return { spec, patched: true };
  const again = readPattern(id, second.json, ctx);
  return { spec: failedQuotes(again).length <= failedQuotes(spec).length ? again : spec, patched: true };
}

async function choose(unit, ctx, rank, env) {
  const offered = rank.filter((r) => r.ok && r.id !== 'matter').map((r) => r.id);
  if (offered.length < 2) return decide(rank, null, () => false);
  const res = await callModel({ prompt: 'select', input: { text: ctx.text, offered: offered.join(', ') }, unit: unit.id, stage: 'select' }, env);
  const pick = 'error' in res ? null : readSelectSpec(res.json, offered);
  const d = decide(rank, pick, (q) => verifyQuote(ctx.blocks, q, ctx.range).ok);
  return 'error' in res ? { ...d, reasons: [...d.reasons, `the model did not answer (${res.error})`] } : d;
}

/**
 * @param {{ unit: { id: string, title: string, from: number, to: number }, blocks: object[] }} input
 * @param {object} env see callModel; plus `compilers`: { [patternId]: (spec, ctx) => { lesson } | { faults } }
 * @returns {Promise<object>} a matter marker, a lesson unit, or a mu-reading/1 unit
 */
export async function compileUnit({ unit, blocks, avoid = [] }, env) {
  const range = { from: unit.from, to: unit.to };
  const ctx = { blocks, range, text: unitText(blocks, range) };
  const unitBlocks = blocks.filter((b) => b.i >= range.from && b.i < range.to);
  const rank = withoutRepeats(compilableRank(rankPatterns(featuresOf(unitBlocks, unit)), env.compilers ?? {}), avoid);
  const base = { id: unit.id, title: unit.title, range };
  if (rank[0].id === 'matter') return { ...base, kind: 'matter', reason: rank[0].reasons[0] };
  const chosen = await choose(unit, ctx, rank, env);
  const repeated = rank.filter((r) => r.reasons.at(-1)?.startsWith('a near-identical')).map((r) => `${r.id}: a near-identical unit already became this lesson`);
  const choice = repeated.length ? { ...chosen, reasons: [...chosen.reasons, ...repeated] } : chosen;
  const notes = [];
  let compileFaults = [];
  const compiler = env.compilers?.[choice.id];
  if (choice.id !== 'fallback' && compiler) {
    const wide = patternContext(unit, blocks, range);
    const res = await fillPattern(choice.id, unit, wide, env);
    if ('error' in res) notes.push(`${choice.id} was chosen but the model did not answer (${res.error})`);
    else {
      const cctx = { ...wide, unit, source: env.source, sourceText: env.sourceText };
      const first = repaired(choice.id, res.spec);
      let repairs = first.repairs;
      let out = compiler(first.spec, cctx);
      // One patch round with the checker's own faults (P6.2), unless the quotes already took the one
      // patch round a unit gets; then the unit takes the ladder.
      if (!out.lesson && !res.patched) {
        const again = await callModel({ prompt: `fill-${choice.id}`, input: { text: wide.text }, unit: unit.id, stage: 'patch', patch: faultNote(out.faults), maxTokens: PATTERN_MAX_TOKENS }, env);
        if (!('error' in again)) {
          const fixed = repaired(choice.id, readPattern(choice.id, again.json, wide));
          const second = compiler(fixed.spec, cctx);
          if (second.lesson || second.faults.length <= out.faults.length) { out = second; repairs = fixed.repairs; }
        }
      }
      if (out.lesson) return { ...base, kind: 'lesson', pattern: choice.id, lesson: out.lesson, choice, ...(repairs.length ? { repairs } : {}) };
      compileFaults = out.faults.slice(0, 12);
      notes.push(`${choice.id} was chosen; its lesson failed the checks (${[...new Set(out.faults.map((f) => f.code))].slice(0, 3).join(', ')})`);
    }
  }
  const figure = figureFor(env.figures, blocks, range);
  const filled = await fill(unit, ctx, 'fill-claims', env);
  if (filled.error) return reading(base, readClaimSpec(null, ctx), choice, [...notes, `the model did not answer (${filled.error})`], compileFaults, figure);
  return reading(base, filled.spec, choice, notes, compileFaults, figure);
}

/**
 * A pattern a near-identical unit of the same chapter already became is not offered again: two lessons
 * that teach the same thing the same way are one lesson too many.
 */
function withoutRepeats(rank, avoid) {
  const skip = new Set(avoid);
  const marked = rank.map((r) => (skip.has(r.id) && r.ok ? { ...r, ok: false, reasons: [...r.reasons, 'a near-identical unit of this chapter already became this lesson'] } : r));
  const order = (r) => (r.ok ? 1 : 0) * 100 + r.score;
  return marked.sort((a, b) => order(b) - order(a) || a.id.localeCompare(b.id));
}

function reading(base, spec, choice, notes, compileFaults, figure = null) {
  const ladder = rungFor({ ...spec.evidence, figure: Boolean(figure) });
  const rungReason = [ladder.reason, ...notes].join('; ');
  return { ...base, kind: 'reading', format: 'mu-reading/1', rung: ladder.rung, rungReason, choice, claims: spec.claims, relations: spec.relations, states: spec.states, transitions: spec.transitions, dropped: spec.dropped, ...(figure && ladder.rung === 'L2' ? { figure } : {}), ...(compileFaults.length ? { compileFaults } : {}) };
}
