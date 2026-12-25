/**
 * Letters as strokes, and pictures of letters made of letters (pure): the core of episode 10's deep dives on the
 * MU-picture (ep10-d4.js) and on Fermant (ep10-d6.js). A letter is a few polylines in a box 0.6 wide and 1 high; a word
 * is laid along a path, letter by letter; a nested picture lays a word (as many copies as fit) along every stroke of every
 * letter of the level above, so one picture reads differently from each distance. This picture is our own, drawn after the idea in GEB.
 *
 *   STROKES[ch] -> [[[x, y]...]...] · strokeLength(poly) · layWord(word, path, { h? }) -> [{ ch, c, angle, h, strokes }]
 *   nest(levels: [top, ...words per letter]) -> { levels: [[letters at depth k]] }   levels[k] = { ch, c, angle, h, strokes, parent }
 *   readLevel(picture, k) -> string of the letters at depth k, in order · contained(picture) -> { cases, faults }
 */
const B = (pts) => pts.map(([x, y]) => [x, y]);
export const STROKES = Object.freeze({
  M: [B([[0, 0], [0, 1]]), B([[0, 1], [0.3, 0.42]]), B([[0.3, 0.42], [0.6, 1]]), B([[0.6, 1], [0.6, 0]])],
  U: [B([[0, 1], [0, 0.28], [0.08, 0.07], [0.3, 0], [0.52, 0.07], [0.6, 0.28], [0.6, 1]])],
  H: [B([[0, 0], [0, 1]]), B([[0.6, 0], [0.6, 1]]), B([[0, 0.5], [0.6, 0.5]])],
  O: [B(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return [0.3 + 0.3 * Math.sin(a), 0.5 + 0.5 * Math.cos(a)]; }))],
  L: [B([[0, 1], [0, 0], [0.6, 0]])],
  I: [B([[0.1, 1], [0.5, 1]]), B([[0.3, 1], [0.3, 0]]), B([[0.1, 0], [0.5, 0]])],
  S: [B([[0.6, 0.86], [0.46, 1], [0.14, 1], [0, 0.86], [0, 0.64], [0.14, 0.53], [0.46, 0.47], [0.6, 0.36], [0.6, 0.14], [0.46, 0], [0.14, 0], [0, 0.14]])],
  R: [B([[0, 0], [0, 1], [0.44, 1], [0.6, 0.86], [0.6, 0.64], [0.44, 0.5], [0, 0.5]]), B([[0.28, 0.5], [0.6, 0]])],
  E: [B([[0.6, 1], [0, 1], [0, 0], [0.6, 0]]), B([[0, 0.5], [0.44, 0.5]])],
  D: [B([[0, 0], [0, 1], [0.32, 1], [0.54, 0.82], [0.6, 0.5], [0.54, 0.18], [0.32, 0], [0, 0]])],
  C: [B([[0.6, 0.86], [0.46, 1], [0.14, 1], [0, 0.8], [0, 0.2], [0.14, 0], [0.46, 0], [0.6, 0.14]])],
  T: [B([[0, 1], [0.6, 1]]), B([[0.3, 1], [0.3, 0]])],
  N: [B([[0, 0], [0, 1], [0.6, 0], [0.6, 1]])],
  A: [B([[0, 0], [0.3, 1], [0.6, 0]]), B([[0.12, 0.4], [0.48, 0.4]])],
  F: [B([[0, 0], [0, 1], [0.6, 1]]), B([[0, 0.5], [0.44, 0.5]])],
});
export const WIDTH = 0.6; export const GAP = 0.25;
export const strokeLength = (poly) => poly.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - poly[i - 1][0], p[1] - poly[i - 1][1]) : 0), 0);
/** The point at arc length s along a polyline, and its direction. */
export function along(poly, s) {
  let acc = 0;
  for (let i = 1; i < poly.length; i += 1) {
    const a = poly[i - 1]; const b = poly[i]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + d >= s || i === poly.length - 1) { const u = d ? Math.min(1, Math.max(0, (s - acc) / d)) : 0; return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], angle: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
    acc += d;
  }
  return { p: [...poly[0]], angle: 0 };
}
/** A letter's strokes placed with its centre at c, height h, turned by angle (radians). */
export function placed(ch, c, h, angle) {
  const cs = Math.cos(angle); const sn = Math.sin(angle);
  return STROKES[ch].map((poly) => poly.map(([x, y]) => { const u = (x - WIDTH / 2) * h; const v = (y - 0.5) * h; return [c[0] + u * cs - v * sn, c[1] + u * sn + v * cs]; }));
}
/** A word laid along a path: letters evenly spaced to fill it, each upright to the path's direction. */
export function layWord(word, path, { h = null } = {}) {
  const L = strokeLength(path); const chars = [...word]; const step = L / chars.length;
  const hh = h ?? step / (WIDTH + GAP);
  return chars.map((ch, i) => { const { p, angle } = along(path, (i + 0.5) * step); return { ch, c: p, angle, h: hh, strokes: placed(ch, p, hh, angle) }; });
}
/**
 * A nested picture: the top word is drawn as big letters; along every stroke of every letter of level k, the word that
 * level k+1 names for that letter is laid. words(k, ch) -> the word laid along strokes of letter ch at depth k.
 */
export function nest(top, words, { depth = 2, h = 4, at = [0, 0], cap = 0.4 } = {}) {
  const chars = [...top]; const adv = h * (WIDTH + GAP);
  const level0 = chars.map((ch, i) => { const c = [at[0] + (i - (chars.length - 1) / 2) * adv, at[1]]; return { ch, c, angle: 0, h, strokes: placed(ch, c, h, 0), parent: -1 }; });
  const levels = [level0];
  for (let k = 0; k < depth; k += 1) {
    const next = [];
    levels[k].forEach((L, li) => {
      const w = words(k, L.ch, li); const n = [...w].length;
      for (const poly of L.strokes) {
        // as many copies of the word as fit the stroke with letters no taller than cap times the parent letter
        const len = strokeLength(poly); const fit = len / (n * (WIDTH + GAP)); const reps = Math.max(1, Math.round(fit / (cap * L.h)));
        for (const x of layWord(w.repeat(reps), poly)) next.push({ ...x, parent: li });
      }
    });
    levels.push(next);
  }
  return { levels };
}
export const readLevel = (pic, k) => pic.levels[k].map((x) => x.ch).join('');
const distToPoly = (q, poly) => { let best = Infinity; for (let i = 1; i < poly.length; i += 1) { const a = poly[i - 1]; const b = poly[i]; const dx = b[0] - a[0]; const dy = b[1] - a[1]; const L2 = dx * dx + dy * dy || 1; const u = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)); best = Math.min(best, Math.hypot(q[0] - a[0] - u * dx, q[1] - a[1] - u * dy)); } return best; };
/** Every letter of every level sits on a stroke of its parent letter, and is smaller than its parent. */
export function contained(pic) {
  let cases = 0; const faults = [];
  for (let k = 1; k < pic.levels.length; k += 1) for (const x of pic.levels[k]) {
    cases += 1; const par = pic.levels[k - 1][x.parent];
    const d = Math.min(...par.strokes.map((poly) => distToPoly(x.c, poly)));
    if (d > 1e-6) faults.push(`level ${k} ${x.ch} lies off its parent ${par.ch}`);
    if (!(x.h < par.h)) faults.push(`level ${k} ${x.ch} is not smaller than ${par.ch}`);
  }
  return { cases, faults };
}
