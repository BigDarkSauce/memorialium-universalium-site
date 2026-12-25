// Living things, rebuilt (critic round 2, item 10): chloroplast, cell-body, membrane, leaf, person.
// Round bodies are turned with smooth normals (kit lathe, o.smooth), so no facet shows in the shade.

import { part, box, cylinder, sphere, capsule, lathe, extrude, tube, torus, decal, roundRect, smoothProfile, TAU, glow, count, scaleAbout, shift, rotAbout, clamp01 } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });

/** A closed shell: an ellipse of radii (R, H) walled `t` thick, as [r, z] up the outside and down the inside. */
function shellProfile(R, H, t, n = 13) {
  const arc = (r, h) => Array.from({ length: n }, (_, i) => { const a = -PI / 2 + (PI * i) / (n - 1); return [r * Math.cos(a), h * Math.sin(a)]; });
  const outer = arc(R, H);
  return [...outer, ...arc(R - t, H - t).reverse(), outer[0]];
}
/** The lower half of an ellipsoid, flat on top: what fills a shell that is cut open. */
const bowl = (R, H, top = 0, n = 8) => [...Array.from({ length: n }, (_, i) => { const a = -PI / 2 + ((PI / 2 + top) * i) / (n - 1); return [R * Math.cos(a), H * Math.sin(a)]; }), [0, H * Math.sin(top)]];

// ---------------------------------------------------------------- chloroplast

/** Organelle variant "chloroplast": a double membrane cut open on grana, stacks of flat discs, joined by lamellae. */
export const chloroplast = {
  family: 'life',
  build(p) {
    const [R, H] = [0.5, 0.2];
    const Z = H;
    const oval = (s) => s.scale(1.22, 0.86, 1).at(0, 0, Z);
    const outer = oval(lathe(shellProfile(R, H, 0.024), { cut: 2.9, seg: 32, smooth: true, rim: 9 }));
    const inner = oval(lathe(shellProfile(R - 0.042, H - 0.042, 0.02), { cut: 2.9, seg: 32, smooth: true, rim: 9 }));
    const stroma = oval(lathe(bowl(R - 0.064, H - 0.064, -0.12), { seg: 32, smooth: true, rim: 1.2 }));
    const stacks = [[0.1, -0.1, 5], [0.31, -0.07, 4], [0.07, -0.28, 4], [0.3, -0.26, 5], [0.47, -0.16, 3], [-0.12, -0.02, 4], [0.03, 0.12, 3]];
    const Z0 = Z - 0.02;
    const granum = ([x, y, n]) => Array.from({ length: n }, (_, k) => lathe([[0, 0], [0.07, 0], [0.078, 0.008], [0.078, 0.018], [0.07, 0.026], [0, 0.026]], { seg: 14, rim: 9 }).at(x, y, Z0 + 0.031 * k));
    const links = [[0, 1], [0, 2], [2, 3], [1, 4], [1, 3], [0, 5], [5, 6]].map(([a, b]) => {
      const [dx, dy] = [stacks[b][0] - stacks[a][0], stacks[b][1] - stacks[a][1]];
      return box(Math.hypot(dx, dy), 0.04, 0.008, { over: 0 }).rot(0, 0, Math.atan2(dy, dx)).at((stacks[a][0] + stacks[b][0]) / 2, (stacks[a][1] + stacks[b][1]) / 2, Z0 + 0.05);
    });
    const grana = stacks.map((s, i) => with_(part(`granum${i}`, 'leaf', p.tone ?? 'e', ...granum(s)), { outline: 0.3 }));
    const ids = grana.map((g) => g.id);
    return {
      parts: [part('stroma', 'paper', 'e', stroma), part('lamellae', 'wood', 'e', ...links), ...grana, part('inner', 'leaf', 'e', inner), part('outer', 'wood', 'e', outer)],
      anchors: { top: [0, 0, 2 * H], grana: [0.1, -0.1, Z0 + 0.17], inside: [0.28, -0.2, Z], edge: [-R * 1.22, 0, Z] },
      sockets: { light: { at: [0, 0, 2 * H + 0.1], dir: [0, 0, 1] }, in: { at: [0.28, -0.2, Z + 0.05], dir: [0, 0, 1] } },
      channels: {
        // glow: the light reactions, in the grana. level: what the stroma has made. count: stacks at work
        glow: glow(ids, 'ember', 'c', 0.6),
        level: (m, v) => m.tint('stroma', 'wax', 'c', clamp01(v) * 0.9),
        count: count('granum'),
      },
      ranges: { glow: [0, 1, 0], level: [0, 1, 0], count: [0, stacks.length, stacks.length] },
      footprint: { w: 1.24, d: 0.9 }, eye: [0.25, -0.2, Z],
    };
  },
};

// ---------------------------------------------------------------- cell-body

export const cellBody = {
  family: 'life',
  build(p, rng) {
    const [R, H] = [0.56, 0.36];
    const Z = H;
    const body = (s) => s.scale(1.1, 0.95, 1).at(0, 0, Z);
    const membrane = body(lathe(shellProfile(R, H, 0.05), { cut: 2.7, seg: 36, smooth: true, rim: 9 }));
    const lining = body(lathe(shellProfile(R - 0.05, H - 0.05, 0.016), { cut: 2.7, seg: 36, smooth: true, rim: 9 }));
    const cytoplasm = body(lathe(bowl(R - 0.066, H - 0.066, -0.06), { seg: 32, smooth: true, rim: 1.2 }));
    const N = [0.04, -0.03, Z + 0.02];
    const nucleus = sphere(0.19, { seg: 20, rows: 14 }).at(...N);
    const pores = Array.from({ length: 6 }, (_, i) => { const a = -0.3 - i * 0.42; return sphere(0.014, { seg: 5, rows: 4, bare: true }).at(N[0] + 0.19 * Math.cos(a) * 0.74, N[1] + 0.19 * Math.sin(a) * 0.74, N[2] + 0.125); });
    const nucleolus = sphere(0.07, { seg: 10, bare: true }).at(N[0] + 0.08, N[1] - 0.1, N[2] + 0.1);
    const er = [0, 1, 2].map((k) => torus(0.25 + 0.05 * k, 0.016, { arc: 1.5 - 0.15 * k, radial: 6, seg: 26 }).rot(0, 0, -PI / 2 - 0.2 + 0.08 * k).at(N[0], N[1], Z - 0.05));
    const mitoAt = [[0.42, -0.1, 0.5], [0.18, -0.42, 2.5], [0.4, -0.36, 1.2], [0.36, 0.2, 2.0]];
    const mito = mitoAt.map(([x, y, a], i) => {
      const q = part(`mito${i}`, 'cloth', 'a', capsule(0.045, 0.1, { seg: 10, cap: 4 }).alongX().rot(0, 0, a).at(x, y, Z - 0.04));
      q.strokes.push(...[-0.04, 0, 0.04].map((t) => [[x + t * Math.cos(a) - 0.03 * Math.sin(a), y + t * Math.sin(a) + 0.03 * Math.cos(a), Z + 0.006], [x + t * Math.cos(a) + 0.03 * Math.sin(a), y + t * Math.sin(a) - 0.03 * Math.cos(a), Z + 0.006]]));
      return q;
    });
    const golgi = [0, 1, 2, 3].map((k) => sphere(0.085 - 0.01 * k, { seg: 10, squash: [1, 0.45, 0.14], bare: k > 0 }).rot(0, 0, 0.9).at(0.5, -0.24, Z - 0.07 + 0.03 * k));
    const vesicles = Array.from({ length: 8 }, () => { const a = -rng.range(0.1, 1.5); const r = rng.range(0.3, 0.5); return sphere(0.024, { seg: 6, rows: 4, bare: true }).at(r * Math.cos(a), r * Math.sin(a), Z - 0.06); });
    return {
      parts: [
        part('cytoplasm', 'paper', 'c', cytoplasm), part('er', 'cloth', 'b', ...er), part('nucleus', 'cloth', 'd', nucleus), with_(part('pores', 'paper', 'd', ...pores), { outline: 0 }), part('nucleolus', 'iron', 'd', nucleolus),
        ...mito, part('golgi', 'cloth', 'e', ...golgi), with_(part('vesicles', 'cloth', 'accent', ...vesicles), { outline: 0.5 }),
        part('lining', 'clay', p.tone ?? 'c', lining), part('membrane', 'cloth', p.tone ?? 'c', membrane),
      ],
      anchors: { nucleus: [N[0], N[1], N[2] + 0.2], membrane: [-0.34, -0.32, Z + 0.24], top: [0, 0, 2 * H], inside: [0.34, -0.22, Z] },
      sockets: { surface: { at: [-R * 1.1, 0, Z], dir: [-1, 0, 0] } },
      channels: { glow: glow(['nucleus'], 'ember', 'c', 0.5), count: count('mito') },
      ranges: { glow: [0, 1, 0], count: [0, mitoAt.length, mitoAt.length] },
      footprint: { w: 1.24, d: 1.08 }, eye: [0.25, -0.25, Z + 0.1],
    };
  },
};

// ---------------------------------------------------------------- membrane

// ---------------------------------------------------------------- leaf

// ---------------------------------------------------------------- person

function figure(tone, lean) {
  const legs = [-1, 1].map((s) => tube([[s * 0.058, 0, 0.53], [s * 0.07, -0.012 - 0.02 * s * lean, 0.29], [s * 0.078, 0.004, 0.06]], 0.054, { radial: 6, seg: 5, taper: (t) => 1 - 0.3 * t }));
  const shoes = [-1, 1].map((s) => sphere(0.052, { seg: 7, rows: 5, squash: [1, 1.9, 0.72], bare: s > 0 }).rot(0, 0, s * 0.18).at(s * 0.082, -0.05, 0.038));
  const torso = lathe(smoothProfile([[0, 0.47], [0.1, 0.47], [0.12, 0.54], [0.106, 0.66], [0.132, 0.79], [0.118, 0.85], [0.045, 0.885], [0, 0.89]], 1), { seg: 14, smooth: true, rim: 9 }).scale(1, 0.62, 1);
  const belt = lathe([[0.112, 0.5], [0.116, 0.512], [0.112, 0.527]], { seg: 14 }).scale(1, 0.64, 1);
  const collar = torus(0.04, 0.012, { radial: 5, seg: 12 }).at(0, 0, 0.885);
  const arms = [tube([[-0.135, 0, 0.83], [-0.19, 0.01, 0.67], [-0.178, -0.05, 0.52]], 0.038, { radial: 6, seg: 5, taper: (t) => 1 - 0.28 * t }), tube([[0.135, 0, 0.83], [0.2, -0.04, 0.69], [0.165, -0.16, 0.63]], 0.038, { radial: 6, seg: 5, taper: (t) => 1 - 0.28 * t })];
  const hand = (x, y, z) => [sphere(0.036, { seg: 7, rows: 5, squash: [0.75, 1.05, 1.2], bare: true }).at(x, y, z), sphere(0.014, { seg: 5, rows: 4, bare: true }).at(x + 0.01, y - 0.03, z + 0.012)];
  const neck = cylinder(0.032, 0.07, { seg: 8 }).at(0, 0, 0.87);
  const head = sphere(0.088, { seg: 12, rows: 9, squash: [0.94, 1, 1.1], bare: true }).at(0, 0, 1.0);
  const ears = [-1, 1].map((s) => sphere(0.018, { seg: 5, rows: 4, squash: [0.5, 1, 1.2], bare: true }).at(s * 0.084, 0.005, 0.995));
  const hair = lathe(smoothProfile([[0.092, -0.01], [0.09, 0.035], [0.062, 0.078], [0, 0.094]], 1), { seg: 12, smooth: true, rim: 9 }).scale(0.96, 1.04, 1.1).rot(-0.42, 0, 0).at(0, 0.014, 1.02);
  const eyes = [-1, 1].map((s) => sphere(0.01, { seg: 5, rows: 4, bare: true }).at(s * 0.03, -0.082, 1.005));
  const smile = decal((pen) => pen.line([[-0.022, 0.966], [-0.008, 0.958], [0.008, 0.958], [0.022, 0.966]])).upright().at(0, -0.088, 0);
  return [['legs', 'cloth', 'd', legs], ['shoes', 'ink', null, shoes], ['torso', 'cloth', tone, [torso, ...arms]], ['belt', 'ink', null, [belt]], ['skin', 'skin', null, [neck, head, ...ears, ...hand(-0.178, -0.056, 0.492), ...hand(0.16, -0.185, 0.62)]], ['collar', 'paper', null, [collar]], ['hair', 'ink', null, [hair, ...eyes, smile]]];
}

/** A standing figure; `count` brings up to two more behind it, `height` is its stature. */
export const person = {
  family: 'organisms',
  build(p) {
    const spots = [[0, 0, 1, p.tone ?? 'b', 1], [-0.36, 0.24, 0.93, 'e', -1], [0.36, 0.3, 0.9, 'a', 1]];
    const parts = spots.flatMap(([x, y, k, tone, lean], i) => figure(tone, lean).map(([id, material, t, solids]) => {
      const q = part(`p${i}-${id}`, material, t, ...solids.map((s) => s.scale(k).at(x, y, 0)));
      return id === 'skin' || id === 'collar' ? with_(q, { outline: id === 'skin' ? 0.8 : 0.4 }) : q;
    }));
    const stature = (m, v) => spots.forEach(([x, y], i) => m.pose(m.ids(`p${i}-`), scaleAbout([x, y, 0], 0.62 + 0.38 * clamp01(v))));
    return {
      parts,
      anchors: { head: [0, 0, 1.1], hand: [0.16, -0.19, 0.62], feet: [0, 0, 0], chest: [0, -0.09, 0.72], top: [0, 0, 1.12] },
      sockets: { hand: { at: [0.16, -0.19, 0.62], dir: [0, -1, 0] }, ground: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { height: stature, count: (m, v) => spots.forEach((_, i) => m.show(m.ids(`p${i}-`), i < Math.max(1, Math.round(v)))) },
      ranges: { height: [0, 1, 1], count: [1, 3, 1] },
      footprint: { w: 0.5, d: 0.34 }, eye: [0, -0.09, 1.0],
    };
  },
};
