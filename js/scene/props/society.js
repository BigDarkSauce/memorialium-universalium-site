// Computing, economy, argument and record: server, the block packet, coin-stack, balance, document. (Envelope and queue-lane are in signs.js.)

import { part, box, cylinder, sphere, lathe, extrude, tube, shell, ribbon, decal, roundRect, TAU, glow, heat, count, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;

export const server = {
  family: 'computing',
  build() {
    const F = -0.3;
    const chassis = extrude(roundRect(0.5, 0.9, 0.025), 0.6, 0.012).upright().at(0, 0.3, 0.47);
    const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => cylinder(0.035, 0.02, { seg: 8 }).at(sx * 0.19, sy * 0.24, 0));
    const bezel = box(0.44, 0.012, 0.84, { over: 0 }).at(0, F - 0.006, 0.05);
    const bays = [0, 1, 2, 3].map((k) => box(0.33, 0.02, 0.085).at(0.035, F - 0.02, 0.49 + 0.105 * k));
    const pulls = [0, 1, 2, 3].map((k) => box(0.1, 0.014, 0.018, { over: 0 }).at(-0.04, F - 0.036, 0.522 + 0.105 * k));
    const leds = [0, 1, 2, 3].map((k) => part(`led${k}`, 'stone', null, sphere(0.014, { seg: 6, rows: 4, bare: true }).at(0.16, F - 0.032, 0.532 + 0.105 * k)));
    const grille = decal((pen) => {
      for (let i = 0; i < 9; i += 1) pen.line([[-0.13, 0.1 + 0.035 * i], [0.2, 0.1 + 0.035 * i]]);
      pen.ring(0.15, 0.89, 0.022, 10).line([[0.15, 0.885], [0.15, 0.905]]);
    }).upright().at(0, F - 0.0125, 0);
    const slot = box(0.036, 0.008, 0.31, { over: 0 }).at(-0.185, F - 0.014, 0.09);
    const load = box(0.024, 0.01, 0.3, { over: 0 }).at(-0.185, F - 0.02, 0.095);
    const vents = decal((pen) => { for (let i = 0; i < 6; i += 1) pen.line([[-0.16, -0.2 + 0.07 * i], [0.16, -0.2 + 0.07 * i]]); }).at(0, 0, 0.921);
    return {
      parts: [
        part('chassis', 'iron', null, chassis, ...feet), part('bezel', 'ink', null, bezel), part('bays', 'steel', null, ...bays), part('pulls', 'ink', null, ...pulls),
        part('grille', 'paper', null, grille), part('vents', 'ink', null, vents), part('slot', 'paper', null, slot), part('load', 'cloth', 'accent', load), ...leds,
      ],
      anchors: { front: [0, F - 0.03, 0.6], top: [0, 0, 0.93], port: [0, 0.3, 0.3] },
      sockets: { in: { at: [0, 0.32, 0.3], dir: [0, 1, 0] }, out: { at: [0, F - 0.03, 0.3], dir: [0, -1, 0] } },
      channels: {
        count: (m, v) => m.ids('led').forEach((id, i) => { const on = i < Math.round(v); m.tint(id, 'leaf', null, on ? 1 : 0); m.glow(id, on ? 0.9 : 0); }),
        level: (m, v) => m.pose('load', scaleAbout([0, 0, 0.095], 1, 1, Math.max(0.03, clamp01(v)))),
        heat: heat(['chassis']),
      },
      ranges: { count: [0, 4, 3], level: [0, 1, 0.55], heat: [0, 1, 0] },
      footprint: { w: 0.54, d: 0.64 }, eye: [0, F, 0.6],
    };
  },
};

const COIN = [[0, 0], [0.14, 0], [0.15, 0.008], [0.15, 0.032], [0.14, 0.04], [0.12, 0.04], [0.115, 0.034], [0, 0.034]];

export const coinStack = {
  family: 'economy',
  build(p, rng) {
    const n = Math.max(1, Math.min(12, Math.round(p.count ?? 10)));
    const coin = () => lathe(COIN, { seg: 16 });
    const reeds = (s) => { for (let i = 0; i < 16; i += 2) { const a = (TAU * i) / 16; s.strokes.push([[0.151 * Math.cos(a), 0.151 * Math.sin(a), 0.01], [0.151 * Math.cos(a), 0.151 * Math.sin(a), 0.03]]); } return s; };
    const stack = Array.from({ length: n }, (_, i) => part(`coin${i}`, 'brass', null, reeds(coin()).rot(0, 0, rng.range(0, TAU)).at(rng.range(-0.012, 0.012), rng.range(-0.012, 0.012), 0.041 * i)));
    const second = Array.from({ length: 4 }, (_, i) => reeds(coin()).at(0.36 + rng.range(-0.01, 0.01), 0.1 + rng.range(-0.01, 0.01), 0.041 * i));
    const leaning = coin().at(0, 0, -0.02).rot(0, 1.2, 0).at(0.335, 0, 0.142).rot(0, 0, -0.9);
    const flat = reeds(coin()).at(-0.3, -0.22, 0);
    const face = decal((pen) => pen.text('1', -0.3, -0.22, 0.1).ring(-0.3, -0.22, 0.095, 14)).at(0, 0, 0.036);
    return {
      parts: [...stack, part('second', 'brass', null, ...second), part('loose', 'brass', 'c', leaning, flat), part('face', 'ink', 'c', face)],
      anchors: { top: [0, 0, 0.041 * n + 0.02], base: [0, 0, 0], second: [0.36, 0.1, 0.18] },
      sockets: { top: { at: [0, 0, 0.041 * n], dir: [0, 0, 1] } },
      channels: { count: count('coin'), height: (m, v) => count('coin')(m, clamp01(v) * n), glow: glow('coin*', 'wax', 'c', 0.4) },
      ranges: { count: [0, n, Math.min(n, 8)] },
      footprint: { w: 1.0, d: 0.7 }, eye: [0, 0, 0.3],
    };
  },
};

export const balance = {
  family: 'argument',
  build() {
    const P = [0, 0, 0.84];
    const base = lathe([[0, 0], [0.26, 0], [0.275, 0.02], [0.2, 0.05], [0.075, 0.06], [0.05, 0.09], [0, 0.09]]);
    const column = lathe([[0.032, 0.09], [0.045, 0.12], [0.026, 0.2], [0.032, 0.5], [0.023, 0.76], [0.042, 0.78], [0.042, 0.81], [0, 0.82]], { seg: 14 });
    const beam = extrude([[-0.6, -0.012], [-0.58, -0.022], [0, -0.045], [0.58, -0.022], [0.6, -0.012], [0.6, 0.012], [0.58, 0.022], [0.045, 0.04], [0, 0.075], [-0.045, 0.04], [-0.58, 0.022], [-0.6, 0.012]], 0.03, 0.006).upright().at(0, 0.015, P[2]);
    const knife = cylinder(0.014, 0.06, { seg: 6 }).alongY().at(0, -0.03, P[2]);
    const pointer = box(0.009, 0.006, 0.24, { over: 0 }).at(0, -0.022, P[2] - 0.25);
    const plate = extrude(Array.from({ length: 9 }, (_, i) => { const a = PI * (1.25 + (0.5 * i) / 8); return [0.14 * Math.cos(a), 0.14 * Math.sin(a)]; }).concat([[0, -0.05]]), 0.008).upright().at(0, -0.045, P[2] - 0.13);
    const ticks = decal((pen) => { for (let i = 0; i <= 6; i += 1) { const a = PI * (1.3 + (0.4 * i) / 6); pen.line([[0.11 * Math.cos(a), 0.11 * Math.sin(a)], [0.133 * Math.cos(a), 0.133 * Math.sin(a)]]); } }).upright().at(0, -0.054, P[2] - 0.13);
    const pan = (s) => {
      const x = s * 0.59;
      const chains = [0, 1, 2].map((k) => { const a = PI / 2 + (TAU * k) / 3; return tube([[x, 0, P[2] - 0.02], [x + 0.16 * Math.cos(a), 0.16 * Math.sin(a), 0.4]], 0.005, { radial: 3, caps: false }); });
      const dish = lathe([[0, 0], [0.1, 0], [0.16, 0.035], [0.168, 0.04], [0.16, 0.047], [0.1, 0.012], [0, 0.012]], { seg: 16 }).at(x, 0, 0.36);
      const hook = cylinder(0.012, 0.03, { seg: 5 }).at(x, 0, P[2] - 0.03);
      return [...chains, dish, hook];
    };
    const tilt = (m, v) => {
      m.pose(['beam', 'pointer'], rotAbout(P, [0, 1, 0], v));
      m.pose('panR', shift(0.59 * (Math.cos(v) - 1), 0, -0.59 * Math.sin(v)));
      m.pose('panL', shift(-0.59 * (Math.cos(v) - 1), 0, 0.59 * Math.sin(v)));
    };
    return {
      parts: [
        part('base', 'wood', null, base), part('column', 'brass', null, column, knife), part('plate', 'paper', null, plate), part('ticks', 'ink', null, ticks),
        part('beam', 'brass', null, beam), part('pointer', 'ink', null, pointer), part('panL', 'brass', 'c', ...pan(-1)), part('panR', 'brass', 'c', ...pan(1)),
      ],
      anchors: { pivot: P, left: [-0.59, 0, 0.4], right: [0.59, 0, 0.4], top: [0, 0, 0.93] },
      sockets: { left: { at: [-0.59, 0, 0.372], dir: [0, 0, 1] }, right: { at: [0.59, 0, 0.372], dir: [0, 0, 1] } },
      channels: { angle: tilt },
      ranges: { angle: [-0.25, 0.25, 0.1] },
      footprint: { w: 1.54, d: 0.56 }, eye: [0, -0.1, 0.6],
    };
  },
};

export const document = {
  family: 'history',
  variants: ['law', 'letter', 'treaty', 'paper'],
  build(p, rng) {
    const sealed = !/letter|paper/i.test(p.variant ?? 'law');
    const lie = (s) => s.rot(0, 0, -0.12);
    const corner = (u, v) => 0.005 + 0.9 * Math.max(0, u + v - 1.5) ** 2 + 0.006 * Math.sin(u * 5) * Math.sin(v * 4);
    const sheet = lie(shell(corner, { w: 0.6, d: 0.8, res: 10 }).at(0, 0, 0.008));
    const under = box(0.6, 0.8, 0.006, { over: 0 }).rot(0, 0, 0.07).at(0.02, -0.01, 0);
    const heading = lie(decal((pen) => pen.rect(-0.07, 0.31, 0.3, 0.03, true)).at(0, 0, 0.016));
    const rows = Array.from({ length: 9 }, (_, i) => {
      const y = 0.23 - 0.052 * i;
      const w = i === 8 ? 0.2 : rng.range(0.4, 0.5) - (i < 2 ? 0.07 : 0);
      return part(`line${i}`, 'ink', null, lie(decal((pen) => pen.line([[-0.25, y], [-0.25 + w, y]])).at(0, 0, 0.016)));
    });
    const mark = lie(decal((pen) => pen.line([[0.05, -0.3], [0.09, -0.27], [0.11, -0.31], [0.15, -0.26], [0.18, -0.3], [0.24, -0.29]])).at(0, 0, 0.016));
    const parts = [part('under', 'card', null, under), part('sheet', 'paper', null, sheet), part('heading', 'ink', null, heading), ...rows, part('signature', 'ink', 'd', mark)];
    if (sealed) {
      const seal = lie(lathe([[0, 0], [0.07, 0], [0.085, 0.012], [0.078, 0.022], [0.05, 0.024], [0.044, 0.017], [0, 0.017]], { seg: 14 }).at(-0.16, -0.29, 0.014));
      const tails = [0.25, -0.2].map((a) => lie(ribbon([[-0.16, -0.31, 0.013], [-0.16 + 0.06 * Math.sin(a) - 0.02, -0.4, 0.012], [-0.16 + 0.16 * Math.sin(a), -0.5, 0.006]], 0.045)));
      parts.push(part('ribbon', 'cloth', 'a', ...tails), part('seal', 'cloth', 'accent', seal));
    } else {
      parts.push(part('figure', 'ink', 'b', lie(decal((pen) => pen.rect(0.16, 0.29, 0.14, 0.1).line([[0.1, 0.26], [0.14, 0.3], [0.17, 0.28], [0.22, 0.33]])).at(0, 0, 0.016))));
    }
    return {
      parts,
      anchors: { top: [0, 0, 0.12], seal: [-0.2, -0.27, 0.04], heading: [-0.03, 0.31, 0.03], corner: [0.3, 0.33, 0.1] },
      sockets: { on: { at: [0, 0, 0.02], dir: [0, 0, 1] } },
      channels: { count: count('line'), glow: sealed ? glow(['seal'], 'ember', null, 0.5) : glow(['sheet'], 'wax', 'c', 0.3) },
      ranges: { count: [0, 9, 9], glow: [0, 1, 0] },
      footprint: { w: 0.74, d: 1.0 }, eye: [0, 0, 0.2],
    };
  },
};
