// The stage's only source of colour: the --mu-* tokens, read from the document. Nothing in
// js/stage names a colour of its own.

const TONES = ['a', 'b', 'c', 'd', 'e', 'accent'];
const GROUND = ['paper', 'paper-lit', 'paper-2', 'paper-3', 'paper-4', 'ink', 'ink-2', 'ink-3', 'ink-4', 'rule', 'rule-soft'];

/**
 * @typedef {object} Tokens
 * @property {Record<string, string>} hex every colour token by its name without the --mu- prefix ("a-wash-2": "#dfb7a2")
 * @property {boolean} night true when the paper is darker than the ink
 * @property {string} key the colour of the light (the lighter of ink and lit paper)
 * @property {string} shade the colour of cast shadow (the darker of ink and the table)
 * @property {(tone: string, fill?: string) => string} tone the hex for a glyph tone and fill
 * @property {(ms: string) => number} dur a duration token in milliseconds ("dur-2")
 */

/**
 * Read the design tokens as the browser resolves them now (day or night, reduced motion or not).
 * @param {Element} [root] defaults to <html>
 * @returns {Tokens}
 * @throws {Error} when the tokens are not loaded (css/tokens.css missing)
 */
export function readTokens(root = document.documentElement) {
  const style = getComputedStyle(root);
  const get = (name) => style.getPropertyValue(`--mu-${name}`).trim();
  const hex = {};
  for (const name of GROUND) hex[name] = get(name);
  for (const t of TONES) for (const suffix of ['', '-ink', '-wash', '-wash-2']) hex[`${t}${suffix}`] = get(`${t}${suffix}`);
  const missing = Object.entries(hex).filter(([, v]) => !/^#[0-9a-f]{6}$/i.test(v)).map(([k]) => `--mu-${k}`);
  if (missing.length > 0) throw new Error(`stage: design tokens are not loaded (${missing.slice(0, 3).join(', ')}${missing.length > 3 ? ', …' : ''}); link css/tokens.css before mounting`);
  // by night the roles swap: ink is the light value and paper the dark one, so light and shadow
  // are picked by luminance, never by name
  const night = luminance(hex.paper) < luminance(hex.ink);
  return Object.freeze({
    hex: Object.freeze(hex), night, key: night ? hex.ink : hex['paper-lit'], shade: night ? hex['paper-4'] : hex.ink,
    tone: (tone, fill) => toneHex(hex, tone, fill), dur: (name) => parseFloat(get(name)) || 0,
  });
}

/** Relative luminance of a #rrggbb colour, 0..1 (Rec. 709 weights on the gamma-encoded values: enough to order two tokens). */
export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

/**
 * The colour of a glyph shape. Fill grades the pigment the way the plate does: solid is the
 * pigment itself, hatch its darker ink, wash its second-layer tint.
 * @param {Record<string, string>} hex @param {string} [tone] @param {string} [fill]
 * @returns {string}
 */
export function toneHex(hex, tone = 'ink', fill = 'solid') {
  if (tone === 'ink') return fill === 'wash' ? hex['ink-3'] : fill === 'hatch' ? hex['ink-2'] : hex.ink;
  if (tone === 'paper') return fill === 'wash' ? hex['paper-2'] : fill === 'hatch' ? hex['paper-3'] : hex['paper-lit'];
  const t = TONES.includes(tone) ? tone : 'a';
  return fill === 'wash' ? hex[`${t}-wash-2`] : fill === 'hatch' ? hex[`${t}-ink`] : hex[t];
}
