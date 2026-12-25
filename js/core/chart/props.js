// Verdicts for a chart's declared props over an explored graph. A universal property "holds" only when
// the search was exhaustive; otherwise it is "unknown" unless a counterexample was found.
import { step } from './engine.js';
import { predicate, pathTo, canReach, reachAvoiding, responseFails } from './explore.js';

const universal = (g, failPath) => (failPath ? { verdict: 'violated', path: failPath } : { verdict: g.exhaustive ? 'holds' : 'unknown' });
// "Cannot get back" and "not answered in time" rest on every successor being known: on a graph cut by the
// bound, a failure may be an artefact of the cut, so it is unknown (its path kept as the suspect).
const universalOverAll = (g, failPath) => (failPath && !g.exhaustive
  ? { verdict: 'unknown', path: failPath, detail: 'the failing configuration lies in a search cut by the bound' }
  : universal(g, failPath));

function firstWhere(g, pred) {
  const i = g.cfgs.findIndex(pred);
  return i < 0 ? null : i;
}

const KINDS = {
  invariant(g, p) {
    const holds = predicate(g.M, p.expr);
    const i = firstWhere(g, (c) => !holds(c));
    return universal(g, i === null ? null : pathTo(g, i));
  },
  never(g, p) {
    const bad = predicate(g.M, p.expr);
    const i = firstWhere(g, bad);
    return universal(g, i === null ? null : pathTo(g, i));
  },
  initially(g, p) {
    return { verdict: predicate(g.M, p.expr)(g.cfgs[0]) ? 'holds' : 'violated', path: [] };
  },
  reach(g, p) {
    const i = firstWhere(g, predicate(g.M, p.expr));
    if (i !== null) return { verdict: 'holds', path: pathTo(g, i) };
    return { verdict: g.exhaustive ? 'violated' : 'unknown' };
  },
  'always-can-reach'(g, p) {
    const ok = canReach(g, predicate(g.M, p.expr));
    const i = g.cfgs.findIndex((c, n) => !ok.has(n));
    return universalOverAll(g, i < 0 ? null : pathTo(g, i));
  },
  response(g, p) {
    const fail = responseFails(g, predicate(g.M, p.from), predicate(g.M, p.to), p.within, p.events ?? []);
    return universalOverAll(g, fail);
  },
  avoid(g, p) {
    const path = reachAvoiding(g, predicate(g.M, p.from), predicate(g.M, p.to), predicate(g.M, p.via));
    return universal(g, path);
  },
  path(g, p) {
    const start = p.start === 'initial' || p.start === undefined ? 0 : firstWhere(g, predicate(g.M, p.start));
    if (start === null) return { verdict: g.exhaustive ? 'violated' : 'unknown', detail: 'no configuration satisfies the start' };
    const end = (p.events ?? []).reduce((c, ev) => step(g.M, c, ev).config, g.cfgs[start]);
    const path = [...pathTo(g, start), ...(p.events ?? [])];
    return { verdict: predicate(g.M, p.end)(end) ? 'holds' : 'violated', path };
  },
};

/** @returns {{ id, property, text, verdict, expect, ok, path?, detail?, source }} */
export function propResult(g, p) {
  const expect = p.expect ?? 'holds';
  let r;
  try {
    r = g.error ? { verdict: 'unknown', detail: `not explored: ${g.error.message}` } : KINDS[p.kind](g, p);
  } catch (e) {
    r = { verdict: 'error', detail: e.message };
  }
  return { id: p.id, property: p.kind, text: p.text, source: p.source, expect, ...r, ok: r.verdict === expect };
}
