/**
 * Notation at render time (design review, 2026-11-17): a learner never reads a raw "_" or "^", and a
 * chemical formula's counts sit below the line. The text itself (ids, quotes, what a checker reads) is never
 * changed: only how it is drawn.
 *
 *   notationSegments(text) -> [{ t, shift?: 'sub'|'super' }]   plain runs merged
 *   hasRawNotation(text)   -> whether a "_" or "^" would be shown as such
 *
 * Sub- and superscripts: "x_D", "x_{pool}", "x^2", "x^{-1}". Chemistry: a token of element symbols with
 * counts, when it holds two elements or more (CO2, H2O, Mn4CaO5), or is a known molecule of one element
 * (O2, N2, H2, O3, Cl2). A label such as R1, C1, S2, B12 or P680 is one symbol with a number: left alone.
 */

const ELEMENTS = new Set(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Br', 'I', 'Se', 'Mo']);
const ONE_ELEMENT = new Set(['O2', 'N2', 'H2', 'O3', 'Cl2']);
const MARK = /([_^])(\{([^{}]{1,24})\}|([\p{L}\p{Nd}+\-−]{1,24}))/u;   // "²" is already raised: it ends a run
const TOKEN = /(?<![\p{L}\p{N}])((?:[A-Z][a-z]?\d*){1,8})(?![\p{L}\p{N}])/gu;
const GROUP = /([A-Z][a-z]?)(\d*)/g;

function push(out, t, shift) {
  if (!t) return;
  const last = out[out.length - 1];
  if (!shift && last && !last.shift) last.t += t;
  else out.push(shift ? { t, shift } : { t });
}

/** A token's groups when it is a chemical formula, else null. */
function chemistry(token) {
  if (!/\d/.test(token)) return null;
  const groups = [...token.matchAll(GROUP)].map((m) => ({ sym: m[1], n: m[2] }));
  if (groups.map((g) => g.sym + g.n).join('') !== token || !groups.every((g) => ELEMENTS.has(g.sym))) return null;
  if (groups.length < 2 && !ONE_ELEMENT.has(token)) return null;
  return groups;
}

function chemSegments(text, out) {
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    const groups = chemistry(m[1]);
    if (!groups) continue;
    push(out, text.slice(at, m.index));
    for (const g of groups) { push(out, g.sym); push(out, g.n, g.n ? 'sub' : undefined); }
    at = m.index + m[1].length;
  }
  push(out, text.slice(at));
}

/** @param {string} text @returns {{ t: string, shift?: 'sub'|'super' }[]} */
export function notationSegments(text) {
  const out = [];
  let rest = String(text ?? '');
  for (let m = MARK.exec(rest); m; m = MARK.exec(rest)) {
    chemSegments(rest.slice(0, m.index), out);
    push(out, m[3] ?? m[4], m[1] === '_' ? 'sub' : 'super');
    rest = rest.slice(m.index + m[0].length);
  }
  chemSegments(rest, out);
  return out.length ? out : [{ t: '' }];
}

/** @param {string} text @returns {boolean} */
export function hasRawNotation(text) {
  return /[_^]/.test(String(text ?? ''));
}
