// What a quoted line is (S6 wave 2): prose that may be a claim, or code, a caption, a reference line or a
// formula the text extraction broke. And what shape a claim map has: a path (at least one chain of three
// claims), a star (every relation touches one claim) or nothing. Pure.

const CAPTION = /^\s*(figure|fig\.|table|listing|chart|рис(унок|\.)|таблица|листинг)\s*\d+/i;
const REFERENCE = /^\s*[A-Z][\p{L}'-]+,\s+(?:[A-Z]\.\s*)+.*\(\d{4}[a-z]?\)/u;
const CODE = [/<-/, /[{};]\s*$/, /\b(function|library|import|return|def|var|let|const)\s*\(/, /\/[A-Z]{3,}\s*=/, /\b[A-Z]{3,}\s+[A-Z]{3,}\s*=/, /\w+\([^)]*=[^)]*\)/];
const MATH = /[√∑∫≤≥±×÷−∆∂πσμρν]/gu;

/** Share of tokens that are one character long (formula debris reads like "√ √ 2 S 1 − r"). */
function shortShare(text) {
  const tokens = String(text).trim().split(/\s+/).filter(Boolean);
  return tokens.length ? tokens.filter((t) => [...t].length === 1).length / tokens.length : 0;
}

/**
 * @param {string} text a quote or a claim's words
 * @returns {'prose'|'code'|'caption'|'reference'|'formula-unreadable'}
 */
export function claimKind(text) {
  const t = String(text ?? '');
  if (CAPTION.test(t)) return 'caption';
  if (REFERENCE.test(t)) return 'reference';
  if (CODE.some((re) => re.test(t))) return 'code';
  const math = (t.match(MATH) ?? []).length;
  if (math >= 2 && shortShare(t) > 0.3) return 'formula-unreadable';
  if (shortShare(t) > 0.5 && t.split(/\s+/).length >= 6) return 'formula-unreadable';
  return 'prose';
}

/**
 * @param {{ from: string, to: string }[]} relations
 * @returns {'path'|'star'|'none'}
 */
export function mapShape(relations) {
  const rel = Array.isArray(relations) ? relations : [];
  if (rel.length === 0) return 'none';
  const next = new Map();
  const degree = new Map();
  for (const r of rel) {
    next.set(r.from, [...(next.get(r.from) ?? []), r.to]);
    for (const end of [r.from, r.to]) degree.set(end, (degree.get(end) ?? 0) + 1);
  }
  const hub = [...degree.entries()].sort((a, b) => b[1] - a[1])[0];
  const allTouchHub = rel.every((r) => r.from === hub[0] || r.to === hub[0]);
  if (rel.length >= 3 && allTouchHub) return 'star';
  // A path: some claim leads to a claim that leads on (a chain of at least three claims).
  const chained = rel.some((r) => (next.get(r.to) ?? []).some((x) => x !== r.from));
  return chained || rel.length < 3 ? 'path' : 'star';
}
