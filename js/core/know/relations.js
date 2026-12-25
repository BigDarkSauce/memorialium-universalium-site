/**
 * The one relation style table (docs/research/38-connector-grammar.md; proof in 41-grammar-proof.md).
 * Every relation type of mu-know/1 and mu-reason/1, and the few a pattern figure adds, belongs to one of eight
 * families. A family fixes the line body; a type refines the end glyphs and the mid-edge symbol; the spoken
 * sentence keeps the source's own verb. Pure: no DOM, no clock, no random source.
 *
 *   styleOf(type, { sign })                          -> { family, body, head, tail, mid, symmetric, onEdge, phrase }
 *   sentenceOf(type, a, b, { lang, sign, provenance, phrase, rate, unit }) -> string
 *   motionOf(type, { provenance, rate, perturbed, reduced }) -> 'pulse'|'particles'|'once'|'cursor'|'badge'|'none'
 *   familyFaults(types)                              -> [] or one fault when a figure shows more than four families
 *
 * Safeguards held here, so no drawing can break them: a pulse only on a causal relation the model runs; flow
 * particles only at a computed rate; argument, composition and association never move; weight is never certainty
 * (certainty is the provenance tick and the sentence's suffix); unknown polarity is drawn as unknown.
 */

/** body: taper (direction by width), pipe, line, thin, bar (inference bar), dashed (belief), hair. */
export const FAMILIES = Object.freeze({
  influence: Object.freeze({ body: 'taper', motion: 'pulse', reduced: 'badge', bend: 'arc' }),
  flow: Object.freeze({ body: 'pipe', motion: 'particles', reduced: 'dash-density', bend: 'orthogonal' }),
  transformation: Object.freeze({ body: 'line', motion: 'once', reduced: 'side-by-side', bend: 'straight' }),
  order: Object.freeze({ body: 'thin', motion: 'cursor', reduced: 'jump', bend: 'octilinear' }),
  derivation: Object.freeze({ body: 'bar', motion: 'once', reduced: 'highlight', bend: 'never' }),
  argument: Object.freeze({ body: 'dashed', motion: 'none', reduced: 'highlight', bend: 'avoid' }),
  composition: Object.freeze({ body: 'thin', motion: 'none', reduced: 'none', bend: 'orthogonal' }),
  association: Object.freeze({ body: 'hair', motion: 'none', reduced: 'none', bend: 'avoid' }),
});
export const FAMILY_IDS = Object.freeze(Object.keys(FAMILIES));
export const MAX_FAMILIES_PER_FIGURE = 4;

const P = (en, ru) => Object.freeze({ en, ru });
/** Influence takes its head and mid symbol from the sign at draw time (styleOf). */
const T = (family, phrase, extra = {}) => Object.freeze({ family, phrase, head: 'open', tail: 'none', mid: '', symmetric: false, onEdge: false, causal: false, ...extra });

const TYPES = Object.freeze({
  // mu-know/1 and mu-reason/1 relation types
  causes: T('influence', P('affects', 'влияет на'), { causal: true }),
  regulates: T('influence', P('regulates', 'регулирует'), { causal: true, onEdge: true }),
  counterfactual: T('influence', P('would change', 'изменило бы'), { hypothetical: true }),
  'mechanism-step': T('transformation', P('leads by a step to', 'шагом ведёт к'), { head: 'filled', mid: '□' }),
  implies: T('derivation', P('implies', 'влечёт'), { head: 'none' }),
  // "=" tells a formula's dependence from a logical implication (both are bars); R1's request, note 43.
  'math-depends': T('derivation', P('is derived from', 'выводится из'), { head: 'none', mid: '=' }),
  supports: T('argument', P('supports', 'подкрепляет')),
  contradicts: T('argument', P('cannot both hold with', 'несовместимо с'), { head: 'bar', tail: 'bar', mid: '⊥', symmetric: true }),
  analogy: T('association', P('is like', 'похоже на'), { head: 'none', symmetric: true }),
  contrast: T('association', P('differs from', 'отличается от'), { head: 'none', symmetric: true }),
  before: T('order', P('comes before', 'идёт перед'), { head: 'chevron' }),
  prerequisite: T('order', P('is needed before', 'нужно прежде, чем'), { head: 'chevron', tail: 'bar' }),
  'located-in': T('composition', P('is located in', 'находится в'), { head: 'diamond' }),
  'part-of': T('composition', P('is part of', 'является частью'), { head: 'diamond' }),
  generalises: T('composition', P('is a general case of', 'обобщает'), { head: 'none', tail: 'hollow' }),
  'applies-to': T('association', P('applies to', 'применимо к'), { head: 'chevron' }),
  'functions-as': T('association', P('functions as', 'служит как'), { head: 'chevron' }),
  // relations a pattern figure adds
  'feeds-back': T('influence', P('feeds back on', 'возвращается к'), { causal: true }),
  'flows-into': T('flow', P('moves material to', 'переносит вещество в'), { head: 'chevron', mid: 'valve' }),
  'transforms-into': T('transformation', P('becomes', 'превращается в'), { head: 'filled', mid: '□' }),
  'transitions-to': T('transformation', P('passes to', 'переходит в'), { head: 'filled', mid: '□' }),
  undermines: T('argument', P('undermines', 'подрывает'), { head: 'notch', mid: '✕' }),
  undercuts: T('argument', P('undercuts the step to', 'подрывает переход к'), { head: 'notch', mid: '✕', onEdge: true }),
  qualifies: T('argument', P('qualifies', 'уточняет'), { head: 'open', mid: '≈' }),
  'depends-on': T('order', P('requires first', 'требует сначала'), { head: 'chevron', tail: 'bar' }),
  'co-varies': T('association', P('co-varies with', 'меняется вместе с'), { head: 'none', symmetric: true }),
});
export const STYLED_TYPES = Object.freeze(Object.keys(TYPES));

/** The linking word a connector writes for a type (an association's label), in a language. */
export function phraseOf(type, lang = 'en') {
  const t = Object.hasOwn(TYPES, type) ? TYPES[type] : null;
  if (!t) throw new RangeError(`relations: unknown relation type "${type}"`);
  return t.phrase[lang === 'ru' ? 'ru' : 'en'];
}

const SIGN_HEAD = { 1: 'open', [-1]: 'bar' };
const SIGN_MID = { 1: '+', [-1]: '−' };
const SIGN_VERB = Object.freeze({ 1: P('raises', 'повышает'), [-1]: P('lowers', 'понижает') });

/** @param {string} type @param {{ sign?: 1|-1 }} [o] */
export function styleOf(type, { sign } = {}) {
  const t = Object.hasOwn(TYPES, type) ? TYPES[type] : null;
  if (!t) throw new RangeError(`relations: unknown relation type "${type}"`);
  const out = { ...t, body: FAMILIES[t.family].body };
  if (t.family === 'influence') {
    const known = sign === 1 || sign === -1;
    out.head = known ? SIGN_HEAD[sign] : 'circle';
    out.mid = known ? SIGN_MID[sign] : '?';
  }
  return out;
}

const SUFFIX = Object.freeze({
  stated: P('stated by the source', 'сказано в источнике'),
  computed: P('computed by the model', 'вычислено моделью'),
  synthesis: P('author’s synthesis', 'обобщение автора'),
});
const NO_RATE = P('rate not given', 'скорость не указана');

/** The English verb for a plural subject: its first word loses the third-person -s ("raises" -> "raise", "is" -> "are"). */
export function pluralVerb(verb) {
  const [first, ...rest] = verb.split(' ');
  const IRREGULAR = { is: 'are', has: 'have', does: 'do', was: 'were' };
  let w = first;
  if (Object.hasOwn(IRREGULAR, first)) w = IRREGULAR[first];
  else if (/[^aeiou]ies$/.test(first)) w = `${first.slice(0, -3)}y`;
  else if (/(ss|sh|ch|x|z)es$/.test(first)) w = first.slice(0, -2);
  else if (/[^s]s$/.test(first)) w = first.slice(0, -1);
  return [w, ...rest].join(' ');
}

/** A sentence a screen reader says for the edge, and the card shows on focus. */
export function sentenceOf(type, a, b, { lang = 'en', sign, provenance, phrase, rate, unit, plural = false, tail } = {}) {
  const s = styleOf(type, { sign });
  const L = lang === 'ru' ? 'ru' : 'en';
  const said = phrase ?? (s.family === 'influence' && (sign === 1 || sign === -1) && !s.hypothetical ? SIGN_VERB[sign][L] : s.phrase[L]);
  const verb = plural && L === 'en' ? pluralVerb(said) : said;
  let body = `${a} ${verb} ${b}`;
  if (tail) body += `, ${tail}`;
  if (s.family === 'flow') body += Number.isFinite(rate) ? `, ${rate} ${unit ?? ''}`.trimEnd() : `; ${NO_RATE[L]}`;
  const source = Object.hasOwn(SUFFIX, provenance) ? ` (${SUFFIX[provenance][L]})` : '';
  return `${body}${source}.`;
}

/**
 * What may move, and why. `perturbed`: the learner changed the source, or the model is running.
 * Under reduced motion a pulse becomes a badge on the target; nothing else is replaced by motion.
 */
export function motionOf(type, { provenance, rate, perturbed = false, reduced = false } = {}) {
  const s = styleOf(type);
  if (!perturbed) return 'none';
  if (s.family === 'influence') {
    // 'claim': the relation rests on a document claim whose quote the checker verified (stated); R4b's request.
    const earned = s.causal && (provenance === 'stated' || provenance === 'computed' || provenance === 'claim');
    if (!earned || (s.hypothetical && provenance !== 'computed')) return 'none';
    return reduced ? 'badge' : 'pulse';
  }
  if (s.family === 'flow') return provenance === 'computed' && Number.isFinite(rate) && rate > 0 ? (reduced ? 'none' : 'particles') : 'none';
  if (s.family === 'transformation' || s.family === 'derivation') return reduced ? 'none' : 'once';
  if (s.family === 'order') return reduced ? 'none' : 'cursor';
  return 'none';
}

/** @param {string[]} types the relation types one figure draws @returns {string[]} */
export function familyFaults(types) {
  const families = new Set(types.map((t) => styleOf(t).family));
  return families.size > MAX_FAMILIES_PER_FIGURE ? [`a figure shows ${families.size} families (${[...families].join(', ')}); at most ${MAX_FAMILIES_PER_FIGURE}`] : [];
}
