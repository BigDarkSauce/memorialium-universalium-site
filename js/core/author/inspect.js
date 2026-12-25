// inspectInstrument: one instrument through the shape check and the engine's checker, reported as
// plain lines for a person or an agent authoring outside the app (the skills call this). It is
// the same verdict validateLesson would give that instrument, plus what an author needs to act on
// it: each computed fact with its counterexample, and for a statechart the mutation score with
// the single edits the props failed to notice.

import { instrumentSchema, KINDS, LIMITS } from '../ir/schema.js';
import { checkShape } from '../ir/shape.js';
import { check, mutationScore } from '../check/index.js';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const MARK = { holds: 'holds   ', violated: 'VIOLATED', bounded: 'bounded ', vacuous: 'vacuous ' };

/** Pick an instrument out of a lesson, a course-less list, or take the value as the instrument. */
export function pickInstrument(value, id) {
  if (isObject(value) && Array.isArray(value.instruments)) {
    const found = id ? value.instruments.find((i) => i?.id === id) : value.instruments[0];
    if (!found) throw new RangeError(`no instrument ${id ? `"${id}"` : ''} in this lesson; it has: ${value.instruments.map((i) => i?.id).join(', ') || 'none'}`);
    return found;
  }
  if (!isObject(value)) throw new TypeError('expected an instrument object or a lesson');
  return value;
}

function mutationLines(instrument) {
  const m = mutationScore(instrument);
  if (!m.baselineOk || m.total === 0) return { lines: [], ok: true };
  const ok = m.score >= LIMITS.mutationScore;
  const lines = [`mutation score: ${m.killed} of ${m.total} single edits are noticed (${Math.round(m.score * 100)}%; the gate needs ${LIMITS.mutationScore * 100}%)${ok ? '' : '  <- TOO WEAK'}`];
  for (const s of m.survivors) lines.push(`  unnoticed: ${s.op} ${s.edge}  (no prop or sanity check changes when this edit is made)`);
  for (const b of m.breaks.slice(0, 6)) lines.push(`  breaks: ${b.op} ${b.edge} -> "${b.claim}" fails via ${b.trace.join(' > ') || '(start)'}`);
  return { lines, ok };
}

/**
 * Check one instrument and describe the result.
 * @param {object} instrument
 * @returns {{ ok: boolean, lines: string[], faults: { path: string, code: string, message: string }[], facts: object[] }}
 *   ok: no shape fault, no checker fault, and (statechart) the mutation score reaches the gate
 */
export function inspectInstrument(instrument) {
  if (!isObject(instrument)) throw new TypeError('inspectInstrument: expected an instrument object');
  const lines = [`${instrument.kind ?? '(no kind)'} "${instrument.title ?? instrument.id ?? ''}"`];
  const schema = instrumentSchema(instrument.kind);
  if (!schema) {
    const fault = { path: 'kind', code: 'kind-unknown', message: `Unknown instrument kind ${JSON.stringify(instrument.kind)}; expected one of ${KINDS.join(', ')}` };
    return { ok: false, lines: [...lines, `FAULT kind [kind-unknown] ${fault.message}`], faults: [fault], facts: [] };
  }
  const faults = [];
  checkShape(instrument, schema, [], faults);
  const report = check(instrument);
  const seen = new Set(faults.map((f) => f.path));
  for (const f of report.faults) if (!seen.has(f.path)) faults.push(f);
  for (const f of faults) lines.push(`FAULT ${f.path || '(instrument)'} [${f.code}] ${f.message}`);
  for (const fact of report.facts) {
    lines.push(`${MARK[fact.verdict] ?? fact.verdict} ${fact.id}: ${fact.claim}${fact.detail ? `  (${fact.detail})` : ''}`);
    if (fact.verdict === 'violated' && fact.trace?.length) lines.push(`         counterexample: ${fact.trace.join(' > ')}`);
  }
  const stats = Object.entries(report.stats ?? {}).filter(([, v]) => typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string');
  if (stats.length) lines.push(`stats: ${stats.map(([k, v]) => `${k} ${v}`).join(', ')}`);
  let ok = faults.length === 0 && report.ok;
  if (instrument.kind === 'statechart' && ok) {
    const m = mutationLines(instrument);
    lines.push(...m.lines);
    ok = ok && m.ok;
  }
  lines.push(ok ? 'OK' : 'NOT OK');
  return { ok, lines, faults, facts: report.facts };
}
