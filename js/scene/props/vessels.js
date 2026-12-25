// Vessels and flow: beaker, valve, and the rotary pump. (Tank, pipe and the hand pump are in flowparts.js.)

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, decal, roundRect, TAU, heat, turn, level, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;

export const beaker = {
  family: 'vessels',
  build(p) {
    const spoutAt = -2.3; // toward the front left
    const lip = (q) => {
      const d = Math.atan2(Math.sin(Math.atan2(q[1], q[0]) - spoutAt), Math.cos(Math.atan2(q[1], q[0]) - spoutAt));
      const w = Math.max(0, 1 - Math.abs(d) / 0.45) * Math.max(0, Math.min(1, (q[2] - 0.66) / 0.14));
      return [q[0] * (1 + 0.2 * w), q[1] * (1 + 0.2 * w), q[2] - 0.02 * w];
    };
    // one wall, not two: the near side is a dither, the far side stays whole (js/scene/materials.js)
    const glass = lathe([[0, 0], [0.3, 0], [0.32, 0.025], [0.32, 0.77], [0.35, 0.8], [0.345, 0.812], [0.325, 0.8]], { rim: 0.9 }).warp(lip, 40);
    const liquid = lathe([[0, 0.04], [0.296, 0.04], [0.296, 0.74], [0, 0.74]]);
    const marks = decal((pen) => {
      for (let i = 0; i < 9; i += 1) { const y = 0.16 + 0.07 * i; pen.line([[-0.05, y], [i % 2 ? -0.01 : 0.04, y]]); }
      pen.text('250', 0.0, 0.76 - 0.1, 0.035, 'left');
    }).upright().at(0.02, -0.324, 0);
    return {
      parts: [part('liquid', 'water', p.tone ?? null, liquid), part('marks', 'ink', null, marks), part('glass', 'glass', null, glass)],
      anchors: { rim: [0, 0, 0.8], spout: [-0.26, -0.29, 0.78], surface: [0, 0, 0.5], base: [0, 0, 0] },
      sockets: { in: { at: [0, 0, 0.85], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { level: level('liquid', 0.04), heat: heat(['liquid']) },
      ranges: { level: [0, 1, p.fill ?? 0.6], heat: [0, 1, 0] },
      footprint: { w: 0.72, d: 0.72 }, eye: [0, 0, 0.4],
    };
  },
};

export const valve = {
  family: 'vessels',
  build(p) {
    const Z = 0.2;
    const body = lathe([[0, -0.4], [0.14, -0.4], [0.14, -0.36], [0.09, -0.36], [0.09, -0.15], [0.135, -0.08], [0.155, 0], [0.135, 0.08], [0.09, 0.15], [0.09, 0.36], [0.14, 0.36], [0.14, 0.4], [0, 0.4]]).alongX().at(0, 0, Z);
    const bonnet = lathe([[0.1, 0], [0.1, 0.05], [0.06, 0.08], [0.06, 0.2], [0.085, 0.22], [0.085, 0.25], [0.035, 0.26], [0.035, 0.3], [0, 0.3]], { seg: 16 }).at(0, 0, 0.33);
    const stem = cylinder(0.018, 0.3, { seg: 6 }).at(0, 0, 0.6);
    const wheel = [torus(0.17, 0.022, { radial: 6, seg: 20 }).at(0, 0, 0.88), box(0.32, 0.024, 0.018, { over: 0 }).at(0, 0, 0.871), box(0.024, 0.32, 0.018, { over: 0 }).at(0, 0, 0.871), cylinder(0.04, 0.045, { seg: 8 }).at(0, 0, 0.86)];
    const open = (m, v) => {
      const k = clamp01(v);
      m.pose('wheel', shift(0, 0, 0.07 * k).multiply(rotAbout([0, 0, 0], [0, 0, 1], k * TAU * 1.25)));
      m.pose('stem', shift(0, 0, 0.07 * k));
    };
    return {
      parts: [part('body', 'iron', p.tone ?? 'b', body), part('bonnet', 'brass', null, bonnet), part('stem', 'steel', null, stem), part('wheel', 'cloth', 'a', ...wheel)],
      anchors: { a: [-0.4, 0, Z], b: [0.4, 0, Z], wheel: [0, 0, 0.92] },
      sockets: { a: { at: [-0.4, 0, Z], dir: [-1, 0, 0] }, b: { at: [0.4, 0, Z], dir: [1, 0, 0] } },
      channels: { angle: open },
      ranges: { angle: [0, 1, 0.3] },
      paths: { run: [[-0.4, 0, Z], [0.4, 0, Z]] },
      footprint: { w: 0.82, d: 0.38 }, eye: [0, 0, Z],
    };
  },
};

export const pump = {
  family: 'vessels',
  build(p) {
    const C = [0, -0.14, 0.4];
    const skid = [box(1, 0.44, 0.05).at(0, 0.12, 0), box(0.3, 0.3, 0.1).at(0, 0.27, 0.05), box(0.24, 0.1, 0.1).at(0, -0.14, 0.05)];
    const motorProfile = [[0, 0], [0.15, 0], [0.17, 0.03]];
    for (let z = 0.06; z < 0.4; z += 0.06) motorProfile.push([0.17, z], [0.195, z], [0.195, z + 0.025], [0.17, z + 0.025]);
    motorProfile.push([0.17, 0.43], [0.15, 0.46], [0, 0.46]);
    const motor = lathe(motorProfile, { seg: 18 }).alongY().at(0, 0.04, C[2]);
    const cowl = lathe([[0, 0.46], [0.16, 0.46], [0.16, 0.53], [0.12, 0.55], [0, 0.55]], { seg: 18 }).alongY().at(0, 0.04, C[2]);
    const coupling = cylinder(0.07, 0.1, { seg: 10 }).alongY().at(0, -0.06, C[2]);
    const casing = lathe([[0, 0], [0.27, 0], [0.31, 0.03], [0.31, 0.11], [0.27, 0.14], [0.22, 0.14], [0.22, 0.125], [0.26, 0.11], [0.26, 0.03], [0, 0.03]]).upright().at(0, -0.06, C[2]);
    const outlet = [cylinder(0.07, 0.3, { seg: 12 }).at(0.22, -0.13, C[2] + 0.1), cylinder(0.11, 0.025, { seg: 12 }).at(0.22, -0.13, C[2] + 0.4)];
    const cover = lathe([[0.06, 0.14], [0.22, 0.14]], { seg: 20 }).upright().at(0, -0.06, C[2]);
    const inlet = [cylinder(0.06, 0.2, { seg: 12 }).upright().at(0, -0.19, C[2]), cylinder(0.1, 0.025, { seg: 12 }).upright().at(0, -0.39, C[2])];
    const vane = () => extrude([[0.05, -0.012], [0.11, 0.0], [0.17, 0.04], [0.2, 0.1], [0.185, 0.105], [0.15, 0.055], [0.1, 0.022], [0.05, 0.012]], 0.07);
    const impeller = [...Array.from({ length: 6 }, (_, i) => vane().rot(PI / 2, (TAU * i) / 6, 0).at(0, -0.1, C[2])), cylinder(0.05, 0.09, { seg: 8 }).upright().at(0, -0.095, C[2])];
    return {
      parts: [
        part('skid', 'iron', null, ...skid), part('motor', 'cloth', 'd', motor), part('cowl', 'ink', null, cowl, coupling), part('casing', 'iron', p.tone ?? 'b', casing, ...outlet),
        part('impeller', 'brass', null, ...impeller), part('inlet', 'steel', null, ...inlet), part('cover', 'glass', null, cover),
      ],
      anchors: { inlet: [0, -0.41, C[2]], outlet: [0.22, -0.13, C[2] + 0.43], motor: [0, 0.3, C[2] + 0.2], eye: [0, -0.2, C[2]] },
      sockets: { in: { at: [0, -0.41, C[2]], dir: [0, -1, 0] }, out: { at: [0.22, -0.13, C[2] + 0.43], dir: [0, 0, 1] } },
      channels: { angle: turn('impeller', [0, 0, C[2]], [0, 1, 0]), heat: heat(['motor']) },
      ranges: { angle: [0, TAU, 0.3], heat: [0, 1, 0] },
      paths: { run: [[0, -0.41, C[2]], [0, -0.13, C[2]], [0.22, -0.13, C[2]], [0.22, -0.13, C[2] + 0.43]] },
      footprint: { w: 1.02, d: 1.04 }, eye: [0, -0.2, C[2]],
    };
  },
};
