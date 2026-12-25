/**
 * Plate kind "geometry": triangles in three geometries (js/core/geb/geometry.js). GEB lesson 11.
 *
 * sphere plate: { sphere: { vertices: [[lat, lon] x3], view: [lat0, lon0], R }, flat?: [A, B, C] }
 *   a flat triangle (its angles add to 180) beside a triangle of great circles on a sphere seen from (lat0, lon0).
 *   step 0 the two triangles, 1 the flat angles and their sum, 2 the sphere's angles, 3 their sum and the excess,
 *   4 the area: the excess in radians times R².
 * trio plate: { trio: [[A, B, C] x3] }   one triangle of each geometry, by its angles: sides bowed out (elliptic),
 *   straight (Euclidean), bowed in (hyperbolic). step 0 the shapes, 1 the angles, 2 the sums, 3 names and defects.
 *
 * asks (value):  { what: 'sum' | 'excess' | 'area' }      the sphere's triangle
 *                { what: 'angle', at: 1..3 }              an angle of the sphere's triangle
 *                { what: 'sum' | 'defect', triangle: k }  a triangle of the trio (defect = 180 less the sum)
 * asks (pick):   { what: 'geometry', triangle?: k }       'elliptic' | 'euclidean' | 'hyperbolic'
 * asks (order):  { what: 'chain' }                        sum, excess, excess in radians, area (values to 2 decimals)
 */
import { geometry as g } from '../../../core/geb/index.js';
import { marks, sheet, say, ring } from '../draw.js';

export const KIND = 'geometry';
const GEOS = Object.freeze(['elliptic', 'euclidean', 'hyperbolic']);
const WORDS = Object.freeze({
  flat: { en: 'on the page', ru: 'на плоскости' },
  sphere: { en: 'on the sphere', ru: 'на сфере' },
  excess: { en: 'excess', ru: 'избыток' },
  area: { en: 'area', ru: 'площадь' },
  rad: { en: 'rad', ru: 'рад' },
  defect: { en: 'defect', ru: 'дефект' },
  elliptic: { en: 'elliptic', ru: 'эллиптическая' },
  euclidean: { en: 'Euclidean', ru: 'евклидова' },
  hyperbolic: { en: 'hyperbolic', ru: 'гиперболическая' },
});

const isSphere = (p) => p?.sphere !== null && typeof p?.sphere === 'object';
const isTrio = (p) => Array.isArray(p?.trio);
const r2 = (x) => Math.round(x * 100) / 100;
const round = (x, d) => Math.sign(x) * Math.round(Math.abs(x) * 10 ** d + 1e-9) / 10 ** d;
/** A number as the page writes it: at most `d` decimals, a decimal comma in Russian, a true minus. */
const num = (x, lang, d = 1) => String(round(x, d)).replace('-', '−').replace('.', lang === 'ru' ? ',' : '.');
const deg = (x, lang) => `${num(x, lang)}°`;

const sphereAngles = (p) => g.sphericalAngles(p.sphere.vertices);

export function check(plate) {
  if (isSphere(plate)) {
    const s = plate.sphere; const out = g.checkSphere(s.vertices);
    if (!(Number.isFinite(s.R) && s.R > 0)) out.push('the sphere has a radius above zero');
    if (!(Array.isArray(s.view) && s.view.length === 2 && s.view.every(Number.isFinite))) out.push('the view is [latitude, longitude]');
    if (plate.flat !== undefined) {
      if (!(Array.isArray(plate.flat) && plate.flat.length === 3 && plate.flat.every((x) => x > 0 && x < 180))) out.push('the flat triangle has three angles');
      else if (Math.abs(g.angleSum(plate.flat) - 180) > 1e-9) out.push('the flat triangle\'s angles add to 180');
    }
    if (!out.length) {
      const v = g.view(...s.view);
      if (s.vertices.some(([la, lo]) => v(g.point(la, lo))[2] < 0.05)) out.push('every vertex faces the viewer');
    }
    return out;
  }
  if (isTrio(plate)) {
    if (plate.trio.length !== 3 || !plate.trio.every((t) => Array.isArray(t) && t.length === 3 && t.every((x) => Number.isFinite(x) && x > 0 && x < 180))) return ['a trio is three triangles of three angles each'];
    if (new Set(plate.trio.map(g.geometryOf)).size !== 3) return ['the trio shows one triangle of each geometry'];
    return [];
  }
  return ['a geometry plate has a sphere or a trio'];
}

export const steps = (plate) => (isSphere(plate) ? 4 : 3);

const triOf = (plate, ask) => (isTrio(plate) && Number.isInteger(ask?.triangle) && ask.triangle >= 1 && ask.triangle <= 3 ? plate.trio[ask.triangle - 1] : null);

export function answer(plate, ask) {
  if (isTrio(plate)) {
    const t = triOf(plate, ask);
    if (!t) return null;
    if (ask.what === 'sum') return g.angleSum(t);
    if (ask.what === 'defect') return g.defect(t);
    return null;
  }
  if (!isSphere(plate)) return null;
  const a = sphereAngles(plate);
  if (ask?.what === 'sum') return g.angleSum(a);
  if (ask?.what === 'excess') return g.excess(a);
  if (ask?.what === 'area') return g.sphereArea(a, plate.sphere.R);
  if (ask?.what === 'angle' && [1, 2, 3].includes(ask.at)) return a[ask.at - 1];
  return null;
}

export function test(plate, ask, value) {
  if (ask?.what !== 'geometry' || !GEOS.includes(value)) return false;
  if (isTrio(plate)) { const t = triOf(plate, ask); return t !== null && g.geometryOf(t) === value; }
  return isSphere(plate) && g.geometryOf(sphereAngles(plate)) === value;
}

export function order(plate, ask, values) {
  if (ask?.what !== 'chain' || !isSphere(plate) || !Array.isArray(values)) return null;
  const chain = g.areaChain(sphereAngles(plate), plate.sphere.R).map(r2);
  const at = values.map((v) => chain.findIndex((c) => typeof v === 'number' && Math.abs(c - v) < 0.005));
  if (at.some((i) => i < 0) || new Set(at).size !== at.length) return null;
  return values.map((v, i) => [v, at[i]]).sort((x, y) => x[1] - y[1]).map(([v]) => v);
}

export function facts(plate) {
  const out = [180];
  const add = (x) => { out.push(x, round(x, 0), round(x, 1), round(x, 2)); };
  if (isTrio(plate)) {
    for (const t of plate.trio) { t.forEach(add); add(g.angleSum(t)); add(g.defect(t)); add(-g.defect(t)); }
    return out;
  }
  if (!isSphere(plate)) return out;
  (plate.flat ?? []).forEach(add);
  const a = sphereAngles(plate);
  a.forEach(add);
  g.areaChain(a, plate.sphere.R).forEach(add);
  add(plate.sphere.R); add(plate.sphere.R ** 2);
  return out;
}

// --- drawing --------------------------------------------------------------------------------------------------------

const pathOf = (pts, close = false) => `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L')}${close ? ' Z' : ''}`;

/** The flat triangle fitted in a box, its corner marks and (from step 1) its angles. */
function drawFlat(m, angles, box, { step, lang }) {
  const raw = g.flatTriangle(angles);
  const xs = raw.map((p) => p[0]); const ys = raw.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs); const h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min(box.w / w, box.h / h);
  const ox = box.x + (box.w - w * k) / 2 - Math.min(...xs) * k; const oy = box.y + box.h - (box.h - h * k) / 2 + Math.min(...ys) * k;
  const P = raw.map(([x, y]) => [ox + x * k, oy - y * k]);
  m.path('ft', pathOf(P, true), { ink: 'ink', width: 1.6, fill: 'paper-lit' });
  P.forEach((p, i) => {
    const q = P[(i + 1) % 3]; const r = P[(i + 2) % 3];
    const u = norm2([q[0] - p[0], q[1] - p[1]]); const v = norm2([r[0] - p[0], r[1] - p[1]]);
    const a0 = Math.atan2(u[1], u[0]); let a1 = Math.atan2(v[1], v[0]);
    if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
    if (step >= 1) {
      const arc = Array.from({ length: 9 }, (_, j) => { const t = a0 + (a1 - a0) * j / 8; return [p[0] + 15 * Math.cos(t), p[1] + 15 * Math.sin(t)]; });
      m.path(`fa${i}`, pathOf(arc), { ink: 'b', width: 1.4 });
      const bis = norm2([u[0] + v[0], u[1] + v[1]]);
      m.text(`fl${i}`, p[0] + bis[0] * 44, p[1] + bis[1] * 44 + 5, deg(angles[i], lang), { size: 13, anchor: 'middle', ink: 'b-ink', weight: 700 });
    }
  });
}
const norm2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** The sphere in an orthographic view: outline, equator and two meridians (front halves), the triangle, its corners. */
function drawSphere(m, plate, c, rad, { step, lang, hide }) {
  const s = plate.sphere; const v = g.view(...s.view);
  const P = s.vertices.map(([la, lo]) => g.point(la, lo));
  const scr = (p) => { const [x, y] = v(p); return [c[0] + x * rad, c[1] - y * rad]; };
  m.path('ball', ring(c[0], c[1], rad), { ink: 'ink-3', width: 1.2, fill: 'paper-lit' });
  // the equator and the meridians through longitudes 0 and 90, front halves only
  const great = [Array.from({ length: 73 }, (_, i) => g.point(0, i * 5)),
    Array.from({ length: 73 }, (_, i) => { const t = (i * 5) * Math.PI / 180; return [Math.cos(t), 0, Math.sin(t)]; }),
    Array.from({ length: 73 }, (_, i) => { const t = (i * 5) * Math.PI / 180; return [0, Math.cos(t), Math.sin(t)]; })];
  // where the angle labels will stand: the grid lines are cut there, so no label sits on a line it does not own
  const labelAt = step >= 2 ? P.map((p, i) => scr(g.cornerArc(p, P[(i + 1) % 3], P[(i + 2) % 3], 0.42, 2)[1])) : [];
  const nearLabel = (p) => { const [x, y] = scr(p); return labelAt.some(([lx, ly]) => Math.abs(x - lx) < 26 && Math.abs(y + 5 - ly) < 13); };
  great.forEach((pts, gi) => {
    let run = []; let n = 0;
    const flush = () => { if (run.length > 1) { m.path(`gc${gi}.${n}`, pathOf(run.map(scr)), { ink: 'rule-soft', width: 0.9 }); n += 1; } run = []; };
    for (const p of pts) { if (v(p)[2] >= 0 && !nearLabel(p)) run.push(p); else flush(); }
    flush();
  });
  const edge = [0, 1, 2].flatMap((i) => g.greatArc(P[i], P[(i + 1) % 3], 24).slice(0, 24));
  m.path('st', pathOf(edge.map(scr), true), { ink: 'accent', width: 1.8, fill: 'accent-wash' });
  P.forEach((p, i) => m.dot(`sv${i}`, ...scr(p), 3, { ink: 'accent' }));
  if (step < 2) return;
  const a = sphereAngles(plate);
  P.forEach((p, i) => {
    const q = P[(i + 1) % 3]; const r = P[(i + 2) % 3];
    m.path(`sa${i}`, pathOf(g.cornerArc(p, q, r, 0.16).map(scr)), { ink: 'c', width: 1.4 });
    const mid = g.cornerArc(p, q, r, 0.42, 2)[1];
    const [x, y] = scr(mid);
    const away = hide?.what === 'angle' && hide.at === i + 1;
    m.text(`sl${i}`, x, y + 5, away ? '?' : deg(a[i], lang), { size: 13, anchor: 'middle', ink: away ? 'accent-ink' : 'c-ink', weight: 700 });
  });
}

function sphereLines(plate, { step, lang, hide }) {
  const out = [];
  const what = hide?.what;
  if (step >= 1 && plate.flat) out.push(['rf', `${say(WORDS.flat, lang)}: ${plate.flat.map((x) => deg(x, lang)).join(' + ')} = 180°`, 'b-ink']);
  if (step < 3 || what === 'chain' || what === 'angle') return out;
  const a = sphereAngles(plate); const [sum, ex, rad, area] = g.areaChain(a, plate.sphere.R);
  // the sum line is written to two decimals, so that it closes on the page
  const d2 = (x) => `${num(x, lang, 2)}°`;
  out.push(['rs', `${say(WORDS.sphere, lang)}: ${a.map(d2).join(' + ')} = ${what === 'sum' ? '?' : d2(sum)}`, 'c-ink']);
  if (what === 'sum') return out;
  const R = num(plate.sphere.R, lang);
  out.push(['re', what === 'excess' ? `${say(WORDS.excess, lang)}: ?` : `${say(WORDS.excess, lang)}: ${d2(sum)} − 180° = ${d2(ex)} = ${num(rad, lang, 2)} ${say(WORDS.rad, lang)}`, 'ink']);
  if (step < 4 || what === 'excess') return out;
  out.push(['ra', `${say(WORDS.area, lang)} (R = ${R}): ${what === 'area' ? '?' : num(area, lang, 2)}`, 'ink']);
  return out;
}

function drawSpherePlate(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('s');
  let y;
  if (compact) {
    if (plate.flat) drawFlat(m, plate.flat, { x: s.pad + 40, y: s.pad + 10, w: s.w - 2 * s.pad - 80, h: 130 }, { step, lang });
    const top = plate.flat ? s.pad + 160 : s.pad;
    const rad = 140;
    drawSphere(m, plate, [s.w / 2, top + rad + 6], rad, { step, lang, hide });
    y = top + 2 * rad + 34;
  } else {
    if (plate.flat) drawFlat(m, plate.flat, { x: s.pad + 20, y: s.pad + 40, w: 270, h: 190 }, { step, lang });
    const rad = 150;
    drawSphere(m, plate, [530, s.pad + rad + 6], rad, { step, lang, hide });
    y = s.pad + 2 * rad + 40;
  }
  const lines = sphereLines(plate, { step, lang, hide });
  for (const [k, t, ink] of lines) { m.text(k, s.pad, y, t, { size: s.text, ink, lang: 'zxx' }); y += s.text * 1.7; }
  // the read-out lines keep their ids at every step, so later steps do not shift the sheet's height
  return { w: s.w, h: Math.ceil((compact ? (plate.flat ? s.pad + 160 : s.pad) + 2 * 140 + 34 : s.pad + 2 * 150 + 40) + 4 * s.text * 1.7 + s.pad), objects: m.list };
}

/** A triangle with bowed sides: bulge > 0 out, < 0 in. */
function bowed(P, bulge) {
  const cx = (P[0][0] + P[1][0] + P[2][0]) / 3; const cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
  let d = `M${r2(P[0][0])} ${r2(P[0][1])}`;
  for (let i = 0; i < 3; i += 1) {
    const a = P[i]; const b = P[(i + 1) % 3]; const mx = (a[0] + b[0]) / 2; const my = (a[1] + b[1]) / 2;
    const n = norm2([mx - cx, my - cy]);
    d += ` Q${r2(mx + n[0] * bulge)} ${r2(my + n[1] * bulge)} ${r2(b[0])} ${r2(b[1])}`;
  }
  return `${d} Z`;
}

function drawTrio(plate, { step, compact, lang, hide }) {
  const s = sheet(compact); const m = marks('t');
  const cellW = compact ? s.w - 2 * s.pad : (s.w - 2 * s.pad) / 3; const cellH = compact ? 200 : 250; const side = compact ? 130 : 150;
  plate.trio.forEach((t, i) => {
    const x0 = s.pad + (compact ? 0 : i * cellW); const y0 = s.pad + (compact ? i * cellH : 0);
    const cx = x0 + cellW / 2; const top = y0 + 14; const hgt = side * Math.sqrt(3) / 2;
    const P = [[cx, top], [cx + side / 2, top + hgt], [cx - side / 2, top + hgt]];
    const geo = g.geometryOf(t); const asked = hide?.what === 'geometry' && hide.triangle === i + 1;
    const bulge = asked ? 0 : geo === 'elliptic' ? 16 : geo === 'hyperbolic' ? -16 : 0;
    m.path(`tri${i}`, bowed(P, bulge), { ink: asked ? 'ink-3' : 'ink', width: 1.6, fill: asked ? 'paper' : 'paper-lit', ...(asked ? { dash: '5 4' } : {}) });
    const gx = (P[0][0] + P[1][0] + P[2][0]) / 3; const gy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    if (step >= 1) P.forEach((p, j) => {
      const u = norm2([gx - p[0], gy - p[1]]);
      m.text(`al${i}.${j}`, p[0] + u[0] * 40, p[1] + u[1] * 40 + 5, deg(t[j], lang), { size: 13, anchor: 'middle', ink: 'b-ink', weight: 700 });
    });
    let y = top + hgt + 30;
    if (step >= 2) {
      const awaySum = hide?.what === 'sum' && hide.triangle === i + 1;
      m.text(`sum${i}`, cx, y, `${t.map((x) => num(x, lang)).join(' + ')} = ${awaySum ? '?' : deg(g.angleSum(t), lang)}`, { size: s.text, anchor: 'middle', ink: 'ink', lang: 'zxx' });
      y += s.text * 1.6;
      if (step >= 3 && !awaySum) {
        if (!asked) m.text(`geo${i}`, cx, y, say(WORDS[geo], lang), { size: s.text, anchor: 'middle', ink: 'accent-ink', weight: 700 });
        y += s.text * 1.5;
        const awayDef = hide?.what === 'defect' && hide.triangle === i + 1;
        m.text(`def${i}`, cx, y, `${say(WORDS.defect, lang)}: ${awayDef ? '?' : deg(g.defect(t), lang)}`, { size: s.note, anchor: 'middle', ink: 'ink-2', role: 'note' });
      }
    }
  });
  const h = compact ? s.pad + 3 * cellH + s.pad : s.pad + cellH + s.pad;
  return { w: s.w, h: Math.ceil(h), objects: m.list };
}

export function draw(plate, { step = steps(plate), compact = false, lang = 'en', hide = null } = {}) {
  if (isTrio(plate)) return drawTrio(plate, { step, compact, lang, hide });
  return drawSpherePlate(plate, { step, compact, lang, hide });
}
