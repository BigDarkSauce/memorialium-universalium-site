/**
 * Pieces episode 14's planned deep dives draw again and again, for the shared dive kit (js/cinema/dive-kit.js): a row of
 * glass beads that carry their base's colour, a row's letters, plates with legible gold letters on iron or stone, the
 * enzyme's brass clip, the snapshot of a typogenetic run (both rows, cuts, the clip sliding from its last unit) and the
 * products once the strands part. Pure; every piece is a body spec plus the kit's fields (g, from, to, alpha).
 *
 *   tintOf(b) · rowX(n, width) · lerp3 · ease · fadeIn · tag(pieces, from, to)
 *   beads(id, row, xOf, y, o) · plate(id, text, pos, o) · rowText(id, row, pos, o) · clip(id, pos, o)
 *   snapshot(prefix, trace, k, o) (k = step in the trace; o.local and o.at give the slide) · parted(prefix, strands, o)
 */
import { MATERIALS } from '../../core/cinema/materials.js';
import { span } from '../../core/cinema/timeline.js';
import { textWidth } from '../dive-kit.js';
import { BASE_TONE } from './ep14-forms.js';

export const tintOf = (b) => MATERIALS[BASE_TONE[b]].color;
export const rowX = (n, width) => (i) => (n <= 1 ? 0 : -width / 2 + (i * width) / (n - 1));
export const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
export const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
export const fadeIn = (local, a, b) => ease((local - a) / (b - a));
/** Give pieces the shots they live in. */
export const tag = (pieces, from, to = from + 1) => pieces.map((p) => ({ ...p, from, to }));

/** Glass beads of a row of bases (null for an empty unit), one spheres piece per letter so each carries its colour. */
export function beads(id, row, xOf, y, { radius = 0.17, z = 0, channel = 3, ...rest } = {}) {
  return [...new Set(row.filter(Boolean))].sort().map((b) => {
    const points = []; row.forEach((x, i) => { if (x === b) points.push([xOf(i), y, z]); });
    return { id: `${id}-${b}`, kind: 'spheres', material: 'glass', tone: BASE_TONE[b], tint: tintOf(b), channel, points, radius, g: Math.max(50, points.length * 26), ...rest };
  });
}

/** A plate with letters on its face: a slab sized to the text, the letters standing clear in front (gold on iron reads best). */
export function plate(id, text, pos, { height = 0.3, font = 'mono', slab = 'iron', ink = 'gold', pad = 0.3, depth = 0.1, ...rest } = {}) {
  const lines = String(text).split('\n'); const w = Math.max(...lines.map((l) => textWidth(l, height, font))) + pad * 2; const h = lines.length * height * 1.35 + pad;
  return [
    { id: `${id}-plate`, kind: 'slab', material: slab, channel: 2, pos, size: [w, h, depth], g: Math.round(Math.min(600, 100 + w * h * 45)), ...rest },
    ...lines.map((l, k) => ({ id: `${id}-t${k}`, kind: 'text', text: l, pos: [pos[0], pos[1] + ((lines.length - 1) / 2 - k) * height * 1.35, pos[2] + depth / 2 + 0.14], height, font, material: ink, channel: 3, ...rest })),
  ];
}

/** The letters of a row (· for an empty unit). */
export const rowText = (id, row, pos, { height = 0.3, ink = 'chalk', ...rest } = {}) => ({ id, kind: 'text', text: row.map((b) => b ?? '·').join(''), pos, height, font: 'mono', material: ink, channel: 3, ...rest });

/** The enzyme's brass clip: a small gear standing over the unit it is bound to. */
export const clip = (id, pos, rest = {}) => ({ id, kind: 'gear', material: 'brass', channel: 2, pos, radius: 0.24, teeth: 10, angle: 0, thick: 0.12, g: 200, ...rest });

/**
 * One step of a run: the working row and its partner row (written upside down above), cuts as iron bars, the brass wire,
 * and the clip sliding from the step before (over [at, at + 0.9] of the scene's clock).
 */
export function snapshot(prefix, trace, k, { width = 8.2, yLow = -0.35, yUp = 0.55, radius = 0.16, local = 0, at = 0, letters = true } = {}) {
  const st = trace[Math.min(k, trace.length - 1)]; const pv = trace[Math.max(0, Math.min(k - 1, trace.length - 1))];
  const cols = st.rows[0].length; const x = rowX(cols, width); const xp = rowX(pv.rows[0].length, width);
  const clipAt = (s, X) => [X(s.at), s.row ? yUp + 0.62 : yLow - 0.58, 0.15];
  const u = ease((local - at) / 0.9);
  const out = [
    { id: `${prefix}wire`, kind: 'tubes', material: 'brass', channel: 2, paths: [[[x(0) - 0.35, yLow, -0.05], [x(cols - 1) + 0.35, yLow, -0.05]]], thick: 0.025, straight: true, g: 200 },
    ...beads(`${prefix}lo`, st.rows[0], x, yLow, { radius }),
    clip(`${prefix}clip`, lerp3(clipAt(pv, xp), clipAt(st, x), u), { angle: -3 * u }),
  ];
  if (letters) out.push(rowText(`${prefix}lot`, st.rows[0], [0, yLow - 1.05, 0.1]));
  const up = st.rows[1].map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
  if (up.length) {
    out.push(...beads(`${prefix}up`, st.rows[1], x, yUp, { radius }));
    if (letters) {
      // the partner row as written: upside down, each letter over its bead (the reversed string, turned half round)
      const lo = up[0]; const hi = up.at(-1); const seg = st.rows[1].slice(lo, hi + 1).map((b) => b ?? ' ');
      const pitch = width / Math.max(1, cols - 1); const h = Math.min(0.34, pitch / 0.6);
      out.push({ id: `${prefix}upt`, kind: 'text', text: [...seg].reverse().join(''), pos: [(x(lo) + x(hi)) / 2, yUp + 0.52, 0.1], height: h, font: 'mono', material: 'gold', channel: 3, rot: [0, 0, Math.PI] });
    }
  }
  for (const c of st.cuts) if (c > 0 && c < cols) { const cx = (x(c - 1) + x(c)) / 2; out.push({ id: `${prefix}cut${c}`, kind: 'bar', material: 'iron', channel: 2, a: [cx, yLow - 0.35, 0.05], b: [cx, yUp + 0.35, 0.05], thick: 0.03, g: 90 }); }
  return out;
}

/** The products once the strands part: one row each, right way up, with their letters. */
export function parted(prefix, strands, { width = 8.2, top = 1.4, gap = 1.05, radius = 0.16, ink = 'gold' } = {}) {
  const longest = Math.max(...strands.map((s) => s.length)); const pitch = width / Math.max(1, longest - 1);
  return strands.flatMap((s, q) => {
    const y = top - q * gap; const x0 = -width / 2; const xs = (i) => x0 + i * pitch;
    const beside = s.length <= 9; const tp = beside ? [xs(s.length - 1) + 0.45 + textWidth(s, 0.28) / 2, y, 0.1] : [(xs(0) + xs(s.length - 1)) / 2, y - 0.46, 0.1];
    return [...beads(`${prefix}p${q}`, [...s], xs, y, { radius }), rowText(`${prefix}pt${q}`, [...s], tp, { height: 0.28, ink })];
  });
}

export { span };

/**
 * A dive scene lengthened by k for more narration without re-timing every piece: the set reads its clock at local / k (its
 * fades and motions slow with it), and extra labels (written on the real clock) are added on top. The scene's shots must be
 * scaled by the same k (slowShots).
 */
export function slowed(set, k, extra = null) {
  return {
    layout: (local) => set.layout(local / k),
    labels: (local, end) => [...(set.labels ? set.labels(local / k, (a) => end(a * k)) : []), ...(extra ? extra(local, end) : [])],
  };
}
export const slowShots = (shots, k) => shots.map((s) => ({ ...s, at: Math.round(s.at * k * 100) / 100, dur: Math.round(s.dur * k * 100) / 100 }));
/** A label shown over [a, b] of the real clock. */
export const between = (local, a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
/** Beats spaced from a start at a fixed step: [[say], ...] -> [{ at, say }]. */
export const spaced = (start, step, says) => says.map((say, i) => ({ at: Math.round((start + i * step) * 100) / 100, say }));
/** Piecewise-linear clock maps for a retimed scene: knots [[real, set], ...] (increasing), extrapolated beyond the ends. */
const pw = (knots, x, a, b) => {
  let i = 1; while (i < knots.length - 1 && x > knots[i][a]) i += 1;
  const [p, q] = [knots[i - 1], knots[i]]; return p[b] + ((x - p[a]) * (q[b] - p[b])) / (q[a] - p[a]);
};
/** A set whose clock is remapped piece by piece (real local -> set local), with extra labels on the real clock. */
export function retimed(set, knots, extra = null) {
  const fwd = (x) => pw(knots, x, 0, 1); const back = (y) => pw(knots, y, 1, 0);
  return {
    layout: (local) => set.layout(fwd(local)),
    labels: (local, end) => [...(set.labels ? set.labels(fwd(local), (a) => end(back(a))) : []), ...(extra ? extra(local, end) : [])],
  };
}
/** The set's shots placed on the real clock of a retimed scene. */
export const retimeShots = (shots, knots) => shots.map((s) => {
  const at = pw(knots, s.at, 1, 0); const to = pw(knots, s.at + s.dur, 1, 0);
  return { ...s, at: Math.round(at * 100) / 100, dur: Math.round((to - at) * 100) / 100 };
});
