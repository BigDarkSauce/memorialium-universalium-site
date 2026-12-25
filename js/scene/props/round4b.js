// Round 4, the thin props raised (critic round 3: "turbine a three-blade stick, orbit, incline, enzyme
// a blob, neuron"): each is now a modelled object with a base, working parts and small detail, and
// keeps the channels, anchors and paths its scenes already use.

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, torus, decal, roundRect, oval, smoothProfile, TAU, glow, turn, shift, rotAbout, scaleAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const prop = (family, build) => ({ family, build });
const inkOnly = (id, lines) => ({ id, solid: decal(() => {}).geometry, strokes: lines, silhouette: false, material: 'ink', tone: null });

// ---------------------------------------------------------------- turbine (wind)

/** A wind turbine on its pad: a tapered tower with a door and a ladder line, a nacelle, three twisted blades and a substation box. */
export function windTurbine(p = {}) {
  const C = [0, -0.2, 1.3];
  const pad = [extrude(roundRect(0.9, 0.7, 0.08, 3), 0.05, 0.012), extrude(oval(0.26, 0.26, 18), 0.04, 0.01).at(0, 0, 0.05)];
  const tower = lathe(smoothProfile([[0.11, 0.08], [0.085, 0.5], [0.06, 1.0], [0.05, 1.22]], 2), { seg: 18, smooth: true, rim: 9 });
  const flange = [0.45, 0.85].map((z) => torus(0.1 - z * 0.04, 0.008, { radial: 4, seg: 18 }).at(0, 0, z));
  const door = decal((pen) => pen.rect(0, 0.2, 0.06, 0.14).line([[0.015, 0.2], [0.02, 0.2]])).upright().at(0, -0.105, 0);
  const nacelle = [box(0.16, 0.42, 0.16).at(0, 0.06, C[2] - 0.08), lathe(smoothProfile([[0.08, 0], [0.085, 0.05], [0.07, 0.1], [0, 0.12]], 2), { seg: 12, rim: 9 }).rot(-PI / 2, 0, 0).at(0, 0.27, C[2])];
  const hub = lathe(smoothProfile([[0.08, 0], [0.075, 0.06], [0.045, 0.12], [0, 0.15]], 2), { seg: 14, rim: 9, crease: 60 }).rot(PI / 2, 0, 0).at(0, C[1] + 0.02, C[2]);
  const foil = [[-0.05, 0.06], [-0.075, 0.2], [-0.06, 0.5], [-0.035, 0.8], [-0.012, 0.95], [0.01, 0.95], [0.03, 0.8], [0.045, 0.5], [0.05, 0.2], [0.04, 0.06]];
  const blade = (i) => extrude(foil, 0.02, 0.004, { corner: 9 }).upright().rot(0, 0, 0.18).at(0, 0.01, 0).rot(0, (TAU * i) / 3 + 0.4, 0).at(0, C[1] - 0.02, C[2]);
  const tips = [0, 1, 2].map((i) => { const a = (TAU * i) / 3 + 0.4; return box(0.05, 0.024, 0.08, { over: 0 }).at(0, 0, -0.04).rot(0, a, 0).at(0.9 * Math.sin(a), C[1] - 0.02, C[2] + 0.9 * Math.cos(a)); });
  const kiosk = [box(0.22, 0.16, 0.2).at(0.3, 0.14, 0.05), box(0.25, 0.19, 0.03).at(0.3, 0.14, 0.25)];
  const cable = tube([[0.3, 0.06, 0.09], [0.15, 0.02, 0.07], [0.07, 0.0, 0.1]], 0.012, { radial: 4, seg: 6 });
  const ladder = [[[0, -0.11, 0.32], [0, -0.07, 1.18]]];
  return {
    parts: [part('pad', 'stone', null, ...pad), part('kiosk', 'cloth', p.tone ?? 'b', ...kiosk), part('cable', 'iron', null, cable), part('tower', 'paper', null, tower, ...flange), part('door', 'ink', null, door), inkOnly('ladder', ladder),
      part('nacelle', 'steel', null, ...nacelle), part('blades', 'paper', null, blade(0), blade(1), blade(2)), with_(part('tips', 'cloth', 'a', ...tips), { outline: 0.6 }), part('hub', 'cloth', 'a', hub)],
    anchors: { hub: [0, C[1] - 0.08, C[2]], top: [0, 0, 2.0], foot: [0, 0, 0] },
    sockets: { wind: { at: [0, C[1] - 0.08, C[2]], dir: [0, -1, 0] }, foot: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { angle: turn(['blades', 'hub', 'tips'], C, [0, 1, 0]) },
    ranges: { angle: [0, TAU, 0.5] },
    footprint: { w: 0.9, d: 0.7 }, eye: [0, C[1] - 0.12, C[2]],
  };
}

// ---------------------------------------------------------------- orbit: an orrery

/** An orrery: a base on feet, the ellipse of the orbit in brass, the sun on its post and the planet on an arm; `angle` carries it round. */
export function orrery(p = {}) {
  const [R, E, Z] = [0.96, 0.72, 0.18];
  const base = [lathe([[0, 0], [0.34, 0], [0.36, 0.03], [0.3, 0.07], [0, 0.07]], { seg: 28 }), ...[0, 1, 2].map((i) => sphere(0.04, { seg: 6, rows: 4, bare: true }).at(0.3 * Math.cos((TAU * i) / 3), 0.3 * Math.sin((TAU * i) / 3), 0.015))];
  const ellipse = Array.from({ length: 49 }, (_, i) => [R * Math.cos((TAU * i) / 48), R * E * Math.sin((TAU * i) / 48), Z]);
  const track = tube(ellipse, 0.014, { radial: 5, closed: true, seg: 96 });
  const spokes = [0, PI / 2, PI, 1.5 * PI].map((a) => tube([[0.05 * Math.cos(a), 0.05 * Math.sin(a), 0.07], [R * 0.98 * Math.cos(a), R * E * 0.98 * Math.sin(a), Z - 0.01]], 0.008, { radial: 4 }));
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (TAU * i) / 12; return [[(R - 0.05) * Math.cos(a), (R - 0.05) * E * Math.sin(a), Z + 0.016], [(R + 0.05) * Math.cos(a), (R + 0.05) * E * Math.sin(a), Z + 0.016]]; });
  const post = cylinder(0.022, 0.32, { seg: 8 }).at(0, 0, 0.07);
  const sun = sphere(0.16, { seg: 16, rows: 12 }).at(0, 0, 0.5);
  const corona = torus(0.21, 0.012, { radial: 4, seg: 24 }).rot(PI / 2, 0, 0).at(0, 0, 0.5);
  const arm = [tube([[0, 0, 0.36], [R, 0, 0.3]], 0.01, { radial: 4 }), cylinder(0.01, 0.1, { seg: 5 }).at(R, 0, Z + 0.02)];
  const planet = [sphere(0.1, { seg: 14, rows: 10 }).at(R, 0, Z + 0.2), torus(0.15, 0.01, { radial: 4, seg: 22 }).scale(1, 0.4, 1).rot(0.3, 0, 0).at(R, 0, Z + 0.2)];
  const moon = sphere(0.03, { seg: 6, rows: 4, bare: true }).at(R + 0.2, 0.05, Z + 0.24);
  const lane = part('track', 'brass', null, track, ...spokes);
  lane.strokes.push(...ticks);
  const body = ['body', 'arm', 'moon'];
  return {
    parts: [part('base', 'wood', null, ...base), lane, part('post', 'brass', null, post), part('focus', 'ember', 'c', sun), part('corona', 'brass', null, corona),
      part('arm', 'steel', null, ...arm), part('body', 'cloth', p.tone ?? 'b', ...planet), with_(part('moon', 'stone', null, moon), { outline: 0.6 })],
    anchors: { focus: [0, 0, 0.5], body: [R, 0, Z + 0.2], top: [0, 0, 0.72] },
    sockets: { focus: { at: [0, 0, 0.68], dir: [0, 0, 1] } },
    // angle: where the body is on its ellipse (the arm swings and stretches with it)
    channels: { angle: (m, v) => m.pose(body, shift(R * Math.cos(v) - R, R * E * Math.sin(v), 0)) },
    ranges: { angle: [0, TAU, 0.7] },
    paths: { track: Array.from({ length: 25 }, (_, i) => [R * Math.cos((TAU * i) / 24), R * E * Math.sin((TAU * i) / 24), Z + 0.03]) },
    footprint: { w: 2.1, d: 1.5 }, eye: [R, -0.2, Z + 0.2],
  };
}

// ---------------------------------------------------------------- incline: with its pulley and hanging weight

/** An inclined plane on a bench: a ramp with a scale, a trolley, a pulley at the crest and a hanging weight; `angle` steepens it. */
export function inclinePlane(p = {}) {
  const [L, H, D] = [1.7, 0.55, 0.5];
  const ramp = extrude([[-L / 2, 0], [L / 2, 0], [L / 2, H]], D, 0).upright().at(0, D / 2, 0.04);
  const bench = [box(L + 0.4, D + 0.2, 0.04), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => box(0.07, 0.07, 0.012).at(sx * (L / 2 + 0.14), sy * (D / 2 + 0.04), 0.04))];
  const trolley = [box(0.3, 0.24, 0.12).at(0, 0, 0.05), box(0.24, 0.18, 0.04).at(0, 0, 0.17), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.05, 0.035, { seg: 10 }).alongY().at(sx * 0.1, sy * 0.14 - 0.017, 0.05))];
  const hook = torus(0.025, 0.006, { radial: 4, seg: 10 }).rot(PI / 2, 0, 0).at(0.16, 0, 0.12);
  const P = [L / 2 + 0.06, 0, 0.04 + H + 0.08];
  const pulley = [cylinder(0.07, 0.03, { seg: 16 }).alongY().at(P[0], 0.015, P[2]), box(0.04, 0.06, 0.16).at(P[0], 0, P[2] - 0.16), box(0.1, 0.1, 0.03).at(P[0], 0, 0.04)];
  const weight = [cylinder(0.06, 0.16, { seg: 12 }).at(P[0] + 0.07, 0, 0.12), torus(0.02, 0.005, { radial: 4, seg: 8 }).rot(PI / 2, 0, 0).at(P[0] + 0.07, 0, 0.3)];
  const string = tube([[0.2, 0, 0.04 + H / 2 + 0.06], [P[0] - 0.03, 0, P[2] + 0.06], [P[0] + 0.07, 0, P[2]], [P[0] + 0.07, 0, 0.31]], 0.004, { radial: 3, sharp: true, seg: 12 });
  const scale = Array.from({ length: 9 }, (_, i) => { const t = i / 8; const x = -L / 2 + L * t; return [[x, -D / 2 - 0.003, 0.04 + H * t], [x, -D / 2 - 0.003, 0.04 + H * t - (i % 4 === 0 ? 0.06 : 0.03)]]; });
  const B0 = [0, 0, 0.04 + H / 2];
  const a0 = Math.atan2(H, L);
  const arc = Array.from({ length: 9 }, (_, i) => { const a = (a0 * i) / 8; return [-L / 2 + 0.36 * Math.cos(a), -D / 2 - 0.004, 0.04 + 0.36 * Math.sin(a)]; });
  const tilt = (m, v) => {
    const k = 0.25 + 1.2 * clamp01(v);
    m.pose(['ramp', 'scale'], scaleAbout([0, 0, 0.04], 1, 1, k));
    m.pose(['block', 'hook'], shift(0, 0, 0.04 + (H * k) / 2).multiply(rotAbout([0, 0, 0], [0, -1, 0], Math.atan2(H * k, L))));
    m.pose(['pulley', 'weight', 'string'], shift(0, 0, H * (k - 1)));
  };
  return {
    parts: [part('bench', 'wood', null, ...bench), part('ramp', 'wood', 'c', ramp), part('block', 'cloth', p.tone ?? 'a', ...trolley), part('hook', 'iron', null, hook),
      part('pulley', 'brass', null, ...pulley), part('weight', 'iron', null, ...weight), with_(part('string', 'paper', null, string), { outline: 0.6 }), inkOnly('scale', scale), inkOnly('arc', [arc])],
    anchors: { toe: [-L / 2, 0, 0.04], crest: [L / 2, 0, 0.5], block: [0, 0, B0[2] + 0.2], top: [0.4, 0, 0.75], pulley: P },
    sockets: { on: { at: [0, 0, B0[2] + 0.1], dir: [0, 0, 1] } },
    channels: { angle: tilt },
    ranges: { angle: [0, 1, 0.62] },
    paths: { slope: [[L / 2, 0, 0.5], [-L / 2, 0, 0.06]] },
    footprint: { w: L + 0.4, d: D + 0.2 }, eye: [0, -0.2, 0.4],
  };
}

// ---------------------------------------------------------------- enzyme: a ribbon model

/** An enzyme as a ribbon model: two lobes wound with helices and sheets round a cleft, the substrate that fits it, and the products. `angle` closes the cleft. */
export function enzymeRibbon(p = {}) {
  const Z = 0.36;
  const tone = p.tone ?? 'd';
  const lump = (x, y, z, r, sq = [1, 1, 1]) => sphere(r, { seg: 12, rows: 8, squash: sq, bare: true }).at(x, y, z);
  const helix = (c, axis, turns, r, len) => {
    const [ax, az] = axis;
    return tube(Array.from({ length: turns * 8 + 1 }, (_, i) => { const t = i / (turns * 8); const a = t * turns * TAU; const s = (t - 0.5) * len; return [c[0] + ax * s + r * Math.cos(a) * -az, c[1] + r * Math.sin(a), c[2] + az * s + r * Math.cos(a) * ax]; }), 0.022, { radial: 5, seg: turns * 16 });
  };
  const arrow = (x, y, z, rz) => extrude([[-0.12, -0.03], [0.06, -0.03], [0.06, -0.06], [0.13, 0], [0.06, 0.06], [0.06, 0.03], [-0.12, 0.03]], 0.018, 0, { corner: 9 }).rot(0, 0, rz).at(x, y, z);
  const lower = [lump(-0.05, 0, Z - 0.1, 0.24, [1.25, 1, 0.75]), lump(-0.28, 0.03, Z - 0.02, 0.15), lump(0.18, -0.02, Z - 0.16, 0.15)];
  const upper = [lump(-0.16, 0, Z + 0.22, 0.18, [1.3, 1, 0.75]), lump(0.03, 0.02, Z + 0.28, 0.13)];
  const H = [-0.34, 0, Z + 0.1];
  const coilsLow = [helix([-0.12, -0.2, Z - 0.1], [1, 0], 3, 0.05, 0.36), helix([0.12, -0.18, Z - 0.2], [0.8, 0.6], 2, 0.045, 0.22)];
  const sheetsLow = [arrow(-0.3, -0.12, Z + 0.08, 0.2), arrow(-0.3, -0.14, Z + 0.03, 0.2)];
  const coilsUp = [helix([-0.15, -0.16, Z + 0.26], [1, 0.2], 3, 0.045, 0.3)];
  const site = lump(0.06, -0.02, Z + 0.07, 0.07, [1.3, 1.2, 0.6]);
  const key = [extrude([[0, -0.07], [0.2, -0.07], [0.26, 0], [0.2, 0.07], [0, 0.07], [-0.06, 0]], 0.1, 0.012, { corner: 9 }).at(0.2, 0, Z + 0.03)];
  const bits = [sphere(0.05, { seg: 8, rows: 6, bare: true }).at(0.62, -0.12, Z + 0.1), sphere(0.05, { seg: 8, rows: 6, bare: true }).at(0.7, 0.06, Z - 0.02)];
  const stand = [lathe([[0, 0], [0.26, 0], [0.27, 0.02], [0.07, 0.05], [0.035, 0.1], [0, 0.1]], { seg: 18 }), cylinder(0.02, Z - 0.28, { seg: 6 }).at(-0.05, 0, 0.08)];
  const label = decal((pen) => pen.text('E', 0, 0.12, 0.08)).at(0, 0, 0.051);
  return {
    parts: [part('stand', 'stone', null, ...stand), part('mark', 'ink', null, label), part('lower', 'cloth', tone, ...lower), part('coils', 'clay', 'a', ...coilsLow, ...sheetsLow),
      part('upper', 'cloth', tone, ...upper, ...coilsUp), with_(part('site', 'wax', 'c', site), { outline: 0.5 }), part('substrate', 'cloth', 'a', ...key), with_(part('product', 'cloth', 'a', ...bits), { outline: 0.6 })],
    anchors: { site: [0.06, -0.05, Z + 0.1], substrate: [0.36, 0, Z + 0.16], top: [-0.1, 0, Z + 0.46] },
    sockets: { site: { at: [0.3, 0, Z + 0.08], dir: [1, 0, 0] } },
    channels: {
      angle: (m, v) => { const k = clamp01(v); m.pose('upper', rotAbout(H, [0, 1, 0], 0.5 * (1 - k) - 0.12)); m.pose('substrate', shift(-0.2 * k, 0, 0)); m.show('product', k < 0.08); },
      glow: glow(['site', 'substrate'], 'ember', 'c', 0.7),
    },
    ranges: { angle: [0, 1, 0.45], glow: [0, 1, 0] },
    footprint: { w: 1.15, d: 0.6 }, eye: [0.2, -0.3, Z],
  };
}

// ---------------------------------------------------------------- neuron: with the next cell

/** A nerve cell and the dendrite of the next one: body with nucleus and hillock, a branching crown, a myelinated axon with nodes, and a synapse at its end. */
export function neuronFull(p = {}, rng) {
  const tone = p.tone ?? 'd';
  const S = [-0.62, 0, 0.32];
  const soma = sphere(0.2, { seg: 16, rows: 12, squash: [1.15, 1, 0.9] }).at(...S);
  const hillock = lathe([[0.1, 0], [0.04, 0.12], [0.022, 0.16]], { seg: 10 }).rot(0, PI / 2, 0).at(S[0] + 0.16, 0, S[2]);
  const nucleus = sphere(0.08, { seg: 8, rows: 6, bare: true }).at(S[0] + 0.03, S[1] - 0.15, S[2] + 0.05);
  const branch = (from, a, len, z, depth) => {
    const tip = [from[0] + len * Math.cos(a), from[1] + len * Math.sin(a) * 0.65, from[2] + z];
    const out = [tube([from, [(from[0] + tip[0]) / 2, (from[1] + tip[1]) / 2, (from[2] + tip[2]) / 2 + 0.02], tip], 0.03 * (depth + 1) * 0.6, { radial: 5, seg: 6, taper: (t) => 1 - 0.6 * t })];
    if (depth > 0) for (const d of [-0.5, 0.45]) out.push(...branch(tip, a + d + rng.range(-0.1, 0.1), len * 0.6, z * 0.4 + 0.03, depth - 1));
    return out;
  };
  const crown = [2.0, 2.6, 3.2, 3.8, 4.4, 1.4].flatMap((a, i) => branch([S[0] + 0.16 * Math.cos(a), S[1] + 0.13 * Math.sin(a), S[2]], a, 0.19 + 0.03 * (i % 3), [0.14, -0.02, 0.18, 0.04, 0.1, 0.2][i], 1));
  const A0 = [S[0] + 0.32, 0, S[2]];
  const axonAt = (t) => [A0[0] + 0.72 * t, 0.06 * Math.sin(t * 5), S[2] - 0.1 * t + 0.03 * Math.sin(t * 7)];
  const axon = tube(Array.from({ length: 13 }, (_, i) => axonAt(i / 12)), 0.022, { radial: 5, seg: 24, caps: false });
  const sleeves = Array.from({ length: 5 }, (_, i) => { const [a, b] = [axonAt(0.07 + i * 0.175), axonAt(0.21 + i * 0.175)]; const d = b.map((c, k) => c - a[k]); return capsule(0.05, Math.hypot(...d) * 0.78, { seg: 8, cap: 3 }).aim(d).at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); });
  const E = axonAt(1);
  const ends = [[0.15, 0.12, 0.08], [0.2, 0, -0.02], [0.15, -0.13, 0.05]].map(([dx, dy, dz]) => [E[0] + dx, E[1] + dy, E[2] + dz]);
  const twigs = ends.map((q) => tube([E, [(E[0] + q[0]) / 2, (E[1] + q[1]) / 2, (E[2] + q[2]) / 2 + 0.02], q], 0.013, { radial: 4, seg: 4, caps: false }));
  const buttons = ends.map((q) => sphere(0.04, { seg: 8, rows: 6, bare: true }).at(...q));
  // the next cell's dendrite, across the cleft, and the vesicles waiting to cross it
  const next = ends.map((q) => tube([[q[0] + 0.07, q[1], q[2]], [q[0] + 0.2, q[1] * 0.6, q[2] - 0.03], [E[0] + 0.36, 0, E[2] - 0.05]], 0.02, { radial: 5, seg: 6, caps: false }));
  const trunk = tube([[E[0] + 0.36, 0, E[2] - 0.05], [E[0] + 0.44, 0.02, E[2] - 0.12], [E[0] + 0.44, 0.03, 0.08]], 0.032, { radial: 6, seg: 6 });
  const vesicles = ends.flatMap((q) => [0, 1].map((k) => sphere(0.012, { seg: 5, rows: 4, bare: true }).at(q[0] + 0.01 + 0.02 * k, q[1] + 0.015 * (k ? 1 : -1), q[2] + 0.01)));
  const stand = [extrude(roundRect(0.3, 0.24, 0.04, 3), 0.03, 0.008).at(S[0], 0, 0), cylinder(0.014, S[2] - 0.2, { seg: 5 }).at(S[0], 0.04, 0.03), extrude(roundRect(0.24, 0.2, 0.04, 3), 0.03, 0.008).at(E[0] + 0.44, 0.03, 0)];
  return {
    parts: [part('stand', 'stone', null, ...stand), part('dendrites', 'cloth', tone, ...crown), part('axon', 'cloth', tone, axon, hillock, ...twigs), with_(part('myelin', 'wax', 'c', ...sleeves), { outline: 0.6 }),
      part('soma', 'cloth', tone, soma), with_(part('nucleus', 'iron', 'd', nucleus), { outline: 0.5 }), with_(part('buttons', 'cloth', 'a', ...buttons), { outline: 0.6 }),
      part('next', 'cloth', 'e', ...next, trunk), with_(part('vesicles', 'wax', 'c', ...vesicles), { outline: 0.8 })],
    anchors: { soma: [S[0], S[1], S[2] + 0.2], ends: [E[0] + 0.2, 0, E[2] + 0.06], top: [S[0], 0, S[2] + 0.36], axon: axonAt(0.5), synapse: [E[0] + 0.28, 0, E[2]] },
    sockets: { in: { at: [S[0] - 0.42, 0, S[2] + 0.1], dir: [-1, 0, 0] }, out: { at: [E[0] + 0.44, 0, E[2]], dir: [1, 0, 0] } },
    channels: { glow: glow(['soma', 'buttons', 'vesicles'], 'ember', 'c', 0.7) },
    ranges: { glow: [0, 1, 0] },
    paths: { axon: Array.from({ length: 13 }, (_, i) => { const q = axonAt(i / 12); return [q[0], q[1], q[2] + 0.08]; }) },
    footprint: { w: 2.1, d: 0.8 }, eye: [S[0], -0.2, S[2]],
  };
}
