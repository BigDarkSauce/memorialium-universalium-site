/**
 * Pattern A10: the words the plate draws (stage, event and property labels, in English and Russian) are held
 * to the same rules as the cards. Pure.
 *
 *   - a number a label shows must be written by the quote of the claim the element is tied to;
 *   - a stage's label must speak of what its claim speaks of: one of its content words shares a stem with
 *     the claim's quote (or, for an inference, with its name and its premises' quotes);
 *   - a Russian word may not mix Cyrillic and Latin letters.
 * Events are held to the number rule only: an event's label names a change ("the water dries up") whose
 * claim may word it otherwise ("do not tolerate drying out"), so a shared stem is no test of it.
 *
 *   labelFaults(lesson, claims) -> faults (codes a10-label-number, a10-label-claim, a10-words-script)
 */
import { mixedWords } from '../../core/author2/script.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const numbersIn = (s) => [...String(s ?? '').matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

// Words that carry no subject: a stage's label shares no meaning with a claim through them.
const STOP = new Set(['the', 'and', 'not', 'that', 'this', 'with', 'from', 'into', 'its', 'has', 'have', 'been', 'are', 'was', 'one', 'out', 'for', 'all', 'can', 'only', 'after', 'before', 'every']);
const stems = (s) => new Set((String(s ?? '').toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 3)));

/** What a claim says, for the tie: its quote, or for an inference its name and its premises' quotes. */
function claimText(claims, id) {
  const c = claims.get(id);
  if (!c) return '';
  if (typeof c.quote === 'string') return c.quote;
  return [c.name, ...list(c.premises).map((p) => claims.get(p)?.quote)].filter(Boolean).join(' ');
}

const numberFaults = (where, text, quote) => numbersIn(text).filter((n) => !numbersIn(quote).includes(n))
  .map((n) => fault('a10-label-number', where, `"${n}" in the words of "${where}" is written by no quote of its claim`));

export function labelFaults(lesson, claims) {
  const out = [];
  const chart = lesson.model.chart;
  const ru = lesson.model.words?.ru ?? {};
  for (const [id, s] of Object.entries(chart.machine?.states ?? {})) {
    const said = claimText(claims, s.meta?.claim);
    for (const text of [s.meta?.label, ru.states?.[id]]) out.push(...numberFaults(id, text, said));
    const shared = [...stems(s.meta?.label)].some((w) => stems(said).has(w));
    if (said && !shared) out.push(fault('a10-label-claim', id, `the stage "${id}" ("${s.meta?.label}") shares no word with its claim "${s.meta?.claim}"`));
  }
  for (const [id, e] of Object.entries(chart.events ?? {})) {
    const said = claimText(claims, e.claim);
    for (const text of [e.label, ru.events?.[id]]) out.push(...numberFaults(`events.${id}`, text, said));
  }
  for (const p of list(chart.props)) out.push(...numberFaults(p.id, p.text, claimText(claims, p.source)));
  const ruTexts = [ru.title, ...Object.values(isObj(ru.states) ? ru.states : {}), ...Object.values(isObj(ru.events) ? ru.events : {})];
  for (const t of ruTexts) for (const w of mixedWords(t)) out.push(fault('a10-words-script', 'ru', `the Russian word "${w}" mixes Cyrillic and Latin letters`));
  return out;
}
