/**
 * Turing's game, his nine objections and the proposed revisions, in small and computed (pure; for episode 15's deep dive
 * 12, js/cinema/episodes/ep15-d12.js). The objections and replies are paraphrased from Turing's 1950 paper in our words;
 * where the book takes each up is our reading of it.
 *
 *   halfWidth(p, n)              the 95% half-width of a misidentification rate measured over n games
 *   OBJECTIONS                   the nine, each with its group, claim, Turing's reply and where the book takes it up
 *   DISABILITIES                 ten of the abilities said to be beyond machines, sorted by kind
 *   syllables(word) · metre(line)   a vowel-group syllable counter, checked against a word list
 *   quantize(n)                  the largest error of a curve drawn in n discrete levels
 *   rule30Column(steps) · periodOf(bits, max)   a fixed eight-entry rule whose centre column shows no period
 *   TESLER                       a toy: tasks counted as thinking before and after a machine does them
 */

/** 95% half-width (normal approximation) of a rate p measured over n games. */
export const halfWidth = (p, n) => 1.96 * Math.sqrt((p * (1 - p)) / n);

export const GROUPS = Object.freeze({ source: 'the source of thought', consequence: 'its consequences', limits: 'its formal limits', medium: 'its medium', regularity: 'its regularity', outlier: 'outliers' });
export const OBJECTIONS = Object.freeze([
  { n: 1, name: 'theological', group: 'source', claim: 'only souls think, and souls were given to people', reply: 'that limits what God could do; such arguments have failed before', book: 'Ch XVII, the soulists\' version' },
  { n: 2, name: 'heads in the sand', group: 'consequence', claim: 'thinking machines would be too dreadful', reply: 'a fear is not an argument; it needs consolation, not refutation', book: 'answered by no chapter' },
  { n: 3, name: 'mathematical', group: 'limits', claim: 'Gödel limits every machine', reply: 'nothing shows that people escape such limits', book: 'Ch XV and XVII, against Lucas' },
  { n: 4, name: 'consciousness', group: 'source', claim: 'no machine feels what it writes', reply: 'then only I think: we grant others minds by their talk', book: 'Ch XX, the self-symbol' },
  { n: 5, name: 'various disabilities', group: 'outlier', claim: 'a machine will never be kind, err, or think of itself', reply: 'an induction from the few machines yet seen', book: 'Ch XII and XX, self-models' },
  { n: 6, name: 'Lady Lovelace', group: 'outlier', claim: 'the Engine originates nothing', reply: 'machines often surprise me; consequences are not foreseen', book: 'Ch XX, Samuel\'s argument' },
  { n: 7, name: 'continuity of the nervous system', group: 'medium', claim: 'neurons are not discrete', reply: 'a discrete machine imitates a continuous one too finely to tell', book: 'Ch XVII, the microscopic version' },
  { n: 8, name: 'informality of behaviour', group: 'regularity', claim: 'no rules of conduct, so no machine', reply: 'rules of conduct are not laws of behaviour', book: 'Ch XX, hardware and software' },
  { n: 9, name: 'extra-sensory perception', group: 'outlier', claim: 'telepathy would let a person win', reply: 'put the players in a telepathy-proof room', book: 'Ch XVIII, the card figures' },
].map(Object.freeze));

export const DISABILITIES = Object.freeze([
  ['enjoy strawberries and cream', 'bodily'], ['be kind', 'emotional'], ['have a sense of humour', 'emotional'], ['fall in love', 'emotional'],
  ['make friends', 'emotional'], ['tell right from wrong', 'moral'], ['make mistakes', 'reflexive'], ['be the subject of its own thought', 'reflexive'],
  ['learn from experience', 'reflexive'], ['do something really new', 'reflexive'],
].map(([what, kind]) => Object.freeze({ what, kind })));

/** Syllables by vowel groups (y a vowel after the first letter), less a silent final e; a possessive 's adds none. */
export function syllables(word) {
  const w = word.toLowerCase().replace(/'s$/, '').replace(/[^a-z]/g, ''); if (!w) return 0;
  const groups = (w[0] + w.slice(1).replace(/y/g, 'a')).match(/[aeiouy]+/g) ?? [];
  let n = groups.length; if (w.length > 2 && w.endsWith('e') && !w.endsWith('le') && !/[aeiouy]e$/.test(w)) n -= 1;
  return Math.max(1, n);
}
export const metre = (line) => line.split(/\s+/).reduce((s, w) => s + syllables(w), 0);
/** Words with their syllable counts, to check the counter on. */
export const SYLLABLE_CHECK = Object.freeze([['shall', 1], ['compare', 2], ['thee', 1], ['to', 1], ['a', 1], ['summer\'s', 2], ['day', 1], ['spring', 1], ['winter\'s', 2],
  ['thou', 1], ['art', 1], ['more', 1], ['sweet', 1], ['and', 1], ['temperate', 3], ['rough', 1], ['winds', 1], ['do', 1], ['shake', 1], ['darling', 2],
  ['buds', 1], ['of', 1], ['may', 1], ['sonnet', 2], ['christmas', 2], ['machine', 2], ['typical', 3]].map(Object.freeze));
export const SONNET = 'Shall I compare thee to a summer\'s day';

/** The largest error when the curve e^(−t), t in [0, 4], is drawn in n equal discrete levels between 0 and 1. */
export function quantize(n) { let worst = 0; for (let k = 0; k <= 400; k += 1) { const v = Math.exp(-k / 100); worst = Math.max(worst, Math.abs(v - Math.round(v * n) / n)); } return worst; }

/** Rule 30 from one live cell: the centre cell, step by step. */
export function rule30Column(steps) {
  const w = 2 * steps + 3; let row = Array.from({ length: w }, (_, i) => (i === steps + 1 ? 1 : 0)); const col = [1];
  for (let t = 1; t < steps; t += 1) { const r = row; row = r.map((_, i) => (i === 0 || i === w - 1 ? 0 : (30 >> ((r[i - 1] << 2) | (r[i] << 1) | r[i + 1])) & 1)); col.push(row[steps + 1]); }
  return col;
}
/** The least period p <= max such that bits repeat with period p over their second half, or 0 for none. */
export function periodOf(bits, max) { const h = Math.floor(bits.length / 2); for (let p = 1; p <= max; p += 1) { let ok = true; for (let i = h; i + p < bits.length; i += 1) if (bits[i] !== bits[i + p]) { ok = false; break; } if (ok) return p; } return 0; }

/** A toy of Tesler's drift (ours): a task counts as thinking until a machine does it. */
export const TESLER = Object.freeze([['arithmetic', 1], ['chess', 2], ['proving theorems', 3], ['translating', 4], ['conversation', 5]].map(([task, when]) => Object.freeze({ task, when })));
export const thinkingAt = (stage) => TESLER.filter((t) => t.when > stage).map((t) => t.task);
