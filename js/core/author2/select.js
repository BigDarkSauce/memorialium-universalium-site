// Deterministic selection (package P6.1). Features of a unit's text rank the built patterns, the
// fallback ladder and "matter" (front and back matter: references, instructions for teachers, notes),
// which is not taught. A model's pick is taken only when its quotes verify and the ranking offers that
// pattern as possible; otherwise the ranking decides. The ranking never needs a model.

const WORDS = {
  A7: [/\bsampl(e|es|ing)\b/i, /\bstandard (error|deviation)\b/i, /\bpopulation\b/i, /\bconfidence interval/i, /\bsample (mean|size)\b/i, /\bmeans?\b/i, /\bspread\b/i, /\bvarian(ce|t)\b/i, /выборк/i, /стандартн\w* (ошибк|отклонени)/i, /совокупност/i, /доверительн/i],
  A1: [/\bmembrane\b/i, /\bgradient\b/i, /\bpump(s|ed|ing)?\b/i, /\bacross\b/i, /\bcarrier/i, /\bflow(s)?\b/i, /\benzyme\b/i, /\bprotons?\b/i, /\belectrons?\b/i, /\bions?\b/i, /\btransport/i, /\bchannel\b/i, /мембран/i, /градиент/i, /перенос/i],
  // Each pattern's shape (its FORM.md and FILL schema): B1 dates, actors and events; B2 criteria and
  // classes; B3 method, result and limit; B6 steps, conditions and faults.
  B1: [/\b1[0-9]{3}\b|\b20[0-9]{2}\b/, /\b(king|queen|tsar|emperor|president|minister|government|army|troops)\b/i, /\b(revolution|war|treaty|reign|abdicat|empire|rebellion|election)\w*/i, /\b(century|decade|era|dynasty)\b/i, /\b(diary|letter|chronicle|witness|eyewitness|archive)\b/i, /\b(after|before|followed|then|later)\b/i, /\b(died|born|crowned|founded|seized)\b/i, /революци|царь|войн|импери/i],
  B2: [/\bclassif(y|ied|ication)\b/i, /\bcategor(y|ies)\b/i, /\bclass(es)?\b/i, /\bcriteri(on|a)\b/i, /\b(type|kind)s? of\b/i, /\bis called\b|\bare called\b|\bnamed\b/i, /\b(group|grouped|groups)\b/i, /\b(boundary|in between|between these)\b/i, /классифик|категори|критери/i],
  B3: [/\b(study|studies|experiment|survey|trial)\b/i, /\b(method|methods|design|procedure was)\b/i, /\bresults?\b|\bfindings?\b/i, /\blimitations?\b|\bcaveat\b|\bthreat/i, /\bevidence\b|\bsupports?\b|\bunderminest?\b/i, /\b(sample of|participants|simulation|condition)\b/i, /\b(significant|effect size|coverage|p\s*[<=])\b/i, /\bassum(e|es|ption)\b/i, /исследован|метод|результат|ограничени/i],
  B6: [/\bstep\s*\d|\bfirst\b.*\bthen\b/i, /\b(procedure|protocol|instructions?)\b/i, /\bif\b.+\b(then|otherwise)\b|\botherwise\b/i, /\b(never|always|do not|don't|must)\b/i, /\b(fault|error|mistake|failure|skipping|skip)\b/i, /\b(discard|label|wash|wear|put on|remove|check)\b/i, /\b(before|after)\s+\w+ing\b/i, /шаг|процедур|если/i],
};
/** The patterns ranked by their shape words, in the order a tie is broken. */
const SHAPES = ['A7', 'A1', 'B1', 'B2', 'B3', 'B6'];
const CAUSAL = [/\bbecause\b/i, /\btherefore\b/i, /\bleads? to\b/i, /\bcauses?\b/i, /\bdrives?\b/i, /\bso that\b/i, /\bthus\b/i, /\bпоэтому\b/i, /\bпотому что\b/i, /\bприводит\b/i];
const MATTER_TITLE = /^(references|bibliography|works cited|acknowledg|author'?s'? note|instructions for|learning intentions|success criteria|exit ticket|about this resource|copyright|список литературы|литература|благодарност)/i;
const CITATION = /(\(\d{4}[a-z]?\)|\bdoi:|\bet al\.|https?:\/\/)/i;

/** Minimum hits for a pattern to be offered at all. */
const NEED = { A7: 4, A1: 5, B1: 4, B2: 4, B3: 4, B6: 4 };
/** B1's compiled floor of events (js/arche/b1-chronology COMPILED_FLOOR.events): the core imports no pattern. */
const CHRON_YEARS = 5;
const NOUN = { A7: 'sampling', A1: 'mechanism', B1: 'chronology', B2: 'classification', B3: 'evidence', B6: 'procedure' };

const hits = (patterns, text) => patterns.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);

/**
 * @param {{ i: number, text: string }[]} blocks the unit's blocks
 * @param {{ title?: string }} [unit]
 * @returns {{ words: number, numbers: number, causal: number, A7: number, A1: number, citations: number, matterTitle: boolean }}
 */
export function featuresOf(blocks, unit = {}) {
  const text = blocks.map((b) => b.text ?? '').join('\n');
  const lines = blocks.map((b) => b.text ?? '');
  return {
    words: (text.match(/\p{L}+/gu) ?? []).length,
    numbers: (text.match(/\d+(?:[.,]\d+)?/g) ?? []).length,
    causal: hits(CAUSAL, text),
    ...Object.fromEntries(SHAPES.map((id) => [id, hits(WORDS[id], text)])),
    years: (text.match(/\b(1[0-9]{3}|20[0-9]{2})\b/g) ?? []).length,
    distinctYears: new Set(text.match(/\b(1[0-9]{3}|20[0-9]{2})\b/g) ?? []).size,
    citations: lines.filter((l) => CITATION.test(l)).length,
    lines: lines.length,
    matterTitle: MATTER_TITLE.test(String(unit.title ?? blocks[0]?.text ?? '').trim()),
  };
}

/**
 * @param {ReturnType<typeof featuresOf>} f
 * @returns {{ id: 'A7'|'A1'|'fallback'|'matter', score: number, ok: boolean, reasons: string[] }[]} best first; `ok` says whether the pattern may be chosen at all
 */
export function rankPatterns(f) {
  const citationShare = f.lines ? f.citations / f.lines : 0;
  const matter = f.matterTitle || citationShare > 0.4;
  const out = [
    { id: 'matter', score: matter ? 10 : 0, ok: matter, reasons: matter ? [f.matterTitle ? 'its title names front or back matter' : `${Math.round(citationShare * 100)}% of its lines are citations`] : [] },
    ...SHAPES.map((id) => {
      const n = f[id] ?? 0;
      const bonus = id === 'A7' ? (f.numbers > 3 ? 1 : 0) : id === 'A1' ? Math.min(f.causal, 3) : id === 'B1' ? Math.min(f.years ?? 0, 4) : 0;
      const extra = id === 'A7' && f.numbers > 3 ? [`${f.numbers} numbers`] : id === 'A1' ? [`${f.causal} causal links`] : id === 'B1' && f.years ? [`${f.years} years named`] : [];
      // A chronology needs dated events: at least B1's compiled floor of distinct years (content review 3).
      const thin = id === 'B1' && (f.distinctYears ?? 0) < CHRON_YEARS;
      const reasons = n ? [`${n} ${NOUN[id]} terms`, ...extra, ...(thin ? [`only ${f.distinctYears ?? 0} distinct years, under the ${CHRON_YEARS} a chronology needs`] : [])] : [];
      return { id, score: n + bonus, ok: n >= NEED[id] && !thin, reasons };
    }),
    { id: 'fallback', score: 1, ok: true, reasons: ['no pattern needs to fit: the ladder always has a rung'] },
  ];
  const rank = (r) => (r.ok ? 1 : 0) * 100 + r.score;
  return out.sort((a, b) => rank(b) - rank(a) || a.id.localeCompare(b.id));
}

/**
 * Decide a unit's pattern from the ranking and an optional model pick.
 * @param {ReturnType<typeof rankPatterns>} rank
 * @param {{ pattern: string, quotes: string[] } | null} pick the model's choice, or null when there was no model
 * @param {(quote: string) => boolean} verified
 * @returns {{ id: string, by: 'model'|'ranking', reasons: string[] }}
 */
export function decide(rank, pick, verified) {
  const best = rank.find((r) => r.ok) ?? { id: 'fallback', reasons: [] };
  if (!pick || typeof pick.pattern !== 'string') return { id: best.id, by: 'ranking', reasons: best.reasons };
  const offered = rank.find((r) => r.id === pick.pattern && r.ok);
  const quotes = Array.isArray(pick.quotes) ? pick.quotes : [];
  const allVerified = quotes.length > 0 && quotes.every((q) => verified(q));
  if (offered && allVerified) return { id: offered.id, by: 'model', reasons: [...offered.reasons, `the model chose it with ${quotes.length} verified quote${quotes.length === 1 ? '' : 's'}`] };
  const why = !offered ? `the model chose ${pick.pattern}, which this text does not support` : 'the model\'s quotes did not verify';
  return { id: best.id, by: 'ranking', reasons: [...best.reasons, why] };
}
