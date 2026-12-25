/**
 * ATP synthase as the textbook draws it (docs/rebuild/look/probe-2d/glyphs.js `synthase`): a ring of separate c
 * units in the membrane, a stator subunit beside it with a slim peripheral stalk running down to a small OSCP cap, a
 * thin central stalk (gamma), and a head of three rounded lobes in the stroma whose tones alternate (alpha, beta,
 * alpha: the head has three of each, one face of it is drawn). The ring has as many units as the model has c
 * subunits (counted from the group ids, `ringCount`); the units are identical: neighbours alternate between two tones of one hue only so that each can be told from the next and the ring counted (a unit seen behind a front unit shows through the gaps) and stands at its
 * own subunit's place on the ring, so the ring turns as the real rotor does. Pure.
 */
import { superellipse, ribbon } from './contour.js';
import { pointsOf, boxOf, centroidOf, depthOf, unit } from './glyph-measure.js';
import { piece, reboxed } from './glyph-parts.js';

const RING_ID = /^c\.\d+$/;
const MIN_POINTS = 50;
/** The central stalk's width as a share of the ring's inner diameter. */
const STALK_SHARE = 0.45;
const ARM_WIDTH_NM = 0.9;
const UNIT_N = 4;
/** A ring unit is drawn at most this share of the space its neighbours leave it, so the gaps between units show. */
const UNIT_FILL = 0.78;
/** The head's three lobes: each this share of the head's width, side lobes this share of its height, set this far apart. */
const LOBE_SHARE = 0.36;
const SIDE_HEIGHT = 0.92;
const LOBE_STEP = 0.32;
const HEAD_N = 2.6;
const OSCP_W_MAX = 3;
const OSCP_H = 2.2;
const STALK_INTO_HEAD_NM = 1;

const ids = (...list) => (g) => list.includes(g.id);

/** One c subunit as a tall rounded unit on the ring: width along the ring, depth across it, both measured. */
function ringUnit(g, k, chord) {
  const c = centroidOf(g.points);
  const r = Math.hypot(c[0], c[2]) || 1;
  const radial = [c[0] / r, c[2] / r];
  const along = [];
  const across = [];
  for (let i = 0; i + 2 < g.points.length; i += 3) {
    along.push(-g.points[i] * radial[1] + g.points[i + 2] * radial[0]);
    across.push(g.points[i] * radial[0] + g.points[i + 2] * radial[1]);
  }
  const spanOf = (v) => { const s = Float64Array.from(v).sort(); const at = (p) => s[Math.round(p * (s.length - 1))]; return at(0.97) - at(0.03); };
  const box = boxOf(g.points);
  return unit({
    id: g.id, part: 'ring', role: 'rotor', tone: k % 2, spin: true,
    outline: superellipse(Math.min(spanOf(along), chord * UNIT_FILL), box.h, UNIT_N, 28),
    at: [c[0], box.cy, c[2]], depth: depthOf(spanOf(across)), yaw: Math.atan2(c[0], c[2]),
  });
}

/** Subunit a, and b as a slim arm following the b subunit's own middle (three points, so it is smooth), to the OSCP cap. */
function stator(groups, head) {
  const out = [];
  const a = boxOf(pointsOf(groups, ids('a')));
  if (a) out.push(unit({ id: 'a', part: 'stator', role: 'stator', tone: 0, outline: superellipse(a.w, a.h, UNIT_N, 28), at: [a.cx, a.cy, a.cz], depth: depthOf(a.d) }));
  const b = pointsOf(groups, ids('b'));
  const bb = boxOf(b);
  if (bb) {
    const at = (y) => {
      const bin = pointsOf(groups, ids('b'), { lo: y - 1.5, hi: y + 1.5 });
      return bin.length >= 18 ? [centroidOf(bin)[0], y] : null;
    };
    const path = [at(bb.y1 - 1), at((bb.y0 + bb.y1) / 2), at(bb.y0 + 1)].filter(Boolean);
    if (path.length >= 2) out.push(unit({ id: 'b', part: 'arm', role: 'stator', tone: 1, outline: ribbon(path, ARM_WIDTH_NM), at: [0, 0, bb.cz], depth: depthOf(ARM_WIDTH_NM) }));
  }
  const d = boxOf(pointsOf(groups, ids('delta')));
  if (d && head) {
    const w = Math.min(d.w * 0.55, OSCP_W_MAX);
    const box = reboxed(d, { x0: d.cx - w / 2, x1: d.cx + w / 2, y0: head.y0 - OSCP_H / 2, y1: head.y0 + OSCP_H / 2 });
    out.push(piece({ id: 'delta', part: 'cap', role: 'stator', tone: 0, box, n: 2.4, z: head.cz + 0.9 }));
  }
  return out;
}

/** The head: three rounded lobes of one face of the alpha3-beta3 ring, tones alpha, beta, alpha; the middle one stands in front. */
function headLobes(head, z) {
  const w = head.w * LOBE_SHARE;
  return [-1, 0, 1].map((s, i) => {
    const h = i === 1 ? head.h : head.h * SIDE_HEIGHT;
    const cy = i === 1 ? head.cy : head.y1 - h / 2;
    const box = { ...head, w, h, cx: head.cx + s * head.w * LOBE_STEP, cy, x0: 0, x1: 0, y0: cy - h / 2, y1: cy + h / 2 };
    return piece({ id: i === 1 ? 'head.beta' : `head.alpha${i === 0 ? 0 : 1}`, part: 'head', role: 'head', tone: i === 1 ? 1 : 0, box, n: HEAD_N, z, layer: i === 1 ? 1 : 0, shape: { top: 1, bottom: 0.8 } });
  });
}

export function atpSynthaseGlyph(groups, sites, half) {
  const ring = groups.filter((g) => RING_ID.test(g.id) && g.points.length >= MIN_POINTS);
  const radii = ring.map((g) => { const c = centroidOf(g.points); return Math.hypot(c[0], c[2]); });
  const chord = ring.length > 1 ? 2 * (radii.reduce((s, v) => s + v, 0) / radii.length) * Math.sin(Math.PI / ring.length) : Infinity;
  const units = ring.map((g, k) => ringUnit(g, k, chord));
  const axis = units.length ? [units.reduce((s, u) => s + u.at[0], 0) / units.length, units.reduce((s, u) => s + u.at[2], 0) / units.length] : [0, 0];
  const radius = units.length ? units.reduce((s, u) => s + Math.hypot(u.at[0] - axis[0], u.at[2] - axis[1]), 0) / units.length : 0;
  const inner = Math.max(0.6, radius - (units[0] ? units[0].depth / 2 : 0.8));
  const head = boxOf(pointsOf(groups, (g) => g.role === 'head' && g.points.length >= MIN_POINTS * 3));
  const gamma = boxOf(pointsOf(groups, ids('gamma')));
  if (gamma) {
    const top = units.length ? Math.min(...units.map((u) => u.at[1])) : 0;
    const bottom = head ? head.y1 - STALK_INTO_HEAD_NM : gamma.y0;
    const w = STALK_SHARE * 2 * inner;
    units.push(unit({ id: 'gamma', part: 'stalk', role: 'rotor', tone: 0, spin: true, outline: superellipse(w, top - bottom, 3, 24), at: [axis[0], (top + bottom) / 2, axis[1]], depth: depthOf(w) }));
  }
  const eps = boxOf(pointsOf(groups, ids('epsilon')));
  if (eps) units.push(unit({ id: 'epsilon', part: 'stalk', role: 'rotor', tone: 1, spin: true, outline: superellipse(eps.w * 0.5, eps.h * 0.8, 2.4, 24), at: [eps.cx, eps.cy, eps.cz], depth: depthOf(eps.d * 0.5) }));
  units.push(...stator(groups, head));
  if (head) units.push(...headLobes(head, axis[1] + 0.6));
  void half; void sites;
  return { units, ringCount: ring.length, axis };
}
