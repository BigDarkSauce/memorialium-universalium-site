// Mechanics: lever, gear, spring, pulley, pendulum, wheel.

import { part, box, cylinder, lathe, extrude, tube, torus, decal, roundRect, oval, TAU, turn, scaleAbout, shift, rotAbout } from './_h.js';

const PI = Math.PI;

export const lever = {
  family: 'mechanics',
  build() {
    const P = [0, 0, 0.24];
    const fulcrum = extrude([[-0.15, 0], [0.15, 0], [0.012, 0.24], [-0.012, 0.24]], 0.24).upright().at(0, 0.12, 0);
    const beam = extrude(roundRect(1.5, 0.07, 0.015, 2), 0.12, 0.01).upright().at(0, 0.06, 0.277);
    const saddle = box(0.09, 0.15, 0.014).at(0, 0, 0.23);
    const ticks = decal((pen) => { for (let i = -5; i <= 5; i += 1) pen.line([[i * 0.14, -0.035], [i * 0.14, i % 5 === 0 ? 0.03 : 0]]); }).upright().at(0, -0.062, 0.277);
    const hooks = [-1, 1].flatMap((s) => [torus(0.03, 0.008, { radial: 5, seg: 12 }).upright().at(s * 0.7, 0, 0.21), cylinder(0.008, 0.03, { seg: 5 }).at(s * 0.7, 0, 0.215)]);
    const moving = ['beam', 'ticks', 'hooks'];
    return {
      parts: [part('fulcrum', 'stone', null, fulcrum), part('beam', 'wood', null, beam), part('ticks', 'ink', 'paper', ticks), part('hooks', 'iron', null, ...hooks), part('saddle', 'brass', null, saddle)],
      anchors: { pivot: P, left: [-0.7, 0, 0.32], right: [0.7, 0, 0.32], top: [0, 0, 0.34] },
      sockets: { left: { at: [-0.7, 0, 0.32], dir: [0, 0, 1] }, right: { at: [0.7, 0, 0.32], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { angle: turn(moving, P, [0, 1, 0]) },
      ranges: { angle: [-0.3, 0.3, 0.12] },
      footprint: { w: 1.52, d: 0.26 }, eye: [0, 0, 0.3],
    };
  },
};

function gearOutline(n, root, tip) {
  const out = [];
  const pitch = TAU / n;
  for (let i = 0; i < n; i += 1) for (const [f, r] of [[0, root], [0.25, root], [0.36, tip], [0.64, tip], [0.75, root]]) { const a = (i + f) * pitch; out.push([r * Math.cos(a), r * Math.sin(a)]); }
  return out;
}

export const gear = {
  family: 'mechanics',
  build(p) {
    const C = [0, 0, 0.5];
    const teeth = Math.max(8, Math.min(24, Math.round(p.count ?? 14)));
    const holes = [oval(0.07, 0.07, 12), ...Array.from({ length: 5 }, (_, i) => { const a = (TAU * i) / 5 + 0.3; return oval(0.075, 0.075, 10).map(([x, y]) => [x + 0.22 * Math.cos(a), y + 0.22 * Math.sin(a)]); })];
    const disc = extrude(gearOutline(teeth, 0.36, 0.44), 0.1, 0.012, { holes, corner: 0.5 }).upright().at(0, 0.05, C[2]);
    const boss = extrude(oval(0.125, 0.125, 16), 0.16, 0.01, { holes: [oval(0.07, 0.07, 12)], corner: 9 }).upright().at(0, 0.08, C[2]);
    const axle = cylinder(0.068, 0.42, { seg: 12 }).alongY().at(0, -0.12, C[2]);
    const key = box(0.03, 0.05, 0.03, { over: 0 }).at(0, -0.12, C[2] + 0.055);
    const stand = [box(0.56, 0.4, 0.04).at(0, 0.12, 0), extrude([[-0.16, 0], [0.16, 0], [0.07, 0.58], [-0.07, 0.58]], 0.07).upright().at(0, 0.3, 0.04)];
    return {
      parts: [part('stand', 'iron', null, ...stand), part('axle', 'steel', null, axle, key), part('gear', 'brass', null, disc), part('boss', 'steel', null, boss)],
      anchors: { hub: [0, -0.12, C[2]], top: [0, 0, 0.94], mesh: [0.44, 0, C[2]] },
      sockets: { mesh: { at: [0.44, 0, C[2]], dir: [1, 0, 0] }, axle: { at: [0, -0.12, C[2]], dir: [0, -1, 0] } },
      channels: { angle: turn(['gear', 'boss', 'axle'], C, [0, 1, 0]) },
      ranges: { angle: [0, TAU, 0.15] },
      footprint: { w: 0.9, d: 0.44 }, eye: [0, -0.1, C[2]],
    };
  },
};

export const spring = {
  family: 'mechanics',
  build() {
    const [F, H, R] = [0.04, 0.7, 0.17];
    const turns = 6.5;
    const n = Math.round(turns * 12);
    const helix = Array.from({ length: n + 1 }, (_, i) => { const a = (TAU * turns * i) / n; return [R * Math.cos(a), R * Math.sin(a), F + 0.03 + ((H - 0.06) * i) / n]; });
    const coilSolid = [tube(helix, 0.025, { radial: 6, seg: n }), torus(R, 0.025, { radial: 6, seg: 20 }).at(0, 0, F + 0.027), torus(R, 0.025, { radial: 6, seg: 20 }).at(0, 0, F + H - 0.027)];
    const base = lathe([[0, 0], [0.27, 0], [0.28, 0.015], [0.26, 0.04], [0, 0.04]]);
    const top = cylinder(0.22, 0.035, { seg: 20 }).at(0, 0, F + H);
    const load = lathe([[0, 0], [0.14, 0], [0.155, 0.02], [0.155, 0.14], [0.12, 0.17], [0.03, 0.17], [0.03, 0.2], [0.045, 0.21], [0, 0.215]], { seg: 16 }).at(0, 0, F + H + 0.035);
    return {
      parts: [part('base', 'iron', null, base), part('coil', 'steel', null, ...coilSolid), part('top', 'steel', 'd', top), part('load', 'brass', null, load)],
      anchors: { top: [0, 0, F + H + 0.25], base: [0, 0, 0], mid: [R, 0, F + H / 2] },
      sockets: { top: { at: [0, 0, F + H + 0.25], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { length: (m, v) => { m.pose('coil', scaleAbout([0, 0, F], 1, 1, v)); m.pose(['top', 'load'], shift(0, 0, (v - 1) * H)); } },
      ranges: { length: [0.5, 1.35, 1] },
      footprint: { w: 0.58, d: 0.58 }, eye: [0, 0, 0.4],
    };
  },
};

export const pulley = {
  family: 'mechanics',
  build() {
    const C = [-0.06, 0, 0.72];
    const R = 0.16;
    const frame = [box(0.62, 0.4, 0.04), box(0.06, 0.06, 1).at(0.25, 0, 0.04), box(0.52, 0.055, 0.055).at(0.02, 0, 1.02), extrude([[0, 0], [0.2, 0.2], [0.2, 0.26], [-0.06, 0]], 0.04).upright().at(0.045, 0.02, 0.8)];
    const sheave = lathe([[0.03, -0.035], [0.175, -0.035], [0.175, -0.02], [0.14, 0], [0.175, 0.02], [0.175, 0.035], [0.03, 0.035]], { seg: 20 }).alongY().at(...C);
    const marks = decal((pen) => { for (let i = 0; i < 4; i += 1) { const a = (TAU * i) / 4 + 0.4; pen.dot(0.09 * Math.cos(a), 0.09 * Math.sin(a), 0.03); } pen.ring(0, 0, 0.13, 20); }).upright().at(C[0], -0.0365, C[2]);
    const bolt = cylinder(0.026, 0.13, { seg: 8 }).alongY().at(C[0], -0.065, C[2]);
    const straps = [-1, 1].map((s) => extrude(roundRect(0.06, 0.3, 0.025, 2), 0.008).upright().at(C[0], s * 0.052 + 0.004, C[2] + 0.1));
    const eye = [torus(0.03, 0.008, { radial: 5, seg: 12 }).upright().at(C[0], 0, C[2] + 0.26), cylinder(0.01, 0.05, { seg: 5 }).at(C[0], 0, C[2] + 0.25)];
    const over = Array.from({ length: 9 }, (_, i) => { const a = PI - (PI * i) / 8; return [C[0] + (R - 0.01) * Math.cos(a), 0, C[2] + (R - 0.01) * Math.sin(a)]; });
    const rope = tube([[C[0] - R + 0.01, 0, 0.3], ...over, [C[0] + R - 0.01, 0, 0.26]], 0.013, { radial: 5, seg: 36, sharp: true });
    const weight = lathe([[0, 0], [0.08, 0], [0.09, 0.02], [0.09, 0.14], [0.07, 0.17], [0.02, 0.17], [0.02, 0.2], [0, 0.2]], { seg: 12 }).at(C[0] - R + 0.01, 0, 0.1);
    const pull = torus(0.035, 0.01, { radial: 5, seg: 12 }).upright().at(C[0] + R - 0.01, 0, 0.225);
    return {
      parts: [
        part('frame', 'wood', null, ...frame), part('straps', 'iron', null, ...straps, ...eye), part('sheave', 'brass', null, sheave), part('marks', 'ink', null, marks),
        part('bolt', 'steel', null, bolt), part('rope', 'cloth', 'c', rope), part('weight', 'iron', null, weight), part('pull', 'brass', null, pull),
      ],
      anchors: { axle: C, weight: [C[0] - R, 0, 0.2], pull: [C[0] + R, 0, 0.2], top: [0, 0, 1.08] },
      sockets: { load: { at: [C[0] - R + 0.01, 0, 0.1], dir: [0, 0, -1] }, pull: { at: [C[0] + R - 0.01, 0, 0.19], dir: [0, 0, -1] } },
      channels: { angle: turn(['sheave', 'marks'], C, [0, 1, 0]) },
      ranges: { angle: [0, TAU, 0] },
      footprint: { w: 0.64, d: 0.42 }, eye: C,
    };
  },
};

export const pendulum = {
  family: 'mechanics',
  build() {
    const P = [0, -0.09, 0.98];
    const frame = [extrude(roundRect(0.6, 0.36, 0.03), 0.04, 0.01), box(0.05, 0.05, 1).at(0, 0.12, 0.04), box(0.05, 0.27, 0.04).at(0, 0.005, 1)];
    const clamp = cylinder(0.022, 0.05, { seg: 8 }).alongY().at(P[0], P[1] - 0.025, P[2]);
    const half = Array.from({ length: 15 }, (_, i) => { const a = PI + (PI * i) / 14; return [0.3 * Math.cos(a), 0.3 * Math.sin(a)]; });
    const plate = extrude(half, 0.008).upright().at(0, 0.03, P[2]);
    const ticks = decal((pen) => { for (let i = 0; i <= 12; i += 1) { const a = PI + (PI * i) / 12; const r0 = i % 3 === 0 ? 0.22 : 0.25; pen.line([[r0 * Math.cos(a), r0 * Math.sin(a)], [0.285 * Math.cos(a), 0.285 * Math.sin(a)]]); } }).upright().at(0, 0.021, P[2]);
    const string = tube([[P[0], P[1], P[2]], [P[0], P[1], 0.3]], 0.006, { radial: 4, caps: false });
    const bob = lathe([[0, 0], [0.05, 0.008], [0.09, 0.06], [0.09, 0.1], [0.05, 0.15], [0.014, 0.17], [0.014, 0.19], [0, 0.19]], { seg: 16 }).at(P[0], P[1], 0.12);
    return {
      parts: [part('frame', 'wood', null, ...frame), part('plate', 'paper', null, plate), part('ticks', 'ink', null, ticks), part('clamp', 'brass', null, clamp), part('string', 'ink', null, string), part('bob', 'brass', null, bob)],
      anchors: { pivot: P, bob: [P[0], P[1], 0.2], top: [0, 0, 1.06] },
      sockets: { bob: { at: [P[0], P[1], 0.12], dir: [0, 0, -1] } },
      channels: { angle: turn(['string', 'bob'], P, [0, -1, 0]) },
      ranges: { angle: [-0.6, 0.6, 0.38] },
      footprint: { w: 0.7, d: 0.4 }, eye: [P[0], P[1], 0.2],
    };
  },
};

export const wheel = {
  family: 'mechanics',
  build() {
    const C = [0, 0, 0.5];
    const tyre = torus(0.47, 0.03, { radial: 6, seg: 28 }).upright().at(...C);
    const felloe = lathe([[0.4, -0.035], [0.455, -0.035], [0.455, 0.035], [0.4, 0.035], [0.4, -0.035]], { seg: 24 }).alongY().at(...C);
    const spokes = Array.from({ length: 10 }, (_, i) => { const a = (TAU * i) / 10; return cylinder(0.024, 0.32, { r2: 0.017, seg: 6 }).at(0, 0, 0.085).aim([Math.cos(a), 0, Math.sin(a)]).at(...C); });
    const hub = lathe([[0, -0.1], [0.045, -0.1], [0.06, -0.075], [0.1, -0.055], [0.105, 0], [0.1, 0.055], [0.06, 0.075], [0.045, 0.1], [0, 0.1]], { seg: 16 }).alongY().at(...C);
    const bands = [-0.062, 0.062].map((y) => lathe([[0.092, -0.01], [0.092, 0.01]], { seg: 16 }).alongY().at(C[0], y, C[2]));
    const axle = cylinder(0.03, 0.34, { seg: 8 }).alongY().at(0, -0.17, C[2]);
    const chocks = [-1, 1].map((s) => extrude([[s * 0.06, 0], [s * 0.23, 0], [s * 0.23, 0.05]], 0.12).upright().at(0, 0.06, 0));
    const rolling = ['tyre', 'felloe', 'spokes', 'hub', 'bands'];
    return {
      parts: [
        part('chocks', 'wood', 'c', ...chocks), part('axle', 'iron', null, axle), part('tyre', 'iron', null, tyre), part('felloe', 'wood', null, felloe),
        part('spokes', 'wood', null, ...spokes), part('hub', 'wood', null, hub), part('bands', 'iron', null, ...bands),
      ],
      anchors: { hub: [0, -0.1, C[2]], top: [0, 0, 1], rim: [0.5, 0, C[2]], ground: [0, 0, 0] },
      sockets: { axle: { at: [0, -0.17, C[2]], dir: [0, -1, 0] } },
      channels: { angle: turn(rolling, C, [0, 1, 0]) },
      ranges: { angle: [0, TAU, 0.2] },
      footprint: { w: 1.02, d: 0.36 }, eye: [0, -0.1, C[2]],
    };
  },
};
