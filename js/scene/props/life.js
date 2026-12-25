// Life, small and large: organelle (mitochondrion, ribosome), helix, plant. The cell-body, the chloroplast, the leaf
// and the person are in living.js.

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, torus, hull, rod, decal, join, TAU, glow, heat, count, turn, scaleAbout, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;

/** A closed shell profile: an ellipse of radii (R, H), walled `t` thick, as [r, z] going up the outside and down the inside. */
function shellProfile(R, H, t, n = 9, power = 2) {
  const arc = (r, h) => Array.from({ length: n }, (_, i) => { const a = -PI / 2 + (PI * i) / (n - 1); const c = Math.cos(a); return [r * Math.sign(c) * Math.abs(c) ** (2 / power), h * Math.sin(a)]; });
  const outer = arc(R, H);
  return [...outer, ...arc(R - t, H - t).reverse(), outer[0]];
}
/** The lower half of an ellipsoid, flat on top: what is left in a shell when it is cut open. */
const bowl = (R, H, n = 6) => [...Array.from({ length: n }, (_, i) => { const a = -PI / 2 + ((PI / 2) * i) / (n - 1); return [R * Math.cos(a), H * Math.sin(a)]; }), [0, 0]];

function mitochondrion(p) {
  const Z = 0.23;
  const [L, R] = [0.46, 0.21];
  const lay = (s) => s.rot(0, 0, -PI / 2).alongX().at(0, 0, Z);
  const inner = (z) => (R - 0.045) * Math.sqrt(Math.max(0, 1 - (z / (L - 0.04)) ** 4));
  const outer = lay(lathe(shellProfile(R, L, 0.032, 11, 4).map(([r, z]) => [r, z]), { cut: 2, crease: 55, rim: 9 }));
  const cristae = Array.from({ length: 7 }, (_, i) => {
    const x = -0.33 + 0.11 * i;
    return part(`crista${i}`, 'cloth', p.tone ?? 'a', cylinder(inner(x) * 0.86, 0.02, { seg: 12 }).alongX().at(x - 0.01, (i % 2 ? 1 : -1) * inner(x) * 0.14 + 0.01, Z - 0.01));
  });
  const folds = cristae.map((q) => q.id);
  const matrix = lay(lathe(Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (PI * i) / 8; return [(R - 0.1) * Math.cos(a) * 0.6, (L - 0.05) * Math.sin(a)]; }), { seg: 10, rim: 9, crease: 70 }));
  return {
    parts: [part('matrix', 'paper', 'c', matrix), ...cristae, part('outer', 'clay', p.tone ?? 'a', outer)],
    anchors: { top: [0, 0, Z + R], inside: [0, -0.05, Z + 0.05], a: [-L, 0, Z], b: [L, 0, Z] },
    sockets: { out: { at: [L, 0, Z], dir: [1, 0, 0] } },
    // count: how many folds of inner membrane it has (more folds, more surface at work)
    channels: { glow: glow(folds, 'ember', 'c', 0.6), heat: heat(['outer']), count: count('crista') },
    ranges: { glow: [0, 1, 0], count: [0, 7, 7] },
    footprint: { w: 0.94, d: 0.44 }, eye: [0, 0, Z],
  };
}

function lump(rx, ry, rz, n, rng) {
  return hull(Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / n;
    const [r, a, k] = [Math.sqrt(1 - z * z), i * 2.39996, rng.range(0.82, 1.08)];
    return [rx * r * Math.cos(a) * k, ry * r * Math.sin(a) * k, rz * z * k];
  }), 0.3, { crease: 0.6 });
}

function ribosome(p, rng) {
  const large = lump(0.3, 0.25, 0.2, 30, rng.fork('large')).at(0, 0, 0.21);
  const small = lump(0.24, 0.19, 0.1, 24, rng.fork('small')).rot(0, 0.12, 0.3).at(-0.01, 0, 0.5);
  const strand = [[-0.6, 0.03, 0.4], [-0.3, 0, 0.41], [0, -0.02, 0.405], [0.3, 0, 0.41], [0.6, -0.04, 0.44]];
  const mrna = tube(strand, 0.018, { radial: 5, seg: 16 });
  mrna.strokes.push(...Array.from({ length: 11 }, (_, i) => { const x = -0.55 + 0.11 * i; return [[x, 0, 0.39], [x, 0, 0.45]]; }));
  const chain = Array.from({ length: 7 }, (_, i) => [0.22 + 0.075 * i, -0.12 - 0.02 * i, 0.3 + 0.1 * i + 0.03 * Math.sin(i * 1.7)]);
  const beads = chain.map(([x, y, z], i) => part(`bead${i}`, 'cloth', ['a', 'e', 'c', 'b'][i % 4], sphere(0.042, { seg: 8, rows: 5, bare: i > 0 }).at(x, y, z)));
  return {
    parts: [part('large', 'cloth', p.tone ?? 'd', large), part('mrna', 'ink', null, mrna), part('small', 'brass', null, small), ...beads],
    anchors: { top: [0, 0, 0.62], exit: [0.22, -0.12, 0.3], mrna: [-0.6, 0.03, 0.4], chain: chain[6] },
    sockets: { read: { at: [-0.6, 0.03, 0.4], dir: [-1, 0, 0] } },
    channels: { count: count('bead'), glow: glow(['small'], 'ember', 'c', 0.4) },
    ranges: { count: [0, 7, 5] },
    footprint: { w: 1.22, d: 0.56 }, eye: [0, 0, 0.4],
  };
}

export const organelle = {
  family: 'life',
  variants: ['mitochondrion', 'chloroplast', 'ribosome'],
  build(p, rng) {
    if (/ribo/i.test(p.variant ?? '')) return ribosome(p, rng);
    return mitochondrion(p);
  },
};

/** A leaf blade: outline in the xy plane, stalk end at the origin, tip at +x. */
function blade(len, wide, n = 12) {
  const half = (t) => wide * Math.sin(PI * t ** 0.72) ** 0.9;
  const top = Array.from({ length: n + 1 }, (_, i) => [len * (i / n), half(i / n)]);
  const outline = [...top, ...top.slice(1, -1).reverse().map(([x, y]) => [x, -y])];
  const veins = decal((pen) => {
    pen.line([[0, 0], [len, 0]]);
    for (let i = 1; i <= 6; i += 1) { const t = i / 7.5; for (const s of [1, -1]) pen.line([[len * t, 0], [len * (t + 0.09), s * half(t + 0.09) * 0.55], [len * (t + 0.15), s * half(t + 0.15) * 0.86]]); }
  }, { lift: 0.014 });
  const sheet = extrude(outline, 0.01, 0, { corner: 9 });
  sheet.strokes = sheet.strokes.slice(1, 2); // the top outline only: a leaf has no edge wall worth drawing
  return { sheet, veins, half };
}
const curl = (len, wide, arch, cup) => (q) => {
  const t = q[0] / len;
  return [q[0], q[1], q[2] + arch * Math.sin(PI * Math.min(1, t)) - 0.1 * arch * t * t * 4 + cup * (Math.abs(q[1]) / wide) ** 1.6 * wide];
};

export const helix = {
  family: 'life',
  build() {
    const [R, Z0, H, turns] = [0.2, 0.06, 0.94, 1.75];
    const at = (t, phase) => { const a = TAU * turns * t + phase; return [R * Math.cos(a), R * Math.sin(a), Z0 + H * t]; };
    const strand = (phase) => tube(Array.from({ length: 36 }, (_, i) => at(i / 35, phase)), 0.03, { radial: 6, seg: 70 });
    const base = lathe([[0, 0], [0.26, 0], [0.27, 0.02], [0.22, 0.045], [0, 0.05]], { seg: 18 });
    const rungs = { A: [], T: [], G: [], C: [] };
    for (let i = 0; i < 14; i += 1) {
      const t = (i + 0.7) / 14.6;
      const [a, b] = [at(t, 0), at(t, PI * 0.9)];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]];
      const pair = i % 3 === 0 ? ['G', 'C'] : i % 2 ? ['A', 'T'] : ['T', 'A'];
      rungs[pair[0]].push(tube([a, mid], 0.02, { radial: 5, caps: false }));
      rungs[pair[1]].push(tube([mid, [b[0], b[1], a[2]]], 0.02, { radial: 5, caps: false }));
    }
    const all = ['strand1', 'strand2', 'A', 'T', 'G', 'C'];
    const pose = (m) => m.pose(all, rotAbout([0, 0, 0], [0, 0, 1], m.values.a ?? 0).multiply(scaleAbout([0, 0, Z0], 1, 1, 0.35 + 0.65 * (m.values.l ?? 1))));
    return {
      parts: [part('base', 'stone', null, base), part('A', 'brass', null, ...rungs.A), part('T', 'leaf', null, ...rungs.T), part('G', 'cloth', 'b', ...rungs.G), part('C', 'cloth', 'accent', ...rungs.C), part('strand1', 'cloth', 'd', strand(0)), part('strand2', 'cloth', 'a', strand(PI * 0.9))],
      anchors: { top: [0, 0, 1.03], mid: [0.2, 0, 0.5], base: [0, 0, 0] },
      sockets: { top: { at: [0, 0, 1.03], dir: [0, 0, 1] } },
      // length: how much of the molecule is drawn out (it stretches up from its base)
      channels: { angle: (m, v) => { m.values.a = v; pose(m); }, length: (m, v) => { m.values.l = clamp01(v); pose(m); }, glow: glow(['A', 'T', 'G', 'C'], 'ember', 'c', 0.5) },
      ranges: { angle: [0, TAU, 0], length: [0, 1, 1], glow: [0, 1, 0] },
      footprint: { w: 0.56, d: 0.56 }, eye: [0, 0, 0.5],
    };
  },
};

export const plant = {
  family: 'organisms',
  build(p, rng) {
    const S = 0.275;
    const saucer = lathe([[0, 0], [0.21, 0], [0.23, 0.03], [0.21, 0.03], [0.2, 0.014], [0, 0.014]], { seg: 18 });
    const pot = lathe([[0, 0.014], [0.14, 0.014], [0.2, 0.25], [0.225, 0.25], [0.225, 0.31], [0.195, 0.31], [0.185, 0.27], [0, 0.27]], { seg: 20 });
    const soil = lathe([[0, 0.275], [0.1, 0.272], [0.184, 0.266]], { seg: 14, rim: 9 });
    const [len, bend] = [0.62, 0.07];
    const stem = rod(len, 0.017, 1.2, bend, rng.int(1, 99999), { points: 6, taper: (t) => 1 - 0.45 * t }).at(0, 0, S);
    const leaves = Array.from({ length: 7 }, (_, i) => {
      const t = 0.2 + 0.11 * i;
      const size = 0.26 - 0.022 * i;
      const { sheet, veins } = blade(size, size * 0.3, 8);
      return join(sheet, veins).warp(curl(size, size * 0.3, size * 0.16, -0.35), 60).rot(0, -0.5 + 0.05 * i, i * 2.4).at(bend * len * Math.sin(PI * t), 0, S + len * t);
    });
    const tip = [bend * len * Math.sin(PI) + 0.0, 0, S + len];
    const petals = Array.from({ length: 6 }, (_, i) => sphere(0.05, { seg: 8, squash: [1.5, 0.75, 0.3], bare: i > 0 }).at(0.075, 0, 0).rot(0, -0.35, (TAU * i) / 6).at(tip[0], tip[1], tip[2] + 0.01));
    const heart = sphere(0.036, { seg: 8, bare: true }).at(tip[0], tip[1], tip[2] + 0.025);
    const growing = ['stem', 'leaves', 'petals', 'heart'];
    return {
      parts: [part('pot', 'clay', 'a', saucer, pot), part('soil', 'wood', 'ink', soil), part('stem', 'leaf', 'c', stem), part('leaves', 'leaf', p.tone ?? null, ...leaves), part('petals', 'cloth', 'a', ...petals), part('heart', 'brass', null, heart)],
      anchors: { flower: [tip[0], tip[1], tip[2] + 0.06], soil: [0.1, -0.1, S], pot: [0.2, -0.1, 0.15], top: [0, 0, S + len + 0.08] },
      sockets: { water: { at: [0.1, -0.1, S + 0.05], dir: [0, 0, 1] }, light: { at: [0, 0, 1.05], dir: [0, 0, 1] } },
      channels: { height: (m, v) => m.pose(growing, scaleAbout([0, 0, S], Math.max(0.05, v))), glow: glow(['leaves'], 'brass', null, 0.3), heat: (m, v) => m.tint('leaves', 'wood', 'c', clamp01(v)) },
      ranges: { height: [0.25, 1, 1], glow: [0, 1, 0], heat: [0, 1, 0] },
      footprint: { w: 0.6, d: 0.6 }, eye: [0, 0, 0.6],
    };
  },
};
