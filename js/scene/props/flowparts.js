// Things that carry a flow (critic round 2, item 10): wire, charge, gas particle, turbine, tank,
// pipe and the hand pump. Each is rebuilt to read as the thing at tile size.

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, decal, roundRect, smoothProfile, TAU, glow, turn, level, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
/** A painted highlight: a pale patch on the side of a ball that faces the light. */
const glint = (R, at, k = 0.3, bare = true) => sphere(R * k, { seg: 8, rows: 5, squash: [1, 0.35, 0.75], bare }).rot(0.5, 0, -0.6).at(at[0] - R * 0.42, at[1] - R * 0.66, at[2] + R * 0.5);

// ---------------------------------------------------------------- wire

// ---------------------------------------------------------------- charge, gas particle (atom variants)

/** One charge carrier: a bead that rides a wire, marked with its sign. Atom variant "ion". */
export const charge = {
  family: 'matter',
  build(p) {
    const R = 0.17;
    const minus = /electron|minus|negative/i.test(p.variant ?? '');
    const cross = minus ? roundRect(0.13, 0.034, 0.01, 2) : [[-0.064, -0.017], [-0.017, -0.017], [-0.017, -0.064], [0.017, -0.064], [0.017, -0.017], [0.064, -0.017], [0.064, 0.017], [0.017, 0.017], [0.017, 0.064], [-0.017, 0.064], [-0.017, 0.017], [-0.064, 0.017]];
    const bead = (x) => sphere(R, { seg: 18, rows: 12, bare: true }).at(x, 0, R);
    const sign = (x) => [extrude(cross, 0.012, 0).upright().at(x, -R * 0.955, R), extrude(cross, 0.012, 0).at(x, 0, R * 1.955)];
    const xs = [0, -0.42, 0.42];
    return {
      parts: xs.flatMap((x, i) => [
        part(`bead${i}`, 'cloth', p.tone ?? 'a', bead(x)), part(`bead${i}-sign`, 'paper', null, ...sign(x)),
        with_(part(`bead${i}-glint`, 'paper', null, glint(R, [x, 0, R], 0.26)), { outline: 0 }),
      ]),
      anchors: { centre: [0, 0, R], top: [0, 0, R * 2] },
      sockets: {},
      channels: {
        count: (m, v) => xs.forEach((_, i) => m.show(m.ids(`bead${i}`), i < Math.max(1, Math.round(v)))),
        glow: (m, v) => { for (let i = 0; i < 3; i += 1) { m.tint(`bead${i}`, 'ember', 'c', clamp01(v)); m.glow(`bead${i}`, clamp01(v) * 0.5); } },
      },
      ranges: { count: [1, 3, 1], glow: [0, 1, 0] },
      footprint: { w: R * 2.1, d: R * 2.1 }, eye: [0, 0, R],
    };
  },
};

/** One particle of a gas: a small shaded ball with a painted highlight. A hundred are drawn as instances of this one. */
export const particle = {
  family: 'matter',
  build(p) {
    const R = 0.13;
    return {
      parts: [with_(part('ball', 'cloth', p.tone ?? 'd', sphere(R, { seg: 14, rows: 10, bare: true }).at(0, 0, R)), { outline: 0.6 }), with_(part('glint', 'paper', null, glint(R, [0, 0, R], 0.34, false)), { outline: 0 })],
      anchors: { top: [0, 0, R * 2], centre: [0, 0, R] },
      sockets: {},
      channels: { glow: glow(['ball'], 'ember', 'c', 0.5), count: (m, v) => m.show(['ball', 'glint'], v >= 0.5) },
      ranges: { glow: [0, 1, 0], count: [0, 1, 1] },
      footprint: { w: R * 2, d: R * 2 }, eye: [0, 0, R],
    };
  },
};

// ---------------------------------------------------------------- turbine

function windTurbine() {
  const C = [0, -0.16, 1.12];
  const base = lathe([[0, 0], [0.2, 0], [0.2, 0.03], [0.09, 0.05], [0.075, 0.09], [0, 0.09]], { seg: 18 });
  const tower = lathe([[0.06, 0.05], [0.034, 1.08]], { seg: 14 });
  const door = decal((pen) => pen.line([[-0.02, 0.1], [-0.02, 0.2], [0.02, 0.2], [0.02, 0.1]])).upright().at(0, -0.062, 0);
  const nacelle = lathe(smoothProfile([[0, -0.12], [0.055, -0.1], [0.07, 0.02], [0.062, 0.2], [0.03, 0.27], [0, 0.28]], 2), { seg: 12, rim: 9, crease: 60 }).rot(PI / 2, 0, 0).at(0, 0.02, C[2]);
  const spinner = lathe(smoothProfile([[0.055, 0], [0.05, 0.05], [0.03, 0.095], [0, 0.11]], 2), { seg: 12, rim: 9, crease: 60 }).rot(PI / 2, 0, 0).at(0, C[1] + 0.06, C[2]);
  const foil = [[-0.03, 0.04], [-0.045, 0.16], [-0.03, 0.4], [-0.012, 0.6], [0.006, 0.6], [0.024, 0.4], [0.034, 0.16], [0.03, 0.04]];
  const blades = [0, 1, 2].map((i) => extrude(foil, 0.016, 0, { corner: 9 }).upright().rot(0, (TAU * i) / 3 + 0.5, 0).at(0, C[1] + 0.035, C[2]));
  return {
    parts: [part('base', 'stone', null, base), part('tower', 'paper', null, tower), part('door', 'ink', null, door), part('nacelle', 'steel', null, nacelle), part('blades', 'paper', null, ...blades), part('hub', 'cloth', 'a', spinner)],
    anchors: { hub: [0, C[1] - 0.06, C[2]], top: [0, 0, 1.5], foot: [0, 0, 0] },
    sockets: { wind: { at: [0, C[1] - 0.06, C[2]], dir: [0, -1, 0] }, foot: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { angle: turn(['blades', 'hub'], C, [0, 1, 0]) },
    ranges: { angle: [0, TAU, 0.5] },
    footprint: { w: 1.1, d: 0.5 }, eye: [0, C[1] - 0.1, C[2]],
  };
}

function steamTurbine() {
  const C = [0, 0, 0.5];
  const bed = [box(1.3, 0.56, 0.06), ...[-0.5, 0.5].map((x) => extrude([[-0.1, 0], [0.1, 0], [0.06, 0.4], [-0.06, 0.4]], 0.34, 0).upright().rot(0, 0, PI / 2).at(x - 0.17, 0, 0.06))];
  const shaft = cylinder(0.04, 1.36, { seg: 10 }).alongX().at(-0.68, 0, C[2]);
  const coupling = [lathe([[0.04, 0], [0.09, 0], [0.09, 0.06], [0.04, 0.06]], { seg: 12 }).alongX().at(0.66, 0, C[2])];
  // the lower half of the casing, and the back quarter of the upper half: the rotor is seen from the front
  const casing = lathe([[0.3, -0.2], [0.36, -0.2], [0.36, 0.2], [0.3, 0.2], [0.3, -0.2]], { seg: 28, cut: 2.3 }).rot(0, 0, -PI * 0.9).alongX().at(0, 0, C[2]);
  const discs = [-0.1, 0.1].map((x) => cylinder(0.17, 0.03, { seg: 20 }).alongX().at(x - 0.015, 0, C[2]));
  const blades = [-0.1, 0.1].flatMap((x, row) => Array.from({ length: 14 }, (_, i) => box(0.026, 0.05, 0.11, { over: 0 }).rot(0, 0, 0.5).at(x, 0, 0.17).rot((TAU * (i + row * 0.5)) / 14, 0, 0).at(0, 0, C[2])));
  const nozzle = [tube([[-0.34, -0.5, 0.95], [-0.3, -0.36, 0.86], [-0.14, -0.24, 0.72]], 0.05, { radial: 8, taper: (t) => 1 - 0.4 * t }), lathe([[0.05, 0], [0.085, 0], [0.085, 0.03], [0.05, 0.03]], { seg: 10 }).aim([0.04, 0.14, -0.09]).at(-0.34, -0.5, 0.95)];
  const exhaust = [cylinder(0.11, 0.14, { seg: 12 }).at(0.12, 0.3, 0.06), lathe([[0.11, 0], [0.15, 0], [0.15, 0.03], [0.11, 0.03]], { seg: 12 }).at(0.12, 0.3, 0.2)];
  return {
    parts: [part('bed', 'iron', null, ...bed), part('casing', 'cloth', 'd', casing), part('exhaust', 'iron', null, ...exhaust), part('shaft', 'steel', null, shaft, ...coupling), part('rotor', 'steel', null, ...discs), part('blades', 'brass', null, ...blades), part('nozzle', 'cloth', 'a', ...nozzle)],
    anchors: { rotor: [0, -0.2, C[2]], top: [0, 0, 0.98], shaft: [0.72, 0, C[2]], inlet: [-0.34, -0.5, 0.95] },
    sockets: { shaft: { at: [0.72, 0, C[2]], dir: [1, 0, 0] }, inlet: { at: [-0.34, -0.5, 0.95], dir: [-0.24, -0.84, 0.54].map((c) => c / Math.hypot(0.24, 0.84, 0.54)) } },
    channels: { angle: turn(['rotor', 'blades', 'shaft'], C, [1, 0, 0]) },
    ranges: { angle: [0, TAU, 0.2] },
    paths: { steam: [[-0.34, -0.5, 0.95], [-0.14, -0.24, 0.72], [0, -0.1, 0.62]] },
    footprint: { w: 1.4, d: 0.9 }, eye: [0, -0.3, C[2]],
  };
}

export const turbine = {
  family: 'heat',
  variants: ['wind', 'steam'],
  build(p) { return /steam|gas|water|rotor|engine/i.test(p.variant ?? '') ? steamTurbine() : windTurbine(); },
};

// ---------------------------------------------------------------- tank

export const tank = {
  family: 'vessels',
  variants: ['open', 'closed', 'glass'],
  build(p) {
    const [R, F, T] = [0.42, 0.16, 0.86];
    const glassy = /glass/i.test(p.variant ?? '');
    const wall = [[0, F - 0.04], [R + 0.02, F - 0.04], [R + 0.02, T], [R + 0.045, T], [R + 0.045, T + 0.04], [R - 0.02, T + 0.04], [R - 0.02, F], [0, F]];
    const body = glassy ? lathe([[0, F - 0.04], [R + 0.02, F - 0.04], [R + 0.02, T + 0.04], [R, T + 0.04]], { seg: 28, rim: 1 }) : lathe(wall, { seg: 28, cut: 1.5 });
    const water = lathe([[0, F + 0.002], [R - 0.025, F + 0.002], [R - 0.025, T - 0.03], [0, T - 0.03]], { seg: 24 });
    const hoops = [0.34, 0.66].map((z) => torus(R + 0.022, 0.012, { radial: 5, seg: 28, arc: glassy ? TAU : TAU - 1.5 }).rot(0, 0, glassy ? 0 : PI / 4 + 0.75 - PI / 2).at(0, 0, z));
    const legs = [0.5, 2.6, 4.7].map((a) => box(0.1, 0.1, F - 0.04).at((R - 0.06) * Math.cos(a), (R - 0.06) * Math.sin(a), 0));
    const lid = /closed/i.test(p.variant ?? '') ? [lathe(smoothProfile([[R + 0.045, T + 0.04], [R * 0.8, T + 0.12], [R * 0.35, T + 0.17], [0, T + 0.18]], 2), { seg: 28, rim: 9, cut: 1.5 })] : [];
    // outlet at the foot, on the right: a short pipe, a tap and its handle
    const O = [R + 0.02, 0, F + 0.07];
    const nozzle = [cylinder(0.045, 0.2, { seg: 10 }).alongX().at(O[0], 0, O[2]), lathe([[0.045, 0], [0.065, 0], [0.065, 0.025], [0.045, 0.025]], { seg: 10 }).alongX().at(O[0] + 0.2, 0, O[2])];
    const tap = [cylinder(0.06, 0.07, { seg: 10 }).at(O[0] + 0.09, 0, O[2] - 0.035), cylinder(0.014, 0.1, { seg: 6 }).at(O[0] + 0.09, 0, O[2] + 0.03), box(0.16, 0.03, 0.025).at(O[0] + 0.09, 0, O[2] + 0.12)];
    // inlet over the rim, at the back left
    const inlet = tube([[-0.62, 0.16, 0.04], [-0.62, 0.16, T + 0.2], [-0.56, 0.15, T + 0.27], [-0.3, 0.1, T + 0.27], [-0.24, 0.09, T + 0.2], [-0.24, 0.09, T + 0.1]], 0.04, { radial: 7, sharp: true, seg: 24 });
    const gaugeTube = cylinder(0.018, T - F - 0.1, { seg: 6 }).at(-(R + 0.05) * 0.72, -(R + 0.05) * 0.72, F + 0.04);
    const marks = decal((pen) => { for (let i = 0; i <= 5; i += 1) { const y = F + 0.06 + ((T - F - 0.14) * i) / 5; pen.line([[0.03, y], [i % 5 === 0 ? 0.1 : 0.07, y]]); } }).upright().rot(0, 0, PI / 4).at(-(R + 0.055) * 0.72, -(R + 0.055) * 0.72, 0);
    return {
      parts: [
        part('legs', 'iron', null, ...legs), part('inlet', 'iron', 'b', inlet), part('water', 'water', p.tone ?? null, water),
        part('hoops', 'iron', null, ...hoops), part('nozzle', 'brass', null, ...nozzle), part('tap', 'cloth', 'a', ...tap), part('marks', 'ink', null, marks),
        part('gauge', 'glass', null, gaugeTube), part('body', glassy ? 'glass' : 'steel', null, body, ...lid),
      ],
      anchors: { inlet: [-0.24, 0.09, T + 0.1], outlet: [O[0] + 0.23, 0, O[2]], surface: [0, 0, F + (T - F) * 0.5], top: [0, 0, T + 0.05], tap: [O[0] + 0.09, 0, O[2] + 0.15] },
      sockets: { in: { at: [-0.62, 0.16, 0], dir: [0, 0, -1] }, out: { at: [O[0] + 0.23, 0, O[2]], dir: [1, 0, 0] } },
      channels: {
        level: level('water', F + 0.002),
        // width: how wide the outlet stands open
        width: (m, v) => { const k = 0.45 + 0.75 * clamp01(v); m.pose('nozzle', scaleAbout([O[0], 0, O[2]], 1, k, k)); m.pose('tap', rotAbout([O[0] + 0.09, 0, O[2]], [0, 0, 1], clamp01(v) * 1.5)); },
      },
      ranges: { level: [0, 1, p.fill ?? 0.6], width: [0, 1, 0.5] },
      paths: { fill: [[-0.62, 0.16, 0], [-0.62, 0.16, T + 0.27], [-0.24, 0.09, T + 0.27], [-0.24, 0.09, F + 0.1]], drain: [[R - 0.1, 0, O[2]], [O[0] + 0.23, 0, O[2]]] },
      footprint: { w: 1.36, d: 0.96 }, eye: [0, 0, 0.5],
    };
  },
};

// ---------------------------------------------------------------- pipe

export const pipe = {
  family: 'vessels',
  variants: ['straight', 'elbow'],
  build(p) {
    const Z = 0.24;
    const elbow = /elbow|bend|riser/i.test(p.variant ?? '');
    const flange = (x) => lathe([[0.1, 0], [0.165, 0], [0.165, 0.035], [0.1, 0.035]], { seg: 16 }).alongX().at(x, 0, Z);
    const bolts = (x) => Array.from({ length: 6 }, (_, i) => { const a = (TAU * i) / 6 + 0.5; return cylinder(0.016, 0.06, { seg: 6 }).alongX().at(x - 0.012, 0.135 * Math.cos(a), Z + 0.135 * Math.sin(a)); });
    const iron = [cylinder(0.105, 0.24, { seg: 16 }).alongX().at(-0.62, 0, Z), cylinder(0.105, 0.24, { seg: 16 }).alongX().at(0.38, 0, Z)];
    const sight = lathe([[0.1, -0.38], [0.1, 0.38]], { seg: 20, rim: 9 }).alongX().at(0, 0, Z);
    const core = cylinder(0.086, 1.22, { seg: 14 }).alongX().at(-0.61, 0, Z);
    const arrow = (x) => extrude([[-0.09, -0.018], [0.02, -0.018], [0.02, -0.05], [0.09, 0], [0.02, 0.05], [0.02, 0.018], [-0.09, 0.018]], 0.008, 0).upright().at(x, -0.087, Z);
    const saddles = [-0.5, 0.5].map((x) => extrude([[-0.13, 0], [0.13, 0], [0.1, 0.13], [0.06, 0.15], [-0.06, 0.15], [-0.1, 0.13]], 0.1, 0).upright().at(x, 0.05, 0));
    const riser = elbow ? [tube([[0.6, 0, Z], [0.7, 0, Z], [0.76, 0, Z + 0.08], [0.76, 0, Z + 0.46]], 0.105, { radial: 12, sharp: true, seg: 14, caps: false }), lathe([[0.1, 0], [0.165, 0], [0.165, 0.035], [0.1, 0.035]], { seg: 16 }).at(0.76, 0, Z + 0.46)] : [];
    const B = elbow ? [0.76, 0, Z + 0.5] : [0.64, 0, Z];
    return {
      parts: [
        part('saddles', 'stone', null, ...saddles), part('core', 'water', p.tone ?? null, core), with_(part('arrows', 'paper', null, arrow(-0.14), arrow(0.16)), { outline: 0.5 }),
        part('iron', 'iron', 'b', ...iron, ...riser), part('flanges', 'iron', 'b', flange(-0.655), flange(-0.415), flange(0.38), flange(0.62)), part('bolts', 'steel', null, ...bolts(-0.62), ...bolts(0.66)),
        part('sight', 'glass', null, sight),
      ],
      anchors: { a: [-0.66, 0, Z], b: B, top: [0, 0, Z + 0.17], bore: [0, 0, Z] },
      sockets: { a: { at: [-0.66, 0, Z], dir: [-1, 0, 0] }, b: { at: B, dir: elbow ? [0, 0, 1] : [1, 0, 0] } },
      // width: the stream fills more or less of the bore
      channels: { width: (m, v) => { const k = Math.max(0.08, clamp01(v)); m.pose('core', scaleAbout([0, 0, Z], 1, k, k)); m.pose('arrows', shift(0, 0.087 * (1 - k), 0)); } },
      ranges: { width: [0, 1, 1] },
      paths: { run: [[-0.66, 0, Z], [0.6, 0, Z], ...(elbow ? [[0.76, 0, Z + 0.08], B] : [B])] },
      footprint: { w: 1.36, d: 0.36 }, eye: [0, 0, Z],
    };
  },
};

// ---------------------------------------------------------------- pump (hand)

/** A cast-iron hand pump: a column, a spout with a drop on it, and a long handle that works the rod. */
export const handPump = {
  family: 'vessels',
  build(p) {
    const P = [-0.1, 0, 1.02];
    const slab = extrude(roundRect(0.62, 0.5, 0.03), 0.05, 0.012);
    const column = lathe([[0, 0.05], [0.16, 0.05], [0.17, 0.08], [0.1, 0.12], [0.085, 0.16], [0.085, 0.62], [0.115, 0.67], [0.115, 0.92], [0.13, 0.94], [0.13, 0.97], [0, 0.97]], { seg: 20 });
    const bands = [0.3, 0.5].map((z) => torus(0.088, 0.012, { radial: 5, seg: 18 }).at(0, 0, z));
    const spout = tube([[0.1, 0, 0.74], [0.26, 0, 0.76], [0.36, 0, 0.72], [0.4, 0, 0.62]], 0.045, { radial: 8, seg: 12, taper: (t) => 1 - 0.2 * t });
    const drop = lathe(smoothProfile([[0, 0], [0.028, 0.02], [0.03, 0.05], [0.012, 0.09], [0, 0.11]], 2), { seg: 10, rim: 9, crease: 70 }).at(0.4, 0, 0.44);
    const bracket = [box(0.05, 0.1, 0.12).at(-0.1, 0, 0.94), cylinder(0.016, 0.14, { seg: 6 }).alongY().at(P[0], -0.07, P[2])];
    const lever = tube([[0.03, 0, 1.06], P, [-0.34, 0, 0.94], [-0.62, 0, 0.74]], 0.022, { radial: 6, seg: 10, sharp: true });
    const grip = lathe([[0.022, 0], [0.032, 0.02], [0.032, 0.16], [0.022, 0.18], [0, 0.18]], { seg: 8 }).aim([-0.28, 0, -0.2]).at(-0.52, 0, 0.812);
    const rod = cylinder(0.014, 0.2, { seg: 6 }).at(0.03, 0, 0.9);
    const work = (m, v) => {
      const a = (clamp01(v) - 0.3) * 0.8;
      m.pose(['lever', 'grip'], rotAbout(P, [0, 1, 0], a));
      m.pose('rod', shift(0, 0, -0.13 * Math.sin(a)));
      m.pose('drop', scaleAbout([0.4, 0, 0.55], 0.4 + 0.9 * clamp01(v)));
    };
    return {
      parts: [
        part('slab', 'stone', null, slab), part('column', 'iron', p.tone ?? 'b', column, spout, ...bracket), part('bands', 'iron', null, ...bands),
        part('rod', 'steel', null, rod), part('lever', 'steel', null, lever), part('grip', 'wood', null, grip), part('drop', 'water', null, drop),
      ],
      anchors: { spout: [0.4, 0, 0.6], handle: [-0.62, 0, 0.74], top: [0, 0, 1.1], foot: [0, 0, 0.05] },
      sockets: { in: { at: [0, 0, 0], dir: [0, 0, -1] }, out: { at: [0.4, 0, 0.6], dir: [0, 0, -1] } },
      channels: { angle: work },
      ranges: { angle: [0, 1, 0.3] },
      paths: { run: [[0, 0, 0.05], [0, 0, 0.74], [0.36, 0, 0.74], [0.4, 0, 0.44]] },
      footprint: { w: 1.1, d: 0.5 }, eye: [0, -0.1, 0.7],
    };
  },
};

