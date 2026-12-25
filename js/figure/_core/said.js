// What a listener hears on a figure, made pure so it can be tested: a formula in readable symbols when its file
// gives no spoken form (TeX source is never read aloud), and a label wrapped over lines said as one phrase.

const GREEK = Object.freeze({
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
});
const SYMBOL = Object.freeze({ cdot: '·', times: '×', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', infty: '∞', to: '→', ldots: '…', dots: '…' });
const SUPER = Object.freeze({ 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' });
const ARG = '\\{([^{}]*)\\}'; // one brace group without nested braces; groups are unwrapped from the inside out

/**
 * A TeX formula in readable symbols: σ_D² = σ_1² + σ_2² − 2σ_12. Not a full TeX reader: what it does not know it
 * drops to its letters, so no backslash or brace is ever said.
 * @param {string} tex @returns {string}
 */
export function spokenTex(tex) {
  let s = String(tex ?? '');
  for (let i = 0; i < 6; i += 1) { // inner groups first, so a term inside a fraction is unwrapped before the fraction
    s = s.replace(new RegExp(`\\\\term${ARG}${ARG}`, 'g'), '$2')
      .replace(new RegExp(`\\\\[dt]?frac${ARG}${ARG}`, 'g'), '($1)/($2)')
      .replace(new RegExp(`\\\\sqrt${ARG}`, 'g'), '√($1)')
      .replace(new RegExp(`\\\\(bar|overline)${ARG}`, 'g'), '$2̄')
      .replace(new RegExp(`\\\\hat${ARG}`, 'g'), '$1̂');
  }
  s = s.replace(/\\sum_\{([^{}]*)\}\^\{?([^{}\s]*)\}?/g, ' sum over $1 to $2 of ')
    .replace(/\\(bar|overline)\s+([A-Za-z])/g, '$2̄').replace(/\\hat\s+([A-Za-z])/g, '$1̂')
    .replace(/\\(left|right)\b/g, '')
    .replace(/\\([A-Za-z]+)(?![A-Za-z])/g, (m, w) => GREEK[w] ?? SYMBOL[w] ?? (w === 'quad' || w === 'qquad' ? ' ' : w))
    .replace(/\\[,;:!]/g, ' ')
    .replace(/\^\{?(\d)\}?/g, (m, d) => SUPER[d])
    .replace(/\^\{([^{}]*)\}/g, '^($1)')
    .replace(/_\{([^{}]*)\}/g, '_$1')
    .replace(/[{}]/g, '')
    .replace(/(^|[\s=(])-|(\S)\s*-\s*/g, (m, a, b) => (b !== undefined ? `${b} − ` : `${a}−`));
  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Whether the text mark `bId` is a later line of the label whose line `aId` was just said. The figure types name a
 * label's lines `<id>`, `<id>2` (or `<id>.2`), `<id>3`…, so a line is known by its id, not guessed from position
 * (two separate labels can stand one line apart).
 */
/**
 * A text alternative held to a sentence a listener keeps (the room's X9 cap is 600 characters): the parts
 * that fit, then how many more lines there are ("… and 18 more lines"), never a passage read out whole.
 * @param {string[]} parts @param {number} max @param {(n: number) => string} more @returns {string}
 */
export function capSaid(parts, max, more) {
  const out = []; let length = 0;
  for (let i = 0; i < parts.length; i += 1) {
    const add = (out.length ? 2 : 0) + parts[i].length;
    const tail = i < parts.length - 1 ? more(parts.length - i).length + 2 : 0;
    if (length + add + tail > max) { out.push(more(parts.length - i)); return out.join('; '); }
    out.push(parts[i]); length += add;
  }
  return out.join('; ');
}

export function continues(aId, bId) {
  const base = (id) => String(id).replace(/\.?\d+$/, '');
  return typeof aId === 'string' && typeof bId === 'string' && /\.?\d+$/.test(bId) && base(bId) === base(aId) && bId !== aId;
}
