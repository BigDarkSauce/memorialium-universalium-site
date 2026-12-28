/**
 * The Memorialium's theatre (pure; docs/rebuild/library/00-DESIGN.md): Camillo's theatre of memory turned to face the
 * visitor. A round stone stage at the origin (floor y = 0); before it, on the far side (-z), seven tiers rise in a half
 * circle, each a stone ledge one step higher and further back; seven aisles cut them into columns, so there are 7 x 7
 * niches, one place for one memento. Above, a domed cage of brass ribs round an oculus of yellow glass; on the stage, Ole
 * Worm's table where a memento is carried down to be opened.
 *
 *   TIERS, AISLES · GEO · radiusOf(tier) · ledgeY(tier) · angleOf(aisle) · niche(tier, aisle) · NICHES · nicheKey(t, a)
 *   parseKey('t3a4') · step(tier, aisle, dir) (arrow keys) · TABLE · tablePose() · poseAt(place) · DOME · OCULUS
 * A niche: { key, tier, aisle, angle, yaw, pos (where the plinth stands on the ledge), wall (the recess centre),
 *   normal (towards the stage), label (a point just above the arch, for its name) }.
 */
export const TIERS = 7;
export const AISLES = 7;

export const GEO = Object.freeze({
  r0: 5.4,        // radius of the lowest ledge's centre line
  dr: 1.12,       // each tier one step further back
  y0: 0.62,       // the lowest ledge's top
  dy: 1.22,       // and one step higher
  sweep: 1.08,    // half the angle between the outer aisles' centres (radians)
  edge: 1.36,     // half the angle the tiers span
  front: 0.52,    // ledge front edge, inside the centre line
  back: 0.6,      // the wall behind the niches, outside it (the riser of the tier above)
  nicheW: 0.94, nicheH: 1.04, plinthAt: 0.2,
  stageR: 4.4,
});

export const radiusOf = (tier) => GEO.r0 + GEO.dr * tier;
export const ledgeY = (tier) => GEO.y0 + GEO.dy * tier;
export const angleOf = (aisle) => ((aisle - (AISLES - 1) / 2) / ((AISLES - 1) / 2)) * GEO.sweep;
export const nicheKey = (tier, aisle) => `t${tier}a${aisle}`;

export function parseKey(key) {
  const m = /^t(\d)a(\d)$/.exec(String(key));
  if (!m) return null;
  const tier = Number(m[1]); const aisle = Number(m[2]);
  return tier < TIERS && aisle < AISLES ? { tier, aisle } : null;
}

const round = (x) => Math.round(x * 1e6) / 1e6;
const polar = (r, a, y) => [round(r * Math.sin(a)), round(y), round(-r * Math.cos(a))];

export function niche(tier, aisle) {
  if (!(Number.isInteger(tier) && tier >= 0 && tier < TIERS && Number.isInteger(aisle) && aisle >= 0 && aisle < AISLES)) {
    throw new RangeError(`no niche at tier ${tier}, aisle ${aisle}`);
  }
  const r = radiusOf(tier); const a = angleOf(aisle); const y = ledgeY(tier);
  return Object.freeze({
    key: nicheKey(tier, aisle), tier, aisle, angle: a, yaw: -a,
    pos: polar(r + GEO.plinthAt, a, y),
    wall: polar(r + GEO.back - 0.02, a, y + GEO.nicheH * 0.5),
    normal: [round(-Math.sin(a)), 0, round(Math.cos(a))],
    label: polar(r + GEO.back - 0.1, a, y + GEO.nicheH + 0.06),
    plaque: polar(r - 0.26, a, y + 0.075),   // a small lectern on the ledge, in front of the plinth
  });
}

export const NICHES = Object.freeze(Array.from({ length: TIERS * AISLES }, (_, i) => niche(Math.floor(i / AISLES), i % AISLES)));

/** The niche a keyboard arrow leads to: up climbs a tier, left and right walk the aisles (clamped at the edges). */
export function step(tier, aisle, dir) {
  const d = { up: [1, 0], down: [-1, 0], left: [0, -1], right: [0, 1] }[dir];
  if (!d) return { tier, aisle };
  return { tier: Math.max(0, Math.min(TIERS - 1, tier + d[0])), aisle: Math.max(0, Math.min(AISLES - 1, aisle + d[1])) };
}

/** Ole Worm's table: long, low, on the stage, between the visitor and the tiers. */
export const TABLE = Object.freeze({ pos: Object.freeze([0, 0.86, 1.2]), size: Object.freeze([3.6, 0.12, 1.3]) });
export const tablePose = () => ({ pos: [TABLE.pos[0], TABLE.pos[1] + TABLE.size[1] / 2, TABLE.pos[2]], yaw: 0, scale: 2.1 });

/** A sub-memento (a course built under a book) is a smaller jar than its parent. */
export const PART_SCALE = 0.8;

/** Where a memento stands: in its niche (scale 1, facing the stage) or on the table (larger, facing the visitor). */
export function poseAt(place) {
  if (place === 'table') return tablePose();
  const n = niche(place.tier, place.aisle);
  return { pos: [...n.pos], yaw: n.yaw, scale: 1 };
}

/** The dome: a cage of brass ribs on a sphere, open to the night between them; the oculus of yellow glass at its crown. */
export const DOME = Object.freeze({ centre: Object.freeze([0, 3.6, -3.6]), radius: 14.2, springs: 10.2, meridians: 28, parallels: 5 });
export const OCULUS = Object.freeze({ radius: 1.7, get pos() { return [DOME.centre[0], DOME.centre[1] + DOME.radius, DOME.centre[2]]; } });

// ---- the architecture's finish (polish, 2026-12-26) ------------------------------------------------------------------

/** Camillo's seven planets, in the order of his seven columns (and of the aisles, left to right). */
export const PLANETS = Object.freeze(['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn']);

/**
 * The seven-pointed star {7/q} inlaid in the stage, as points [x, z] on the floor. Point k belongs to planet k and is
 * turned like aisle k: the Sun (k = 3) points straight at the tiers (-z), the Moon to the front left, Saturn to the
 * front right. edges[k] joins point k to point k + q, so the outline is one unbroken line through all seven.
 */
export function heptagram(R, q = 2) {
  if (!(q === 2 || q === 3)) throw new RangeError('a heptagram is {7/2} or {7/3}');
  const angle = (k) => ((k - 3) * 2 * Math.PI) / 7;
  const points = Array.from({ length: 7 }, (_, k) => [round(R * Math.sin(angle(k))), round(-R * Math.cos(angle(k)))]);
  const edges = Array.from({ length: 7 }, (_, k) => [k, (k + q) % 7]);
  // where two edges cross nearest the centre: the inner heptagon's corners (radius R cos(q pi/7) / cos((q-1) pi/7))
  const inner = (R * Math.cos((q * Math.PI) / 7)) / Math.cos(((q - 1) * Math.PI) / 7);
  return { points, edges, inner, angle };
}

/**
 * The ends of the half circle are closed by cheek walls: a stepped slab at each side that rises a coping above every
 * ledge, with a newel post at each step's front corner carrying an oil lamp. side is -1 (left) or +1 (right).
 *   cheekSteps() -> [{ tier, from, to, top }] radial extent and coping height of each step
 *   newel(tier, side) -> { pos: [x, y, z] (the post's top), yaw }   lamp(tier, side) -> [x, y, z] (the flame)
 */
export const CHEEK = Object.freeze({ thick: 0.34, rise: 0.38, post: 0.3, postH: 0.46, lamp: 0.2 });
export const cheekAngle = (side) => side * (GEO.edge + CHEEK.thick / 2 / radiusOf(0));
export function cheekSteps() {
  return Array.from({ length: TIERS }, (_, t) => ({
    tier: t, from: radiusOf(t) - GEO.front - (t === 0 ? 0.3 : 0), to: radiusOf(t) + GEO.back + (t === TIERS - 1 ? 0.35 : 0),
    top: t === TIERS - 1 ? ledgeY(t) + 1.75 + 0.12 : ledgeY(t) + CHEEK.rise,
  }));
}
export function newel(tier, side) {
  const s = cheekSteps()[tier]; const r = s.from + CHEEK.post / 2 + 0.04; const a = cheekAngle(side);
  return { pos: polar(r, a, s.top + 0.07 + CHEEK.postH), yaw: -a };
}
export function lamp(tier, side) { const n = newel(tier, side); return [n.pos[0], round(n.pos[1] + CHEEK.lamp), n.pos[2]]; }

/**
 * The tables a wing may have on its stage (docs/rebuild/library/00-DESIGN.md, Wings). Every top stands at Ole Worm's height
 * with its middle clear, so a memento carried down stands at the same place on any of them; what differs is the shape and
 * what is laid on or beside it. candles: [x, z] on the top (two per table).
 */
const ROUND = Object.freeze({ shape: 'round', r: 1.62, candles: Object.freeze([[-1.18, 0.62], [1.18, 0.62]]) });
export const TABLES = Object.freeze({
  worm: Object.freeze({ shape: 'rect', name: "Ole Worm's table", candles: Object.freeze([[-1.58, 0.88], [1.58, 0.88]]) }),
  lectern: Object.freeze({ ...ROUND, name: 'a reading table with its lectern' }),
  map: Object.freeze({ shape: 'rect', name: "a cartographer's map table", candles: Object.freeze([[-1.58, 0.7], [1.58, 0.7]]) }),
  mosaic: Object.freeze({ ...ROUND, name: 'a round table of mosaic' }),
  astrolabe: Object.freeze({ ...ROUND, name: 'an astrolabe table' }),
  armillary: Object.freeze({ shape: 'rect', name: 'a table under an armillary sphere', candles: Object.freeze([[-1.58, 0.88], [1.58, 0.88]]) }),
  hourglass: Object.freeze({ shape: 'rect', name: 'a desk with an hourglass', candles: Object.freeze([[-1.58, 0.88], [1.58, 0.88]]) }),
  stars: Object.freeze({ ...ROUND, name: 'a round table of the stars' }),
});

/** Every warm light of the room: an oil lamp on each newel (14), and two candles on the stage's table. */
export function lamps(table = 'worm') {
  const out = [];
  for (const side of [-1, 1]) for (let t = 0; t < TIERS; t += 1) out.push({ id: `l${side < 0 ? 'L' : 'R'}${t}`, pos: lamp(t, side), kind: 'oil', seed: (t * 7 + (side + 1) * 3) / 49 });
  const top = TABLE.pos[1] + TABLE.size[1] / 2;
  const cs = (TABLES[table] ?? TABLES.worm).candles;
  cs.forEach(([x, z], k) => out.push({ id: `c${k ? 'R' : 'L'}`, pos: [round(TABLE.pos[0] + x), round(top + 0.42), round(z)], kind: 'candle', seed: k ? 0.77 : 0.31 }));
  return out;
}

/**
 * The proscenium: two fluted columns on the stage's near side, where the visitor comes in, and the entablature across
 * them; from the overview they frame the whole theatre like the opening of a stage, and never stand before a niche.
 */
export const PROSCENIUM = Object.freeze({ r: 0.36, height: 10.4, beam: 0.9, x: 5.65, z: 4.25 });
export const prosceniumColumns = () => [-1, 1].map((side) => [side * PROSCENIUM.x, 0, PROSCENIUM.z]);
