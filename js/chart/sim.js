/**
 * Simulate mode of the chart plate (plan 3.13): a pure record of the events the learner has fired.
 * Every configuration is the engine's (js/core/chart step); nothing here decides a move.
 *
 *   createSim(chart)            { config, visited: Set, taken: [], trace: [], past: [] }
 *   fire(chart, sim, ev)        a new record one macrostep on; the old one is untouched
 *   back(sim)                   the record before the last step (the start stays the start)
 *   replay(chart, path)         the records along a path of events, the start first
 *   activeWords(chart, cfg, lang)       "light at 1; uncoupler absent; …": one active state per region
 *   propertyRows(chart, report, lang)   { id, text, verdict, ok, path: [event button words] }
 */
import { initial, step, modelOf } from '../core/chart/index.js';
import { stateLabel, eventButton, eventLabel, guardWords, statesOf } from '../figure/chart/words.js';
import { JOIN } from '../figure/chart/words-ru.js';

const freeze = (s) => Object.freeze(s);

export function createSim(chart) {
  const config = initial(chart);
  return freeze({ config, visited: new Set(config.active), taken: [], trace: [], past: [] });
}

export function fire(chart, sim, ev) {
  const r = step(chart, sim.config, ev);
  const taken = [...new Set(r.trace.flatMap((t) => t.taken ?? []).concat(r.taken ?? []))];
  const visited = new Set([...sim.visited, ...r.config.active, ...taken]);
  const entry = freeze({ ev, taken, active: r.config.active, nondet: r.nondet ?? [], conflicts: r.conflicts ?? [] });
  return freeze({ config: r.config, visited, taken, trace: [...sim.trace, entry], past: [...sim.past, sim] });
}

export const back = (sim) => (sim.past.length ? sim.past[sim.past.length - 1] : sim);

export function replay(chart, path) {
  const out = [createSim(chart)];
  for (const ev of path) out.push(fire(chart, out[out.length - 1], ev));
  return out;
}

export function activeWords(chart, config, lang = 'en') {
  const T = statesOf(chart);
  const leaves = config.active.filter((id) => T.get(id)?.kids.length === 0);
  return leaves.sort((a, b) => T.get(a).order - T.get(b).order).map((id) => stateLabel(chart, id, lang)).join('; ');
}

const VERDICT = Object.freeze({
  en: { holds: 'holds', violated: 'violated', unknown: 'not known' },
  ru: { holds: 'выполняется', violated: 'нарушено', unknown: 'не известно' },
});
export const verdictWord = (v, lang = 'en') => (VERDICT[lang === 'ru' ? 'ru' : 'en'][v] ?? v);

/**
 * Every move's condition in full (fix round 2): the arrow prints a short guard, the drawer and a press say
 * the whole of it. "from → to, event: when <guard in words>"; "at once" for an eventless move.
 */
export function conditionRows(chart, lang = 'en') {
  const J = lang === 'ru' ? JOIN.ru : JOIN.en;
  return modelOf(chart).transitions.map((t) => {
    const to = t.target ? stateLabel(chart, t.target, lang) : stateLabel(chart, t.src, lang);
    const ev = t.ev ? clauseOf(eventLabel(chart, t.ev, lang)) : J.once;
    const g = t.guardSrc ? guardWords(chart, t.guardSrc, lang) : null;
    const when = g && g !== J.always ? `: ${J.when} ${g}` : '';
    return Object.freeze({ key: t.key, text: `${stateLabel(chart, t.src, lang)} → ${to}, ${ev}${when}` });
  });
}

export function conditionOf(chart, key, lang = 'en') {
  return conditionRows(chart, lang).find((r) => r.key === key)?.text ?? null;
}

const clauseOf = (text) => text.split(':')[0].trim();

export function propertyRows(chart, report, lang = 'en') {
  return report.results.map((r) => Object.freeze({
    id: r.id, text: r.text, verdict: r.verdict, ok: r.ok, said: verdictWord(r.verdict, lang),
    path: (r.path ?? []).map((ev) => eventButton(chart, ev, lang)), events: [...(r.path ?? [])],
  }));
}
