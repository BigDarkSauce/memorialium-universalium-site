// Where a derived chart disagrees with the order the document states (the lesson's story, whose claims
// quote the source). Three kinds, each with the claim and its quote where the claim has one:
//   folded      a stated step that is not a state change of the chart (it is part of a store's move)
//   concurrent  a stated "A, then B" where the chart has B running while A still raises the store
//   unstated    a switch or drain the chart has and no stated step names
import { explore, pathTo } from './explore.js';
import { step } from './engine.js';

const list = (x) => (Array.isArray(x) ? x : []);

function claimInfo(lesson, claimId) {
  const node = list(lesson.know?.nodes).find((n) => n.id === claimId);
  return { claim: claimId ?? null, quote: node?.quote ?? null };
}

/** A configuration where `gate` runs and one more `wait` raises the store, with its shortest path. */
function concurrency(chart, gate, levels) {
  const g = explore(chart);
  const rank = (cfg) => levels.findIndex((l) => cfg.active.includes(l.id));
  for (let i = 0; i < g.cfgs.length; i++) {
    const c = g.cfgs[i];
    if (!c.active.includes(`${gate}_running`)) continue;
    const next = step(chart, c, 'wait').config;
    if (rank(next) > rank(c)) return { path: pathTo(g, i), config: c.active };
  }
  return null;
}

function stepsOf(mech) {
  return list(mech.story).flatMap((s) => list(s.fires).map((pid) => ({ step: s.id, pid, proc: list(mech.processes).find((p) => p.id === pid) })));
}

/**
 * @param {object} chart a chart made by deriveChart (it carries `derivation`)
 * @param {object} lesson the lesson it was derived from
 * @returns {{ kind, at, stated, derived, quote, claim, path? }[]}
 */
export function diffStated(chart, lesson) {
  const d = chart.derivation;
  const mech = lesson.mech;
  const shown = new Set([...d.fills, ...d.drains]);
  const stated = stepsOf(mech);
  const out = [];
  for (const s of stated.filter((x) => x.proc && !shown.has(x.pid))) {
    out.push({ kind: 'folded', at: s.step, stated: s.proc.name, ...claimInfo(lesson, s.proc.claim),
      derived: `not a state of the chart: it changes no level of ${d.store} by itself` });
  }
  const gates = d.gates.filter((gid) => chart.machine.states[list(mech.processes).find((p) => p.id === gid).at]);
  for (const gid of gates) {
    const gate = list(mech.processes).find((p) => p.id === gid);
    const at = stated.findIndex((s) => s.pid === gid);
    const before = stated.slice(0, Math.max(0, at)).filter((s) => d.fills.includes(s.pid));
    const witness = at > 0 && before.length ? concurrency(chart, gate.at, d.levels) : null;
    if (!witness) continue;
    out.push({ kind: 'concurrent', at: stated[at].step, stated: `${before.map((s) => s.proc.name).join(', ')}, then ${gate.name}`,
      derived: `${gate.name} runs while ${d.store} still rise, in ${witness.config.filter((s) => !chart.machine.states[s]).join(', ')}`,
      path: witness.path, ...claimInfo(lesson, gate.claim) });
  }
  const named = new Set(stated.map((s) => s.pid));
  for (const sid of d.switches) {
    const sw = chart.machine.states[sid];
    const isFault = list(mech.predictions).some((p) => p.scenario?.fault?.id === sid);
    if (!isFault || named.has(sid)) continue;
    out.push({ kind: 'unstated', at: sid, stated: null, derived: `${sw.meta.label}: the chart lets it open and close; no stated step names it`,
      ...claimInfo(lesson, sw.meta.claim) });
  }
  return out;
}
