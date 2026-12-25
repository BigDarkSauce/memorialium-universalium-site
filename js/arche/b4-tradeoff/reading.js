/**
 * Pattern B4: a cell's level is read from its quote by a stated rule, not asserted. Pure.
 *
 * Criteria are phrased so that more is better ("prices steady", "emissions certain"). A quote's cue words say
 * which way it points: words for the good side (certainty, steady, momentum, advantage, raise, benefit, …)
 * and words for the bad side (uncertain, volatility, obstacles, disadvantage, cost, risk, …). "not", "no",
 * "without" within three words before a cue turn it round ("would not cause additional volatility" is good).
 * Hedges ("closest", "partly", "some degree", "moderate", "limited") allow the middle level.
 *
 *   high  needs more good cues than bad;   low  needs more bad cues than good;
 *   some  needs a hedge, or as many good cues as bad.
 * A cell whose quote the rule cannot read (no cue) must say the level is the lesson's reading:
 * `reading: 'ours'` on the cell, shown on the page as such. A flagged conclusion (the document's own cells
 * do not give it) must name, in `flagged.claim`, the claim that says so.
 *
 *   readingFaults(model, claims) -> faults (codes trade-level, trade-flag)
 */
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

const GOOD = ['certain', 'certainty', 'steady', 'stable', 'stability', 'momentum', 'advantage', 'advantages', 'raise', 'raises', 'generating', 'benefit', 'benefits', 'better', 'higher', 'increase', 'support'];
const BAD = ['uncertain', 'uncertainty', 'volatile', 'volatility', 'obstacle', 'obstacles', 'disadvantage', 'cost', 'costs', 'risk', 'risks', 'lower', 'decrease', 'harm', 'fluctuations', 'misunderstandings'];
const NEG = new Set(['not', 'no', 'without', 'never']);
const HEDGE = /\b(closest|partly|partial|some degree|moderate|moderately|limited|limiting|somewhat)\b/i;

/** The good and bad cue counts of a quote, with negation turning a cue round. */
export function cuesOf(quote) {
  const words = String(quote ?? '').toLowerCase().match(/\p{L}+/gu) ?? [];
  let good = 0; let bad = 0;
  words.forEach((w, i) => {
    const kind = GOOD.includes(w) ? 1 : BAD.includes(w) ? -1 : 0;
    if (!kind) return;
    const flipped = words.slice(Math.max(0, i - 3), i).some((x) => NEG.has(x));
    if ((kind > 0) !== flipped) good += 1; else bad += 1;
  });
  return { good, bad, hedge: HEDGE.test(String(quote ?? '')) };
}

export function readingFaults(model, claims) {
  const out = [];
  for (const c of list(model.cells)) {
    if (c.reading === 'ours') continue;
    const { good, bad, hedge } = cuesOf(claims.get(c.claim)?.quote);
    if (good === 0 && bad === 0) { out.push(fault('trade-level', c.id, `cell "${c.id}": its quote has no wording for a level; mark it reading: 'ours'`)); continue; }
    const fits = c.level === 'high' ? good > bad : c.level === 'low' ? bad > good : hedge || good === bad;
    if (!fits) out.push(fault('trade-level', c.id, `cell "${c.id}" is ${c.level}, but its quote reads ${good > bad ? 'high' : bad > good ? 'low' : 'even'} (${good} good, ${bad} bad cues)`));
  }
  for (const x of list(model.conclusions)) {
    if (x.flagged === undefined || x.flagged === false) continue;
    const id = x.flagged?.claim;
    if (!claims.get(id) || id === x.claim) out.push(fault('trade-flag', x.id, `conclusion "${x.id}" is flagged without a claim of its own that says why it does not follow`));
  }
  return out;
}
