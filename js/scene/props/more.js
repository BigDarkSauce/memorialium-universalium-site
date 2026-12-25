// Second slice of the library (research note 18, B.3): twenty-five more of the registry's props.
// (star, lens, mirror, crown, gate, urn, wedge and mountain were rebuilt in round3.js.)
// Each drives exactly the channels js/core/scene/registry.js lists for it (speed is kept by makeProp).

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, torus, ribbon, shell, decal, roundRect, oval, smoothProfile, TAU, glow, heat, level, turn, count, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const inkOnly = (id, lines) => ({ id, solid: decal(() => {}).geometry, strokes: lines, silhouette: false, material: 'ink', tone: null });
const prop = (family, build) => ({ family, build });

// ---------------------------------------------------------------- vessels

export const flask = prop('vessels', (p) => {
  const glass = lathe(smoothProfile([[0, 0], [0.3, 0], [0.33, 0.04], [0.2, 0.36], [0.09, 0.62], [0.085, 0.86], [0.105, 0.9]], 2), { seg: 28, smooth: true, rim: 9 });
  const liquid = lathe([[0, 0.02], [0.3, 0.02], [0.305, 0.05], [0.19, 0.34], [0.1, 0.56], [0, 0.56]], { seg: 24 });
  const cork = lathe([[0, 0.86], [0.075, 0.86], [0.085, 0.95], [0, 0.95]], { seg: 12 });
  return {
    parts: [part('liquid', 'water', p.tone ?? null, liquid), part('cork', 'wood', null, cork), part('glass', 'glass', null, glass)],
    anchors: { mouth: [0, 0, 0.9], surface: [0, 0, 0.3], top: [0, 0, 0.9] },
    sockets: { in: { at: [0, 0, 0.95], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { level: level('liquid', 0.02), heat: heat(['liquid']), glow: (m, v) => m.glow('liquid', clamp01(v) * 0.7) },
    ranges: { level: [0, 1, p.fill ?? 0.6], heat: [0, 1, 0], glow: [0, 1, 0] },
    footprint: { w: 0.68, d: 0.68 }, eye: [0, 0, 0.3],
  };
});

export const funnel = prop('vessels', (p) => {
  const cone = lathe([[0.035, 0.16], [0.035, 0.5], [0.3, 0.84], [0.315, 0.86]], { seg: 24, rim: 9 });
  const content = lathe([[0, 0.5], [0.03, 0.5], [0.27, 0.81], [0, 0.81]], { seg: 20 });
  const stand = [extrude(roundRect(0.5, 0.36, 0.03), 0.04, 0.01).at(0.08, 0, 0), cylinder(0.016, 0.95, { seg: 8 }).at(0.28, 0, 0.04), torus(0.2, 0.014, { radial: 5, seg: 22 }).at(0, 0, 0.7), cylinder(0.012, 0.1, { seg: 6 }).alongX().at(0.19, 0, 0.7)];
  const drop = lathe(smoothProfile([[0, 0], [0.025, 0.02], [0.027, 0.045], [0.01, 0.08], [0, 0.1]], 2), { seg: 8, rim: 9, crease: 70 }).at(0, 0, 0.04);
  return {
    parts: [part('stand', 'iron', null, ...stand), part('content', 'water', p.tone ?? null, content), part('drop', 'water', p.tone ?? null, drop), part('cone', 'glass', null, cone)],
    anchors: { mouth: [0, 0, 0.86], spout: [0, 0, 0.16], top: [0, 0, 0.99] },
    sockets: { in: { at: [0, 0, 0.9], dir: [0, 0, 1] }, out: { at: [0, 0, 0.12], dir: [0, 0, -1] } },
    channels: { level: (m, v) => { m.pose('content', scaleAbout([0, 0, 0.5], 0.3 + 0.7 * clamp01(v), 0.3 + 0.7 * clamp01(v), Math.max(0.03, clamp01(v)))); m.show('drop', v > 0.05); } },
    ranges: { level: [0, 1, 0.7] },
    paths: { run: [[0, 0, 0.84], [0, 0, 0.5], [0, 0, 0.05]] },
    footprint: { w: 0.66, d: 0.64 }, eye: [0, 0, 0.6],
  };
});

export const testTube = prop('vessels', (p) => {
  const glass = lathe(smoothProfile([[0, 0.1], [0.05, 0.11], [0.074, 0.16], [0.074, 0.9], [0.09, 0.92]], 2), { seg: 16, smooth: true, rim: 9 });
  const liquid = lathe([[0, 0.115], [0.045, 0.125], [0.068, 0.17], [0.068, 0.82], [0, 0.82]], { seg: 14 });
  const rack = [box(0.5, 0.24, 0.05), ...[-1, 1].map((s) => box(0.04, 0.2, 0.62).at(s * 0.22, 0, 0.05)), extrude(roundRect(0.48, 0.2, 0.02), 0.03, 0, { holes: [oval(0.08, 0.08, 12)] }).at(0, 0, 0.6)];
  return {
    parts: [part('rack', 'wood', null, ...rack), part('liquid', 'water', p.tone ?? null, liquid), part('glass', 'glass', null, glass)],
    anchors: { mouth: [0, 0, 0.92], surface: [0, 0, 0.5], top: [0, 0, 0.92] },
    sockets: { in: { at: [0, 0, 0.96], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { level: level('liquid', 0.115), heat: heat(['liquid']) },
    ranges: { level: [0, 1, p.fill ?? 0.55], heat: [0, 1, 0] },
    footprint: { w: 0.52, d: 0.26 }, eye: [0, 0, 0.5],
  };
});

// ---------------------------------------------------------------- mechanics, heat

export const incline = prop('mechanics', (p) => {
  const [L, H, D] = [1.7, 0.55, 0.5];
  const ramp = extrude([[-L / 2, 0], [L / 2, 0], [L / 2, H]], D, 0).upright().at(0, D / 2, 0.04);
  const base = box(L + 0.12, D + 0.1, 0.04);
  const block = [box(0.34, 0.26, 0.16).at(0, 0, 0.05), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.055, 0.04, { seg: 10 }).alongY().at(sx * 0.11, sy * 0.15 - 0.02, 0.055))];
  const B0 = [0, 0, 0.04 + H / 2];
  const a0 = Math.atan2(H, L);
  const tilt = (m, v) => {
    const k = 0.25 + 1.2 * clamp01(v);
    m.pose('ramp', scaleAbout([0, 0, 0.04], 1, 1, k));
    m.pose('block', shift(0, 0, 0.04 + (H * k) / 2).multiply(rotAbout([0, 0, 0], [0, -1, 0], Math.atan2(H * k, L))));
  };
  const arc = Array.from({ length: 9 }, (_, i) => { const a = (a0 * i) / 8; return [-L / 2 + 0.36 * Math.cos(a), -D / 2 - 0.004, 0.04 + 0.36 * Math.sin(a)]; });
  return {
    parts: [part('base', 'iron', null, base), part('ramp', 'wood', null, ramp), part('block', 'cloth', p.tone ?? 'a', ...block), inkOnly('arc', [arc])],
    anchors: { toe: [-L / 2, 0, 0.04], crest: [L / 2, 0, 0.5], block: [0, 0, B0[2] + 0.2], top: [0.4, 0, 0.62] },
    sockets: { on: { at: [0, 0, B0[2] + 0.1], dir: [0, 0, 1] } },
    channels: { angle: tilt },
    ranges: { angle: [0, 1, 0.62] },
    paths: { slope: [[L / 2, 0, 0.5], [-L / 2, 0, 0.06]] },
    footprint: { w: L + 0.12, d: D + 0.1 }, eye: [0, -0.2, 0.4],
  };
});

export const boiler = prop('heat', (p) => {
  const body = lathe(smoothProfile([[0, 0.05], [0.3, 0.05], [0.36, 0.14], [0.37, 0.3], [0.3, 0.48], [0.16, 0.58], [0.13, 0.6], [0, 0.6]], 2), { seg: 28, smooth: true, rim: 9 });
  const foot = lathe([[0, 0], [0.31, 0], [0.33, 0.03], [0.31, 0.06], [0, 0.06]], { seg: 24 });
  const lid = lathe(smoothProfile([[0.14, 0.6], [0.13, 0.63], [0.06, 0.66], [0.03, 0.7], [0.045, 0.74], [0, 0.75]], 2), { seg: 14, rim: 9, crease: 60 });
  const spout = tube([[0.3, 0, 0.3], [0.45, 0, 0.42], [0.52, 0, 0.6]], 0.05, { radial: 8, seg: 8, taper: (t) => 1 - 0.45 * t });
  const handle = torus(0.2, 0.022, { arc: PI, radial: 6, seg: 16 }).upright().at(0, 0, 0.6);
  const sight = cylinder(0.022, 0.34, { seg: 8 }).at(-0.2, -0.305, 0.12);
  const column = cylinder(0.014, 0.33, { seg: 6 }).at(-0.2, -0.305, 0.125);
  return {
    parts: [part('foot', 'iron', null, foot), part('body', 'steel', p.tone ?? null, body, spout), part('lid', 'brass', null, lid), part('handle', 'ink', null, handle), part('column', 'water', null, column), part('sight', 'glass', null, sight)],
    anchors: { spout: [0.52, 0, 0.62], lid: [0, 0, 0.75], top: [0, 0, 0.82] },
    sockets: { under: { at: [0, 0, 0], dir: [0, 0, -1] }, out: { at: [0.52, 0, 0.62], dir: [0.5, 0, 0.87].map((c) => c / Math.hypot(0.5, 0.87)) } },
    channels: { level: level('column', 0.125), heat: heat(['body']), glow: glow(['foot'], 'ember', null, 0.8) },
    ranges: { level: [0, 1, 0.6], heat: [0, 1, 0], glow: [0, 1, 0] },
    footprint: { w: 0.9, d: 0.76 }, eye: [0, -0.2, 0.35],
  };
});

// ---------------------------------------------------------------- matter

export const lattice = prop('matter', () => {
  const G = 0.3;
  const at = (i, j, k) => [(i - 1) * G, (j - 1) * G, 0.14 + k * G];
  const atoms = [];
  const bonds = [];
  for (let k = 0; k < 3; k += 1) for (let j = 0; j < 3; j += 1) for (let i = 0; i < 3; i += 1) {
    const n = atoms.length;
    atoms.push(with_(part(`atom${n}`, 'cloth', (i + j + k) % 2 ? 'd' : 'a', sphere((i + j + k) % 2 ? 0.075 : 0.1, { seg: 9, rows: 6, bare: n > 2 }).at(...at(i, j, k))), { outline: 0.7 }));
    if (i < 2) bonds.push(tube([at(i, j, k), at(i + 1, j, k)], 0.014, { radial: 4, caps: false }));
    if (j < 2) bonds.push(tube([at(i, j, k), at(i, j + 1, k)], 0.014, { radial: 4, caps: false }));
    if (k < 2) bonds.push(tube([at(i, j, k), at(i, j, k + 1)], 0.014, { radial: 4, caps: false }));
  }
  return {
    parts: [with_(part('bonds', 'stone', null, ...bonds), { outline: 0.4 }), ...atoms],
    anchors: { centre: [0, 0, 0.44], corner: [-G, -G, 0.74], top: [0, 0, 0.86] },
    sockets: { face: { at: [G + 0.1, 0, 0.44], dir: [1, 0, 0] } },
    channels: { heat: heat('atom*'), count: count('atom') },
    ranges: { heat: [0, 1, 0], count: [0, 27, 27] },
    footprint: { w: 0.82, d: 0.82 }, eye: [0, -0.3, 0.44],
  };
});

export const magnet = prop('matter', () => {
  const Z = 0.3;
  const half = (s, x) => extrude(roundRect(0.46, 0.2, 0.02, 2), 0.2, 0.012).at(x, 0, Z);
  const letters = decal((pen) => pen.text('N', -0.23, 0, 0.1).text('S', 0.23, 0, 0.1)).at(0, 0, Z + 0.2);
  const stand = [lathe([[0, 0], [0.2, 0], [0.21, 0.02], [0.08, 0.05], [0.03, 0.08], [0.03, Z - 0.01], [0, Z]], { seg: 16 })];
  const field = [0.3, 0.46, 0.62].flatMap((r) => [-1, 1].map((s) => Array.from({ length: 13 }, (_, i) => { const a = (PI * i) / 12; return [0.46 * Math.cos(a) * (0.6 + r), s * r * Math.sin(a), Z + 0.1]; })));
  const C = [0, 0, Z];
  return {
    parts: [part('stand', 'brass', null, ...stand), part('north', 'cloth', 'a', half(-1, -0.23)), part('south', 'steel', null, half(1, 0.23)), part('letters', 'paper', null, letters), inkOnly('field', field)],
    anchors: { north: [-0.46, 0, Z + 0.1], south: [0.46, 0, Z + 0.1], top: [0, 0, Z + 0.22] },
    sockets: { north: { at: [-0.48, 0, Z + 0.1], dir: [-1, 0, 0] }, south: { at: [0.48, 0, Z + 0.1], dir: [1, 0, 0] } },
    channels: {
      // glow: the strength of the field, drawn as lines that open out
      glow: (m, v) => { const k = clamp01(v); m.pose('field', scaleAbout([0, 0, Z + 0.1], k > 0.05 ? 0.55 + 0.45 * k : 0)); m.glow('north', k * 0.4); m.values.g = k; },
      angle: (m, v) => m.pose(['north', 'south', 'letters'], rotAbout(C, [0, 0, 1], v)),
    },
    ranges: { glow: [0, 1, 0.7], angle: [-PI, PI, 0] },
    footprint: { w: 1.0, d: 0.6 }, eye: [0, -0.2, Z + 0.1],
  };
});

// ---------------------------------------------------------------- life, organisms, earth

export const nucleus = prop('life', (p) => {
  const R = 0.34;
  const arc = (r, n = 11) => Array.from({ length: n }, (_, i) => { const a = -PI / 2 + (PI * i) / (n - 1); return [r * Math.cos(a), r * Math.sin(a)]; });
  const envelope = lathe([...arc(R), ...arc(R - 0.035).reverse(), arc(R)[0]], { cut: 2.2, seg: 32, smooth: true, rim: 9 }).at(0, 0, R);
  const sap = lathe([...arc(R - 0.04, 9).slice(0, 5), [0, 0]], { seg: 24, smooth: true, rim: 1.2 }).at(0, 0, R);
  const nucleolus = sphere(0.1, { seg: 12 }).at(0.08, -0.08, R + 0.06);
  const threads = [0, 1, 2].map((k) => tube(Array.from({ length: 8 }, (_, i) => [0.05 + 0.2 * Math.cos(i * 0.9 + k * 2), -0.05 - 0.16 * Math.abs(Math.sin(i * 0.8 + k)), R + 0.015 + 0.02 * k + 0.03 * Math.sin(i * 1.7)]), 0.014, { radial: 4, seg: 16 }));
  const pores = Array.from({ length: 9 }, (_, i) => { const [a, b] = [2.2 + i * 0.5, 0.5 + (i % 3) * 0.35]; return sphere(0.02, { seg: 5, rows: 4, bare: true }).at(R * 0.985 * Math.cos(a) * Math.cos(b), R * 0.985 * Math.sin(a) * Math.cos(b), R + R * 0.985 * Math.sin(b)); });
  // the rough reticulum folded round it, continuous with the envelope: what tells a nucleus from a ball
  const er = [0, 1, 2].map((k) => torus(R + 0.07 + 0.065 * k, 0.022, { arc: 2.3 - 0.3 * k, radial: 5, seg: 22 }).rot(0, 0, 1.9 + 0.12 * k).at(0, 0, R * 0.55 + 0.03 * k));
  const ribo = Array.from({ length: 10 }, (_, i) => { const a2 = 2.0 + i * 0.22; const rr = R + 0.07 + 0.065 * (i % 3); return sphere(0.016, { seg: 5, rows: 4, bare: true }).at(rr * Math.cos(a2), rr * Math.sin(a2), R * 0.55 + 0.03 * (i % 3) + 0.03); });
  return {
    parts: [part('er', 'cloth', 'b', ...er), with_(part('ribosomes', 'ink', null, ...ribo), { outline: 0 }), part('sap', 'paper', 'd', sap), part('threads', 'cloth', 'a', ...threads), part('nucleolus', 'cloth', 'a', nucleolus), with_(part('pores', 'paper', null, ...pores), { outline: 0 }), part('envelope', 'cloth', p.tone ?? 'd', envelope)],
    anchors: { nucleolus: [0.08, -0.08, R + 0.16], top: [0, 0, 2 * R], inside: [0.15, -0.15, R] },
    sockets: { pore: { at: [-R, 0, R], dir: [-1, 0, 0] } },
    channels: { glow: glow(['nucleolus', 'threads'], 'ember', 'c', 0.6) },
    ranges: { glow: [0, 1, 0] },
    footprint: { w: 0.96, d: 0.96 }, eye: [0.1, -0.1, R],
  };
});

export const bacterium = prop('organisms', (p, rng) => {
  const one = (i, x, y, a, k) => {
    const lay = (s) => s.scale(k).rot(0, 0, a).at(x, y, 0);
    const body = lay(capsule(0.11, 0.34, { seg: 12, cap: 5 }).alongX().at(0, 0, 0.11));
    const bands = lay(torus(0.112, 0.008, { radial: 4, seg: 14 }).rot(0, PI / 2, 0).at(0.02, 0, 0.11));
    const tail = lay(tube(Array.from({ length: 9 }, (_, j) => [-0.28 - 0.055 * j, 0.04 * Math.sin(j * 1.3), 0.09 + 0.03 * Math.cos(j * 1.3)]), 0.012, { radial: 4, seg: 16, taper: (t) => 1 - 0.6 * t }));
    const pili = Array.from({ length: 7 }, (_, j) => { const t = -0.2 + 0.07 * j; const s = j % 2 ? 1 : -1; return [[t, s * 0.1, 0.13], [t + rng.range(-0.02, 0.02), s * 0.16, 0.16]]; });
    const skin = part(`b${i}-body`, 'cloth', i === 0 ? (p.tone ?? 'e') : 'e', body);
    skin.strokes.push(...pili.map((line) => line.map(([px, py, pz]) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return [x + (px * c - py * s) * k, y + (px * s + py * c) * k, pz * k]; })));
    return [skin, part(`b${i}-band`, 'ink', null, bands), part(`b${i}-tail`, 'iron', null, tail)];
  };
  return {
    parts: [...one(0, 0.1, 0, 0.15, 1), ...one(1, -0.05, 0.3, -0.5, 0.8), ...one(2, 0.0, -0.3, 0.7, 0.75)],
    anchors: { head: [0.38, 0.04, 0.11], tail: [-0.6, 0, 0.1], top: [0.1, 0, 0.24] },
    sockets: {},
    channels: { count: (m, v) => [0, 1, 2].forEach((i) => m.show(m.ids(`b${i}-`), i < Math.max(1, Math.round(v)))) },
    ranges: { count: [1, 3, 1] },
    footprint: { w: 1.1, d: 0.3 }, eye: [0.3, 0, 0.12],
  };
});

export const cloud = prop('organisms', () => {
  const Z = 0.95;
  const puffs = [[-0.4, 0, 0, 0.24], [-0.14, 0.03, 0.1, 0.32], [0.18, 0, 0.07, 0.29], [0.44, 0.02, -0.02, 0.21], [0.02, -0.1, -0.05, 0.24]].map(([x, y, z, r], i) => sphere(r, { seg: 12, rows: 8, squash: [1.15, 0.8, 0.8], bare: i > 2 }).at(x, y, Z + z));
  const drops = Array.from({ length: 6 }, (_, i) => part(`drop${i}`, 'water', null, lathe([[0, 0], [0.022, 0.015], [0.025, 0.04], [0.008, 0.09], [0, 0.11]], { seg: 6, rim: 9 }).at(-0.38 + 0.15 * i, 0.02 * (i % 2), [0.42, 0.12, 0.55, 0.28, 0.02, 0.46][i])));
  return {
    parts: [part('puffs', 'paper', null, ...puffs), ...drops],
    anchors: { centre: [0, 0, Z], under: [0, 0, Z - 0.22], top: [0, 0, Z + 0.34] },
    sockets: { under: { at: [0, 0, Z - 0.22], dir: [0, 0, -1] } },
    channels: { count: count('drop'), width: (m, v) => m.pose('puffs', scaleAbout([0, 0, Z], 0.6 + 0.4 * clamp01(v), 0.6 + 0.4 * clamp01(v), 0.75 + 0.25 * clamp01(v))) },
    ranges: { count: [0, 6, 4], width: [0, 1, 1] },
    footprint: { w: 1.3, d: 0.6 }, eye: [0, 0, Z],
  };
});

// ---------------------------------------------------------------- space, light, waves

export const planet = prop('space', (p) => {
  const C = [0, 0, 0.62];
  const R = 0.34;
  const axis = [Math.sin(0.4), 0, Math.cos(0.4)];
  const on = (lat, lon, r, sq) => sphere(r, { seg: 8, rows: 6, squash: sq, bare: true }).at(0, 0, R * 0.965).rot(0, lat, lon).rot(0, 0.4, 0).at(...C);
  const lands = [on(0.7, 0.3, 0.16, [1.3, 0.9, 0.2]), on(1.4, 1.8, 0.2, [1, 1.3, 0.18]), on(2.0, 3.6, 0.15, [1.2, 0.8, 0.2]), on(1.1, 4.9, 0.17, [0.8, 1.2, 0.2]), on(0.15, 0, 0.12, [1, 1, 0.2])];
  const globe = sphere(R, { seg: 22, rows: 14 }).rot(0, 0.4, 0).at(...C);
  const pin = cylinder(0.012, R * 2 + 0.16, { seg: 6 }).at(0, 0, -R - 0.08).rot(0, 0.4, 0).at(...C);
  const arm = torus(R + 0.07, 0.016, { arc: PI, radial: 5, seg: 18 }).rot(PI / 2, 0, 0).rot(0, 0, 0).rot(0, 0.4 - PI / 2, 0).at(...C);
  const base = lathe([[0, 0], [0.22, 0], [0.23, 0.02], [0.1, 0.05], [0.03, 0.08], [0.03, 0.2], [0, 0.2]], { seg: 16 });
  return {
    parts: [part('base', 'wood', null, base), part('arm', 'brass', null, arm, pin), part('sea', 'cloth', p.tone ?? 'b', globe), with_(part('land', 'leaf', null, ...lands), { outline: 0.5 })],
    anchors: { centre: C, top: [0, 0, C[2] + R + 0.1], surface: [0, -R, C[2]] },
    sockets: { surface: { at: [0, -R, C[2]], dir: [0, -1, 0] } },
    channels: { angle: turn(['sea', 'land'], C, axis), glow: glow(['sea'], 'wax', 'c', 0.4) },
    ranges: { angle: [0, TAU, 0.6], glow: [0, 1, 0] },
    footprint: { w: 0.86, d: 0.7 }, eye: [0, -0.4, C[2]],
  };
});

export const orbit = prop('space', (p) => {
  const R = 0.96;
  const track = torus(R, 0.012, { radial: 4, seg: 48 }).scale(1, 0.72, 1).at(0, 0, 0.012);
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (TAU * i) / 12; return [[(R - 0.04) * Math.cos(a), (R - 0.04) * 0.72 * Math.sin(a), 0.014], [(R + 0.04) * Math.cos(a), (R + 0.04) * 0.72 * Math.sin(a), 0.014]]; });
  const sun = sphere(0.16, { seg: 14, rows: 10 }).at(0, 0, 0.2);
  const post = cylinder(0.012, 0.1, { seg: 6 });
  const body = [sphere(0.09, { seg: 12, rows: 8 }).at(R, 0, 0.14), cylinder(0.008, 0.08, { seg: 5 }).at(R, 0, 0)];
  const lane = part('track', 'iron', null, track);
  lane.strokes.push(...ticks);
  return {
    parts: [lane, part('focus', 'ember', 'c', sun, post), part('body', 'cloth', p.tone ?? 'b', ...body)],
    anchors: { focus: [0, 0, 0.2], body: [R, 0, 0.14], top: [0, 0, 0.38] },
    sockets: { focus: { at: [0, 0, 0.36], dir: [0, 0, 1] } },
    // angle: where the body is on its ellipse
    channels: { angle: (m, v) => m.pose('body', shift(R * Math.cos(v) - R, R * 0.72 * Math.sin(v), 0)) },
    ranges: { angle: [0, TAU, 0.7] },
    paths: { track: Array.from({ length: 25 }, (_, i) => [R * Math.cos((TAU * i) / 24), R * 0.72 * Math.sin((TAU * i) / 24), 0.02]) },
    footprint: { w: 2.0, d: 1.46 }, eye: [0, 0, 0.2],
  };
});

export const prism = prop('space', () => {
  const [S, D, Z] = [0.5, 0.44, 0.06];
  const tri = [[-S / 2, 0], [S / 2, 0], [0, S * 0.866]];
  const glass = extrude(tri, D, 0).upright().at(0, D / 2, Z);
  const slab = extrude(roundRect(1.5, 0.62, 0.03, 3), Z, 0.012);
  const E = [0.13, 0, Z + 0.21];
  const beam = box(0.62, 0.03, 0.02, { over: 0 }).at(-0.31, 0, 0).rot(0, -0.2, 0).at(-0.14, 0, Z + 0.2);
  const fan = ['a', 'c', 'e', 'b', 'd'].map((tone, i) => part(`ray${i}`, 'cloth', tone, box(0.6, 0.03, 0.018, { over: 0 }).at(0.3, 0, -0.009).rot(0, 0.12 + 0.09 * i, 0).at(...E)));
  return {
    parts: [part('slab', 'wood', null, slab), with_(part('beam', 'paper', null, beam), { outline: 0.5 }), ...fan.map((q) => with_(q, { outline: 0.4 })), part('glass', 'glass', null, glass)],
    anchors: { apex: [0, 0, Z + S * 0.866], in: [-0.74, 0, Z + 0.08], out: [0.7, 0, Z + 0.06], top: [0, 0, Z + S * 0.866] },
    sockets: { in: { at: [-0.74, 0, Z + 0.08], dir: [-1, 0, 0] }, out: { at: [0.72, 0, Z + 0.08], dir: [1, 0, 0] } },
    channels: {
      // angle: how far the colours are spread; glow: how bright the light is
      angle: (m, v) => fan.forEach((q, i) => m.pose(q.id, rotAbout(E, [0, 1, 0], (i - 2) * 0.09 * (clamp01(v) * 1.6 - 1)))),
      glow: (m, v) => { const k = clamp01(v); m.pose('beam', scaleAbout([-0.14, 0, Z + 0.2], 1, 0.3 + 0.9 * k, 0.3 + 0.9 * k)); m.glow(fan.map((q) => q.id), k * 0.5); },
    },
    ranges: { angle: [0, 1, 0.62], glow: [0, 1, 0.6] },
    paths: { ray: [[-0.74, 0, Z + 0.08], [-0.14, 0, Z + 0.2], E, [0.72, 0, Z + 0.08]] },
    footprint: { w: 1.5, d: 0.62 }, eye: [-0.4, 0, Z + 0.25],
  };
});

export const target = prop('space', () => {
  const C = [0, -0.03, 0.66];
  const ringOf = (r0, r1) => lathe([[r0, 0], [r1, 0], [r1, 0.03], [r0, 0.03]], { seg: 28 }).rot(PI / 2, 0, 0).rot(0.2, 0, 0).at(...C);
  const legs = [[-0.3, -0.12], [0.3, -0.12], [0, 0.32]].map(([x, y]) => tube([[x, y, 0], [x * 0.2, y * 0.2 + 0.04, 0.72]], 0.02, { radial: 5 }));
  const hits = [[0.05, 0.03], [-0.12, 0.1], [0.16, -0.14], [-0.2, -0.16], [0.02, 0.26], [0.27, 0.12]].map(([x, z], i) => part(`hit${i}`, 'ink', null, cylinder(0.014, 0.2, { seg: 5 }).rot(PI / 2, 0, 0).rot(0.2, 0, 0).at(C[0] + x, C[1] - 0.03, C[2] + z), sphere(0.022, { seg: 5, rows: 4, bare: true }).at(C[0] + x, C[1] - 0.235, C[2] + z - 0.045)));
  return {
    parts: [part('legs', 'wood', null, ...legs), part('white', 'paper', null, ringOf(0.3, 0.42)), part('blue', 'cloth', 'd', ringOf(0.18, 0.3)), part('red', 'cloth', 'a', ringOf(0.07, 0.18)), part('gold', 'brass', null, ringOf(0, 0.07)), ...hits],
    anchors: { centre: [C[0], C[1] - 0.04, C[2]], top: [0, 0, C[2] + 0.44] },
    sockets: { face: { at: [C[0], C[1] - 0.06, C[2]], dir: [0, -1, 0] } },
    channels: { count: count('hit'), glow: glow(['gold'], 'ember', 'c', 0.8) },
    ranges: { count: [0, 6, 3], glow: [0, 1, 0] },
    footprint: { w: 0.86, d: 0.6 }, eye: [0, -0.3, C[2]],
  };
});

export const waveString = prop('space', (p) => {
  const [L, Z, A] = [1.8, 0.42, 0.26];
  const wave = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [-L / 2 + L * t, 0, Z + A * Math.sin(TAU * 2 * t)]; });
  const string = tube(wave, 0.018, { radial: 5, seg: 80, caps: false });
  const post = (x) => [box(0.06, 0.1, Z + 0.1).at(x, 0, 0.04), cylinder(0.02, 0.14, { seg: 6 }).alongY().at(x, -0.07, Z)];
  const board = extrude(roundRect(L + 0.3, 0.3, 0.03), 0.04, 0.01);
  const rest = [[-L / 2, 0, Z], [L / 2, 0, Z]];
  const set = (m) => m.pose('string', scaleAbout([-L / 2, 0, Z], 0.55 + 0.45 * (m.values.l ?? 1), 1, Math.max(0.02, m.values.h ?? 0.6)));
  return {
    parts: [part('board', 'wood', null, board), part('posts', 'brass', null, ...post(-L / 2), ...post(L / 2)), inkOnly('rest', [rest]), part('string', 'cloth', p.tone ?? 'a', string)],
    anchors: { left: [-L / 2, 0, Z], right: [L / 2, 0, Z], crest: [-L / 2 + L / 8, 0, Z + A], top: [0, 0, Z + A] },
    sockets: { drive: { at: [-L / 2 - 0.05, 0, Z], dir: [-1, 0, 0] } },
    channels: { height: (m, v) => { m.values.h = clamp01(v); set(m); }, length: (m, v) => { m.values.l = clamp01(v); set(m); } },
    ranges: { height: [0, 1, 0.7], length: [0, 1, 1] },
    paths: { run: wave },
    footprint: { w: L + 0.3, d: 0.3 }, eye: [0, -0.3, Z],
  };
});

// ---------------------------------------------------------------- computing

export const chip = prop('computing', () => {
  const body = extrude(roundRect(0.6, 0.6, 0.03, 2), 0.09, 0.012).at(0, 0, 0.05);
  const pins = [];
  for (let i = 0; i < 6; i += 1) for (const s of [-1, 1]) {
    const t = -0.225 + 0.09 * i;
    pins.push(box(0.1, 0.035, 0.02, { over: 0 }).at(s * 0.33, t, 0.06), box(0.02, 0.035, 0.07, { over: 0 }).at(s * 0.375, t, 0));
    pins.push(box(0.035, 0.1, 0.02, { over: 0 }).at(t, s * 0.33, 0.06), box(0.035, 0.02, 0.07, { over: 0 }).at(t, s * 0.375, 0));
  }
  const die = extrude(roundRect(0.26, 0.26, 0.02, 2), 0.012, 0).at(0, 0, 0.14);
  const marks = decal((pen) => pen.ring(-0.22, -0.22, 0.025, 10).text('CPU', 0.0, 0.2, 0.05).line([[-0.2, -0.2], [0.2, -0.2]])).at(0, 0, 0.14);
  return {
    parts: [part('pins', 'steel', null, ...pins), part('body', 'ink', null, body), part('die', 'brass', null, die), part('marks', 'paper', null, marks)],
    anchors: { top: [0, 0, 0.16], pin: [0.38, 0, 0.03], die: [0, 0, 0.16] },
    sockets: { top: { at: [0, 0, 0.16], dir: [0, 0, 1] } },
    channels: { glow: glow(['die'], 'ember', 'c', 0.8), heat: heat(['body']) },
    ranges: { glow: [0, 1, 0], heat: [0, 1, 0] },
    footprint: { w: 0.8, d: 0.8 }, eye: [0, 0, 0.2],
  };
});

export const database = prop('computing', (p) => {
  const disc = (k) => lathe([[0, 0], [0.33, 0], [0.35, 0.02], [0.35, 0.2], [0.33, 0.22], [0, 0.22]], { seg: 28 }).at(0, 0, 0.02 + 0.24 * k);
  const band = (k) => lathe([[0.353, 0.09], [0.353, 0.13]], { seg: 28 }).at(0, 0, 0.02 + 0.24 * k);
  const lamp = (k) => sphere(0.02, { seg: 6, rows: 4, bare: true }).at(0.2, -0.29, 0.07 + 0.24 * k);
  const discs = [0, 1, 2, 3].flatMap((k) => [part(`disc${k}`, 'cloth', p.tone ?? 'd', disc(k)), part(`disc${k}-band`, 'paper', null, band(k)), with_(part(`disc${k}-lamp`, 'leaf', null, lamp(k)), { outline: 0.5 })]);
  const slot = box(0.05, 0.012, 0.9, { over: 0 }).at(0.47, 0, 0.03);
  const fill = box(0.034, 0.016, 0.88, { over: 0 }).at(0.47, -0.004, 0.04);
  const foot = box(0.12, 0.1, 0.03).at(0.47, 0, 0);
  return {
    parts: [...discs, part('gauge', 'paper', null, slot, foot), part('fill', 'cloth', 'accent', fill)],
    anchors: { top: [0, 0, 1.0], front: [0, -0.36, 0.5], gauge: [0.47, -0.02, 0.5] },
    sockets: { in: { at: [0, 0, 1.0], dir: [0, 0, 1] }, out: { at: [0, -0.37, 0.3], dir: [0, -1, 0] } },
    channels: { level: (m, v) => m.pose('fill', scaleAbout([0, 0, 0.04], 1, 1, Math.max(0.02, clamp01(v)))), count: (m, v) => [0, 1, 2, 3].forEach((k) => m.show(m.ids(`disc${k}`), k < Math.max(1, Math.round(v)))) },
    ranges: { level: [0, 1, 0.5], count: [1, 4, 3] },
    footprint: { w: 1.04, d: 0.72 }, eye: [0, -0.3, 0.5],
  };
});

export const memoryArray = prop('computing', (p) => {
  const N = 8;
  const S = 0.17;
  const x = (i) => (i - (N - 1) / 2) * S;
  const tray = extrude(roundRect(N * S + 0.1, 0.34, 0.03, 2), 0.04, 0.01);
  const walls = Array.from({ length: N + 1 }, (_, i) => box(0.014, 0.24, 0.26, { over: 0 }).at(x(i) - S / 2, 0, 0.04));
  const back = box(N * S, 0.014, 0.26, { over: 0 }).at(0, 0.12, 0.04);
  const numbers = decal((pen) => { for (let i = 0; i < N; i += 1) pen.text(String(i), x(i), 0.02, 0.035); }).upright().at(0, -0.171, 0);
  const cells = Array.from({ length: N }, (_, i) => part(`cell${i}`, 'cloth', i % 2 ? 'c' : (p.tone ?? 'a'), box(S - 0.04, 0.2, 0.2).at(x(i), -0.005, 0.045)));
  return {
    parts: [part('tray', 'iron', null, tray), part('frame', 'paper', null, ...walls, back), part('numbers', 'paper', null, numbers), ...cells],
    anchors: { first: [x(0), 0, 0.32], last: [x(N - 1), 0, 0.32], top: [0, 0, 0.32] },
    sockets: { in: { at: [x(0) - 0.2, 0, 0.15], dir: [-1, 0, 0] } },
    channels: { count: count('cell'), glow: glow('cell*', 'ember', 'c', 0.6) },
    ranges: { count: [0, N, 5], glow: [0, 1, 0] },
    footprint: { w: N * S + 0.1, d: 0.34 }, eye: [0, -0.3, 0.2],
  };
});

export const tree = prop('computing', (p) => {
  const at = (lvl, k) => { const n = 2 ** lvl; return [((k + 0.5) / n - 0.5) * 1.5, 0, 1.12 - lvl * 0.4]; };
  const nodes = [];
  for (let lvl = 0; lvl < 3; lvl += 1) for (let k = 0; k < 2 ** lvl; k += 1) {
    const i = nodes.length;
    const solids = [sphere(0.1, { seg: 12, rows: 8, bare: i > 0 }).at(...at(lvl, k))];
    if (lvl > 0) solids.push(tube([at(lvl - 1, Math.floor(k / 2)), at(lvl, k)], 0.016, { radial: 5, caps: false }));
    nodes.push(part(`node${i}`, 'cloth', lvl === 0 ? (p.tone ?? 'a') : lvl === 1 ? 'c' : 'e', ...solids));
  }
  const stand = [extrude(roundRect(1.4, 0.26, 0.03), 0.04, 0.01), ...[-0.56, -0.19, 0.19, 0.56].map((x) => cylinder(0.012, 0.2, { seg: 5 }).at(x, 0, 0.04))];
  return {
    parts: [part('stand', 'wood', null, ...stand), ...nodes],
    anchors: { root: [0, 0, 1.24], leaf: [-0.56, 0, 0.32], top: [0, 0, 1.24] },
    sockets: { root: { at: [0, 0, 1.25], dir: [0, 0, 1] } },
    channels: { count: count('node'), glow: glow('node*', 'ember', 'c', 0.6) },
    ranges: { count: [1, 7, 7], glow: [0, 1, 0] },
    footprint: { w: 1.4, d: 0.3 }, eye: [0, -0.2, 0.8],
  };
});

// ---------------------------------------------------------------- economy, society

const puffsOf = (x, y, z, n) => Array.from({ length: n }, (_, i) => with_(part(`puff${i}`, 'paper', null, sphere(0.07 + 0.025 * i, { seg: 8, rows: 6, squash: [1.1, 0.9, 0.8], bare: i > 0 }).at(x + 0.07 * i, y, z + 0.14 * i)), { outline: 0.6 }));

export const house = prop('economy', (p) => {
  const [W, D, H] = [0.9, 0.7, 0.5];
  const walls = box(W, D, H);
  const roof = extrude([[-W / 2 - 0.06, 0], [W / 2 + 0.06, 0], [0, 0.38]], D + 0.1, 0).upright().at(0, D / 2 + 0.05, H);
  const chimney = box(0.12, 0.12, 0.34).at(0.24, 0.1, H + 0.08);
  const door = box(0.16, 0.02, 0.3, { over: 0.004 }).at(-0.18, -D / 2 - 0.006, 0);
  const windows = [[0.22, 0.2], [0.0, 0.2]].map(([x, z]) => box(0.18, 0.016, 0.16, { over: 0.004 }).at(x, -D / 2 - 0.004, z));
  const panes = decal((pen) => pen.line([[0.22, 0.2], [0.22, 0.36]]).line([[0.13, 0.28], [0.31, 0.28]]).line([[0, 0.2], [0, 0.36]]).line([[-0.09, 0.28], [0.09, 0.28]]).ring(-0.12, 0.15, 0.012, 6)).upright().at(0, -D / 2 - 0.016, 0);
  return {
    parts: [part('walls', 'clay', p.tone ?? 'c', walls), part('roof', 'cloth', 'a', roof), part('chimney', 'stone', null, chimney), part('door', 'wood', null, door), part('windows', 'paper', 'b', ...windows), part('panes', 'ink', null, panes), ...puffsOf(0.24, 0.1, H + 0.5, 3)],
    anchors: { door: [-0.18, -D / 2, 0.15], roof: [0, 0, H + 0.38], chimney: [0.24, 0.1, H + 0.42], top: [0, 0, H + 0.4] },
    sockets: { door: { at: [-0.18, -D / 2 - 0.05, 0.02], dir: [0, -1, 0] } },
    // count: smoke from the chimney, one puff for each. glow: the windows are lit
    channels: { count: count('puff'), glow: glow(['windows'], 'wax', 'c', 0.9) },
    ranges: { count: [0, 3, 1], glow: [0, 1, 0] },
    footprint: { w: W + 0.12, d: D + 0.1 }, eye: [0, -0.4, 0.3],
  };
});

export const factory = prop('economy', (p) => {
  const [W, D, H] = [1.3, 0.8, 0.45];
  const hall = box(W, D, H);
  const teeth = [-1, 0, 1].map((k) => extrude([[-0.21, 0], [0.21, 0], [0.21, 0.2]], D, 0).upright().at(k * 0.42 - 0.02, D / 2, H));
  const stacks = [[0.5, 0.2, 1.15], [0.3, 0.2, 0.95]].map(([x, y, h]) => lathe([[0.08, 0], [0.055, h], [0.065, h], [0.065, h + 0.03], [0.04, h + 0.03]], { seg: 12 }).at(x, y, 0));
  const door = box(0.3, 0.02, 0.28, { over: 0.004 }).at(-0.35, -D / 2 - 0.006, 0);
  const lights = [0, 1, 2].map((i) => box(0.16, 0.016, 0.1, { over: 0.004 }).at(0.02 + 0.22 * i, -D / 2 - 0.004, 0.24));
  return {
    parts: [part('hall', 'clay', p.tone ?? 'a', hall), part('roof', 'iron', null, ...teeth), part('stacks', 'stone', null, ...stacks), part('door', 'wood', null, door), part('lights', 'paper', 'b', ...lights), ...puffsOf(0.5, 0.2, 1.3, 3)],
    anchors: { gate: [-0.35, -D / 2, 0.14], stack: [0.5, 0.2, 1.2], top: [0, 0, H + 0.2] },
    sockets: { in: { at: [-0.35, -D / 2 - 0.05, 0.02], dir: [0, -1, 0] }, out: { at: [W / 2, 0, 0.1], dir: [1, 0, 0] } },
    channels: { count: count('puff'), heat: heat(['stacks']) },
    ranges: { count: [0, 3, 2], heat: [0, 1, 0] },
    footprint: { w: W + 0.06, d: D + 0.06 }, eye: [0, -0.5, 0.3],
  };
});

export const banner = prop('history', (p) => {
  const H = 1.4;
  const pole = cylinder(0.02, H, { seg: 8 });
  const foot = lathe([[0, 0], [0.16, 0], [0.17, 0.02], [0.06, 0.05], [0, 0.06]], { seg: 14 });
  const finial = sphere(0.04, { seg: 8, rows: 6 }).at(0, 0, H + 0.03);
  const cols = 9;
  const pts = (z) => Array.from({ length: cols }, (_, i) => [0.02 + 0.07 * i, 0.03 * Math.sin(i * 0.9), z - 0.012 * i * (i / cols)]);
  const flag = part('flag', 'cloth', p.tone ?? 'a', ribbon(pts(H - 0.24), 0.4, { up: [0, 1, 0] }));
  flag.strokes.push([pts(H - 0.04)[cols - 1], pts(H - 0.44)[cols - 1]], pts(H - 0.24));
  const set = (m) => m.pose('flag', shift(0, 0, -(1 - (m.values.h ?? 1)) * 0.8).multiply(rotAbout([0, 0, 0], [0, 0, 1], m.values.a ?? 0)));
  return {
    parts: [part('foot', 'stone', null, foot), part('pole', 'wood', null, pole), part('finial', 'brass', null, finial), flag],
    anchors: { top: [0, 0, H + 0.07], fly: [0.58, 0, H - 0.25], foot: [0, 0, 0] },
    sockets: { ground: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { height: (m, v) => { m.values.h = clamp01(v); set(m); }, angle: (m, v) => { m.values.a = v; set(m); } },
    ranges: { height: [0, 1, 1], angle: [-PI, PI, 0] },
    footprint: { w: 0.7, d: 0.34 }, eye: [0.3, -0.2, H - 0.25],
  };
});

export const monument = prop('history', () => {
  const steps = [0, 1, 2].map((k) => box(0.7 - 0.14 * k, 0.7 - 0.14 * k, 0.07).at(0, 0, 0.07 * k));
  const Z = 0.21;
  const shaft = cylinder(0.16, 1.2, { r2: 0.1, seg: 4 }).rot(0, 0, PI / 4).at(0, 0, Z);
  const cap = cylinder(0.1, 0.16, { r2: 0, seg: 4 }).rot(0, 0, PI / 4).at(0, 0, Z + 1.2);
  const lines = decal((pen) => { for (let i = 0; i < 5; i += 1) pen.line([[-0.05, 0.42 + 0.09 * i], [0.05, 0.42 + 0.09 * i]]); pen.ring(0, 0.95, 0.03, 8); }).upright().rot(-0.05, 0, 0).at(0, -0.118, 0.02);
  return {
    parts: [part('steps', 'stone', null, ...steps, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => sphere(0.045, { seg: 7, rows: 5, bare: true }).at(sx * 0.3, sy * 0.3, 0.105))), part('shaft', 'stone', 'c', shaft), part('cap', 'brass', null, cap), part('lines', 'ink', null, lines),
      part('wreath', 'leaf', null, torus(0.085, 0.02, { radial: 5, seg: 14 }).upright().rot(-0.3, 0, 0).at(0, -0.2, 0.3))],
    anchors: { tip: [0, 0, Z + 1.36], foot: [0, -0.36, 0], top: [0, 0, Z + 1.36] },
    sockets: { ground: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { height: (m, v) => { const k = 0.45 + 0.55 * clamp01(v); m.pose(['shaft', 'lines'], scaleAbout([0, 0, Z], 1, 1, k)); m.pose('cap', shift(0, 0, -1.2 * (1 - k))); } },
    ranges: { height: [0, 1, 1] },
    footprint: { w: 0.72, d: 0.72 }, eye: [0, -0.4, 0.8],
  };
});

// ---------------------------------------------------------------- argument and measure

export const pillar = prop('argument', (p) => {
  const one = (i, x) => {
    const base = [box(0.36, 0.36, 0.06).at(x, 0, 0), lathe([[0, 0.06], [0.16, 0.06], [0.17, 0.09], [0.14, 0.12], [0, 0.12]], { seg: 16 }).at(x, 0, 0)];
    const shaft = lathe([[0.13, 0.12], [0.135, 0.5], [0.115, 1.22]], { seg: 14, crease: 10 }).at(x, 0, 0);
    const flutes = Array.from({ length: 5 }, (_, k) => { const a = -PI / 2 + (k - 2) * 0.42; return [[x + 0.134 * Math.cos(a), 0.134 * Math.sin(a), 0.16], [x + 0.118 * Math.cos(a), 0.118 * Math.sin(a), 1.18]]; });
    const column = part(`p${i}-shaft`, 'stone', i === 0 ? (p.tone ?? null) : null, shaft);
    column.strokes.push(...flutes);
    const capital = [lathe([[0, 1.22], [0.115, 1.22], [0.16, 1.28], [0.16, 1.3], [0, 1.3]], { seg: 16 }).at(x, 0, 0), box(0.38, 0.38, 0.06).at(x, 0, 1.3)];
    return [part(`p${i}-base`, 'clay', 'c', ...base), column, part(`p${i}-cap`, 'clay', 'c', ...capital)];
  };
  const xs = [0, -0.5, 0.5];
  const stand = (m, v) => {
    const k = 0.4 + 0.6 * clamp01(v);
    xs.forEach((_, i) => { m.pose(`p${i}-shaft`, scaleAbout([0, 0, 0.12], 1, 1, k)); m.pose(`p${i}-cap`, shift(0, 0, -1.1 * (1 - k))); });
  };
  return {
    parts: xs.flatMap((x, i) => one(i, x)),
    anchors: { top: [0, 0, 1.38], foot: [0, -0.18, 0] },
    sockets: { top: { at: [0, 0, 1.36], dir: [0, 0, 1] } },
    channels: { height: stand, count: (m, v) => xs.forEach((_, i) => m.show(m.ids(`p${i}-`), i < Math.max(1, Math.round(v)))) },
    ranges: { height: [0, 1, 1], count: [1, 3, 1] },
    footprint: { w: 0.42, d: 0.42 }, eye: [0, -0.3, 0.7],
  };
});

export const die = prop('argument', () => {
  const S = 0.34;
  const pip = (pen, pts) => { for (const [x, y] of pts) pen.dot(x * S * 0.27, y * S * 0.27, 0.03, 8); };
  const faces = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  const one = (i, x, y, a, top, front, side) => {
    const lay = (s) => s.rot(0, 0, a).at(x, y, 0);
    const cube = lay(extrude(roundRect(S, S, 0.05, 3), S, 0.03));
    const pips = [
      lay(decal((pen) => pip(pen, faces[top])).at(0, 0, S)),
      lay(decal((pen) => pip(pen, faces[front])).upright().at(0, -S / 2, S / 2)),
      lay(decal((pen) => pip(pen, faces[side])).upright().rot(0, 0, PI / 2).at(S / 2, 0, S / 2)),
    ];
    return [part(`d${i}-cube`, 'paper', null, cube), part(`d${i}-pips`, 'ink', null, ...pips)];
  };
  return {
    parts: [...one(0, 0, 0, 0.3, 5, 6, 3), ...one(1, 0.46, 0.12, -0.5, 2, 1, 3)],
    anchors: { top: [0, 0, S + 0.02], face: [0, -S / 2, S / 2] },
    sockets: {},
    channels: { count: (m, v) => m.show(m.ids('d1-'), Math.round(v) >= 2), angle: (m, v) => m.pose(m.ids('d0-'), rotAbout([0, 0, 0], [0, 0, 1], v)) },
    ranges: { count: [1, 2, 1], angle: [-PI, PI, 0] },
    footprint: { w: 0.5, d: 0.5 }, eye: [0, -0.2, S / 2],
  };
});

