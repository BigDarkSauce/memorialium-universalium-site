/**
 * WCAG contrast of the diagram's fills against the page. A fill that is too close to the page (a wash on a dark
 * page, ochre on paper) is moved towards the ink until it reads at 3:1: the hue stays the page's own token, only
 * its depth changes. Pure; colours are integers 0xrrggbb.
 */
const channel = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };

export const luminanceOf = (c) => 0.2126 * channel((c >> 16) & 255) + 0.7152 * channel((c >> 8) & 255) + 0.0722 * channel(c & 255);

export function contrastRatio(a, b) {
  const la = luminanceOf(a);
  const lb = luminanceOf(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const mix = (a, b, t) => {
  const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};

/** `colour`, or the least mix of it with `ink` (in steps of 2 %) that reaches `ratio` against `paper`. */
export function ensureContrast(colour, paper, ink, ratio = 3) {
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const c = mix(colour, ink, Math.min(1, t));
    if (contrastRatio(c, paper) >= ratio) return c;
  }
  return ink;
}

/** The least a second tone of one role may differ from the first (contrast ratio between the two fills). */
export const TONE_APART = 1.5;

/**
 * A second tone of `base`: the nearest mix with the page (paler) that still reads at `ratio` against the page and
 * stands `apart` from `base`; failing that, the nearest mix with the ink (deeper) that stands `apart`. Both fills
 * therefore meet the page contrast, and a viewer can tell them apart. Pure.
 */
export function secondTone(base, paper, ink, ratio = 3, apart = TONE_APART) {
  for (let t = 0.1; t <= 0.9; t += 0.05) {
    const c = mix(base, paper, t);
    if (contrastRatio(c, paper) < ratio) break;
    if (contrastRatio(c, base) >= apart) return c;
  }
  for (let t = 0.1; t <= 1.0001; t += 0.05) {
    const c = mix(base, ink, Math.min(1, t));
    if (contrastRatio(c, base) >= apart) return c;
  }
  return ink;
}
