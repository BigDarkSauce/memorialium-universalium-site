/**
 * Pattern B1: acts built from a spec's own dated events when the model wrote too few (review: a compiled B1 needs
 * at least two production acts). Pure. Nothing is invented: an order act asks the order of events whose dates
 * differ, a place act asks a year its claim states; the checker computes both keys from the model as for any act.
 * The lesson's contract says the acts were built by the pipeline.
 *
 *   withActs(spec) -> { spec, built: string[] }    built: the node ids that were given an act
 */
import { intervalOf } from './model.js';
import { PRODUCTION_FORMS } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const ORDER_MAX = 5;

/** Events with a readable date, the first of each start year, earliest first. */
function distinctlyDated(events) {
  const seen = new Set();
  return list(events)
    .map((e) => ({ e, iv: intervalOf(e?.when) }))
    .filter(({ iv }) => iv)
    .sort((a, b) => a.iv.from - b.iv.from)
    .filter(({ iv }) => (seen.has(iv.from) ? false : (seen.add(iv.from), true)))
    .map(({ e }) => e);
}

const ASK = Object.freeze({ en: 'In which year did it happen?', ru: 'В каком году это было?' });

export function withActs(spec) {
  const nodes = list(spec?.nodes);
  const have = nodes.filter((n) => isObj(n?.act)).length;
  const produced = nodes.some((n) => PRODUCTION_FORMS.includes(n?.act?.form ?? n?.act?.type));
  if (have >= 2 && produced) return { spec, built: [] };
  const dated = distinctlyDated(spec?.events);
  const stated = dated.filter((e) => e.when?.basis === 'stated');
  const free = nodes.filter((n) => !isObj(n?.act)).map((n) => n.id);
  if (dated.length < 3 || free.length === 0) return { spec, built: [] };
  const acts = new Map();
  // The last free node orders the events; the free node before it places a stated year.
  acts.set(free.at(-1), { form: 'order', events: dated.slice(-ORDER_MAX).map((e) => e.id) });
  const place = stated.find((e) => !acts.get(free.at(-1)).events.includes(e.id)) ?? stated[0];
  if (free.length > 1 && place) acts.set(free.at(-2), { form: 'place', event: place.id });
  const strings = { ...(spec.strings ?? {}) };
  for (const [id, act] of acts) {
    if (act.form !== 'place') continue;
    for (const lang of ['en', 'ru']) strings[lang] = { ...(strings[lang] ?? {}), [`${id}.ask`]: ASK[lang] };
  }
  return {
    spec: { ...spec, strings, nodes: nodes.map((n) => (acts.has(n.id) ? { ...n, act: acts.get(n.id) } : n)) },
    built: [...acts.keys()],
  };
}
