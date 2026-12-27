/**
 * Built objects (pure): the things a film shows again and again, made the way the real thing is made, from parts that touch.
 * Use one of these before inventing a shape; add one here when a film needs a thing twice. Method: docs/MAKING-OBJECTS.md.
 *
 *   A prop returns { pieces, at }: pieces for a kit layout (js/cinema/dive-kit.js), and `at`, the named points other things
 *   hang from or stand on. The numbers that carry the idea (an angle, a level, a position) come in from the computed model.
 *   Every prop takes { floorY, channel, ...times }, where times are the kit's { from, to, alpha }.
 *
 *   balance(id, { pivot, arm, tilt, load: [left, right], slider? }) -> at { left, right, pivot }   a beam balance or steelyard
 *   bell(id, { top, height, swing, frame? }) -> at { lip, top }          a cast bell with headstock and clapper
 *   lantern(id, { foot, height, level? }) -> at { flame, top }           an oil lamp: foot, bowl, burner, glass chimney
 *   column(id, { foot, height, radius }) -> at { top }                   base, shaft with a little swelling, capital
 *   jar(id, { foot, height, radius, level, liquid }) -> at { surface }   a glass jar holding a level of liquid
 *   hourglass(id, { foot, height, done }) -> at { neck }                 done 0..1 of the sand has run; its volume is conserved
 *   board(id, { pos, size, tilt? }) -> at { face }                       a writing slate in a wooden frame on an easel's legs
 *   funnel(id, { foot, height, radius, spout, spoutH, wall }) -> at { mouth, spout }   a glass funnel: a cone over a spout
 *   divingBell(id, { foot, height, radius, wall }) -> at { top, rim }    a glass diving bell, open below, closed and domed above
 */
const { cos, sin, hypot, PI } = Math;
const V = (a, b) => a.map((x, i) => x + b[i]);

/** A turned part: profile is [[radius, height], ...] from the foot up (js/cinema/bodies.js kind lathe). */
const turned = (id, material, pos, profile, more = {}) => ({ id, kind: 'lathe', material, pos, profile, ...more });

/** A chain of n links from a to b, each turned a quarter from the last, as a real chain hangs. Drawn as one body. */
export function chain(id, a, b, { link = 0.07, thick = 0.009, material = 'brass', ...more } = {}) {
  const d = b.map((x, i) => x - a[i]); const L = hypot(...d) || 1e-6; const n = Math.max(2, Math.round(L / (link * 1.45)));
  return { id, kind: 'chain', material, a, b, links: n, thick, g: 16, ...more };
}

export function balance(id, { pivot, arm = 1.4, tilt = 0, floorY = -1.9, drop = 0.62, pan = 0.34, slider = null, ticks = 0, material = 'brass', ...t }) {
  const [px, py, pz] = pivot; const h = py - floorY; const s = arm / 1.4;
  const on = (u, lift = 0) => [px + u * arm * cos(tilt) - lift * sin(tilt), py + u * arm * sin(tilt) + lift * cos(tilt), pz];
  const left = on(slider === null ? -1 : -slider); const right = on(1); const m = { channel: 1, material, ...t };
  const hang = (side, end) => {
    const rim = V(end, [0, -drop * s, 0]); const r = pan * s;
    return [
      { id: `${id}-hook${side}`, kind: 'ring', pos: V(end, [0, -0.045 * s, 0]), radius: 0.045 * s, thick: 0.011 * s, g: 8, ...m },
      ...[0, 1, 2].map((k) => { const a = PI / 2 + (k * 2 * PI) / 3; return chain(`${id}-ch${side}${k}`, V(end, [0, -0.085 * s, 0]), V(rim, [r * 0.97 * cos(a), 0, r * 0.97 * sin(a)]), { link: 0.055 * s, thick: 0.0075 * s, ...m }); }),
      // a pan with a real wall: down the inside, over a rolled lip, down the outside to a small foot
      turned(`${id}-pan${side}`, material, V(rim, [0, -0.07 * s, 0]), [[0, 0.016], [r * 0.6, 0.022], [r * 0.88, 0.045], [r, 0.07], [r * 1.035, 0.08], [r * 1.04, 0.066], [r * 0.9, 0.022], [r * 0.6, 0], [0, -0.004]].map(([a, b]) => [a, b * s]), { ...m, channel: 2, g: 60 }),
    ];
  };
  const w = 0.05 * s;
  return {
    at: { left: V(left, [0, -(drop + 0.05) * s, 0]), right: V(right, [0, -(drop + 0.05) * s, 0]), pivot, // the floor of each pan
      ends: [left, right] },
    pieces: [
      // the stand: a stepped foot, a turned pillar, a fork whose V holds the knife edge
      turned(`${id}-stand`, material, [px, floorY, pz], [[0, 0], [0.46 * s, 0], [0.46 * s, 0.05], [0.4 * s, 0.08], [0.38 * s, 0.13], [0.17 * s, 0.17], [0.08 * s, 0.24], [0.115 * s, 0.31], [0.07 * s, 0.37], [0.055 * s, h * 0.45], [0.05 * s, h - 0.36 * s], [0.085 * s, h - 0.31 * s], [0.085 * s, h - 0.27 * s], [0.045 * s, h - 0.22 * s], [0.045 * s, h - 0.14 * s], [0, h - 0.14 * s]], { ...m, g: 170 }),
      { id: `${id}-fork`, kind: 'extrude', pos: [px, py, pz], outline: [[-0.12, 0.05], [-0.075, 0.05], [-0.012, -0.035], [0.012, -0.035], [0.075, 0.05], [0.12, 0.05], [0.07, -0.12], [0.04, -0.16], [-0.04, -0.16], [-0.07, -0.12]].map(([a, b]) => [a * s, b * s]), depth: 0.17 * s, bevel: 0.008 * s, g: 24, ...m },
      { id: `${id}-knife`, kind: 'extrude', material: 'iron', pos: pivot, rot: [0, 0, tilt], outline: [[0, -0.034 * s], [0.045 * s, 0.035 * s], [-0.045 * s, 0.035 * s]], depth: 0.24 * s, bevel: 0.002, g: 10, channel: 1, ...t },
      // the beam: deep at the middle where it bends most, slim at the ends, pierced to be light
      { id: `${id}-beam`, kind: 'extrude', pos: pivot, rot: [0, 0, tilt], depth: w, bevel: 0.01 * s, g: 80, ...m,
        outline: [[-arm, -0.02 * s], [-arm * 0.5, -0.03 * s], [0, 0.0], [arm * 0.5, -0.03 * s], [arm, -0.02 * s], [arm + 0.035 * s, 0.012 * s], [arm, 0.035 * s], [arm * 0.5, 0.085 * s], [arm * 0.14, 0.15 * s], [0, 0.17 * s], [-arm * 0.14, 0.15 * s], [-arm * 0.5, 0.085 * s], [-arm, 0.035 * s], [-arm - 0.035 * s, 0.012 * s]],
        holes: slider === null && !ticks ? [-1, 1].map((k) => [[k * arm * 0.12, 0.035 * s], [k * arm * 0.44, 0.0], [k * arm * 0.44, 0.045 * s], [k * arm * 0.13, 0.11 * s]]) : [] },
      // the pointer hangs with the beam in front of the pillar and says how far from level it is
      { id: `${id}-needle`, kind: 'bar', material: 'iron', channel: 1, a: V(on(0), [0, 0, 0.11 * s]), b: V(on(0, -0.62 * s), [0, 0, 0.11 * s]), thick: 0.009 * s, g: 10, ...t },
      { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [px, py, pz], b: [px, py, pz + 0.13 * s], thick: 0.02 * s, g: 6, ...t },
      ...(ticks ? [{ id: `${id}-ticks`, kind: 'tubes', material: 'iron', channel: 1, straight: true, thick: 0.006 * s, g: 20, paths: Array.from({ length: ticks + 1 }, (_, i) => { const u = -i / ticks; const y0 = 0.0; const y1 = 0.05 * s + (i % 5 ? 0 : 0.045 * s); return [V(on(u, y0), [0, 0, w * 0.5 + 0.014 * s]), V(on(u, y1), [0, 0, w * 0.5 + 0.014 * s])]; }), ...t }] : []),
      ...(slider === null ? [] : [{ id: `${id}-rider`, kind: 'extrude', pos: left, rot: [0, 0, tilt], outline: [[-0.055, -0.05], [0.055, -0.05], [0.055, 0.12], [0.03, 0.15], [-0.03, 0.15], [-0.055, 0.12]].map(([a, b]) => [a * s, b * s]), depth: 0.13 * s, bevel: 0.01 * s, g: 14, ...m }]),
      ...hang('L', left), ...hang('R', right),
    ],
  };
}

export function bell(id, { top, height = 0.6, swing = 0, floorY = -1.9, frame = true, material = 'brass', ...t }) {
  const h = height; const r = h * 0.52; const m = { channel: 2, material, ...t }; const rot = [0, 0, swing];
  const down = (u, x = 0) => [top[0] + u * sin(swing) + x * cos(swing), top[1] - u * cos(swing) + x * sin(swing), top[2]];
  // the profile from lip to crown: a thick sound bow, a flaring waist, a round shoulder; then back down the inside
  const out = [[0.94, 0], [1, 0.03], [0.985, 0.09], [0.86, 0.2], [0.7, 0.4], [0.6, 0.62], [0.55, 0.8], [0.44, 0.91], [0.2, 0.965], [0, 0.97]];
  const inner = [[0, 0.9], [0.36, 0.85], [0.47, 0.76], [0.52, 0.6], [0.62, 0.38], [0.78, 0.18], [0.88, 0.07], [0.94, 0]];
  const swingIn = -swing * 1.6; const c0 = down(h * 0.18); const cl = [c0[0] + h * 0.84 * sin(swing + swingIn * 0.25), c0[1] - h * 0.84 * cos(swing + swingIn * 0.25), top[2]];
  const y = top[1] + 0.06 * h; const half = r * 1.75; const w = 0.055 * h + 0.02; const wood = { material: 'wood', channel: 1, ...t };
  return {
    at: { lip: down(h * 1.12), top, frameTop: y },
    pieces: [
      turned(`${id}-body`, material, down(h * 1.1), [...out, ...inner].map(([a, b]) => [a * r, b * h]), { rot, ...m, g: 130 }),
      { id: `${id}-crown`, kind: 'ring', pos: down(h * 0.08), rot: [0, PI / 2, 0], radius: h * 0.07, thick: h * 0.022, g: 10, ...m },
      { id: `${id}-clap`, kind: 'bar', material: 'iron', channel: 2, a: c0, b: cl, thick: h * 0.018, g: 8, ...t },
      { id: `${id}-ball`, kind: 'spheres', material: 'brass', channel: 2, points: [cl], radius: h * 0.075, g: 14, ...t },
      ...(frame ? [
        { id: `${id}-head`, kind: 'slab', pos: [top[0], y, top[2]], size: [half * 2 + w * 3, w * 2.2, w * 2.4], g: 40, ...wood },
        ...[-1, 1].flatMap((k) => [
          { id: `${id}-post${k < 0 ? "L" : "R"}`, kind: 'slab', pos: [top[0] + k * half, (y + floorY) / 2, top[2]], size: [w * 2, y - floorY, w * 2], g: 40, ...wood },
          { id: `${id}-foot${k < 0 ? "L" : "R"}`, kind: 'slab', pos: [top[0] + k * half, floorY + w, top[2]], size: [w * 2.2, w * 2, half * 1.1], g: 24, ...wood },
          { id: `${id}-brace${k < 0 ? "L" : "R"}`, kind: 'bar', a: [top[0] + k * half, y - half * 0.5, top[2]], b: [top[0] + k * half * 0.5, y, top[2]], thick: w * 0.6, g: 12, ...wood },
        ])] : []),
    ],
  };
}

export function lantern(id, { foot, height = 1, level = 0.6, floorY, ...t }) {
  const h = height; const m = { channel: 1, ...t }; const base = floorY === undefined ? foot : [foot[0], floorY, foot[2]];
  return {
    at: { flame: V(base, [0, h * 0.56, 0]), top: V(base, [0, h, 0]) },
    pieces: [
      turned(`${id}-foot`, 'brass', base, [[0, 0], [0.24, 0], [0.24, 0.025], [0.19, 0.05], [0.06, 0.09], [0.045, 0.14], [0.075, 0.17], [0, 0.17]].map((p) => p.map((x) => x * h)), { ...m, g: 60 }),
      turned(`${id}-oil`, 'glass', V(base, [0, h * 0.165, 0]), [[0, 0], [0.08, 0.005], [0.18, 0.06], [0.2, 0.12], [0.16, 0.19], [0.07, 0.225], [0.07, 0.24]].map((p) => p.map((x) => x * h)), { ...m, channel: 2, tint: level > 0 ? '#c98a2c' : undefined, g: 60 }),
      turned(`${id}-burner`, 'brass', V(base, [0, h * 0.4, 0]), [[0, 0], [0.085, 0], [0.095, 0.02], [0.095, 0.05], [0.13, 0.065], [0.13, 0.08], [0.03, 0.1], [0.03, 0.13], [0, 0.13]].map((p) => p.map((x) => x * h)), { ...m, g: 40 }),
      { id: `${id}-knob`, kind: 'bar', material: 'brass', a: V(base, [0.09 * h, h * 0.43, 0]), b: V(base, [0.19 * h, h * 0.43, 0]), thick: 0.012 * h, g: 6, ...m },
      turned(`${id}-glass`, 'glass', V(base, [0, h * 0.47, 0]), [[0.1, 0], [0.105, 0.05], [0.15, 0.14], [0.14, 0.24], [0.09, 0.36], [0.075, 0.53], [0.07, 0.53], [0.085, 0.36], [0.134, 0.24], [0.144, 0.14], [0.1, 0.05], [0.095, 0]].map((p) => p.map((x) => x * h)), { ...m, channel: 3, g: 60 }),
    ],
  };
}

export function column(id, { foot, height = 2, radius = 0.2, material = 'stone', ...t }) {
  const r = radius; const H = height; const m = { channel: 1, ...t };
  return { at: { top: V(foot, [0, H, 0]) }, pieces: [
    { id: `${id}-plinth`, kind: 'slab', material, pos: V(foot, [0, r * 0.2, 0]), size: [r * 2.9, r * 0.4, r * 2.9], g: 40, ...m },
    turned(`${id}-shaft`, material, V(foot, [0, r * 0.4, 0]), [[0, 0], [1.32 * r, 0], [1.38 * r, 0.12 * r], [1.3 * r, 0.24 * r], [1.12 * r, 0.34 * r], [1.2 * r, 0.46 * r], [r, 0.6 * r], [r * 0.985, H * 0.33], [r * 0.93, H * 0.6], [r * 0.84, H - 1.5 * r], [r * 0.92, H - 1.42 * r], [r * 0.84, H - 1.32 * r], [r * 1.22, H - 0.86 * r], [r * 1.22, H - 0.8 * r], [0, H - 0.8 * r]], { ...m, g: 140 }),
    { id: `${id}-abacus`, kind: 'slab', material, pos: V(foot, [0, H - 0.2 * r, 0]), size: [r * 2.7, r * 0.4, r * 2.7], g: 30, ...m },
  ] };
}

export function jar(id, { foot, height = 1.2, radius = 0.34, level = 0.5, liquid = 'water', tint, ...t }) {
  const r = radius; const h = height; const k = Math.max(0, Math.min(1, level)); const m = { channel: 2, ...t }; const top = h * 0.05 + k * h * 0.8;
  return { at: { surface: V(foot, [0, top, 0]), rim: V(foot, [0, h, 0]) }, pieces: [
    turned(`${id}-glass`, 'glass', foot, [[0, 0], [r * 0.92, 0], [r, 0.04 * h], [r, 0.84 * h], [r * 0.9, 0.92 * h], [r * 0.9, 0.96 * h], [r * 0.97, 0.98 * h], [r * 0.97, h], [r * 0.84, h], [r * 0.84, 0.92 * h], [r * 0.94, 0.84 * h], [r * 0.94, 0.06 * h], [0, 0.04 * h]], { tint: '#7d95a0', ...m, g: 90 }), // dull glass, so the level of the liquid is what one sees
    ...(k > 0 ? [turned(`${id}-fill`, liquid === 'mercury' ? 'iron' : 'glass', V(foot, [0, h * 0.05, 0]), [[0, 0], [r * 0.92, 0], [r * 0.92, k * h * 0.8], [0, k * h * 0.8]], { ...m, channel: 3, tint: tint ?? (liquid === 'mercury' ? '#c9d2dc' : '#7ccaff'), g: 90 })] : []),
  ] };
}

/** The legs stand behind the slate all the way down, so they never cross what is written on it. */
export function board(id, { pos, size = [2.6, 1.2], floorY = null, ...t }) {
  const [w, h] = size; const f = 0.06; const m = { channel: 1, ...t }; const [x, y, z] = pos;
  const rail = (n, p, s) => ({ id: `${id}-${n}`, kind: 'slab', material: 'wood', pos: p, size: s, g: 18, ...m });
  return { at: { face: [x, y, z + 0.04] }, pieces: [
    { id: `${id}-slate`, kind: 'slab', material: 'stone', tint: '#23272e', pos: [x, y, z], size: [w, h, 0.04], g: 60, ...m },
    rail('t', [x, y + h / 2 + f / 2, z], [w + f * 2, f, 0.09]), rail('b', [x, y - h / 2 - f / 2, z], [w + f * 2, f, 0.09]),
    rail('l', [x - w / 2 - f / 2, y, z], [f, h, 0.09]), rail('r', [x + w / 2 + f / 2, y, z], [f, h, 0.09]),
    ...(floorY === null ? [] : [-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? "L" : "R"}`, kind: 'bar', material: 'wood', a: [x + k * w * 0.36, y + h / 2, z - 0.06], b: [x + k * w * 0.46, floorY, z - 0.2], thick: 0.035, g: 16, ...m }))),
  ] };
}

/** done: 0..1 of the sand has run. The glass is one turned wall; the two heaps keep the sand's volume between them. */
export function hourglass(id, { foot, height = 1.2, done = 0.5, tint = '#e2b877', wood = 'wood', ...t }) {
  const h = height; const r = h * 0.24; const m = { channel: 2, ...t }; const k = Math.max(0, Math.min(1, done)); const w = { material: wood, channel: 1, ...t };
  const y0 = h * 0.07; const mid = h * 0.5; const bulb = mid - y0; const lvl = (v) => Math.cbrt(v); // a cone's height goes as the cube root of its volume
  const top = lvl(1 - k) * 0.8; const low = lvl(k) * 0.62;
  return { at: { neck: V(foot, [0, mid, 0]), top: V(foot, [0, h, 0]) }, pieces: [
    turned(`${id}-base`, wood, foot, [[0, 0], [r * 1.3, 0], [r * 1.36, h * 0.02], [r * 1.3, h * 0.045], [r * 1.1, h * 0.06], [0, h * 0.07]], { ...w, g: 40 }),
    turned(`${id}-cap`, wood, V(foot, [0, h * 0.93, 0]), [[0, 0], [r * 1.1, h * 0.01], [r * 1.3, h * 0.025], [r * 1.36, h * 0.05], [r * 1.3, h * 0.07], [0, h * 0.07]], { ...w, g: 40 }),
    ...[0, 1, 2].map((i) => { const a = 0.6 + (i * 2 * PI) / 3; const x = r * 1.18 * cos(a); const z = r * 1.18 * sin(a); return turned(`${id}-post${'ABC'[i]}`, wood, V(foot, [x, h * 0.05, z]), [[0, 0], [0.05, 0], [0.05, 0.05], [0.028, 0.09], [0.04, 0.22], [0.03, 0.45], [0.04, 0.68], [0.028, 0.81], [0.05, 0.85], [0.05, 0.9], [0, 0.9]].map(([b, c]) => [b * r * 1.1, c * h]), { ...w, g: 14 }); }),
    turned(`${id}-glass`, 'glass', V(foot, [0, y0, 0]), [[r * 0.6, 0], [r * 0.93, bulb * 0.1], [r, bulb * 0.34], [r * 0.82, bulb * 0.62], [r * 0.36, bulb * 0.86], [r * 0.07, bulb], [r * 0.36, bulb * 1.14], [r * 0.82, bulb * 1.38], [r, bulb * 1.66], [r * 0.93, bulb * 1.9], [r * 0.6, bulb * 2]], { ...m, g: 110 }),
    ...(k > 0.002 ? [turned(`${id}-low`, 'earth', V(foot, [0, y0, 0]), [[0, 0], [r * 0.6, 0.004], [r * 0.88 * Math.min(1, low * 1.6), bulb * 0.1], [r * 0.5 * low, bulb * 0.55 * low], [0, bulb * low]], { ...m, channel: 3, tint, g: 60 })] : []),
    ...(k < 0.998 ? [turned(`${id}-high`, 'earth', V(foot, [0, mid + bulb * 0.02, 0]), [[0, 0], [r * 0.34 * Math.min(1, top * 1.3), bulb * 0.17 * Math.min(1, top * 1.3)], [r * 0.8 * top, bulb * 0.5 * top], [r * 0.9 * top, bulb * 0.72 * top], [0, bulb * 0.64 * top]], { ...m, channel: 3, tint, g: 60 })] : []),
    ...(k > 0.002 && k < 0.998 ? [{ id: `${id}-stream`, kind: 'bar', material: 'earth', channel: 3, tint, a: V(foot, [0, mid, 0]), b: V(foot, [0, y0 + bulb * low, 0]), thick: r * 0.022, g: 10, ...t }] : []),
  ] };
}

/** A glass funnel, the foot of its spout at foot: a thin wall that runs up the spout, out along the cone to the mouth and back down inside. */
export function funnel(id, { foot, height = 1.3, radius = 0.8, spout = 0.1, spoutH = 0.35, wall = 0.025, ...t }) {
  const H = height; const R = radius; const r = spout; const s = Math.min(spoutH, H * 0.8); const w = wall;
  return { at: { mouth: V(foot, [0, H, 0]), spout: foot }, pieces: [
    turned(`${id}-glass`, 'glass', foot, [[r, 0], [r, s], [R, H], [R - w, H], [r - w, s], [r - w, 0]], { channel: 2, g: 90, ...t }),
  ] };
}

/** A glass diving bell standing on its open rim at foot: straight sides, a shoulder, a dome closed at the top. */
export function divingBell(id, { foot, height = 1.2, radius = 0.7, wall = 0.03, ...t }) {
  const H = height; const R = radius; const w = wall;
  const profile = [[R, 0], [R, H * 0.55], [R * 0.8, H * 0.85], [R * 0.35, H * 0.98], [0, H], [0, H - w], [R * 0.35 - w, H * 0.98 - w], [R * 0.8 - w, H * 0.85 - w], [R - w, H * 0.55], [R - w, 0]];
  return { at: { top: V(foot, [0, H, 0]), rim: foot }, pieces: [turned(`${id}-glass`, 'glass', foot, profile, { channel: 2, g: 120, ...t })] };
}

export const PROPS = Object.freeze({ balance, bell, lantern, column, jar, board, hourglass, funnel, divingBell });
