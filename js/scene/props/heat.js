// Heat and energy: piston, heater, thermometer, gas-box, radiator, lamp. (Flame and sun are in light.js, the turbine in flowparts.js.)

import { part, box, cylinder, sphere, lathe, extrude, tube, torus, decal, roundRect, ring, TAU, glow, heat, turn, level, count, both, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;

export const piston = {
  family: 'heat',
  build() {
    const sleeveProfile = [[0.22, 0.45], [0.32, 0.45], [0.32, 0.5], [0.28, 0.5]];
    for (const z of [0.6, 0.7, 0.8, 0.9]) sleeveProfile.push([0.28, z], [0.335, z], [0.335, z + 0.03], [0.28, z + 0.03]);
    sleeveProfile.push([0.28, 1], [0, 1], [0, 0.96], [0.22, 0.96], [0.22, 0.45]);
    const sleeve = lathe(sleeveProfile, { cut: 1.9 });
    const plug = lathe([[0, 1], [0.045, 1], [0.045, 1.04], [0.028, 1.05], [0.028, 1.12], [0.012, 1.13], [0.012, 1.16], [0, 1.16]], { seg: 10 });
    const Z0 = 0.52;
    const crown = lathe([[0, 0], [0.214, 0], [0.214, 0.1], [0.2, 0.105], [0.2, 0.117], [0.214, 0.122], [0.214, 0.137], [0.2, 0.142], [0.2, 0.154], [0.214, 0.159], [0.214, 0.2], [0, 0.2]]).at(0, 0, Z0);
    const rings = [0.105, 0.142].map((z) => lathe([[0.217, z], [0.217, z + 0.012]]).at(0, 0, Z0));
    const pin = cylinder(0.036, 0.444, { seg: 10 }).alongY().at(0, -0.222, Z0 + 0.06);
    const rodShape = extrude([[-0.03, 0], [0.03, 0], [0.05, -0.36], [-0.05, -0.36]], 0.04).upright().at(0, 0.02, Z0 + 0.03);
    const bigEnd = torus(0.065, 0.028, { radial: 6, seg: 14 }).upright().at(0, 0, Z0 - 0.37);
    const base = box(0.74, 0.5, 0.05);
    const posts = [-1, 1].map((s) => box(0.07, 0.3, 0.42).at(s * 0.29, 0, 0.05));
    const moving = ['crown', 'rings', 'pin', 'rod'];
    // count: a few particles of the charge above the crown, seen through the cut
    const gas = Array.from({ length: 8 }, (_, i) => ({ ...part(`gas${i}`, 'cloth', 'a', sphere(0.028, { seg: 7, rows: 5, bare: i > 0 }).at(0.13 * Math.cos(i * 2.4 - 0.6), -0.02 - 0.12 * Math.abs(Math.sin(i * 2.4)), 0.8 + 0.018 * i)), outline: 0.6 }));
    const travel = (m, v) => m.pose(moving, shift(0, 0, clamp01(v) * 0.2));
    return {
      parts: [
        part('base', 'iron', null, base, ...posts), part('sleeve', 'steel', null, sleeve), part('plug', 'wax', null, plug),
        part('crown', 'brass', null, crown), part('rings', 'iron', null, ...rings), part('pin', 'steel', null, pin), part('rod', 'steel', 'd', rodShape, bigEnd), ...gas,
      ],
      anchors: { head: [0, 0, 1.16], crown: [0.15, -0.15, Z0 + 0.2], bore: [0, 0, 0.9], crank: [0, 0, Z0 - 0.37] },
      sockets: { crank: { at: [0, 0, Z0 - 0.37], dir: [0, -1, 0] }, head: { at: [0, 0, 1.16], dir: [0, 0, 1] } },
      channels: { height: travel, level: travel, heat: heat(['sleeve']), count: count('gas') },
      ranges: { height: [0, 1, 0.35], heat: [0, 1, 0], count: [0, 8, 0] },
      footprint: { w: 0.76, d: 0.66 }, eye: [0, 0, 0.9],
    };
  },
};

export const heater = {
  family: 'heat',
  build() {
    const body = extrude(roundRect(0.9, 0.7, 0.08), 0.14, 0.02).at(0, 0, 0.04);
    const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.045, 0.04, { seg: 8 }).at(sx * 0.34, sy * 0.25, 0));
    const plate = lathe([[0, 0.18], [0.31, 0.18], [0.33, 0.2], [0.31, 0.215], [0, 0.215]]);
    const spiral = Array.from({ length: 61 }, (_, i) => { const a = (TAU * 3.5 * i) / 60; const r = 0.045 + (0.23 * i) / 60; return [r * Math.cos(a), r * Math.sin(a), 0.236]; });
    const element = tube(spiral, 0.021, { radial: 6, seg: 60 });
    const knobAt = [0.27, -0.35, 0.11];
    const knob = lathe([[0, 0], [0.055, 0], [0.06, 0.03], [0.045, 0.055], [0, 0.055]], { seg: 12 }).upright().at(...knobAt);
    const pointer = box(0.012, 0.012, 0.05).at(knobAt[0], knobAt[1] - 0.06, knobAt[2]);
    const lamp = sphere(0.022, { seg: 8, bare: true }).at(-0.27, -0.355, 0.11);
    const dialMarks = decal((pen) => { for (let i = 0; i < 7; i += 1) { const a = PI * (0.1 + (0.8 * i) / 6); pen.line([[0.27 + 0.075 * Math.cos(a), 0.01 + 0.075 * Math.sin(a)], [0.27 + 0.09 * Math.cos(a), 0.01 + 0.09 * Math.sin(a)]]); } pen.ring(-0.27, 0, 0.035, 10); }).upright().at(0, -0.352, 0.1);
    return {
      parts: [
        part('body', 'iron', null, body, ...feet), part('plate', 'steel', null, plate), part('element', 'iron', 'ink', element),
        part('knob', 'ink', null, knob, pointer), part('marks', 'paper', null, dialMarks), part('lamp', 'stone', null, lamp),
      ],
      anchors: { top: [0, 0, 0.26], knob: [0.27, -0.4, 0.11], element: [0.15, 0, 0.25] },
      sockets: { top: { at: [0, 0, 0.26], dir: [0, 0, 1] } },
      channels: {
        glow: both(glow(['element']), glow(['lamp'], 'ember', null, 1)),
        heat: heat(['plate']),
        dial: (m, v) => m.pose('knob', rotAbout(knobAt, [0, 1, 0], (clamp01(v) - 0.5) * 2.4)),
      },
      ranges: { glow: [0, 1, 0.7], heat: [0, 1, 0.2], dial: [0, 1, 0.6] },
      footprint: { w: 0.92, d: 0.74 }, eye: [0, 0, 0.3],
    };
  },
};

export const thermometer = {
  family: 'heat',
  build() {
    const Y = -0.05;
    const foot = extrude(roundRect(0.4, 0.22, 0.03), 0.05, 0.012);
    const card = box(0.22, 0.02, 0.92).at(0, 0.03, 0.05);
    const ticks = decal((pen) => {
      for (let i = 0; i <= 20; i += 1) { const y = 0.24 + (0.6 * i) / 20; pen.line([[0.045, y], [i % 5 === 0 ? 0.095 : 0.07, y]]); }
      pen.text('0', -0.07, 0.24, 0.03).text('50', -0.07, 0.54, 0.03).text('100', -0.066, 0.84, 0.026);
    }).upright().at(0, 0.019, 0.05);
    const glassTube = lathe([[0, 0.1], [0.045, 0.11], [0.062, 0.155], [0.045, 0.2], [0.022, 0.23], [0.022, 0.93], [0.012, 0.955], [0, 0.96]], { seg: 14, rim: 1.2 }).at(0, Y, 0);
    const reservoir = sphere(0.046, { seg: 10, bare: true }).at(0, Y, 0.155);
    const column = cylinder(0.012, 0.7, { seg: 6 }).at(0, Y, 0.19);
    const clips = [0.3, 0.86].map((z) => torus(0.03, 0.008, { radial: 5, seg: 12 }).at(0, Y, z));
    return {
      parts: [
        part('foot', 'wood', null, foot), part('card', 'paper', null, card), part('ticks', 'ink', null, ticks), part('clips', 'brass', null, ...clips),
        part('reservoir', 'cloth', 'accent', reservoir), part('column', 'cloth', 'accent', column), part('glass', 'glass', null, glassTube),
      ],
      anchors: { bulb: [0, Y, 0.155], top: [0, Y, 0.96], scale: [0.08, 0, 0.6] },
      sockets: { bulb: { at: [0, Y - 0.07, 0.155], dir: [0, -1, 0] } },
      channels: { level: (m, v) => m.pose('column', scaleAbout([0, Y, 0.19], 1, 1, Math.max(0.03, clamp01(v) * 0.92 + 0.06))), heat: heat(['reservoir', 'column']) },
      ranges: { level: [0, 1, 0.4] },
      footprint: { w: 0.42, d: 0.24 }, eye: [0, Y, 0.6],
    };
  },
};

export const gasBox = {
  family: 'heat',
  build(p, rng) {
    const n = Math.max(1, Math.min(40, Math.round(p.count ?? 26)));
    const [F, T] = [0.06, 0.7];
    const plinth = extrude(roundRect(0.92, 0.92, 0.03), F, 0.012);
    const walls = [box(0.8, 0.8, T, { over: 0 }).at(0, 0, F)];
    const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => box(0.03, 0.03, T + 0.02, { over: 0 }).at(sx * 0.4, sy * 0.4, F));
    const lid = [box(0.77, 0.77, 0.03).at(0, 0, 0), cylinder(0.025, 0.3, { seg: 8 }).at(0, 0, 0.03), lathe([[0, 0.33], [0.06, 0.33], [0.07, 0.36], [0.05, 0.39], [0, 0.39]], { seg: 10 })];
    const spots = Array.from({ length: n }, () => [rng.range(-0.33, 0.33), rng.range(-0.33, 0.33), rng.range(0.05, T - 0.1)]);
    const mols = spots.map(([x, y, z], i) => part(`mol${i}`, 'cloth', i % 3 === 0 ? 'd' : 'a', sphere(0.036, { seg: 8, rows: 5, bare: i > 5 }).at(x, y, F + z)));
    const volume = (m, v) => {
      const k = 0.4 + 0.6 * clamp01(v);
      m.pose('lid', shift(0, 0, F + T * k));
      spots.forEach(([, , z], i) => { if (!m.parts[`mol${i}`].hidden) m.pose(`mol${i}`, shift(0, 0, z * (k - 1))); });
    };
    return {
      parts: [part('plinth', 'wood', null, plinth), part('frame', 'iron', null, ...posts), ...mols, part('lid', 'steel', null, ...lid), part('glass', 'glass', null, ...walls)],
      anchors: { top: [0, 0, 1.1], inside: [0, 0, 0.4], wall: [0.4, 0, 0.4] },
      sockets: { under: { at: [0, 0, 0], dir: [0, 0, -1] }, piston: { at: [0, 0, 1.15], dir: [0, 0, 1] } },
      channels: { level: volume, count: count('mol'), heat: heat('mol*') },
      ranges: { level: [0, 1, 0.8], count: [0, n, n], heat: [0, 1, 0] },
      footprint: { w: 0.94, d: 0.94 }, eye: [0, 0, 0.4],
    };
  },
};

export const radiator = {
  family: 'heat',
  build() {
    const xs = Array.from({ length: 7 }, (_, i) => -0.33 + 0.11 * i);
    const sections = xs.map((x) => extrude(roundRect(0.085, 0.7, 0.04, 3), 0.17, 0.022, { holes: [roundRect(0.03, 0.42, 0.014, 2)] }).upright().at(x, 0.085, 0.45));
    const pipes = [0.18, 0.72].map((z) => cylinder(0.032, 0.9, { seg: 8 }).alongX().at(-0.45, 0, z));
    const drops = [tube([[0.45, 0, 0.18], [0.53, 0, 0.18], [0.56, 0, 0.14], [0.56, 0, 0]], 0.03, { radial: 6, sharp: true }), tube([[-0.52, 0, 0.14], [-0.56, 0, 0.1], [-0.56, 0, 0]], 0.03, { radial: 6, sharp: true })];
    const valve = [sphere(0.055, { seg: 10 }).at(-0.5, 0, 0.18), cylinder(0.02, 0.06, { seg: 6 }).at(-0.5, 0, 0.22)];
    const cap = lathe([[0, 0.28], [0.045, 0.28], [0.05, 0.3], [0.05, 0.34], [0.035, 0.36], [0, 0.36]], { seg: 8 }).at(-0.5, 0, 0);
    const feet = [-0.33, 0.33].map((x) => box(0.07, 0.15, 0.1).at(x, 0, 0));
    const waves = [-0.2, 0, 0.2].map((x, k) => Array.from({ length: 13 }, (_, i) => [x + 0.03 * Math.sin(i * 0.9 + k), 0, 0.86 + i * 0.02]));
    return {
      parts: [
        part('sections', 'wax', null, ...sections), part('pipes', 'iron', null, ...pipes, ...drops, ...feet), part('valve', 'brass', null, ...valve), part('cap', 'paper', null, cap),
        { id: 'waves', solid: decal(() => {}).geometry, strokes: waves, silhouette: false, material: 'ink', tone: 'accent' },
      ],
      anchors: { top: [0, 0, 0.82], inlet: [-0.56, 0, 0], outlet: [0.56, 0, 0], valve: [-0.5, 0, 0.36] },
      sockets: { inlet: { at: [-0.56, 0, 0], dir: [0, 0, -1] }, outlet: { at: [0.56, 0, 0], dir: [0, 0, -1] } },
      channels: { heat: (m, v) => { heat(['sections'])(m, v); m.show('waves', v > 0.3); }, glow: glow(['sections'], 'ember', 'c', 0.3) },
      ranges: { heat: [0, 1, 0.5] },
      paths: { run: [[-0.56, 0, 0], [-0.5, 0, 0.18], [0.45, 0, 0.18], [0.56, 0, 0]] },
      footprint: { w: 1.2, d: 0.2 }, eye: [0, -0.1, 0.5],
    };
  },
};

export const lamp = {
  family: 'heat',
  build(p) {
    const head = [0.14, 0, 0.8];
    const dir = [0.5, -0.15, -0.85];
    const l = Math.hypot(...dir);
    const along = (k) => head.map((c, i) => c + (dir[i] / l) * k);
    const base = lathe([[0, 0], [0.2, 0], [0.21, 0.02], [0.18, 0.045], [0.06, 0.055], [0.04, 0.08], [0, 0.08]]);
    const arms = [tube([[0, 0, 0.07], [-0.16, 0, 0.5]], 0.016, { radial: 6 }), tube([[-0.16, 0, 0.5], head], 0.016, { radial: 6 })];
    const knuckles = [[-0.16, 0, 0.5], head].map(([x, , z]) => cylinder(0.036, 0.07, { seg: 10 }).alongY().at(x, -0.035, z));
    const shade = lathe([[0, -0.04], [0.04, -0.04], [0.05, 0], [0.065, 0.03], [0.2, 0.25], [0.21, 0.25]], { seg: 20 }).aim(dir).at(...head);
    const light = sphere(0.062, { seg: 10, bare: true }).at(...along(0.14));
    const spot = [along(0.938)[0], along(0.938)[1], 0];
    const pool = lathe([[0, 0.004], [0.3, 0.004]], { seg: 20 }).at(...spot);
    pool.strokes.push(...[-1, 1].map((s) => [[along(0.25)[0] + s * 0.17, along(0.25)[1], along(0.25)[2] + s * 0.1], [spot[0] + s * 0.3, spot[1], 0.004]]));
    return {
      parts: [
        part('base', 'iron', null, base), part('arm', 'steel', null, ...arms), part('joints', 'brass', null, ...knuckles), part('shade', 'cloth', p.tone ?? 'b', shade), part('bulb', 'wax', null, light),
        { ...part('beam', 'wax', 'c', pool), cover: 0.3 },
      ],
      anchors: { bulb: along(0.14), spot: [along(0.93)[0], along(0.93)[1], 0], top: [0, 0, 0.86] },
      sockets: { spot: { at: [along(0.93)[0], along(0.93)[1], 0], dir: [0, 0, 1] } },
      channels: { glow: (m, v) => { const k = clamp01(v); m.tint('bulb', 'ember', 'c', k); m.glow(['bulb', 'beam'], k); m.show('beam', k > 0.08); } },
      ranges: { glow: [0, 1, 0.8] },
      footprint: { w: 0.9, d: 0.5 }, eye: along(0.14),
    };
  },
};
