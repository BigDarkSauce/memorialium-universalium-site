// Things that give light (critic round 2, item 10): sun, flame, bulb.
//
// A flame also returns `animate(model, seconds)`: its flicker, which the runtime may call on
// every frame it draws (js/scene/props/model.js keeps it as model.animate). Nothing else moves
// without a channel.

import * as THREE from 'three';
import { part, cylinder, sphere, lathe, extrude, tube, torus, decal, smoothProfile, TAU, clamp01, scaleAbout, shift } from './_h.js';

const PI = Math.PI;
const with_ = (q, o) => ({ ...q, ...o });

// ---------------------------------------------------------------- sun

/** A sun: a disc turned to the reader, a corona of points, and three shafts that land in a pool of light. */
// ---------------------------------------------------------------- flame

const tongue = (R, H, seg = 16) => lathe(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [R * Math.sin(PI * t ** 0.78) ** 0.85 * (1 - 0.4 * t), H * t]; }), { seg, rim: 9, smooth: true });

/** What a flame stands on, by variant: { parts, Z (where the flame starts), k (its size), foot } */
function stand(variant) {
  if (/burner|bunsen|gas|stove/i.test(variant)) {
    const base = lathe([[0, 0], [0.2, 0], [0.215, 0.02], [0.2, 0.05], [0.1, 0.075], [0.065, 0.11], [0.065, 0.15], [0, 0.15]], { seg: 20 });
    const barrel = lathe([[0.03, 0.15], [0.044, 0.15], [0.044, 0.5], [0.052, 0.5], [0.052, 0.525], [0.03, 0.525]], { seg: 14 });
    const collar = lathe([[0.046, 0.19], [0.062, 0.19], [0.062, 0.27], [0.046, 0.27]], { seg: 14 });
    const hole = decal((pen) => pen.ring(0, 0.23, 0.018, 10)).upright().at(0, -0.0625, 0);
    const inlet = [cylinder(0.026, 0.2, { seg: 8 }).alongX().at(-0.26, 0, 0.1), ...[0, 1, 2].map((i) => torus(0.03, 0.008, { radial: 4, seg: 10 }).rot(0, PI / 2, 0).at(-0.25 + 0.035 * i, 0, 0.1))];
    return { parts: [part('base', 'iron', null, base), part('barrel', 'brass', null, barrel), part('collar', 'steel', null, collar, ...inlet), part('hole', 'ink', null, hole)], Z: 0.52, k: 0.8, foot: 0.44 };
  }
  if (/fire|log|camp|wood/i.test(variant)) {
    const logs = [0.3, 1.35, 2.4].map((a, i) => cylinder(0.06, 0.62, { seg: 10 }).alongX().at(-0.31, 0, 0.06 + 0.035 * i).rot(0, 0, a));
    const stones = Array.from({ length: 7 }, (_, i) => sphere(0.07, { seg: 7, rows: 5, squash: [1, 0.8, 0.6], bare: i > 0 }).at(0.36 * Math.cos((TAU * i) / 7), 0.36 * Math.sin((TAU * i) / 7), 0.035));
    return { parts: [part('logs', 'wood', null, ...logs), part('stones', 'stone', null, ...stones)], Z: 0.12, k: 1.15, foot: 0.86 };
  }
  const saucer = lathe([[0, 0], [0.19, 0], [0.22, 0.035], [0.2, 0.04], [0.17, 0.02], [0.07, 0.02], [0.07, 0.05], [0, 0.05]], { seg: 20 });
  const handle = torus(0.055, 0.012, { radial: 5, seg: 14 }).upright().at(0.25, 0, 0.05);
  const wax = lathe(smoothProfile([[0, 0.05], [0.085, 0.05], [0.085, 0.4], [0.09, 0.45], [0.075, 0.47], [0.04, 0.455], [0, 0.45]], 2), { seg: 18, rim: 9, crease: 50 });
  const drips = [[0.4, 0.3], [2.5, 0.22], [4.4, 0.34]].map(([a, z]) => lathe([[0, 0], [0.014, 0.01], [0.018, 0.04], [0.012, 0.47 - z], [0, 0.47 - z]], { seg: 6, rim: 9 }).at(0.085 * Math.cos(a), 0.085 * Math.sin(a), z));
  const wick = tube([[0, 0, 0.45], [0.004, 0, 0.49], [0.012, 0, 0.52]], 0.007, { radial: 4 });
  return { parts: [part('saucer', 'brass', null, saucer, handle), part('wax', 'wax', null, wax, ...drips), part('wick', 'ink', null, wick)], Z: 0.5, k: 0.62, foot: 0.5 };
}

export const flame = {
  family: 'heat',
  variants: ['candle', 'burner', 'fire'],
  build(p) {
    const { parts, Z, k, foot } = stand(p.variant ?? '');
    const outer = tongue(0.14 * k, 0.6 * k);
    const mid = tongue(0.092 * k, 0.42 * k);
    const cone = tongue(0.05 * k, 0.2 * k, 12);
    const licks = Array.from({ length: 3 }, (_, i) => Array.from({ length: 7 }, (__, j) => { const t = 0.15 + (0.7 * j) / 6; const a = -1.2 - i * 0.7; const r = 0.14 * k * Math.sin(PI * t ** 0.78) ** 0.85 * (1 - 0.4 * t) * 0.7; return [r * Math.cos(a), r * Math.sin(a), 0.6 * k * t]; }));
    outer.strokes.push(...licks);
    const flames = ['outer', 'mid', 'cone'];
    const H0 = 1;
    // the flame's pose: a height, a width, and a lean that grows with height (x and y shear along z)
    const lick = (m, h, lx, ly) => {
      const w = 0.6 + 0.4 * clamp01(h);
      const sh = new THREE.Matrix4().set(w, 0, lx, 0, 0, w, ly, 0, 0, 0, Math.max(0.05, h), 0, 0, 0, 0, 1);
      m.pose(flames, shift(0, 0, Z).multiply(sh).multiply(shift(0, 0, -Z)));
    };
    return {
      parts: [
        ...parts,
        part('cone', 'cloth', 'b', cone.at(0, 0, Z)),
        with_(part('mid', 'ember', 'c', mid.at(0, 0, Z - 0.004)), { cover: 0.5, outline: 0.45 }),
        with_(part('outer', 'ember', null, outer.at(0, 0, Z - 0.008)), { cover: 0.5 }),
      ],
      anchors: { base: [0, 0, Z], tip: [0, 0, Z + 0.6 * k], heart: [0, 0, Z + 0.2 * k], top: [0, 0, Z + 0.62 * k] },
      sockets: { base: { at: [0, 0, 0], dir: [0, 0, -1] }, over: { at: [0, 0, Z + 0.62 * k], dir: [0, 0, 1] } },
      channels: {
        height: (m, v) => { m.values.h = v; lick(m, v, 0, 0); },
        // glow: brightness; a changing value makes the flame waver
        glow: (m, v) => { const g = clamp01(v); m.glow(flames, g * 0.3); lick(m, m.values.h ?? H0, 0.05 * Math.sin(v * 41), 0.03 * Math.sin(v * 29)); },
        // heat: a hotter flame is yellower outside and paler at the heart
        heat: (m, v) => { m.tint('outer', 'ember', 'c', clamp01(v) * 0.7); m.tint('cone', 'wax', 'paper', clamp01(v) * 0.8); },
      },
      ranges: { height: [0, 1.3, H0], glow: [0, 1, 0.5], heat: [0, 1, 0.2] },
      animate: (m, t) => lick(m, (m.values.h ?? H0) * (1 + 0.05 * Math.sin(t * 17) + 0.03 * Math.sin(t * 31 + 1)), 0.07 * Math.sin(t * 11) + 0.035 * Math.sin(t * 23 + 2), 0.04 * Math.sin(t * 13 + 1)),
      footprint: { w: foot, d: foot }, eye: [0, 0, Z + 0.15 * k],
    };
  },
};

// ---------------------------------------------------------------- bulb

export const bulb = {
  family: 'electricity',
  build() {
    const G = [0, 0, 0.72];
    const glass = lathe(smoothProfile([[0.098, 0.3], [0.104, 0.36], [0.16, 0.47], [0.255, 0.6], [0.3, 0.74], [0.268, 0.88], [0.175, 0.975], [0.07, 1.015], [0, 1.02]], 3), { seg: 36, smooth: true, rim: 9 });
    const thread = [[0.05, 0.06], [0.098, 0.075]];
    for (let z = 0.09; z < 0.27; z += 0.045) thread.push([0.112, z], [0.098, z + 0.0225]);
    thread.push([0.106, 0.285], [0.106, 0.3], [0.05, 0.3]);
    const base = lathe(thread, { seg: 20 });
    const insulator = lathe([[0.03, 0.02], [0.05, 0.025], [0.085, 0.062], [0.03, 0.062]], { seg: 14 });
    const contact = lathe([[0, 0], [0.03, 0], [0.038, 0.02], [0, 0.03]], { seg: 10 });
    const stem = lathe(smoothProfile([[0, 0.3], [0.052, 0.3], [0.04, 0.4], [0.02, 0.5], [0.03, 0.535], [0, 0.55]], 2), { seg: 12, rim: 9, crease: 60 });
    const posts = [-1, 1].map((s) => tube([[s * 0.012, 0, 0.53], [s * 0.05, 0, 0.6], [s * 0.1, 0, 0.7]], 0.005, { radial: 4 }));
    const coil = Array.from({ length: 49 }, (_, i) => { const a = (TAU * 8 * i) / 48; return [-0.1 + (0.2 * i) / 48, 0.02 * Math.sin(a), 0.7 + 0.02 * Math.cos(a)]; });
    const filament = tube(coil, 0.0065, { radial: 4, seg: 48, caps: false });
    const spoke = (a, r, len) => extrude([[-0.014, 0], [0, -len / 2], [0.014, 0], [0, len / 2]], 0.006, 0, { corner: 9 }).upright().rot(0, PI / 2 - a, 0).at(r * Math.cos(a), 0.003, G[2] + r * Math.sin(a));
    const halo = Array.from({ length: 9 }, (_, i) => { const a = -0.35 + ((PI + 0.7) * i) / 8; return spoke(a, i % 2 ? 0.4 : 0.43, i % 2 ? 0.07 : 0.11); });
    return {
      parts: [
        part('contact', 'steel', null, contact), part('insulator', 'ink', null, insulator), part('base', 'brass', null, base),
        part('stem', 'wax', null, stem), part('posts', 'iron', null, ...posts), part('filament', 'iron', null, filament),
        with_(part('halo', 'wax', 'c', ...halo), { outline: 0 }), part('glass', 'glass', null, glass),
      ],
      anchors: { tip: [0, 0, 0], top: [0, 0, 1.02], filament: [0, 0, 0.7] },
      sockets: { base: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: {
        // glow: the filament goes from iron to white heat, the glass warms, the halo opens
        glow: (m, v) => {
          const k = clamp01(v);
          m.tint('filament', 'ember', 'c', Math.min(1, k * 2.5)); m.glow('filament', Math.min(1, k * 1.5));
          m.tint('glass', 'wax', 'c', k * 0.75); m.glow('glass', k * 0.55);
          m.pose('halo', scaleAbout(G, k > 0.12 ? 0.8 + 0.25 * k : 0)); m.glow('halo', k);
        },
      },
      ranges: { glow: [0, 1, 0.8] },
      footprint: { w: 0.64, d: 0.62 }, eye: [0, 0, 0.7],
    };
  },
};

