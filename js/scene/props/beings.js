// Round 3: the registry's living things and the tape, which had no builder yet: enzyme, neuron,
// heart, crowd, animal (bird, fish, mammal) and tape. Each drives exactly the channels
// js/core/scene/registry.js lists for it (speed is kept by makeProp; the heart beats at it).

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, decal, roundRect, smoothProfile, TAU, glow, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });
const prop = (family, build) => ({ family, build });

// ---------------------------------------------------------------- enzyme

/** An enzyme: a lumpy protein of two lobes with a cleft between them, and the substrate that fits it. `angle` closes the cleft on it. */
export const enzyme = prop('life', (p) => {
  const Z = 0.34;
  const lump = (x, y, z, r, sq = [1, 1, 1]) => sphere(r, { seg: 12, rows: 8, squash: sq, bare: true }).at(x, y, z);
  const lower = [lump(-0.05, 0, Z - 0.08, 0.26, [1.2, 1, 0.8]), lump(-0.26, 0.04, Z + 0.0, 0.17), lump(0.18, -0.03, Z - 0.14, 0.17), lump(-0.1, 0.12, Z - 0.16, 0.18)];
  const upper = [lump(-0.16, 0, Z + 0.24, 0.2, [1.25, 1, 0.75]), lump(0.02, 0.03, Z + 0.3, 0.15), lump(-0.3, -0.02, Z + 0.2, 0.13)];
  const H = [-0.34, 0, Z + 0.1];
  const site = lump(0.06, -0.02, Z + 0.07, 0.07, [1.3, 1.2, 0.6]);
  const helixMark = [0, 1].map((k) => Array.from({ length: 10 }, (_, i) => [-0.2 + 0.04 * i, -0.2 - 0.02 * k, Z - 0.12 - 0.1 * k + 0.03 * Math.sin(i * 1.6)]));
  const body = part('lower', 'cloth', p.tone ?? 'd', ...lower);
  body.strokes.push(...helixMark);
  const key = [extrude([[0, -0.07], [0.2, -0.07], [0.26, 0], [0.2, 0.07], [0, 0.07], [-0.06, 0]], 0.1, 0.012, { corner: 9 }).at(0.2, 0, Z + 0.03)];
  const bits = [sphere(0.045, { seg: 7, rows: 5, bare: true }).at(0.6, -0.1, Z + 0.1), sphere(0.045, { seg: 7, rows: 5, bare: true }).at(0.66, 0.06, Z - 0.02)];
  const stand = lathe([[0, 0], [0.24, 0], [0.25, 0.02], [0.06, 0.05], [0.03, 0.1], [0, 0.1]], { seg: 16 });
  return {
    parts: [part('stand', 'stone', null, stand), body, part('upper', 'cloth', p.tone ?? 'd', ...upper), with_(part('site', 'wax', 'c', site), { outline: 0.5 }), part('substrate', 'cloth', 'a', ...key), with_(part('product', 'cloth', 'a', ...bits), { outline: 0.6 })],
    anchors: { site: [0.06, -0.05, Z + 0.1], substrate: [0.36, 0, Z + 0.16], top: [-0.1, 0, Z + 0.46] },
    sockets: { site: { at: [0.3, 0, Z + 0.08], dir: [1, 0, 0] } },
    channels: {
      // angle: 0 open and waiting, 1 closed on the substrate (the fit is induced)
      angle: (m, v) => { const k = clamp01(v); m.pose('upper', rotAbout(H, [0, 1, 0], 0.5 * (1 - k) - 0.12)); m.pose('substrate', shift(-0.2 * k, 0, 0)); m.show('product', k < 0.08); },
      glow: glow(['site', 'substrate'], 'ember', 'c', 0.7),
    },
    ranges: { angle: [0, 1, 0.45], glow: [0, 1, 0] },
    footprint: { w: 1.1, d: 0.6 }, eye: [0.2, -0.3, Z],
  };
});

// ---------------------------------------------------------------- neuron

/** A nerve cell: a body with its nucleus and a crown of dendrites, a long axon in myelin sleeves, and end buttons. The signal runs along `axon`. */
export const neuron = prop('life', (p, rng) => {
  const S = [-0.66, 0, 0.3];
  const soma = sphere(0.19, { seg: 16, rows: 12, squash: [1.1, 1, 0.9] }).at(...S);
  const nucleus = sphere(0.075, { seg: 8, rows: 6, bare: true }).at(S[0] + 0.03, S[1] - 0.14, S[2] + 0.05);
  const dendrite = (a, len, lift) => {
    const tip = [S[0] + len * Math.cos(a), S[1] + len * Math.sin(a) * 0.6, S[2] + lift];
    const mid = [S[0] + len * 0.55 * Math.cos(a + 0.2), S[1] + len * 0.55 * Math.sin(a + 0.2) * 0.6, S[2] + lift * 0.4 + 0.03];
    const twig = [mid[0] + 0.14 * Math.cos(a - 0.9), mid[1] + 0.1 * Math.sin(a - 0.9), mid[2] + 0.06];
    return [tube([[S[0] + 0.15 * Math.cos(a), S[1] + 0.12 * Math.sin(a), S[2]], mid, tip], 0.03, { radial: 5, seg: 6, taper: (t) => 1 - 0.8 * t }), tube([mid, twig], 0.014, { radial: 4, taper: (t) => 1 - 0.7 * t })];
  };
  const crown = [2.0, 2.7, 3.4, 4.1, 1.3].flatMap((a, i) => dendrite(a + rng.range(-0.1, 0.1), 0.3 + 0.06 * (i % 3), [0.16, -0.04, 0.2, 0.02, 0.24][i]));
  const A0 = [S[0] + 0.19, 0, S[2]];
  const axonAt = (t) => [A0[0] + 1.12 * t, 0.07 * Math.sin(t * 5), S[2] - 0.1 * t + 0.03 * Math.sin(t * 7)];
  const axon = tube(Array.from({ length: 13 }, (_, i) => axonAt(i / 12)), 0.02, { radial: 5, seg: 24, caps: false });
  const sleeves = Array.from({ length: 5 }, (_, i) => { const [a, b] = [axonAt(0.1 + i * 0.17), axonAt(0.22 + i * 0.17)]; const d = b.map((c, k) => c - a[k]); return capsule(0.045, Math.hypot(...d) * 0.8, { seg: 8, cap: 3 }).aim(d).at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); });
  const E = axonAt(1);
  const ends = [[0.16, 0.12, 0.08], [0.2, 0, -0.02], [0.15, -0.13, 0.05]].map(([dx, dy, dz]) => [E[0] + dx, E[1] + dy, E[2] + dz]);
  const twigs = ends.map((q) => tube([E, [(E[0] + q[0]) / 2, (E[1] + q[1]) / 2, (E[2] + q[2]) / 2 + 0.02], q], 0.012, { radial: 4, seg: 4, caps: false }));
  const buttons = ends.map((q) => sphere(0.035, { seg: 7, rows: 5, bare: true }).at(...q));
  return {
    parts: [part('dendrites', 'cloth', p.tone ?? 'd', ...crown), part('axon', 'cloth', p.tone ?? 'd', axon, ...twigs), with_(part('myelin', 'wax', 'c', ...sleeves), { outline: 0.6 }), part('soma', 'cloth', p.tone ?? 'd', soma), with_(part('nucleus', 'iron', 'd', nucleus), { outline: 0.5 }), with_(part('buttons', 'cloth', 'a', ...buttons), { outline: 0.6 })],
    anchors: { soma: [S[0], S[1], S[2] + 0.2], ends: [E[0] + 0.2, 0, E[2] + 0.06], top: [S[0], 0, S[2] + 0.34], axon: axonAt(0.5) },
    sockets: { in: { at: [S[0] - 0.4, 0, S[2] + 0.1], dir: [-1, 0, 0] }, out: { at: [E[0] + 0.22, 0, E[2]], dir: [1, 0, 0] } },
    // glow: the cell fires: the body and its end buttons light
    channels: { glow: glow(['soma', 'buttons'], 'ember', 'c', 0.7) },
    ranges: { glow: [0, 1, 0] },
    paths: { axon: Array.from({ length: 13 }, (_, i) => { const q = axonAt(i / 12); return [q[0], q[1], q[2] + 0.07]; }) },
    footprint: { w: 1.9, d: 0.8 }, eye: [S[0], -0.2, S[2]],
  };
});

// ---------------------------------------------------------------- heart

/** A heart: two ventricles drawn to a point, the two atria above, the aorta arching over and the blue vessels beside it. `level` is how full it is; it beats at `speed`. */
export const heart = prop('life', () => {
  const C = [0, 0, 0.5];
  const body = lathe(smoothProfile([[0, -0.4], [0.1, -0.34], [0.27, -0.12], [0.32, 0.08], [0.26, 0.22], [0.12, 0.28], [0, 0.26]], 2), { seg: 22, smooth: true, rim: 9 }).scale(1, 0.8, 1).rot(0, -0.3, 0).at(...C);
  const atria = [sphere(0.15, { seg: 12, rows: 9, squash: [1, 0.9, 0.8], bare: true }).at(-0.24, 0, C[2] + 0.2), sphere(0.13, { seg: 12, rows: 9, squash: [1, 0.9, 0.8], bare: true }).at(0.12, 0.02, C[2] + 0.28)];
  const aorta = tube([[-0.04, 0, C[2] + 0.22], [-0.02, 0, C[2] + 0.44], [0.12, 0.02, C[2] + 0.52], [0.24, 0.04, C[2] + 0.42], [0.26, 0.04, C[2] + 0.24]], 0.06, { radial: 8, seg: 12, caps: false });
  const branches = [[0.02, 0.56], [0.1, 0.6], [0.18, 0.57]].map(([x, z]) => cylinder(0.022, 0.1, { seg: 6 }).at(x, 0.02, C[2] + z - 0.07));
  const pulmonary = tube([[-0.1, -0.1, C[2] + 0.18], [-0.14, -0.1, C[2] + 0.36], [-0.3, -0.06, C[2] + 0.42]], 0.05, { radial: 8, seg: 8, caps: false });
  const cava = tube([[-0.3, 0.02, C[2] + 0.5], [-0.28, 0.02, C[2] + 0.28], [-0.27, 0.02, C[2] + 0.05]], 0.045, { radial: 8, seg: 8, caps: false });
  const groove = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-0.02 + 0.14 * t - 0.2 * t * t, -0.26 + 0.05 * t * t, C[2] + 0.2 - 0.52 * t]; });
  const vessels = [groove, [groove[2], [groove[2][0] + 0.12, -0.24, groove[2][2] - 0.1]], [groove[4], [groove[4][0] - 0.1, -0.22, groove[4][2] - 0.08]]];
  const muscle = part('muscle', 'cloth', 'a', body);
  muscle.strokes.push(...vessels);
  const stand = [lathe([[0, 0], [0.2, 0], [0.21, 0.02], [0.05, 0.05], [0, 0.05]], { seg: 14 }), cylinder(0.014, 0.12, { seg: 5 }).at(0.1, 0, 0.03)];
  const beating = ['muscle', 'atria'];
  const set = (m) => m.pose(beating, scaleAbout(C, (0.86 + 0.2 * (m.values.fill ?? 0.6)) * (1 + (m.values.beat ?? 0))));
  return {
    parts: [part('stand', 'iron', null, ...stand), part('cava', 'cloth', 'd', cava, pulmonary), muscle, part('atria', 'cloth', 'accent', ...atria), part('aorta', 'cloth', 'a', aorta, ...branches)],
    anchors: { apex: [0.12, 0, C[2] - 0.4], aorta: [0.12, 0.02, C[2] + 0.58], top: [0.1, 0, C[2] + 0.62], centre: C },
    sockets: { in: { at: [-0.3, 0.02, C[2] + 0.52], dir: [0, 0, 1] }, out: { at: [0.26, 0.04, C[2] + 0.22], dir: [0, 0, -1] } },
    channels: { level: (m, v) => { m.values.fill = clamp01(v); set(m); } },
    ranges: { level: [0, 1, 0.6] },
    paths: { flow: [[-0.3, 0.02, C[2] + 0.5], [-0.26, 0, C[2] + 0.1], [0, -0.1, C[2] - 0.1], [-0.02, 0, C[2] + 0.44], [0.24, 0.04, C[2] + 0.42]] },
    // two quick contractions and a rest, at the rate the speed channel holds (beats per second; one when none is set)
    animate: (m, t) => { const ph = (t * (Number.isFinite(m.values.speed) && m.values.speed > 0 ? m.values.speed : 1)) % 1; m.values.beat = -0.06 * (Math.exp(-((ph - 0.1) ** 2) / 0.004) + 0.7 * Math.exp(-((ph - 0.3) ** 2) / 0.004)); set(m); },
    footprint: { w: 0.8, d: 0.6 }, eye: [0, -0.3, C[2]],
  };
});

// ---------------------------------------------------------------- crowd

/** A crowd: up to fourteen small figures standing together, each in its own colour; `count` is how many are there. */
export const crowd = prop('organisms', (p, rng) => {
  const N = 14;
  const tones = ['a', 'd', 'e', 'c', 'b'];
  const one = (i) => {
    const ring = i === 0 ? 0 : i < 6 ? 1 : 2;
    const a = ring === 1 ? (TAU * (i - 1)) / 5 + 0.3 : (TAU * (i - 6)) / 8 + 0.1;
    const r = ring === 0 ? 0 : ring === 1 ? 0.3 : 0.58;
    const [x, y] = [r * Math.cos(a) * 1.15 + rng.range(-0.04, 0.04), r * Math.sin(a) * 0.8 + rng.range(-0.04, 0.04)];
    const k = rng.range(0.88, 1.08);
    const coat = lathe([[0, 0.02], [0.08, 0.02], [0.1, 0.1], [0.085, 0.42], [0.11, 0.6], [0.09, 0.68], [0.035, 0.71], [0, 0.71]], { seg: 9, smooth: true, rim: 9 }).scale(1, 0.7, 1);
    const arms = [-1, 1].map((s) => tube([[s * 0.1, 0, 0.64], [s * 0.135, 0.01, 0.5], [s * 0.125, -0.03, 0.38]], 0.026, { radial: 4, seg: 3 }));
    const head = sphere(0.075, { seg: 8, rows: 6, bare: true }).at(0, 0, 0.8);
    const hair = lathe([[0.078, 0], [0.066, 0.045], [0, 0.076]], { seg: 8, smooth: true, rim: 9 }).rot(-0.35, 0, 0).at(0, 0.01, 0.815);
    const lay = (s) => s.scale(k).rot(0, 0, rng.range(-0.5, 0.5)).at(x, y, 0);
    return [part(`c${i}-coat`, 'cloth', i === 0 ? (p.tone ?? tones[0]) : tones[i % 5], lay(coat), ...arms.map(lay)), with_(part(`c${i}-head`, 'skin', null, lay(head)), { outline: 0.8 }), part(`c${i}-hair`, 'ink', null, lay(hair))];
  };
  const people = Array.from({ length: N }, (_, i) => one(i));
  return {
    parts: people.flat(),
    anchors: { top: [0, 0, 0.98], front: [0, -0.4, 0.5], centre: [0, 0, 0.5] },
    sockets: { ground: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { count: (m, v) => people.forEach((_, i) => m.show(m.ids(`c${i}-`), i < Math.max(1, Math.round(v)))) },
    ranges: { count: [1, N, 9] },
    footprint: { w: 1.6, d: 1.2 }, eye: [0, -0.1, 0.8],
  };
});

// ---------------------------------------------------------------- animal

function bird(i, tone) {
  const body = sphere(0.14, { seg: 12, rows: 8, squash: [1.35, 0.9, 0.95], bare: i > 0 }).rot(0, -0.25, 0).at(0, 0, 0.3);
  const head = sphere(0.08, { seg: 10, rows: 7, bare: true }).at(0.17, 0, 0.42);
  const beak = cylinder(0.03, 0.09, { r2: 0, seg: 5 }).alongX().at(0.24, 0, 0.42);
  const wing = sphere(0.11, { seg: 8, rows: 5, squash: [1.3, 0.25, 0.7], bare: true }).rot(0, -0.35, 0).at(-0.02, -0.115, 0.32);
  const tail = extrude([[0, -0.05], [0.2, -0.08], [0.2, 0.08], [0, 0.05]], 0.016, 0, { corner: 9 }).rot(0, -0.35, PI).at(-0.14, 0, 0.3);
  const legs = [-1, 1].flatMap((s) => [cylinder(0.01, 0.17, { seg: 4 }).at(0.02, s * 0.045, 0.02), box(0.08, 0.012, 0.012, { over: 0 }).at(0.045, s * 0.045, 0)]);
  const eye = sphere(0.014, { seg: 5, rows: 4, bare: true }).at(0.21, -0.062, 0.445);
  return [['body', 'cloth', tone, [body, head]], ['wing', 'cloth', 'd', [wing, tail]], ['beak', 'brass', null, [beak, ...legs]], ['eye', 'ink', null, [eye]]];
}
function fish(i, tone) {
  const Z = 0.34;
  const body = lathe(smoothProfile([[0, -0.3], [0.06, -0.24], [0.13, -0.05], [0.12, 0.12], [0.05, 0.24], [0, 0.27]], 2), { seg: 12, smooth: true, rim: 9 }).scale(0.55, 1, 1).alongX().at(0, 0, Z);
  const tail = extrude([[0, 0], [-0.16, 0.13], [-0.11, 0], [-0.16, -0.13]], 0.014, 0, { corner: 9 }).upright().at(-0.27, 0.007, Z);
  const fins = [extrude([[-0.08, 0], [0.06, 0], [-0.06, 0.1]], 0.012, 0, { corner: 9 }).upright().at(-0.02, 0.006, Z + 0.11), extrude([[0, 0], [0.08, 0], [0, -0.08]], 0.01, 0, { corner: 9 }).upright().rot(0.6, 0, 0).at(0.02, -0.06, Z - 0.05)];
  const eye = sphere(0.016, { seg: 5, rows: 4, bare: true }).at(0.2, -0.045, Z + 0.03);
  const gill = [Array.from({ length: 6 }, (_, k) => { const a = -1 + (2 * k) / 5; return [0.13 - 0.02 * Math.cos(a), -0.068, Z + 0.08 * Math.sin(a)]; })];
  const bubbles = i === 0 ? [sphere(0.018, { seg: 5, rows: 4, bare: true }).at(0.34, 0, Z + 0.1), sphere(0.012, { seg: 5, rows: 4, bare: true }).at(0.38, 0.02, Z + 0.18)] : [];
  return [['body', 'cloth', tone, [body], gill], ['wing', 'cloth', 'a', [tail, ...fins]], ['beak', 'paper', null, bubbles.length > 0 ? bubbles : [sphere(0.01, { seg: 4, rows: 3, bare: true }).at(0.3, 0, Z + 0.1)]], ['eye', 'ink', null, [eye]]];
}
function mammal(i, tone) {
  const body = capsule(0.12, 0.3, { seg: 10, cap: 4 }).alongX().at(0, 0, 0.36);
  const neck = tube([[0.17, 0, 0.4], [0.27, 0, 0.52]], 0.065, { radial: 7, taper: (t) => 1 - 0.25 * t });
  const head = sphere(0.085, { seg: 10, rows: 7, squash: [1.4, 0.9, 0.9], bare: true }).rot(0, 0.3, 0).at(0.34, 0, 0.56);
  const ears = [-1, 1].map((s) => cylinder(0.025, 0.07, { r2: 0, seg: 5 }).at(0.29, s * 0.05, 0.62));
  const legs = [[-0.16, -1], [-0.16, 1], [0.15, -1], [0.15, 1]].map(([x, s]) => cylinder(0.03, 0.27, { r2: 0.022, seg: 6 }).at(x, s * 0.07, 0));
  const tail = tube([[-0.27, 0, 0.4], [-0.36, 0, 0.36], [-0.4, 0, 0.26]], 0.02, { radial: 5, taper: (t) => 1 - 0.6 * t });
  const eye = sphere(0.013, { seg: 5, rows: 4, bare: true }).at(0.39, -0.06, 0.59);
  const nose = sphere(0.02, { seg: 5, rows: 4, bare: true }).at(0.455, 0, 0.535);
  void i;
  return [['body', 'cloth', tone, [body, neck, head, ...ears]], ['wing', 'cloth', tone, [tail]], ['beak', 'wood', 'd', legs], ['eye', 'ink', null, [eye, nose]]];
}

/** An animal: a bird (the default), a fish or a four-legged mammal; `count` brings up to two more of its kind. */
export const animal = {
  family: 'organisms',
  variants: ['bird', 'fish', 'mammal'],
  build(p) {
    const v = p.variant ?? '';
    const make = /fish|trout|salmon|shark/i.test(v) ? fish : /mammal|deer|dog|cat|cow|horse|sheep|fox|wolf|rabbit|mouse/i.test(v) ? mammal : bird;
    const spots = [[0, 0, 1, p.tone ?? 'c', 0], [-0.42, 0.28, 0.8, 'e', 0.5], [0.4, 0.34, 0.74, 'b', -0.4]];
    const parts = spots.flatMap(([x, y, k, tone, yaw], i) => make(i, tone).map(([id, material, t, solids, strokes]) => {
      const q = part(`a${i}-${id}`, material, t, ...solids.map((s) => s.scale(k).rot(0, 0, yaw).at(x, y, 0)));
      if (strokes) q.strokes.push(...strokes.map((line) => line.map(([px, py, pz]) => [x + (px * Math.cos(yaw) - py * Math.sin(yaw)) * k, y + (px * Math.sin(yaw) + py * Math.cos(yaw)) * k, pz * k])));
      return id === 'eye' ? with_(q, { outline: 0 }) : q;
    }));
    const high = make === bird ? 0.5 : make === fish ? 0.5 : 0.66;
    return {
      parts,
      anchors: { head: [0.2, 0, high - 0.06], top: [0, 0, high + 0.04], centre: [0, 0, 0.3] },
      sockets: { ground: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { count: (m, val) => spots.forEach((_, i) => m.show(m.ids(`a${i}-`), i < Math.max(1, Math.round(val)))) },
      ranges: { count: [1, 3, 1] },
      paths: { way: [[-0.3, -0.1, 0.1], [0.36, -0.1, 0.1]] },
      footprint: { w: 0.9, d: 0.5 }, eye: [0.2, 0, high - 0.06],
    };
  },
};

// ---------------------------------------------------------------- tape

/** A machine tape: a strip of squares each holding a mark, drawn through a read-write head between two reels. */
export const tape = prop('computing', (p) => {
  const N = 9;
  const S = 0.15;
  const Z = 0.2;
  const x = (i) => (i - (N - 1) / 2) * S;
  const symbols = String(p.label ?? '').replace(/[^01A-Za-z]/g, '').toUpperCase().padEnd(N, '10110100 ').slice(0, N);
  const cells = Array.from({ length: N }, (_, i) => {
    const sq = box(S - 0.012, 0.2, 0.016, { over: 0.003 }).at(x(i), 0, Z);
    const mark = decal((pen) => pen.text(symbols[i] === ' ' ? '0' : symbols[i], x(i), 0, 0.075)).at(0, 0, Z + 0.016);
    return [part(`cell${i}`, 'paper', i % 2 ? 'c' : null, sq), part(`cell${i}-mark`, 'ink', null, mark)];
  });
  const reel = (s) => {
    const cx = s * (x(N - 1) + S * 0.5 + 0.16);
    const disc = [lathe([[0.03, -0.035], [0.17, -0.035], [0.17, -0.025], [0.03, -0.025]], { seg: 18 }), lathe([[0.03, 0.025], [0.17, 0.025], [0.17, 0.035], [0.03, 0.035]], { seg: 18 }), cylinder(0.1, 0.05, { seg: 14 }).at(0, 0, -0.025), cylinder(0.03, 0.11, { seg: 8 }).at(0, 0, -0.055)].map((q) => q.rot(PI / 2, 0, 0).at(cx, 0, Z + 0.06));
    const spokes = [0, 1, 2].map((k) => { const a = (TAU * k) / 3; return [[cx, -0.037, Z + 0.06], [cx + 0.16 * Math.cos(a), -0.037, Z + 0.06 + 0.16 * Math.sin(a)]]; });
    const q = part(s < 0 ? 'reelL' : 'reelR', 'iron', null, ...disc);
    q.strokes.push(...spokes);
    return { q, cx };
  };
  const [rl, rr] = [reel(-1), reel(1)];
  const head = [box(0.2, 0.3, 0.05).at(0, 0, Z + 0.07), box(0.03, 0.3, 0.07).at(-0.085, 0, Z), box(0.03, 0.3, 0.07).at(0.085, 0, Z), cylinder(0.012, 0.12, { seg: 5 }).at(0, 0.1, Z + 0.12), sphere(0.03, { seg: 7, rows: 5, bare: true }).at(0, 0.1, Z + 0.26)];
  const windowMark = decal((pen) => pen.rect(0, 0, 0.12, 0.14)).at(0, 0, Z + 0.121);
  const bed = [extrude(roundRect(N * S + 0.72, 0.34, 0.03, 2), 0.04, 0.01), ...[-1, 1].map((s) => box(0.05, 0.06, Z + 0.06).at(s * (x(N - 1) + S * 0.5 + 0.16), 0.08, 0.04)), box(N * S, 0.24, Z - 0.05).at(0, 0, 0.04)];
  return {
    parts: [part('bed', 'wood', null, ...bed), rl.q, rr.q, ...cells.flat(), part('head', 'brass', null, ...head), part('window', 'ink', null, windowMark)],
    anchors: { head: [0, 0, Z + 0.3], left: [x(0), 0, Z + 0.03], right: [x(N - 1), 0, Z + 0.03], top: [0, 0, Z + 0.3] },
    sockets: { head: { at: [0, 0, Z + 0.3], dir: [0, 0, 1] } },
    channels: {
      // length: how much of the tape has been written, outward from the head. angle: the reels turn as it is drawn through
      length: (m, v) => { const n = Math.max(1, Math.round(clamp01(v) * N)); cells.forEach((_, i) => m.show(m.ids(`cell${i}`), Math.abs(i - (N - 1) / 2) <= (n - 1) / 2 + 1e-9)); },
      angle: (m, v) => { m.pose('reelL', rotAbout([rl.cx, 0, Z + 0.06], [0, 1, 0], v)); m.pose('reelR', rotAbout([rr.cx, 0, Z + 0.06], [0, 1, 0], v)); },
    },
    ranges: { length: [0, 1, 1], angle: [0, TAU, 0.4] },
    paths: { run: [[x(0), 0, Z + 0.03], [x(N - 1), 0, Z + 0.03]] },
    footprint: { w: N * S + 0.72, d: 0.4 }, eye: [0, -0.3, Z + 0.1],
  };
});
