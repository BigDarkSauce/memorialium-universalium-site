/**
 * Set for plates of kind `geometry` (js/arche/c1-plates/kinds/geometry.js), built like episode 4's globe and board:
 *   sphere plate: a flat triangle chalked on a stone slate beside a glass globe (seen from the plate's view) whose triangle
 *     of great circles is laid in brass; step 1 the flat angles and their sum, 2 the sphere's angles, 3 their sum and the
 *     excess, 4 the area (the excess in radians times R²) as a stair of stone tablets, its triangle filled with gold sand.
 *   trio plate: one triangle in each geometry, each a true triangle with the plate's angles on its own surface: on a glass
 *     globe (elliptic, built by the spherical law of cosines), on a stone slate (Euclidean), and in a glass Poincaré disk
 *     (hyperbolic, by the hyperbolic law of cosines, moved to the centre by a disk isometry so its angles stay exact).
 *     step 1 the angles, 2 the sums, 3 names and defects.
 * Every number comes from js/core/geb/geometry.js. An open act shows "?" where its answer would stand, and the chain lies
 * as loose tablets in the act's own order until it is answered.
 */
import { geometry as G } from '../../core/geb/index.js';

const RAD = Math.PI / 180;
const GR = 2.0; const ARC = 30;
const SLATE = Object.freeze({ c: [-3.1, 0.2, -0.12], size: [4.3, 3.7, 0.18] });
const TRIO_X = Object.freeze([-3.9, 0, 3.9]); const TRIO_Y = 0.35; const TRIO_R = 1.45;
const WORDS = {
  en: { flat: 'on the page', sphere: 'on the sphere', excess: 'excess', area: 'area', elliptic: 'elliptic', euclidean: 'Euclidean', hyperbolic: 'hyperbolic', defect: 'defect', tri: 'triangle' },
  ru: { flat: 'на плоскости', sphere: 'на сфере', excess: 'избыток', area: 'площадь', elliptic: 'эллиптическая', euclidean: 'евклидова', hyperbolic: 'гиперболическая', defect: 'дефект', tri: 'треугольник' },
};

const round = (x, d) => Math.sign(x) * Math.round(Math.abs(x) * 10 ** d + 1e-9) / 10 ** d;
const num = (x, d = 1) => String(round(x, d)).replace('-', '−');
const deg = (x) => `${num(x)}°`;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

// ---- complex numbers for the Poincaré disk ---------------------------------------------------------------------------
const cx = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, conj: (a) => [a[0], -a[1]] };
/** The disk isometry that carries p to the centre: z -> (z - p) / (1 - conj(p) z). */
const toCentre = (p) => (z) => cx.div(cx.sub(z, p), cx.sub([1, 0], cx.mul(cx.conj(p), z)));
/** The geodesic of the unit disk from a to b: a circle meeting the rim at right angles (or a diameter). */
function geodesic(a, b, n = ARC) {
  const det = a[0] * b[1] - a[1] * b[0];
  if (Math.abs(det) < 1e-9) return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n)]);
  const ra = (a[0] * a[0] + a[1] * a[1] + 1) / 2; const rb = (b[0] * b[0] + b[1] * b[1] + 1) / 2;
  const o = [(ra * b[1] - rb * a[1]) / det, (a[0] * rb - b[0] * ra) / det]; const r = Math.hypot(a[0] - o[0], a[1] - o[1]);
  let t0 = Math.atan2(a[1] - o[1], a[0] - o[0]); let t1 = Math.atan2(b[1] - o[1], b[0] - o[0]);
  if (t1 - t0 > Math.PI) t1 -= 2 * Math.PI; if (t0 - t1 > Math.PI) t1 += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, k) => { const t = t0 + ((t1 - t0) * k) / n; return [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)]; });
}
/** An ideal line of the disk between two rim angles (decoration of the hyperbolic plane). */
function idealLine(t1, t2, n = ARC) {
  const a = [Math.cos(t1), Math.sin(t1)]; const b = [Math.cos(t2), Math.sin(t2)]; const h = Math.abs(t2 - t1) / 2;
  const mid = (t1 + t2) / 2; const d = 1 / Math.cos(h); const r = Math.tan(h); const o = [d * Math.cos(mid), d * Math.sin(mid)];
  let s0 = Math.atan2(a[1] - o[1], a[0] - o[0]); let s1 = Math.atan2(b[1] - o[1], b[0] - o[0]);
  if (s1 - s0 > Math.PI) s1 -= 2 * Math.PI; if (s0 - s1 > Math.PI) s1 += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, k) => { const t = s0 + ((s1 - s0) * k) / n; return [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)]; });
}

/** A small arc at corner p (2D) between the first steps of two sides (each a polyline leaving p). */
function corner2(p, s1, s2, r, n = 10) {
  const d1 = Math.atan2(s1[1] - p[1], s1[0] - p[0]); let d2 = Math.atan2(s2[1] - p[1], s2[0] - p[0]);
  if (d2 - d1 > Math.PI) d2 -= 2 * Math.PI; if (d1 - d2 > Math.PI) d2 += 2 * Math.PI;
  return { arc: Array.from({ length: n + 1 }, (_, k) => { const t = d1 + ((d2 - d1) * k) / n; return [p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]; }), mid: (d1 + d2) / 2 };
}

export default function make(kit) {
  const { fresh, put, digits, TONE, GATHER, grain, markBody, solidity, settle, sway, span } = kit;
  const isSphere = (p) => p?.sphere !== null && typeof p?.sphere === 'object';
  const hasFlat = (p) => Array.isArray(p.flat);

  // ---- the sphere plate ------------------------------------------------------------------------------------------------
  const globeC = (plate) => (hasFlat(plate) ? [2.5, 0.2, 0] : [0, 0.35, 0]);
  function sphereGeo(plate) {
    const c = globeC(plate); const V = G.view(...plate.sphere.view);
    const w = (v, lift = 1) => { const q = V(v); return [c[0] + GR * lift * q[0], c[1] + GR * lift * q[1], c[2] + GR * lift * q[2]]; };
    const P = plate.sphere.vertices.map(([la, lo]) => G.point(la, lo));
    const sides = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => G.greatArc(P[i], P[j], ARC).map((v) => w(v, 1.012)));
    const angles = G.sphericalAngles(plate.sphere.vertices);
    const corners = P.map((a, i) => G.cornerArc(a, P[(i + 1) % 3], P[(i + 2) % 3], 0.2, 10).map((v) => w(v, 1.016)));
    const centroid = unit(add3(add3(P[0], P[1]), P[2]));
    const valueAt = P.map((a) => w(unit(add3(a.map((x) => x * 0.72), centroid.map((x) => x * 0.28))), 1.06));
    const lines = [];
    for (let lat = -60; lat <= 60; lat += 30) lines.push(Array.from({ length: 65 }, (_, k) => w(G.point(lat, (k / 64) * 360), 1.002)));
    for (let lon = 0; lon < 180; lon += 30) lines.push(Array.from({ length: 65 }, (_, k) => w(G.point(-90 + (k / 64) * 180, lon), 1.002)).concat(Array.from({ length: 64 }, (_, k) => w(G.point(90 - ((k + 1) / 64) * 180, lon + 180), 1.002))));
    // The triangle's surface: points inside, as a mix of its corners pushed back onto the sphere.
    const inside = (i) => { const a = grain(i, 81); const b = grain(i, 82); const [u, v] = a + b > 1 ? [1 - a, 1 - b] : [a, b]; return w(unit(add3(add3(P[0].map((x) => x * (1 - u - v)), P[1].map((x) => x * u)), P[2].map((x) => x * v))), 1.006); };
    return { c, w, P, sides, angles, corners, valueAt, lines, inside };
  }
  function flatGeo(plate) {
    const raw = G.flatTriangle(plate.flat);
    const xs = raw.map((p) => p[0]); const ys = raw.map((p) => p[1]);
    const k = Math.min(3.0 / (Math.max(...xs) - Math.min(...xs)), 2.5 / (Math.max(...ys) - Math.min(...ys)));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2; const my = (Math.max(...ys) + Math.min(...ys)) / 2;
    const T = raw.map(([x, y]) => [SLATE.c[0] + (x - mx) * k, SLATE.c[1] + 0.15 + (y - my) * k]);
    const sides = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => [[...T[i], 0.02], [...T[j], 0.02]]);
    const corners = T.map((p, i) => corner2(p, T[(i + 1) % 3], T[(i + 2) % 3], 0.32));
    const valueAt = T.map((p, i) => [p[0] + 0.72 * Math.cos(corners[i].mid), p[1] + 0.72 * Math.sin(corners[i].mid), 0.05]);
    return { T, sides, corners: corners.map((c) => c.arc.map((q) => [...q, 0.03])), valueAt };
  }
  /** The chain from angles to area, as the tablets a learner orders: [label] in order. */
  const chainOf = (plate) => {
    const a = G.sphericalAngles(plate.sphere.vertices); const R = plate.sphere.R; const [s, e, r, A] = G.areaChain(a, R);
    return [`sum ${num(s, 2)}°`, `excess ${num(e, 2)}°`, `${num(e, 2)}° = ${num(r, 2)} rad`, `${num(r, 2)} × ${num(R, 2)}² = ${num(A, 2)}`];
  };
  const TABLET = [3.3, 0.66, 0.3]; const TXT = 0.24;
  // The chain stands as a tower beside the globe, the sum at its foot and the area on top; open, the tablets lie loose below.
  const tabletAt = (plate, k) => [globeC(plate)[0] + GR + 2.1, -1.7 + k * (TABLET[1] + 0.12), 0.1];
  const looseAt = (plate, k) => [globeC(plate)[0] + 1.2 + ((k % 2) - 0.5) * 3.7 + (k >= 2 ? 0.35 : 0), -2.25 - Math.floor(k / 2) * 0.85, 0.8 + Math.floor(k / 2) * 0.35];
  /** The tablets an open chain act asks to order, as the learner has them: the act's own order and labels when the room
   *  passes them, else the four computed values in a fixed shuffle that is never the chain's own order. */
  const chainOrder = (hide, plate) => {
    if (hide?.what !== 'chain') return null;
    if (Array.isArray(hide.order)) return hide.order.map((id) => ({ id, text: hide.labels?.[id] ?? '' }));
    const chain = chainOf(plate); return [2, 0, 3, 1].map((k) => ({ id: `c${k}`, text: chain[k] }));
  };

  /** What the set says at each vertex and below the globe, with "?" where an open act's answer would stand. */
  function sphereWords(plate, step, hide) {
    const g = sphereGeo(plate); const a = g.angles; const out = [];
    if (step >= 2) a.forEach((x, i) => out.push({ id: `sa${i}`, text: hide?.what === 'angle' && hide.at === i + 1 ? '?' : deg(x), pos: g.valueAt[i], height: 0.3 }));
    if (step === 3) {
      const sumHidden = hide?.what === 'sum' || hide?.what === 'angle';
      out.push({ id: 'ssum', text: `${a.map(deg).join(' + ')} = ${sumHidden ? '?' : deg(G.angleSum(a))}`, pos: [g.c[0], g.c[1] - GR - 0.45, 0.4], height: 0.3 });
      if (!sumHidden) out.push({ id: 'sexc', text: `excess ${hide?.what === 'excess' ? '?' : deg(G.excess(a))}`, pos: [g.c[0], g.c[1] - GR - 0.95, 0.4], height: 0.3 });
    }
    return out;
  }
  function flatWords(plate, step) {
    if (!hasFlat(plate) || step < 1) return [];
    const f = flatGeo(plate);
    return [...plate.flat.map((x, i) => ({ id: `fa${i}`, text: deg(x), pos: f.valueAt[i], height: 0.28 })),
      { id: 'fsum', text: `${plate.flat.map(deg).join(' + ')} = ${deg(G.angleSum(plate.flat))}`, pos: [SLATE.c[0], SLATE.c[1] - SLATE.size[1] / 2 - 0.4, 0.1], height: 0.28 }];
  }

  function sphereForm(plate, step, hide) {
    const f = fresh(); const g = sphereGeo(plate); let at = 0;
    const path = (pts, count, tone, k, mat) => { for (let q = 0; q < count; q += 1) { const u = (q + grain(at + q, 83)) / count; const s = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(s)); const v = s - i; const a = pts[i]; const b = pts[i + 1]; put(f, at + q, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], tone, k, mat); } at += count; };
    // channel 1: the globe (a glass shell of grains) and its iron graticule; the slate.
    const s1 = at;
    for (let q = 0; q < 1400; q += 1) { const z = grain(at + q, 84) * 2 - 1; const t = grain(at + q, 85) * Math.PI * 2; const r = Math.sqrt(1 - z * z); put(f, at + q, g.w([r * Math.cos(t), r * Math.sin(t), z], 1), TONE.glass, 0.35, 'glass'); }
    at += 1400;
    g.lines.forEach((l) => path(l, 90, TONE.iron, 0.4, 'iron'));
    if (hasFlat(plate)) for (let q = 0; q < 500; q += 1) put(f, at + q, [SLATE.c[0] + (grain(at + q, 86) - 0.5) * SLATE.size[0], SLATE.c[1] + (grain(at + q, 87) - 0.5) * SLATE.size[1], -0.05], TONE.stone, 0.3, 'stone');
    if (hasFlat(plate)) at += 500;
    markBody(f, s1, at - s1, 1);
    // channel 2: the sides (brass on the sphere, chalk on the slate) and the corner arcs.
    const s2 = at;
    g.sides.forEach((s) => path(s, 260, TONE.brass, 1.2, 'brass'));
    if (hasFlat(plate)) { const fl = flatGeo(plate); fl.sides.forEach((s) => path(s, 200, TONE.chalk, 1.2, 'chalk')); if (step >= 1) fl.corners.forEach((c) => path(c, 60, TONE.thread, 1, 'thread')); }
    if (step >= 2) g.corners.forEach((c) => path(c, 60, TONE.thread, 1, 'thread'));
    markBody(f, s2, at - s2, 2);
    // Grains that stay grains: the sand of the triangle's surface, gold once its area is the subject.
    const area = step >= 4 && !chainOrder(hide, plate);
    for (let q = 0; q < 1300; q += 1) put(f, at + q, g.inside(at + q), area ? TONE.gold : TONE.sand, area ? 0.7 : 0.22, 'sand');
    at += 1300;
    // channel 3: the words, and the tablets of the chain.
    const s3 = at;
    for (const t of [...flatWords(plate, step), ...sphereWords(plate, step, hide)]) at = digits(f, at, t.text, t.pos, { per: 46, h: t.height * 0.85, gap: t.height * 0.6, tone: TONE.gold, mat: 'gold' });
    if (step >= 4) {
      const order = chainOrder(hide, plate); const chain = chainOf(plate);
      chain.forEach((txt, k) => {
        const p = order ? looseAt(plate, k, chain.length) : tabletAt(plate, k, chain.length);
        for (let q = 0; q < 150; q += 1) put(f, at + q, [p[0] + (grain(at + q, 88) - 0.5) * TABLET[0], p[1] + (grain(at + q, 89) - 0.5) * TABLET[1], p[2] + TABLET[2] / 2], TONE.stone, 0.4, 'stone');
        at += 150;
        const label = order ? order[k].text : txt;
        at = digits(f, at, label, [p[0], p[1], p[2] + TABLET[2] / 2 + 0.03], { per: 34, h: TXT * 0.85, gap: TXT * 0.6, tone: TONE.chalk, mat: 'chalk' });
      });
    }
    markBody(f, s3, at - s3, 3);
    return f;
  }

  function sphereBodies(plate, step, local, hide) {
    const g = sphereGeo(plate); const out = []; const s = solidity(local, GATHER + 0.1);
    out.push({ id: 'globe', kind: 'spheres', material: 'glass', channel: 1, solid: s * 0.9, radius: GR * 0.985, points: [g.c] });
    out.push({ id: 'graticule', kind: 'tubes', material: 'iron', channel: 1, solid: s * 0.6, paths: g.lines, thick: 0.007 });
    out.push({ id: 'sides', kind: 'tubes', material: 'brass', channel: 2, solid: solidity(local, GATHER + 0.4), paths: g.sides, thick: 0.03 });
    if (step >= 2) out.push({ id: 'scorners', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, GATHER + 0.7), paths: g.corners, thick: 0.018 });
    if (hasFlat(plate)) {
      const fl = flatGeo(plate);
      out.push({ id: 'slate', kind: 'slab', material: 'stone', channel: 1, solid: s * 0.92, pos: SLATE.c, size: SLATE.size });
      out.push({ id: 'fsides', kind: 'tubes', material: 'chalk', channel: 2, solid: solidity(local, GATHER + 0.4), paths: fl.sides, thick: 0.03, straight: true });
      if (step >= 1) out.push({ id: 'fcorners', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, GATHER + 0.7), paths: fl.corners, thick: 0.018 });
    }
    [...flatWords(plate, step), ...sphereWords(plate, step, hide)].forEach((t, k) => out.push({ id: `${t.id}:${t.text}`, kind: 'text', text: t.text, pos: t.pos, height: t.height, font: 'mono', material: t.text.includes('?') ? 'chalk' : 'gold', channel: 3, solid: solidity(local, GATHER + 0.9 + 0.12 * k) }));
    if (step >= 4) {
      const order = chainOrder(hide, plate); const chain = chainOf(plate);
      chain.forEach((txt, k) => {
        const appear = GATHER + 0.5 + 0.45 * k; const sol = solidity(local, appear);
        if (order) {
          const p = looseAt(plate, k, chain.length);
          out.push({ id: `tab${k}`, kind: 'slab', material: 'stone', channel: 3, solid: sol, pos: p, size: TABLET, rot: [-0.35, (k - 1.5) * 0.12, (k % 2 ? 0.06 : -0.05)] });
          out.push({ id: `tabt${k}:${order[k].id}`, kind: 'text', text: order[k].text, pos: [p[0], p[1] + 0.04, p[2] + TABLET[2] / 2 + 0.06], height: TXT, font: 'mono', material: 'chalk', channel: 3, solid: sol, rot: [-0.35, (k - 1.5) * 0.12, (k % 2 ? 0.06 : -0.05)] });
        } else {
          // The stair: each tablet set down on the one before it, the area written in gold at the top.
          const p = tabletAt(plate, k, chain.length); const drop = settle(1.2, 0, local - appear, 2.6);
          out.push({ id: `tab${k}`, kind: 'slab', material: 'stone', channel: 3, solid: sol, pos: [p[0], p[1] + drop, p[2]], size: TABLET, rot: [0, 0, sway(0, local - appear, 0.04)] });
          out.push({ id: `tabt${k}:${txt}`, kind: 'text', text: txt, pos: [p[0], p[1] + drop, p[2] + TABLET[2] / 2 + 0.06], height: TXT, font: 'mono', material: k === chain.length - 1 ? 'gold' : 'chalk', channel: 3, solid: sol });
        }
      });
    }
    return out;
  }

  function sphereLabels(plate, step, local, lang) {
    const W = WORDS[lang] ?? WORDS.en; const a = span(local, GATHER + 0.4, GATHER + 1.2); const c = globeC(plate); const out = [];
    if (hasFlat(plate)) out.push({ id: 'lflat', text: W.flat, at: [SLATE.c[0], SLATE.c[1] + SLATE.size[1] / 2 + 0.35, 0], tone: 'dim', size: 'sm', alpha: a });
    out.push({ id: 'lsphere', text: `${W.sphere} · R = ${num(plate.sphere.R, 2)}`, at: [c[0], c[1] + GR + 0.55, 0], tone: 'dim', size: 'sm', alpha: a });
    return out;
  }

  // ---- the trio ----------------------------------------------------------------------------------------------------------
  /** The three true triangles, each on its surface: { kind, c, sides, corners, valueAt, extra }. */
  function trioGeo(plate) {
    return plate.trio.map((t, k) => {
      const kind = G.geometryOf(t); const c = [TRIO_X[k], TRIO_Y, 0]; const [A, B, C] = t.map((x) => x * RAD);
      if (kind === 'euclidean') {
        const raw = G.flatTriangle(t); const xs = raw.map((p) => p[0]); const ys = raw.map((p) => p[1]);
        const s = 2.3 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        const mx = (Math.max(...xs) + Math.min(...xs)) / 2; const my = (Math.max(...ys) + Math.min(...ys)) / 2;
        const T = raw.map(([x, y]) => [c[0] + (x - mx) * s, c[1] + (y - my) * s]);
        const corners = T.map((p, i) => corner2(p, T[(i + 1) % 3], T[(i + 2) % 3], 0.28));
        return { kind, c, sides: [[0, 1], [1, 2], [2, 0]].map(([i, j]) => [[...T[i], 0.06], [...T[j], 0.06]]), corners: corners.map((q) => q.arc.map((p) => [...p, 0.07])),
          valueAt: T.map((p, i) => [p[0] + 0.62 * Math.cos(corners[i].mid), p[1] + 0.62 * Math.sin(corners[i].mid), 0.1]), lines: [] };
      }
      if (kind === 'elliptic') {
        // Sides from the angles (spherical law of cosines), A at the pole, then turned to face the viewer.
        const side = (x, y, z) => Math.acos((Math.cos(x) + Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z)));
        const b = side(B, A, C); const cc = side(C, A, B);
        const P = [G.point(90, 0), G.point(90 - cc / RAD, 0), G.point(90 - b / RAD, A / RAD)];
        const m = unit(add3(add3(P[0], P[1]), P[2])); const V = G.view(Math.asin(m[2]) / RAD, Math.atan2(m[1], m[0]) / RAD);
        const w = (v, lift = 1) => { const q = V(v); return [c[0] + TRIO_R * lift * q[0], c[1] + TRIO_R * lift * q[1], c[2] + TRIO_R * lift * q[2]]; };
        const lines = [];
        for (let lat = -60; lat <= 60; lat += 30) lines.push(Array.from({ length: 49 }, (_, q) => w(G.point(lat, (q / 48) * 360), 1.002)));
        return { kind, c, w, sides: [[0, 1], [1, 2], [2, 0]].map(([i, j]) => G.greatArc(P[i], P[j], ARC).map((v) => w(v, 1.012))),
          corners: P.map((a, i) => G.cornerArc(a, P[(i + 1) % 3], P[(i + 2) % 3], 0.2, 10).map((v) => w(v, 1.016))),
          valueAt: P.map((a) => w(unit(add3(a.map((x) => x * 0.7), m.map((x) => x * 0.3))), 1.08)), lines };
      }
      // Hyperbolic: sides by the hyperbolic law of cosines, A at the centre, then the triangle moved to the centre.
      const side = (x, y, z) => Math.acosh((Math.cos(x) + Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z)));
      const b = side(B, A, C); const cc = side(C, A, B);
      const raw = [[0, 0], [Math.tanh(cc / 2), 0], [Math.tanh(b / 2) * Math.cos(A), Math.tanh(b / 2) * Math.sin(A)]];
      const mid = [(raw[0][0] + raw[1][0] + raw[2][0]) / 3, (raw[0][1] + raw[1][1] + raw[2][1]) / 3];
      const D = toCentre(mid); const Z = raw.map(D);
      const w = ([x, y], z = 0.08) => [c[0] + TRIO_R * x, c[1] + TRIO_R * y, z];
      const sides = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => geodesic(Z[i], Z[j]));
      const corners = Z.map((p, i) => corner2(p, sides[i][1], sides[(i + 2) % 3][ARC - 1], 0.16));
      const lines = [[0.3, 1.9], [2.2, 3.4], [3.7, 5.3], [5.5, 6.9], [1.2, 4.4], [4.0, 0.9 + 2 * Math.PI]].map(([t1, t2]) => idealLine(t1, t2).map((p) => w(p, 0.04)));
      return { kind, c, sides: sides.map((s) => s.map((p) => w(p))), corners: corners.map((q) => q.arc.map((p) => w(p, 0.09))),
        // The triangle is small (its defect is small), so its angles are written outside it, away from its centre.
        valueAt: Z.map((p) => { const d = Math.hypot(p[0], p[1]) || 1; return w([p[0] + (0.33 * p[0]) / d, p[1] + (0.33 * p[1]) / d], 0.14); }), lines };
    });
  }
  function trioWords(plate, step, hide, lang) {
    const W = WORDS[lang] ?? WORDS.en; const geo = trioGeo(plate); const out = [];
    geo.forEach((g, k) => {
      const t = plate.trio[k]; const base = g.c[1] - TRIO_R - 0.45;
      if (step >= 1) t.forEach((x, i) => out.push({ id: `a${k}.${i}`, text: deg(x), pos: g.valueAt[i], height: 0.27 }));
      if (step >= 2) out.push({ id: `s${k}`, text: `sum ${hide?.what === 'sum' && hide.triangle === k + 1 ? '?' : deg(G.angleSum(t))}`, pos: [g.c[0], base, 0.3], height: 0.36 });
      if (step >= 3) {
        if (!(hide?.what === 'geometry' && hide.triangle === k + 1)) out.push({ id: `n${k}`, text: W[g.kind], pos: [g.c[0], base - 0.6, 0.3], height: 0.4, serif: true });
        out.push({ id: `d${k}`, text: `${W.defect} ${hide?.what === 'defect' && hide.triangle === k + 1 ? '?' : deg(G.defect(t))}`, pos: [g.c[0], base - 1.2, 0.3], height: 0.32 });
      }
    });
    return out;
  }
  function trioForm(plate, step, hide) {
    const f = fresh(); const geo = trioGeo(plate); let at = 0;
    const path = (pts, count, tone, k, mat) => { for (let q = 0; q < count; q += 1) { const u = (q + grain(at + q, 83)) / count; const s = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(s)); const v = s - i; const a = pts[i]; const b = pts[i + 1]; put(f, at + q, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], tone, k, mat); } at += count; };
    const s1 = at;
    geo.forEach((g) => {
      if (g.kind === 'elliptic') for (let q = 0; q < 900; q += 1) { const z = grain(at + q, 84) * 2 - 1; const t = grain(at + q, 85) * Math.PI * 2; const r = Math.sqrt(1 - z * z); put(f, at + q, [g.c[0] + TRIO_R * r * Math.cos(t), g.c[1] + TRIO_R * z, g.c[2] + TRIO_R * r * Math.sin(t)], TONE.glass, 0.35, 'glass'); }
      else if (g.kind === 'euclidean') for (let q = 0; q < 900; q += 1) put(f, at + q, [g.c[0] + (grain(at + q, 86) - 0.5) * 2.9, g.c[1] + (grain(at + q, 87) - 0.5) * 2.9, -0.05], TONE.stone, 0.3, 'stone');
      else for (let q = 0; q < 900; q += 1) { const r = TRIO_R * Math.sqrt(grain(at + q, 86)); const t = grain(at + q, 87) * Math.PI * 2; put(f, at + q, [g.c[0] + r * Math.cos(t), g.c[1] + r * Math.sin(t), 0], TONE.glass, 0.3, 'glass'); }
      at += 900;
      g.lines.forEach((l) => path(l, 50, TONE.iron, 0.4, 'iron'));
    });
    markBody(f, s1, at - s1, 1);
    const s2 = at;
    geo.forEach((g) => { g.sides.forEach((s) => path(s, 220, TONE.brass, 1.2, 'brass')); if (step >= 1) g.corners.forEach((c) => path(c, 50, TONE.thread, 1, 'thread')); });
    markBody(f, s2, at - s2, 2);
    const s3 = at;
    for (const t of trioWords(plate, step, hide, 'en')) at = digits(f, at, t.text, t.pos, { per: 40, h: t.height * 0.85, gap: t.height * (t.serif ? 0.42 : 0.6), tone: t.serif ? TONE.chalk : TONE.gold, mat: t.serif ? 'chalk' : 'gold' });
    markBody(f, s3, at - s3, 3);
    return f;
  }
  function trioBodies(plate, step, local, hide, lang = 'en') {
    const geo = trioGeo(plate); const out = []; const s = solidity(local, GATHER + 0.1);
    geo.forEach((g, k) => {
      if (g.kind === 'elliptic') out.push({ id: `surf${k}`, kind: 'spheres', material: 'glass', channel: 1, solid: s * 0.9, radius: TRIO_R * 0.985, points: [g.c] });
      else if (g.kind === 'euclidean') out.push({ id: `surf${k}`, kind: 'slab', material: 'stone', channel: 1, solid: s * 0.92, pos: [g.c[0], g.c[1], -0.1], size: [3.0, 3.0, 0.16] });
      else {
        out.push({ id: `surf${k}`, kind: 'lens', material: 'glass', channel: 1, solid: s * 0.85, pos: g.c, radius: TRIO_R, thick: 0.09 });
        out.push({ id: `rim${k}`, kind: 'band', material: 'brass', channel: 1, solid: s, path: Array.from({ length: 64 }, (_, q) => [g.c[0] + TRIO_R * Math.cos((q / 64) * 2 * Math.PI), g.c[1] + TRIO_R * Math.sin((q / 64) * 2 * Math.PI), 0.02]), width: 0.07, twist: 0, closed: true });
      }
      if (g.lines.length) out.push({ id: `lines${k}`, kind: 'tubes', material: 'iron', channel: 1, solid: s * 0.6, paths: g.lines, thick: 0.007 });
      out.push({ id: `sides${k}`, kind: 'tubes', material: 'brass', channel: 2, solid: solidity(local, GATHER + 0.4 + 0.2 * k), paths: g.sides, thick: 0.03, straight: g.kind === 'euclidean' });
      if (step >= 1) out.push({ id: `corners${k}`, kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, GATHER + 0.8), paths: g.corners, thick: 0.016 });
    });
    trioWords(plate, step, hide, lang).forEach((t, k) => out.push({ id: `${t.id}:${t.text}`, kind: 'text', text: t.text, pos: t.pos, height: t.height, font: t.serif ? 'serif' : 'mono', material: t.text.includes('?') ? 'chalk' : t.serif ? 'chalk' : 'gold', channel: 3, solid: solidity(local, GATHER + 0.9 + 0.06 * k) }));
    return out;
  }
  function trioLabels(plate, step, local, lang) {
    const W = WORDS[lang] ?? WORDS.en; const a = span(local, GATHER + 0.4, GATHER + 1.2);
    return TRIO_X.map((x, k) => ({ id: `t${k}`, text: `${W.tri} ${k + 1}`, at: [x, TRIO_Y + TRIO_R + 0.35, 0], tone: 'dim', size: 'sm', alpha: a }));
  }

  // ---- cameras and cues --------------------------------------------------------------------------------------------------
  function camera(plate, step) {
    if (!isSphere(plate)) return { pos: [0, -0.7, 12], look: [0, -0.55, 0], span: 12.4 };
    if (hasFlat(plate)) return { pos: [-0.2, -0.3, 11.2], look: [-0.3, -0.3, 0], span: 10.8 };
    return step >= 4 ? { pos: [1.9, -0.5, 11], look: [1.9, -0.6, 0], span: 11.4 } : { pos: [0.2, 0, 8.6], look: [0, -0.1, 0], span: 6.6 };
  }
  function focus(plate, step, hide, ask) {
    if (!isSphere(plate)) {
      const k = (ask?.triangle ?? 1) - 1;
      if (ask?.triangle) return { pos: [TRIO_X[k], TRIO_Y - 0.8, 5.6], look: [TRIO_X[k], TRIO_Y - 0.8, 0], span: 4.2 };
      return step >= 2 ? { pos: [0, -1.0, 11], look: [0, -1.0, 0], span: 12.2 } : { pos: [0, TRIO_Y, 10.5], look: [0, TRIO_Y, 0], span: 12 };
    }
    const c = globeC(plate);
    if (step >= 4 && chainOrder(hide, plate)) return { pos: [c[0] + 1.2, -1.2, 8.6], look: [c[0] + 1.2, -1.3, 0], span: 9.4 };
    if (step >= 4) return { pos: [c[0] + 2.4, -0.4, 8.4], look: [c[0] + 2.4, -0.5, 0], span: 9.6 };
    if (step <= 1 && hasFlat(plate)) return { pos: [SLATE.c[0], SLATE.c[1] - 0.2, 6], look: [SLATE.c[0], SLATE.c[1] - 0.2, 0], span: 5.2 };
    return { pos: [c[0], c[1] - 0.3, 6.4], look: [c[0], c[1] - 0.3, 0], span: 5.4 };
  }
  function cue(plate, step, hide, ask) {
    if (!isSphere(plate)) {
      const k = (ask?.triangle ?? 0) - 1; const t = plate.trio[k];
      if (ask?.what === 'geometry' && t) return `triangle ${k + 1}: sum ${deg(G.angleSum(t))}, ${hide ? '?' : G.geometryOf(t)}`;
      if (ask?.what === 'defect' && t) return `triangle ${k + 1}: defect ${hide ? '?' : deg(G.defect(t))}`;
      if (ask?.what === 'sum' && t) return `triangle ${k + 1}: sum ${hide ? '?' : deg(G.angleSum(t))}`;
      return ['three triangles, three surfaces', 'their angles', `sums ${plate.trio.map((x) => deg(G.angleSum(x))).join(' · ')}`, 'elliptic · Euclidean · hyperbolic'][Math.min(step, 3)];
    }
    const a = G.sphericalAngles(plate.sphere.vertices);
    if (ask?.what === 'sum') return `angles add to ${hide ? '?' : deg(G.angleSum(a))}`;
    if (ask?.what === 'excess') return `excess ${hide ? '?' : deg(G.excess(a))}`;
    if (ask?.what === 'area') return `area ${hide ? '?' : num(G.sphereArea(a, plate.sphere.R), 2)}`;
    if (ask?.what === 'angle') return `angle ${ask.at}: ${hide ? '?' : deg(a[ask.at - 1])}`;
    if (ask?.what === 'chain') return hide ? 'order: sum, excess, radians, area?' : `area ${num(G.sphereArea(a, plate.sphere.R), 2)} on radius ${num(plate.sphere.R, 2)}`;
    return [hasFlat(plate) ? 'a flat triangle and a sphere\'s' : 'a triangle of great circles', hasFlat(plate) ? `flat: ${deg(G.angleSum(plate.flat))}` : 'its sides are great circles',
      `sphere: ${a.map(deg).join(' · ')}`, `sum ${deg(G.angleSum(a))}, excess ${deg(G.excess(a))}`, `area ${num(G.sphereArea(a, plate.sphere.R), 2)}`][Math.min(step, 4)];
  }

  return {
    form: (plate, step, hide) => (isSphere(plate) ? sphereForm(plate, step, hide) : trioForm(plate, step, hide)),
    bodies: (plate, step, local, hide) => (isSphere(plate) ? sphereBodies(plate, step, local, hide) : trioBodies(plate, step, local, hide)),
    labels: (plate, step, local, lang) => (isSphere(plate) ? sphereLabels(plate, step, local, lang) : trioLabels(plate, step, local, lang)),
    camera, focus, cue,
  };
}
