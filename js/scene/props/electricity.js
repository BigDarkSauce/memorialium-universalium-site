// Electricity: cell, resistor, switch, meter, capacitor, coil. (The bulb is in light.js, the wire in flowparts.js.)

import { part, box, cylinder, sphere, lathe, extrude, tube, ribbon, decal, roundRect, TAU, glow, heat, turn, scaleAbout, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;

export const cell = {
  family: 'electricity',
  build(p) {
    const Z = 0.2;
    const along = (s) => s.alongX().at(-0.5, 0, Z);
    const can = along(lathe([[0, 0], [0.16, 0], [0.2, 0.03], [0.2, 0.8], [0.185, 0.825], [0.2, 0.85], [0.2, 0.9], [0.17, 0.93], [0, 0.93]]));
    const label = along(lathe([[0.205, 0.1], [0.205, 0.62]]));
    const stripe = along(lathe([[0.204, 0.66], [0.204, 0.7]]));
    const nub = along(lathe([[0, 0.93], [0.07, 0.93], [0.07, 0.985], [0.055, 1], [0, 1]]));
    // the label carries the cell's own voltage: the number before a V in the actor's name or label, else 1.5
    const volts = (/(\d+(?:\.\d+)?)\s*V\b/i.exec(String(p.label ?? '')) ?? [0, '1.5'])[1];
    const marks = decal((pen) => pen.line([[0.19, 0], [0.27, 0]]).line([[0.23, -0.04], [0.23, 0.04]]).ring(0.23, 0, 0.065).line([[-0.47, 0], [-0.42, 0]]).text(`${volts}V`, -0.14, 0, volts.length > 3 ? 0.07 : 0.085)).upright().at(0, -0.209, Z);
    const plusBand = along(lathe([[0.2045, 0.74], [0.2045, 0.9]]));
    const minusCap = along(lathe([[0, -0.004], [0.165, -0.004], [0.202, 0.03], [0.202, 0.07]]));
    return {
      parts: [part('can', 'steel', null, can), part('label', 'cloth', p.tone ?? 'a', label), part('stripe', 'ink', null, stripe), part('plus', 'cloth', 'accent', plusBand), part('minus', 'ink', null, minusCap), part('nub', 'brass', null, nub), part('marks', 'ink', null, marks)],
      anchors: { plus: [0.5, 0, Z], minus: [-0.5, 0, Z], top: [0, 0, 0.4] },
      sockets: { plus: { at: [0.5, 0, Z], dir: [1, 0, 0] }, minus: { at: [-0.5, 0, Z], dir: [-1, 0, 0] } },
      // level is the charge: the label band shortens toward the minus end as the cell runs down
      channels: { glow: glow(['nub'], 'ember', 'c'), heat: heat(['can', 'label']), level: (m, v) => m.pose('label', scaleAbout([-0.4, 0, Z], Math.max(0.04, clamp01(v)), 1, 1)) },
      ranges: { glow: [0, 1, 0], heat: [0, 1, 0], level: [0, 1, 1] },
      footprint: { w: 1.05, d: 0.42 }, eye: [0.5, 0, 0.3],
    };
  },
};

export const resistor = {
  family: 'electricity',
  build(p, rng) {
    const H = 0.2;
    const along = (s) => s.alongX().at(0, 0, H);
    const body = along(lathe([[0, -0.25], [0.07, -0.25], [0.095, -0.22], [0.095, -0.14], [0.072, -0.11], [0.072, 0.11], [0.095, 0.14], [0.095, 0.22], [0.07, 0.25], [0, 0.25]]));
    const band = (z, r) => along(lathe([[r, z - 0.016], [r, z + 0.016]]));
    const codes = ['a', 'd', 'ink', 'e', 'b'];
    const tones = [rng.pick(codes), rng.pick(codes), rng.pick(codes)];
    const lead = (s) => tube([[s * 0.25, 0, H], [s * 0.5, 0, H], [s * 0.555, 0, H - 0.05], [s * 0.56, 0, 0]], 0.012, { radial: 5 });
    const caps = [-1, 1].map((s) => cylinder(0.045, 0.012, { seg: 10 }).alongX().at(s * 0.25 - 0.006, 0, H));
    return {
      parts: [
        part('body', 'clay', 'c', body),
        part('band1', 'cloth', tones[0], band(-0.18, 0.098)), part('band2', 'cloth', tones[1], band(-0.06, 0.075)), part('band3', 'cloth', tones[2], band(0.02, 0.075)),
        part('tolerance', 'brass', null, band(0.18, 0.098)),
        part('leads', 'steel', null, lead(-1), lead(1), ...caps),
      ],
      anchors: { a: [-0.56, 0, 0], b: [0.56, 0, 0], top: [0, 0, 0.3] },
      sockets: { a: { at: [-0.56, 0, 0], dir: [0, 0, -1] }, b: { at: [0.56, 0, 0], dir: [0, 0, -1] } },
      channels: { heat: heat(['body']), glow: glow(['body'], 'ember', null, 0.5) },
      ranges: { heat: [0, 1, 0], glow: [0, 1, 0] },
      paths: { run: [[-0.56, 0, 0], [-0.5, 0, H], [0.5, 0, H], [0.56, 0, 0]] },
      footprint: { w: 1.16, d: 0.22 }, eye: [0, 0, 0.32],
    };
  },
};

const knife = {
  family: 'electricity',
  build() {
    const hinge = [-0.3, 0, 0.19];
    const base = extrude(roundRect(1, 0.4, 0.04), 0.07, 0.012);
    const cheeks = [-1, 1].map((s) => box(0.05, 0.016, 0.16).at(-0.3, s * 0.035, 0.07));
    const pin = cylinder(0.012, 0.11, { seg: 8 }).alongY().at(-0.3, -0.055, 0.19);
    const jaws = [-1, 1].map((s) => box(0.1, 0.012, 0.13).rot(s * 0.12, 0, 0).at(0.3, s * 0.024, 0.07));
    const screws = [-0.43, 0.43].map((x) => cylinder(0.035, 0.022, { seg: 10 }).at(x, 0, 0.07));
    const slots = decal((pen) => pen.line([[-0.455, -0.015], [-0.405, 0.015]]).line([[0.405, -0.015], [0.455, 0.015]])).at(0, 0, 0.092);
    const blade = box(0.74, 0.018, 0.05).at(0.04, 0, 0.165);
    const handle = lathe([[0, 0], [0.028, 0], [0.04, 0.03], [0.036, 0.13], [0.02, 0.16], [0, 0.165]], { seg: 12 }).rot(0, 0.55, 0).at(0.38, 0, 0.2);
    return {
      parts: [
        part('base', 'wood', null, base), part('posts', 'brass', null, ...cheeks, pin, ...jaws, ...screws), part('slots', 'ink', null, slots),
        part('blade', 'brass', null, blade), part('handle', 'ink', null, handle),
      ],
      anchors: { a: [-0.43, 0, 0.09], b: [0.43, 0, 0.09], handle: [0.45, 0, 0.3] },
      sockets: { a: { at: [-0.43, 0, 0.09], dir: [-1, 0, 0] }, b: { at: [0.43, 0, 0.09], dir: [1, 0, 0] } },
      channels: { angle: turn(['blade', 'handle'], hinge, [0, -1, 0], 0.95) },
      ranges: { angle: [0, 1, 0.45] },
      footprint: { w: 1.04, d: 0.44 }, eye: [0, 0, 0.3],
    };
  },
};
export { knife as switch_ };

export const meter = {
  family: 'electricity',
  build(p) {
    const pivot = [0, -0.146, 0.22];
    const letter = /amp|current|^a$/i.test(p.variant ?? '') ? 'A' : /ohm/i.test(p.variant ?? '') ? 'Ω' : 'V';
    const body = extrude(roundRect(0.8, 0.62, 0.05), 0.26, 0.015).upright().at(0, 0.13, 0.31);
    const face = extrude(roundRect(0.66, 0.42, 0.03), 0.008).upright().at(0, -0.13, 0.37);
    const scale = decal((pen) => {
      const arc = (r) => Array.from({ length: 15 }, (_, i) => { const a = (40 + (100 * i) / 14) * (PI / 180); return [r * Math.cos(a), -0.15 + r * Math.sin(a)]; });
      pen.line(arc(0.27));
      for (let i = 0; i <= 10; i += 1) { const a = (40 + 10 * i) * (PI / 180); const r1 = i % 5 === 0 ? 0.32 : 0.295; pen.line([[0.27 * Math.cos(a), -0.15 + 0.27 * Math.sin(a)], [r1 * Math.cos(a), -0.15 + r1 * Math.sin(a)]]); }
      pen.text(letter, 0, -0.03, 0.09);
    }).upright().at(0, -0.139, 0.37);
    const needle = box(0.009, 0.004, 0.27).at(0, -0.146, 0.22);
    const cap = cylinder(0.028, 0.014, { seg: 10 }).upright().at(0, -0.14, 0.22);
    const posts = [-1, 1].map((s) => cylinder(0.03, 0.05, { seg: 8 }).at(s * 0.22, 0, 0.62));
    const nut = (s) => cylinder(0.05, 0.035, { seg: 8 }).at(s * 0.22, 0, 0.67);
    return {
      parts: [
        part('case', 'ink', null, body), part('face', 'paper', null, face), part('scale', 'ink', null, scale), part('needle', 'cloth', 'accent', needle),
        part('pivot', 'brass', null, cap, ...posts), part('plus', 'cloth', 'a', nut(1)), part('minus', 'iron', null, nut(-1)),
      ],
      anchors: { plus: [0.22, 0, 0.72], minus: [-0.22, 0, 0.72], face: [0, -0.14, 0.4] },
      sockets: { plus: { at: [0.22, 0, 0.72], dir: [0, 0, 1] }, minus: { at: [-0.22, 0, 0.72], dir: [0, 0, 1] } },
      channels: { dial: (m, v) => m.pose('needle', rotAbout(pivot, [0, 1, 0], (clamp01(v) - 0.5) * 1.7)) },
      ranges: { dial: [0, 1, 0.35] },
      footprint: { w: 0.84, d: 0.3 }, eye: [0, -0.2, 0.4],
    };
  },
};

export const capacitor = {
  family: 'electricity',
  build(p) {
    const can = lathe([[0, 0.25], [0.2, 0.25], [0.22, 0.27], [0.22, 0.33], [0.2, 0.35], [0.22, 0.37], [0.22, 0.97], [0.2, 1], [0, 1]]);
    const vent = decal((pen) => pen.ring(0, 0, 0.16).line([[-0.11, -0.11], [0.11, 0.11]]).line([[-0.11, 0.11], [0.11, -0.11]])).at(0, 0, 1);
    const stripe = ribbon([[0.02, -0.2225, 0.4], [0.02, -0.2225, 0.95]], 0.1, { up: [0, -1, 0] });
    const minus = decal((pen) => { for (const y of [0.5, 0.65, 0.8]) pen.line([[-0.005, y], [0.045, y]]); }).upright().at(0, -0.2245, 0);
    const bung = lathe([[0, 0.22], [0.19, 0.22], [0.19, 0.25], [0, 0.25]], { seg: 16 });
    const leads = [-1, 1].map((s) => tube([[s * 0.07, 0, 0.22], [s * 0.07, 0, 0]], 0.012, { radial: 5 }));
    return {
      parts: [part('can', 'cloth', p.tone ?? 'd', can), part('vent', 'ink', null, vent), part('stripe', 'paper', null, stripe), part('minus', 'ink', null, minus), part('bung', 'ink', null, bung), part('leads', 'steel', null, ...leads)],
      anchors: { a: [-0.07, 0, 0], b: [0.07, 0, 0], top: [0, 0, 1] },
      sockets: { a: { at: [-0.07, 0, 0], dir: [0, 0, -1] }, b: { at: [0.07, 0, 0], dir: [0, 0, -1] } },
      channels: { glow: glow(['can'], 'ember', 'c', 0.4), heat: heat(['can']) },
      ranges: { glow: [0, 1, 0], heat: [0, 1, 0] },
      footprint: { w: 0.46, d: 0.46 }, eye: [0, 0, 0.6],
    };
  },
};

export const coil = {
  family: 'electricity',
  build() {
    const Z = 0.27;
    const core = cylinder(0.1, 0.92, { seg: 12 }).alongX().at(-0.46, 0, Z);
    const flange = (x) => lathe([[0.1, 0], [0.27, 0], [0.27, 0.04], [0.1, 0.04], [0.1, 0]], { seg: 20 }).alongX().at(x, 0, Z);
    const turns = 9;
    const helix = Array.from({ length: turns * 10 + 1 }, (_, i) => { const a = (TAU * i) / 10; return [-0.33 + (0.66 * i) / (turns * 10), -0.165 * Math.sin(a), Z - 0.165 * Math.cos(a)]; });
    const winding = tube(helix, 0.025, { radial: 6, seg: turns * 10, caps: false });
    const leads = [-1, 1].map((s) => tube([[s * 0.33, 0, Z - 0.165], [s * 0.4, -0.08, 0.04], [s * 0.55, -0.16, 0.02]], 0.02, { radial: 5 }));
    return {
      parts: [part('core', 'iron', null, core), part('flanges', 'card', null, flange(-0.4), flange(0.36)), part('winding', 'brass', 'a', winding, ...leads)],
      anchors: { a: [-0.55, -0.16, 0.02], b: [0.55, -0.16, 0.02], top: [0, 0, 0.54], core: [0.46, 0, Z] },
      sockets: { a: { at: [-0.55, -0.16, 0.02], dir: [-1, 0, 0] }, b: { at: [0.55, -0.16, 0.02], dir: [1, 0, 0] } },
      channels: { glow: glow(['winding'], 'ember', 'c', 0.6), heat: heat(['winding']) },
      ranges: { glow: [0, 1, 0], heat: [0, 1, 0] },
      paths: { run: helix },
      footprint: { w: 1.14, d: 0.56 }, eye: [0, 0, Z],
    };
  },
};
