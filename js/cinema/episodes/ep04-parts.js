/**
 * Objects episode 4's planned deep dives (ep04-d3 onwards) draw more than once, as pieces for the shared dive kit
 * (js/cinema/dive-kit.js): a brass phonograph with a wax record and a horn, a glass goblet on a stem, a stone table, ripples
 * of sound as light grains, and shards. Pure; every piece is a body spec plus the kit's fields (from, to, alpha, g).
 */
const sh = (o) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

/** Ids for an object's parts (`${id}-${part}`, so scene-check reads them as one object), or none when id is not given. */
const named = (id, parts, pieces) => (id ? pieces.map((q, i) => ({ ...q, id: `${id}-${parts[i]}` })) : pieces);

/** A brass phonograph standing on y = base: cabinet, platter with a wax record, tone arm and horn. s scales it.
 *  id (optional): its parts are named id-cab, id-rec, id-arm, id-neck, id-horn. */
export function phonograph(p, { s = 1, shake = 0, tint, horn = true, id, ...o } = {}) {
  const x = p[0] + shake; const y = p[1]; const z = p[2]; const k = sh(o);
  return named(id, ['cab', 'rec', 'arm', 'neck', 'horn'], [
    { kind: 'slab', material: 'brass', channel: 2, pos: [x, y + 0.22 * s, z], size: [1.3 * s, 0.44 * s, 0.95 * s], g: 160, ...(tint ? { tint } : {}), ...k },
    { kind: 'disc', material: 'wax', channel: 2, tint: '#1a1414', pos: [x - 0.12 * s, y + 0.48 * s, z + 0.05 * s], radius: 0.42 * s, thick: 0.04 * s, rot: [-Math.PI / 2 + 0.38, 0, 0], g: 100, ...k },
    { kind: 'bar', material: 'brass', channel: 2, a: [x + 0.48 * s, y + 0.5 * s, z - 0.2 * s], b: [x + 0.02 * s, y + 0.56 * s, z + 0.25 * s], thick: 0.025 * s, g: 30, ...k },
    ...(horn ? [
      { kind: 'bar', material: 'brass', channel: 2, a: [x + 0.4 * s, y + 0.44 * s, z - 0.3 * s], b: [x + 0.55 * s, y + 1.1 * s, z - 0.3 * s], thick: 0.06 * s, g: 40, ...k },
      { kind: 'bowl', material: 'brass', channel: 2, pos: [x + 0.75 * s, y + 1.45 * s, z - 0.25 * s], radius: 0.55 * s, depth: 0.5 * s, rot: [0.5, 0, 0.75], g: 160, ...k },
    ] : []),
  ]);
}

/** A glass goblet with its foot on y = base: foot, stem, bowl and rim. id (optional): parts id-foot, id-stem, id-bowl. */
export function goblet(p, { s = 1, wide = 1, tall = 1, tint, id, ...o } = {}) {
  const [x, y, z] = p; const k = sh(o); const t = tint ? { tint } : {};
  const bowlY = y + (0.5 + 0.3 * tall) * s; const r = 0.4 * s * wide;
  return named(id, ['foot', 'stem', 'bowl'], [
    { kind: 'lens', material: 'glass', channel: 2, pos: [x, y + 0.03 * s, z], radius: 0.32 * s, thick: 0.05 * s, rot: [Math.PI / 2, 0, 0], g: 60, ...t, ...k },
    { kind: 'bar', material: 'glass', channel: 2, a: [x, y + 0.04 * s, z], b: [x, bowlY - 0.25 * s * tall, z], thick: 0.04 * s, g: 40, ...t, ...k },
    { kind: 'lens', material: 'glass', channel: 2, pos: [x, bowlY, z], radius: r, thick: 0.3 * s * tall, rot: [Math.PI / 2, 0, 0], g: 160, ...t, ...k },
  ]);
}
/** How far a goblet's foot dips below its base line as the kit samples its lens: stand a goblet at y + SEAT so it rests on y. */
export const SEAT = 0.025;

/** A table top (stone) with two legs; its top face at y. */
export const table = (y, { x = 0, w = 6, d = 1.6, tint = '#4a3a30' } = {}) => [
  { kind: 'slab', material: 'stone', channel: 1, tint, pos: [x, y - 0.1, 0], size: [w, 0.2, d], g: 260 },
  { kind: 'bar', material: 'stone', channel: 1, tint, a: [x - w / 2 + 0.3, y - 0.2, 0.4], b: [x - w / 2 + 0.3, -1.9, 0.4], thick: 0.09, g: 40 },
  { kind: 'bar', material: 'stone', channel: 1, tint, a: [x + w / 2 - 0.3, y - 0.2, 0.4], b: [x + w / 2 - 0.3, -1.9, 0.4], thick: 0.09, g: 40 },
];

/** Rings of sound spreading from c (light grains on arcs; gaps where the sound is muffled). */
export const ripples = (c, { r0 = 0.3, dr = 0.28, rings = 4, g = 360, mat = 'light', gaps = 0, from, to, arc = Math.PI * 0.7, dir = 0 } = {}) => ({
  kind: 'cloud', material: mat, body: false, g, k: 1.1, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}),
  points: (j, n) => {
    const ring = j % rings; let u = ((j * 0.618034) % 1);
    if (gaps) u = Math.floor(u * gaps * 2) % 2 ? u : (u + 0.5 / gaps) % 1; // only every other segment
    const a = dir - arc / 2 + u * arc; const r = r0 + ring * dr;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
  },
});

/** Shards fallen around c (grains of a material, on a floor at y). */
export const shards = (c, { mat = 'glass', g = 300, spread = 0.9, y = null, from, to, k = 1.0 } = {}) => ({
  kind: 'cloud', material: mat, body: false, g, k, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}),
  points: (j) => { const a = j * 2.39996; const r = spread * Math.sqrt((j * 0.618034) % 1); return [c[0] + r * Math.cos(a), (y ?? c[1]) + 0.04 * ((j * 0.7548) % 1), c[2] + r * Math.sin(a) * 0.5]; },
});
