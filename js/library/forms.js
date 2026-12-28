/**
 * The grains of the Memorialium (docs/rebuild/cinema/02-MATTER.md): where every grain of the room stands before it gathers
 * and once it has, made of its material (js/core/cinema/materials.js). Solid things mark their grains with a body channel
 * so the grains fade as the body appears; granular stuff (the sand under an emblem, starlight, the dust in the shaft)
 * stays grains. Forms are built once and are deterministic (a hash, never Math.random).
 *
 *   scatterForm(n, salt, k?) · tierForm(n, tier) · roomForm(n) (stage ch 1, table ch 2, dome ch 3) · skyForm(n) · dustForm(n)
 *   mementoForm(n, memento, pose) (plinth and jar ch 1, emblem ch 2, sand stays grains) · worldOf(local, pose)
 *   streamForm(form, n, salt) (a memento's grains multiplied for the stream of a move: each copy a little scattered and dimmer)
 */
import { blankForm, stamp, markBody, MATERIALS } from '../core/cinema/materials.js';
import { GEO, TIERS, AISLES, radiusOf, ledgeY, angleOf, TABLE, DOME, OCULUS, heptagram } from '../core/library/theatre.js';
import { strand, jarProfile, PLINTH, JAR, EMBLEM_Y } from '../core/library/emblem.js';
import { emblemGrains } from '../core/library/emblems.js';

export const hash = (i, salt = 0) => { let x = Math.imul((i + 1) ^ (salt * 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
export const colourOf = (name) => rgb(MATERIALS[name].color);

/** A writer that lays grains one by one into a form. */
function writer(f) {
  let i = 0;
  return {
    get i() { return i; },
    /** motion: the material whose motion the grain acts out, when it differs from the one it looks like. */
    put(p, mat, k = 1, motion = mat) {
      if (i >= f.pos.length / 3) return;
      const c = colourOf(mat); const b = k * (0.7 + 0.5 * hash(i, 91));
      f.pos.set(p, i * 3); f.col.set([c[0] * b, c[1] * b, c[2] * b], i * 3); stamp(f, i, 1, motion); i += 1;
    },
  };
}
const polar = (r, a, y) => [r * Math.sin(a), y, -r * Math.cos(a)];

/** Grains scattered through the dark round the theatre, as they drift before they gather. */
export function scatterForm(n, salt = 1, k = 0.5) {
  const f = blankForm(n); const w = writer(f);
  for (let j = 0; j < n; j += 1) {
    const a = hash(j, salt) * Math.PI * 2; const r = 4 + 22 * Math.sqrt(hash(j, salt + 1)); const y = -2 + 20 * hash(j, salt + 2);
    w.put([r * Math.sin(a), y, -3 + r * Math.cos(a) * 0.8], hash(j, salt + 3) < 0.7 ? 'sand' : 'starlight', k * (0.5 + hash(j, salt + 4)));
  }
  return f;
}

export function tierForm(n, tier) {
  const f = blankForm(n); const w = writer(f);
  const r = radiusOf(tier); const y = ledgeY(tier); const E = GEO.edge; const share = (k) => Math.floor(n * k);
  // the ledge's lip, the riser's foot and the wall's line: three arcs of stone
  for (let j = 0; j < share(0.42); j += 1) {
    const which = j % 3; const a = -E + 2 * E * hash(j, 11 + tier);
    const rr = which === 0 ? r - GEO.front : which === 1 ? r + GEO.back : r - GEO.front;
    const yy = which === 0 ? y : which === 1 ? y + GEO.nicheH + 0.1 : (tier === 0 ? -0.3 : ledgeY(tier - 1)) + (y - (tier === 0 ? -0.3 : ledgeY(tier - 1))) * hash(j, 12);
    w.put(polar(rr, a, yy), 'stone', 0.9);
  }
  // each niche's arch, in brass
  const per = Math.floor((n - w.i) / AISLES);
  for (let aisle = 0; aisle < AISLES; aisle += 1) {
    const a0 = angleOf(aisle); const rr = r + GEO.back - 0.04; const half = GEO.nicheW / 2; const spring = GEO.nicheH - half;
    for (let j = 0; j < per; j += 1) {
      const u = hash(j, 13 + aisle + tier * 7); let x; let yy;
      if (u < 0.5) { const t = (u / 0.5) * Math.PI; x = half * Math.cos(t); yy = spring + half * Math.sin(t); } else { x = u < 0.75 ? -half : half; yy = spring * hash(j, 14); }
      const p = polar(rr, a0, y + yy); const tx = [Math.cos(a0), 0, Math.sin(a0)];
      w.put([p[0] + tx[0] * x, p[1], p[2] + tx[2] * x], 'brass', 1.2);
    }
  }
  while (w.i < n) w.put(polar(r, -E + 2 * E * hash(w.i, 15), y), 'stone', 0.4);
  markBody(f, 0, n, 1);
  return f;
}

export function roomForm(n) {
  const f = blankForm(n); const w = writer(f); const a1 = Math.floor(n * 0.3); const a2 = Math.floor(n * 0.45);
  // the stage: its rim and the gold heptagram inlaid in it
  for (let j = 0; j < a1; j += 1) {
    if (j % 2) { const a = hash(j, 21) * Math.PI * 2; w.put([GEO.stageR * Math.sin(a), 0, -GEO.stageR * Math.cos(a)], 'stone', 0.5); }
    else { const k = Math.floor(hash(j, 22) * 7); const u = hash(j, 23); const s = star(k, u); w.put([s[0], 0.01, s[1]], 'gold', 0.7); }
  }
  markBody(f, 0, w.i, 1);
  // the table
  const t0 = w.i; const [sx, , sz] = TABLE.size;
  for (let j = t0; j < a2; j += 1) {
    const e = hash(j, 24); const side = Math.floor(hash(j, 25) * 4);
    const x = side < 2 ? (e - 0.5) * sx : (side === 2 ? -0.5 : 0.5) * sx; const z = side < 2 ? (side === 0 ? -0.5 : 0.5) * sz : (e - 0.5) * sz;
    w.put([TABLE.pos[0] + x, TABLE.pos[1] + 0.06, TABLE.pos[2] + z], 'root', 0.7);
  }
  markBody(f, t0, w.i - t0, 2);
  // the dome's ribs
  const d0 = w.i; const { centre: c, radius: R, springs, meridians } = DOME;
  const low = Math.asin((springs - c[1]) / R); const top = Math.asin(Math.sqrt(R * R - OCULUS.radius ** 2) / R);
  while (w.i < n) {
    const j = w.i; const along = hash(j, 26);
    let lat; let lon;
    if (j % 3) { lon = (Math.floor(hash(j, 27) * meridians) / meridians) * Math.PI * 2; lat = low + (top - low) * along; }
    else { lat = low + (top - low) * Math.floor(hash(j, 28) * 6) / 5; lon = along * Math.PI * 2; }
    w.put([c[0] + R * Math.cos(lat) * Math.sin(lon), c[1] + R * Math.sin(lat), c[2] - R * Math.cos(lat) * Math.cos(lon)], 'brass', 1.3);
  }
  markBody(f, d0, n - d0, 3);
  return f;
}

/** A point on the heptagram {7/2} inlaid in the stage (js/library/inlay.js draws the same star): edge k, fraction u. */
export function star(k, u, R = GEO.stageR * 0.84 * 0.83 - 0.08) {
  const h = heptagram(R, 2); const [i, j] = h.edges[k % 7]; const a = h.points[i]; const b = h.points[j];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

/** The night beyond the dome: starlight on a far sphere, above the horizon. */
export function skyForm(n) {
  const f = blankForm(n); const w = writer(f);
  for (let j = 0; j < n; j += 1) {
    // far enough that a ring of eight wings still stands well inside it (docs/rebuild/library/00-DESIGN.md, Wings)
    const z = 0.08 + 0.92 * hash(j, 31); const a = hash(j, 32) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const R = 190;
    const bright = hash(j, 33) ** 6;
    w.put([R * q * Math.sin(a), R * z - 4, -R * q * Math.cos(a)], hash(j, 34) < 0.8 ? 'starlight' : 'light', 0.25 + 1.6 * bright);
  }
  return f;
}

/** Dust in the shaft: a column in the shaft's own frame (y from the floor up to the oculus, unit radius), drifting as pollen. */
export function dustForm(n) {
  const f = blankForm(n); const w = writer(f);
  for (let j = 0; j < n; j += 1) {
    const a = hash(j, 41) * Math.PI * 2; const r = Math.sqrt(hash(j, 42)); const y = hash(j, 43);
    w.put([r * Math.cos(a), y, r * Math.sin(a)], j % 4 ? 'pollen' : 'starlight', 0.35 + 0.5 * hash(j, 44));
  }
  return f;
}

/** A memento's grains in its own frame (y up from the ledge; front +z), then placed by a pose. */
function localMemento(n, m) {
  const f = blankForm(n); const w = writer(f);
  const prof = jarProfile(10); const nb = Math.floor(n * 0.5);
  // plinth and jar outline (body channel 1)
  for (let j = 0; j < nb; j += 1) {
    const a = hash(j, 51) * Math.PI * 2;
    if (j % 3 === 0) { const y = PLINTH.h * hash(j, 52); w.put([PLINTH.r * Math.cos(a), y, PLINTH.r * Math.sin(a)], 'stone', 0.6, 'starlight'); }
    else { const k = Math.floor(hash(j, 53) * (prof.length - 1)); const [r, y] = prof[k]; w.put([r * Math.cos(a), PLINTH.h + y, r * Math.sin(a)], 'glass', 0.45, 'starlight'); }
  }
  markBody(f, 0, w.i, 1);
  const e0 = w.i;
  if (m.emblem.kind === 'braid') {
    const strands = [0, 1, 2].map((s) => strand(m.emblem, s, 160));
    const ne = Math.floor(n * 0.35);
    for (let j = 0; j < ne; j += 1) { const s = j % 3; const p = strands[s][Math.floor(hash(j, 54) * 160)]; w.put(p, m.emblem.strands[s], 0.9, 'starlight'); }
    markBody(f, e0, w.i - e0, 2);
    // the sand the loop floats over: it stays grains
    while (w.i < n) { const a = hash(w.i, 55) * Math.PI * 2; const r = JAR.r * 0.85 * Math.sqrt(hash(w.i, 56)); w.put([r * Math.cos(a), PLINTH.h + 0.012 + 0.03 * (1 - r / JAR.r) * hash(w.i, 57), r * Math.sin(a)], 'sand', 0.8, 'starlight'); }
  } else if (m.emblem.kind !== 'empty') {
    for (const { p, material } of emblemGrains(m.emblem.kind, Math.floor(n * 0.42), (i, k) => hash(i, 160 + k))) w.put([p[0], EMBLEM_Y + p[1], p[2]], material, 0.9, 'starlight');
    markBody(f, e0, w.i - e0, 2);
    // what it stands on stays grains
    while (w.i < n) { const a = hash(w.i, 55) * Math.PI * 2; const r = JAR.r * 0.88 * Math.sqrt(hash(w.i, 56)); w.put([r * Math.cos(a), PLINTH.h + 0.008 + 0.01 * hash(w.i, 57), r * Math.sin(a)], m.emblem.ground ?? 'sand', 0.8, 'starlight'); }
  } else {
    // an empty jar holds only a few motes of starlight, waiting
    while (w.i < n) { const a = hash(w.i, 58) * Math.PI * 2; const r = JAR.r * 0.6 * Math.sqrt(hash(w.i, 59)); w.put([r * Math.cos(a), EMBLEM_Y + (hash(w.i, 60) - 0.5) * 0.22, r * Math.sin(a)], 'starlight', 0.35, 'starlight'); }
  }
  return f;
}

/** A local form placed by a pose { pos, yaw, scale } (a new form; the local one is cached and never changed). */
export function worldOf(local, pose) {
  const out = { ...local, pos: new Float32Array(local.pos.length) };
  const c = Math.cos(pose.yaw); const s = Math.sin(pose.yaw); const k = pose.scale;
  for (let i = 0; i < local.pos.length; i += 3) {
    const x = local.pos[i] * k; const y = local.pos[i + 1] * k; const z = local.pos[i + 2] * k;
    out.pos[i] = pose.pos[0] + c * x + s * z; out.pos[i + 1] = pose.pos[1] + y; out.pos[i + 2] = pose.pos[2] - s * x + c * z;
  }
  return out;
}

const locals = new Map();
export function mementoForm(n, m, pose) {
  const key = `${m.emblem.kind}:${n}`;
  if (!locals.has(key)) locals.set(key, localMemento(n, m));
  return worldOf(locals.get(key), pose);
}

export const TIER_COUNT = TIERS;

/**
 * The stream of a move: the memento's own grains copied until there are n of them, each copy scattered a hand's breadth
 * round the original and a little dimmer, so a thick ribbon of the jar's matter flows along the arc and lands in its shape.
 * Bodies are dropped: the stream is all grains.
 */
export function streamForm(form, n, salt = 7) {
  const m = form.pos.length / 3; const out = blankForm(n);
  for (let i = 0; i < n; i += 1) {
    const j = i % m; const copy = Math.floor(i / m); const spread = copy === 0 ? 0.012 : 0.05 + 0.03 * copy;
    for (let k = 0; k < 3; k += 1) out.pos[i * 3 + k] = form.pos[j * 3 + k] + (hash(i, salt + k) - 0.5) * 2 * spread;
    const dim = copy === 0 ? 1 : 0.8 / copy;
    for (let k = 0; k < 3; k += 1) out.col[i * 3 + k] = form.col[j * 3 + k] * dim;
    if (form.mat) out.mat.set(form.mat.subarray(j * 4, j * 4 + 4), i * 4);
    if (form.shape && out.shape) out.shape[i] = form.shape[j];
    if (form.glint && out.glint) out.glint[i] = form.glint[j];
  }
  return out;
}
