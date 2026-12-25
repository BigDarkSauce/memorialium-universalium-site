/**
 * The diagram's colours, read from the page's own tokens (css/tokens.css) so a theme changes them and no
 * colour is written in a part. Where the page has no tokens (a test, a bare canvas) every colour is a
 * neutral grey, never an invented palette.
 */
import { ensureContrast, secondTone } from '../../core/look/contrast.js';

const ROLE_TOKEN = Object.freeze({
  core: '--mu-b', antenna: '--mu-e', cap: '--mu-c', small: '--mu-b', mark: '--mu-c', flow: '--mu-ink', page: '--mu-paper', stator: '--mu-e', rotor: '--mu-d',
  head: '--mu-c', subunit: '--mu-b', lipidCore: '--mu-c-wash', lipidHead: '--mu-c', ink: '--mu-ink', paper: '--mu-paper-lit', water: '--mu-b-wash',
});
const NEUTRAL = 0x888888;
/** Every drawn fill reads at least this well against the page, in both themes (WCAG non-text contrast). */
export const FILL_CONTRAST = 3;

/** '#rrggbb' or 'rgb(r g b)' / 'rgb(r, g, b)' to an integer colour; null when it is neither. */
export function parseColour(text) {
  const s = String(text ?? '').trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(s);
  if (hex) return parseInt(hex[1], 16);
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(s);
  return rgb ? (Number(rgb[1]) << 16) | (Number(rgb[2]) << 8) | Number(rgb[3]) : null;
}

/** Mix two integer colours: t of the way from a to b. */
export function mixColour(a, b, t) {
  const ch = (shift) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** Relative lightness of an integer colour, 0 (black) to 1 (white); enough to tell a dark page from a light one. */
export const lightnessOf = (c) => (0.299 * ((c >> 16) & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255)) / 255;

/** The role's token name: a role the diagram does not know takes the core's. */
export const tokenOf = (role) => ROLE_TOKEN[role] ?? ROLE_TOKEN.core;

/** The colour of a role under the page's current theme. */
export function colourOf(role, doc = globalThis.document) {
  const root = doc?.documentElement;
  if (!root || typeof globalThis.getComputedStyle !== 'function') return NEUTRAL;
  return parseColour(globalThis.getComputedStyle(root).getPropertyValue(tokenOf(role))) ?? NEUTRAL;
}

/**
 * The fill of a role and tone: the role's colour moved towards the ink until it reads at 3:1 against the page (a
 * wash, or ochre on paper, does not); tone 1 is a second fill that stands at least 1.5:1 from the first and still reads at 3:1 against the page.
 */
export function fillOf(role, tone = 0, doc = globalThis.document) {
  const page = colourOf('page', doc);
  const ink = colourOf('ink', doc);
  const base = ensureContrast(colourOf(role, doc), page, ink, FILL_CONTRAST);
  return tone ? secondTone(base, page, ink, FILL_CONTRAST) : base;
}

/** A key that changes when the theme does, so a built diagram knows to re-read its colours. */
export function themeKey(doc = globalThis.document) {
  const root = doc?.documentElement;
  if (!root || typeof globalThis.getComputedStyle !== 'function') return '';
  return `${root.dataset?.theme ?? ''}|${globalThis.getComputedStyle(root).getPropertyValue('--mu-paper').trim()}`;
}
