// Critic round 2 scored these props 2 of 3 ("at a glance it could be something else"): star, lens,
// mirror, crown, gate, urn, wedge, mountain. Each is rebuilt here so that its silhouette and one
// telling detail name it: the lens bends three rays to a focus, the mirror throws one back, the
// gate is a stone arch with a hung door, the urn is a glass jar of counted balls.

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, shell, decal, roundRect, smoothProfile, TAU, count, level, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const prop = (family, build) => ({ family, build });
/** n directions spread evenly over a sphere (a Fibonacci spiral). */
const sphereDirs = (n) => Array.from({ length: n }, (_, i) => { const z = 1 - (2 * (i + 0.5)) / n; const r = Math.sqrt(1 - z * z); const a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), z]; });
/** A thin shaft of light from a to b. */
const ray = (a, b, w = 0.022) => { const d = b.map((c, i) => c - a[i]); return box(w, w, Math.hypot(...d), { over: 0 }).at(0, 0, 0).aim(d).at(...a); };

// ---------------------------------------------------------------- star

/** A star hangs in the air: a ball of fire bristling with spikes on every side, two long flares and a loop of flame. */
export const star = prop('space', () => {
  const C = [0, 0, 0.72];
  const R = 0.2;
  const core = sphere(R, { seg: 20, rows: 14 }).at(...C);
  const spikes = sphereDirs(18).map((d, i) => cylinder(0.05, i % 3 === 0 ? 0.26 : 0.15, { r2: 0, seg: 5 }).aim(d).at(C[0] + d[0] * R * 0.86, C[1] + d[1] * R * 0.86, C[2] + d[2] * R * 0.86));
  const flare = (a, len) => extrude([[-0.028, 0], [0, -len], [0.028, 0], [0, len]], 0.012, 0, { corner: 9 }).upright().rot(0, a, 0).at(C[0], C[1] + 0.006, C[2]);
  const loops = [[0.9, 0.5], [-2.2, -0.3]].map(([a, tilt]) => torus(0.09, 0.016, { arc: PI * 1.1, radial: 5, seg: 12 }).upright().rot(0, tilt, 0).at(R * 0.92 * Math.cos(a), -0.05, R * 0.92 * Math.sin(a)).at(...C));
  const grain = decal((pen) => { for (const [x, y, r] of [[-0.06, 0.05, 0.035], [0.07, -0.02, 0.028], [0.0, -0.09, 0.022]]) pen.ring(x, y, r, 8); }).upright().at(C[0], C[1] - R * 0.97, C[2]);
  return {
    parts: [with_(part('flares', 'wax', 'c', flare(0, 0.62), flare(PI / 2, 0.5)), { outline: 0.3 }), part('spikes', 'ember', null, ...spikes), part('core', 'ember', 'c', core), part('loops', 'cloth', 'a', ...loops), part('grain', 'ink', null, grain)],
    anchors: { centre: C, top: [0, 0, C[2] + 0.64] },
    sockets: { out: { at: [0, -0.24, C[2]], dir: [0, -1, 0] } },
    channels: {
      glow: (m, v) => { const k = clamp01(v); m.pose(['flares', 'spikes'], scaleAbout(C, 0.5 + 0.5 * k)); m.glow(['core', 'spikes', 'flares'], k * 0.3); },
      // heat: a cooler star is redder, a hotter one paler
      heat: (m, v) => { const k = clamp01(v); m.tint('core', k < 0.5 ? 'cloth' : 'wax', k < 0.5 ? 'a' : 'paper', Math.abs(k - 0.5) * 1.7); },
    },
    ranges: { glow: [0, 1, 0.9], heat: [0, 1, 0.5] },
    footprint: { w: 0.9, d: 0.6 }, eye: C,
  };
});

// ---------------------------------------------------------------- lens, mirror

const AXIS = 0.62;
const bench = (len) => [extrude(roundRect(len, 0.2, 0.02, 2), 0.035, 0.008), ...[-1, 1].map((s) => box(0.03, 0.26, 0.02).at(s * (len / 2 - 0.08), 0, 0))];

/** A thick glass lens in a brass ring on an optical bench; three parallel rays meet at its focus. */
export const lens = prop('space', () => {
  const C = [0, 0, AXIS];
  const profile = smoothProfile([[0, -0.085], [0.18, -0.07], [0.31, -0.03], [0.36, 0], [0.31, 0.03], [0.18, 0.07], [0, 0.085]], 2);
  const glass = lathe(profile, { seg: 28, smooth: true, rim: 9 }).alongX().at(...C);
  const hoop = torus(0.372, 0.024, { radial: 6, seg: 28 }).rot(0, PI / 2, 0).at(...C);
  const stem = [cylinder(0.024, AXIS - 0.4, { seg: 8 }).at(0, 0, 0.035), box(0.12, 0.16, 0.03).at(0, 0, 0.035)];
  const F = [0.62, 0, AXIS];
  const zs = [-0.2, 0, 0.2];
  const incoming = zs.map((dz) => ray([-0.72, 0, AXIS + dz], [0, 0, AXIS + dz]));
  const bent = zs.map((dz, i) => part(`bent${i}`, 'wax', 'c', ray([0, 0, AXIS + dz], F)));
  const moving = ['hoop', 'glass'];
  const set = (m) => {
    const w = m.values.w ?? 0.5;
    m.pose(moving, rotAbout(C, [0, 0, 1], m.values.a ?? 0).multiply(scaleAbout(C, 0.45 + 1.1 * w, 1, 1)));
    // a fatter lens bends more: the focus comes nearer
    const f = 1.5 - w;
    bent.forEach((q, i) => m.pose(q.id, scaleAbout([0, 0, AXIS + zs[i]], f, 1, 1)));
    m.pose('focus', shift(0.62 * (f - 1), 0, 0));
  };
  return {
    parts: [part('bench', 'wood', null, ...bench(1.5)), part('stem', 'iron', null, ...stem), part('hoop', 'brass', null, hoop), with_(part('rays', 'wax', 'c', ...incoming), { outline: 0.4 }), ...bent.map((q) => with_(q, { outline: 0.4 })), with_(part('focus', 'ember', 'c', sphere(0.04, { seg: 8, rows: 6 }).at(...F)), { outline: 0.6 }), part('glass', 'glass', null, glass)],
    anchors: { centre: C, focus: F, top: [0, 0, AXIS + 0.42], axis: [0.3, 0, AXIS] },
    sockets: { in: { at: [-0.72, 0, AXIS], dir: [-1, 0, 0] }, out: { at: [0.72, 0, AXIS], dir: [1, 0, 0] } },
    channels: { angle: (m, v) => { m.values.a = v; set(m); }, width: (m, v) => { m.values.w = clamp01(v); set(m); } },
    ranges: { angle: [-1.2, 1.2, 0], width: [0, 1, 0.5] },
    paths: { axis: [[-0.72, 0, AXIS], [0, 0, AXIS], F] },
    footprint: { w: 1.5, d: 0.8 }, eye: [-0.4, 0, AXIS],
  };
});

/** A square looking-glass in a wooden frame on a swivel; one ray comes in and is thrown back at twice the angle the glass is turned. */
export const mirror = prop('space', () => {
  const C = [-0.2, 0, AXIS];
  const S = 0.62;
  const rail = (z) => box(0.05, S + 0.06, 0.05).at(C[0] - 0.012, 0, C[2] + z - 0.025);
  const frame = [rail(S / 2), rail(-S / 2), ...[-1, 1].map((s) => box(0.05, 0.05, S).at(C[0] - 0.012, s * (S / 2 + 0.005), C[2] - S / 2))];
  const silver = box(0.016, S - 0.02, S - 0.02, { over: 0 }).at(C[0] + 0.012, 0, C[2] - S / 2 + 0.01);
  const back = box(0.02, S, S, { over: 0 }).at(C[0] - 0.02, 0, C[2] - S / 2);
  const glare = decal((pen) => pen.line([[-0.2, 0.02], [-0.04, 0.2]]).line([[-0.12, -0.1], [0.12, 0.16]]).line([[0.04, -0.2], [0.2, -0.04]])).rot(0, PI / 2, 0).at(C[0] + 0.022, C[1], C[2]);
  const yoke = [...[-1, 1].map((s) => box(0.04, 0.03, AXIS + 0.02).at(C[0] - 0.012, s * (S / 2 + 0.06), 0.035)), box(0.05, S + 0.18, 0.035).at(C[0] - 0.012, 0, 0.035), cylinder(0.13, 0.035, { seg: 14 }).at(C[0] - 0.012, 0, 0)];
  const E = [0.74, 0, AXIS];
  const hit = [C[0] + 0.022, 0, AXIS];
  const head = (at, dir) => cylinder(0.04, 0.1, { r2: 0, seg: 6 }).aim(dir).at(...at);
  const turning = ['frame', 'silver', 'back', 'glare'];
  return {
    parts: [part('yoke', 'iron', null, ...yoke), part('back', 'wood', null, back), part('frame', 'wood', null, ...frame), part('silver', 'steel', null, silver), part('glare', 'paper', null, glare),
      with_(part('in', 'wax', 'c', ray(E, hit), head([0.42, 0, AXIS], [-1, 0, 0])), { outline: 0.4 }), with_(part('out', 'cloth', 'a', ray(hit, E), head([0.4, 0, AXIS], [1, 0, 0])), { outline: 0.4 })],
    anchors: { centre: C, top: [C[0], 0, AXIS + S / 2 + 0.08], face: hit },
    sockets: { in: { at: E, dir: [1, 0, 0] } },
    // angle: the glass turns on its swivel; the ray leaves at twice that angle
    channels: { angle: (m, v) => { m.pose(turning, rotAbout([C[0], 0, 0], [0, 0, 1], v)); m.pose('out', rotAbout(hit, [0, 0, 1], 2 * v)); } },
    ranges: { angle: [-0.7, 0.7, -0.3] },
    paths: { ray: [E, hit] },
    footprint: { w: 1.1, d: 0.9 }, eye: [0.3, 0, AXIS],
  };
});

// ---------------------------------------------------------------- crown

/** A royal crown on its cushion: jewelled band, eight fleurons, four arches meeting under an orb and cross, a velvet cap inside. */
export const crown = prop('history', () => {
  const Z = 0.2;
  const R = 0.25;
  const cushion = sphere(0.4, { seg: 18, rows: 9, squash: [1, 0.9, 0.36] }).at(0, 0, 0.14);
  const tassels = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.03, 0.09, { r2: 0.012, seg: 6 }).at(sx * 0.33, sy * 0.3, 0.02));
  const band = lathe([[R - 0.02, 0], [R, 0.01], [R, 0.1], [R - 0.02, 0.11], [R - 0.02, 0]], { seg: 28 }).at(0, 0, Z);
  const ermine = lathe([[R - 0.01, -0.035], [R + 0.022, -0.02], [R + 0.022, 0.005], [R - 0.01, 0.012]], { seg: 28 }).at(0, 0, Z);
  const spots = Array.from({ length: 12 }, (_, i) => { const a = (TAU * i) / 12; return [[(R + 0.024) * Math.cos(a), (R + 0.024) * Math.sin(a), Z - 0.022], [(R + 0.024) * Math.cos(a + 0.05), (R + 0.024) * Math.sin(a + 0.05), Z - 0.002]]; });
  const fur = part('ermine', 'paper', null, ermine);
  fur.strokes.push(...spots);
  const fleurons = Array.from({ length: 8 }, (_, i) => {
    const a = (TAU * i) / 8;
    const h = i % 2 ? 0.1 : 0.16;
    return [cylinder(0.045, h, { r2: 0.008, seg: 6 }).at(R * Math.cos(a), R * Math.sin(a), Z + 0.105), sphere(0.022, { seg: 6, rows: 4, bare: true }).at(R * Math.cos(a), R * Math.sin(a), Z + 0.115 + h)];
  }).flat();
  const cap = sphere(R - 0.03, { seg: 16, rows: 10, squash: [1, 1, 0.8] }).at(0, 0, Z + 0.14);
  const arches = [0, PI / 2].map((a) => torus(R - 0.01, 0.018, { arc: PI, radial: 5, seg: 16 }).upright().scale(1, 1, 0.92).rot(0, 0, a).at(0, 0, Z + 0.1));
  const orb = [sphere(0.045, { seg: 10, rows: 8 }).at(0, 0, Z + 0.37), box(0.016, 0.016, 0.1, { over: 0 }).at(0, 0, Z + 0.4), box(0.07, 0.016, 0.016, { over: 0 }).at(0, 0, Z + 0.455)];
  const jewels = Array.from({ length: 8 }, (_, i) => { const a = (TAU * (i + 0.5)) / 8; return part(`jewel${i}`, 'cloth', ['a', 'd', 'e'][i % 3], sphere(0.03, { seg: 6, rows: 5, bare: i > 0 }).at((R + 0.004) * Math.cos(a), (R + 0.004) * Math.sin(a), Z + 0.055)); });
  const gold = ['band', 'arches', 'orb'];
  return {
    parts: [part('cushion', 'cloth', 'd', cushion), part('tassels', 'brass', null, ...tassels), part('cap', 'cloth', 'a', cap), fur, part('band', 'brass', null, band, ...fleurons), part('arches', 'brass', null, ...arches), part('orb', 'brass', null, ...orb), ...jewels.map((j) => with_(j, { outline: 0.5 }))],
    anchors: { top: [0, 0, Z + 0.5], front: [0, -R - 0.02, Z + 0.06] },
    sockets: { on: { at: [0, 0, Z + 0.1], dir: [0, 0, 1] } },
    channels: { glow: (m, v) => { m.glow([...gold, ...m.ids('jewel')], clamp01(v) * 0.6); m.tint(gold, 'wax', 'c', clamp01(v) * 0.5); } },
    ranges: { glow: [0, 1, 0] },
    footprint: { w: 0.82, d: 0.74 }, eye: [0, -0.3, Z + 0.2],
  };
});

// ---------------------------------------------------------------- gate

/** A gateway: two stone piers and a round arch of cut stones, with a banded plank door hung on the left pier. */
export const gate = prop('argument', () => {
  const [W, H, T] = [0.7, 0.86, 0.26];
  const piers = [-1, 1].flatMap((s) => [box(0.24, T, H).at(s * (W / 2 + 0.12), 0, 0.03), box(0.28, T + 0.04, 0.05).at(s * (W / 2 + 0.12), 0, H + 0.03)]);
  const [Ri, Ro] = [W / 2, W / 2 + 0.2];
  const arc = (r, n, back) => Array.from({ length: n + 1 }, (_, i) => { const a = back ? PI - (PI * i) / n : (PI * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; });
  const arch = extrude([...arc(Ro, 14), ...arc(Ri, 14, false).reverse()], T, 0, { corner: 9 }).upright().at(0, T / 2, H + 0.08);
  const joints = Array.from({ length: 6 }, (_, i) => { const a = (PI * (i + 0.5)) / 6; return [[Ri * Math.cos(a), -T / 2 - 0.002, H + 0.08 + Ri * Math.sin(a)], [Ro * Math.cos(a), -T / 2 - 0.002, H + 0.08 + Ro * Math.sin(a)]]; });
  const courses = [-1, 1].flatMap((s) => [0.24, 0.45, 0.66].map((z) => [[s * (W / 2), -T / 2 - 0.002, z], [s * (W / 2 + 0.24), -T / 2 - 0.002, z]]));
  const stone = part('arch', 'stone', 'c', arch, box(0.12, T + 0.03, 0.2).at(0, 0, H + 0.08 + Ri - 0.01));
  stone.strokes.push(...joints);
  const pier = part('piers', 'stone', null, ...piers);
  pier.strokes.push(...courses);
  const hinge = [-W / 2, 0, 0];
  const dh = H + 0.02;
  const planks = Array.from({ length: 5 }, (_, i) => box(W / 5 - 0.008, 0.04, dh).at(-W / 2 + (W / 5) * (i + 0.5), 0, 0.04));
  const top = extrude(arc(Ri - 0.01, 12), 0.04, 0, { corner: 9 }).upright().at(0, 0.02, 0.04 + dh);
  const bands = [0.22, 0.7].map((z) => box(W - 0.06, 0.012, 0.045, { over: 0 }).at(-0.02, -0.026, z));
  const pull = torus(0.04, 0.01, { radial: 5, seg: 12 }).upright().at(W / 2 - 0.12, -0.034, 0.48);
  const sill = [box(W + 0.9, T + 0.3, 0.03), box(W + 0.1, 0.16, 0.03).at(0, -T / 2 - 0.08, 0.0)];
  const swing = ['door', 'iron'];
  return {
    parts: [part('sill', 'stone', null, ...sill), pier, stone, part('door', 'wood', null, ...planks, top), part('iron', 'iron', null, ...bands, pull)],
    anchors: { hinge: [-W / 2, 0, H / 2], latch: [W / 2 - 0.12, -0.06, 0.48], top: [0, 0, H + Ro + 0.12], keystone: [0, -T / 2, H + 0.08 + Ri] },
    sockets: { through: { at: [0, 0.3, 0.03], dir: [0, 1, 0] } },
    // angle: 0 is shut, 1 stands wide open toward the reader
    channels: { angle: (m, v) => m.pose(swing, rotAbout(hinge, [0, 0, 1], -clamp01(v) * 1.5)) },
    ranges: { angle: [0, 1, 0.4] },
    footprint: { w: W + 0.9, d: 0.7 }, eye: [0, -0.5, 0.5],
  };
});

// ---------------------------------------------------------------- urn

/** A glass jar of counted balls on a turned foot, its brass lid laid beside it: what is drawn from is seen. */
export const urn = prop('argument', (p, rng) => {
  const profile = smoothProfile([[0, 0.1], [0.2, 0.1], [0.3, 0.22], [0.33, 0.42], [0.28, 0.62], [0.17, 0.74], [0.16, 0.82], [0.19, 0.86]], 2);
  const jar = lathe(profile, { seg: 28, smooth: true, rim: 9 });
  const foot = lathe([[0, 0], [0.2, 0], [0.22, 0.03], [0.14, 0.07], [0.2, 0.1], [0, 0.1]], { seg: 20 });
  const lid = [lathe([[0, 0], [0.2, 0], [0.21, 0.02], [0.12, 0.05], [0.03, 0.06], [0.03, 0.09], [0.05, 0.11], [0, 0.125]], { seg: 16 }).rot(0, 0.5, 0).at(0.5, -0.12, 0.1)];
  const N = 12;
  const balls = Array.from({ length: N }, (_, i) => {
    const layer = Math.floor(i / 5);
    const k = i % 5;
    const [r, n] = layer === 0 ? [0.15, 5] : layer === 1 ? [0.17, 5] : [0.08, 2];
    const a = (TAU * k) / n + layer * 0.6 + rng.range(-0.15, 0.15);
    return part(`ball${i}`, 'cloth', (i * 7) % 3 === 0 ? 'a' : 'd', sphere(0.062, { seg: 9, rows: 6, bare: i > 1 }).at(r * Math.cos(a), r * Math.sin(a), 0.17 + layer * 0.105));
  });
  const grain = lathe([[0, 0.105], [0.19, 0.105], [0.29, 0.22], [0.31, 0.42], [0.26, 0.6], [0, 0.6]], { seg: 20, rim: 9 });
  const drawn = part('drawn', 'cloth', 'a', sphere(0.062, { seg: 9, rows: 6 }).at(0.42, -0.34, 0.062));
  return {
    parts: [part('foot', 'wood', null, foot), part('lid', 'brass', null, ...lid), part('fill', 'wax', p.tone ?? 'c', grain), ...balls.map((b) => with_(b, { outline: 0.7 })), with_(drawn, { outline: 0.7 }), part('jar', 'glass', null, jar)],
    anchors: { mouth: [0, 0, 0.86], inside: [0, -0.1, 0.4], top: [0, 0, 0.9], drawn: [0.42, -0.34, 0.13] },
    sockets: { in: { at: [0, 0, 0.92], dir: [0, 0, 1] } },
    channels: { count: count('ball'), level: level('fill', 0.105, 0.001) },
    ranges: { count: [0, N, 8], level: [0, 1, 0] },
    footprint: { w: 1.0, d: 0.8 }, eye: [0, -0.2, 0.45],
  };
});

// ---------------------------------------------------------------- wedge

/** A splitting wedge driven into a log by a maul: the two halves stand apart as far as it has gone in. */
export const wedge = prop('argument', () => {
  const Z = 0.04;
  const [R, LEN] = [0.24, 0.5];
  const base = extrude(roundRect(1.1, 0.7, 0.03), Z, 0.01);
  const arcPts = (s) => Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (PI * i) / 8; return [s * R * Math.cos(a), R * Math.sin(a)]; });
  const halfLog = (s) => extrude(s > 0 ? arcPts(1) : arcPts(-1).reverse(), LEN, 0, { corner: 9 }).upright().at(s * 0.02, LEN / 2, Z + R);
  const rings = (s) => [0.08, 0.15, 0.2].map((r) => Array.from({ length: 8 }, (_, i) => { const a = -PI / 2 + (PI * i) / 7; return [s * (0.02 + r * Math.cos(a)), -LEN / 2 - 0.002, Z + R + r * Math.sin(a)]; }));
  const bark = (s) => [-0.15, 0, 0.15].map((y) => [[s * (0.02 + R * 0.98), y, Z + R - 0.06], [s * (0.02 + R * 0.98), y + 0.07, Z + R + 0.05]]);
  const logs = [-1, 1].map((s) => { const q = part(s < 0 ? 'logL' : 'logR', 'wood', null, halfLog(s)); q.strokes.push(...rings(s), ...bark(s)); return q; });
  const TOP = Z + 2 * R;
  const iron = extrude([[-0.07, 0.34], [0.07, 0.34], [0, 0]], 0.18, 0).upright().at(0, 0.09 - 0.1, TOP - 0.2);
  const cap = box(0.16, 0.2, 0.035).at(0, -0.1, TOP + 0.14);
  const handle = tube([[0.0, -0.1, TOP + 0.36], [0.3, -0.1, TOP + 0.46], [0.62, -0.1, TOP + 0.5]], 0.022, { radial: 6, seg: 6 });
  const maulHead = box(0.14, 0.14, 0.2).at(0, -0.1, TOP + 0.26);
  const chips = [[-0.34, -0.3, 0.3], [0.36, -0.26, -0.5], [0.1, -0.33, 1.1]].map(([x, y, a]) => box(0.09, 0.03, 0.012).rot(0, 0, a).at(x, y, Z));
  const tool = ['wedge', 'head'];
  const set = (m) => {
    const [w, a] = [m.values.w ?? 0.5, m.values.a ?? 0.5];
    m.pose('logL', shift(-0.17 * w, 0, 0)); m.pose('logR', shift(0.17 * w, 0, 0));
    m.pose(tool, shift(0, 0, -0.18 * w).multiply(scaleAbout([0, 0, TOP - 0.2], 0.5 + a, 1, 1)));
    // the maul has just struck when the log is wide open, and is raised when it is whole
    m.pose(['maul', 'haft'], shift(0, 0, -0.18 * w + 0.22 * (1 - w)).multiply(rotAbout([0, -0.1, TOP + 0.36], [0, 1, 0], -0.5 * (1 - w))));
  };
  return {
    parts: [part('base', 'stone', null, base), part('chips', 'wood', 'c', ...chips), ...logs, part('wedge', 'steel', null, iron), part('head', 'iron', null, cap), part('maul', 'iron', null, maulHead), part('haft', 'wood', 'c', handle)],
    anchors: { edge: [0, -0.1, TOP - 0.2], head: [0, -0.1, TOP + 0.2], top: [0, 0, TOP + 0.5] },
    sockets: { strike: { at: [0, -0.1, TOP + 0.2], dir: [0, 0, 1] } },
    // width: how far the two halves stand apart. angle: how blunt the wedge is
    channels: { width: (m, v) => { m.values.w = clamp01(v); set(m); }, angle: (m, v) => { m.values.a = clamp01(v); set(m); } },
    ranges: { width: [0, 1, 0.5], angle: [0, 1, 0.5] },
    footprint: { w: 1.1, d: 0.7 }, eye: [0, -0.4, Z + 0.3],
  };
});

// ---------------------------------------------------------------- mountain

/** A massif: a main peak with a shoulder and a spur, a snow cap that ends in a ragged line, contour lines and firs at its foot. */
export const mountain = prop('organisms', (_, rng) => {
  const [W, D, H] = [2.0, 1.6, 1.25];
  const ph = [rng.range(0, 6), rng.range(0, 6), rng.range(0, 6)];
  const peaks = [[0.52, 0.56, 1, 0.42], [0.27, 0.42, 0.74, 0.3], [0.76, 0.42, 0.56, 0.27], [0.56, 0.78, 0.36, 0.26]];
  const f = (u, v) => {
    const edge = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2);
    let z = 0;
    for (const [pu, pv, h, r] of peaks) z = Math.max(z, h * Math.max(0, 1 - Math.hypot(u - pu, v - pv) / r) ** 1.15);
    const a = Math.atan2(v - 0.5, u - 0.5);
    return H * Math.min(z, edge * 3) * (1 + 0.09 * Math.sin(a * 7 + ph[0]) + 0.06 * Math.sin(u * 23 + ph[1]) * Math.sin(v * 19 + ph[2]));
  };
  const rock = shell(f, { w: W, d: D, res: 20, round: true, base: 0, crease: 24 });
  const LINE = 0.62 * H;
  const ragged = (u, v) => LINE * (1 + 0.1 * Math.sin(u * 31 + ph[0]) + 0.08 * Math.sin(v * 27 + ph[1]));
  const snow = shell((u, v) => { const z = f(u, v); return z > ragged(u, v) ? z + 0.012 : Math.max(0.001, z - 0.05); }, { w: W, d: D, res: 20, round: true, crease: 24 });
  snow.strokes = [];
  // a contour: for each bearing, the radius at which the ground is at that height
  const contour = (h) => {
    const line = [];
    for (let i = 0; i <= 40; i += 1) {
      const a = (TAU * i) / 40;
      let [lo, hi] = [0, 0.5];
      if (f(0.5, 0.5) < h) return [];
      for (let k = 0; k < 14; k += 1) { const mid = (lo + hi) / 2; if (f(0.5 + mid * Math.cos(a), 0.5 + mid * Math.sin(a)) > h) lo = mid; else hi = mid; }
      line.push([lo * Math.cos(a) * W, lo * Math.sin(a) * D, h + 0.004]);
    }
    return [line];
  };
  const stone = part('rock', 'stone', null, rock);
  stone.strokes.push(...contour(0.2 * H), ...contour(0.42 * H));
  const firs = Array.from({ length: 9 }, (_, i) => {
    const a = PI + 0.5 + i * 0.36 + rng.range(-0.1, 0.1);
    const r = 0.44 + rng.range(-0.02, 0.03);
    const [x, y] = [r * Math.cos(a) * W, r * Math.sin(a) * D];
    const z = f(0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a));
    const k = rng.range(0.8, 1.2);
    return [cylinder(0.05 * k, 0.12 * k, { r2: 0, seg: 6 }).at(x, y, z + 0.03 * k), cylinder(0.035 * k, 0.09 * k, { r2: 0, seg: 6 }).at(x, y, z + 0.1 * k), cylinder(0.012, 0.04, { seg: 4 }).at(x, y, z)];
  }).flat();
  const all = ['rock', 'snow', 'firs'];
  return {
    parts: [stone, with_(part('snow', 'paper', null, snow), { outline: 0 }), with_(part('firs', 'leaf', 'e', ...firs), { outline: 0.5 })],
    anchors: { peak: [0.04, 0.1, f(0.52, 0.56)], foot: [-W / 2, 0, 0], top: [0, 0, f(0.52, 0.56)], shoulder: [-0.46, -0.13, f(0.27, 0.42)] },
    sockets: { peak: { at: [0.04, 0.1, f(0.52, 0.56)], dir: [0, 0, 1] } },
    channels: { height: (m, v) => m.pose(all, scaleAbout([0, 0, 0], 1, 1, 0.3 + 0.7 * clamp01(v))) },
    ranges: { height: [0, 1, 1] },
    footprint: { w: W, d: D }, eye: [0, -0.6, 0.5],
  };
});
