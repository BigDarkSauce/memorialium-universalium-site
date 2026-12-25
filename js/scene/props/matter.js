// Matter: atom, molecule, droplet. (The membrane is in living.js; the charge and the gas particle in flowparts.js.)

import * as THREE from 'three';
import { part, sphere, cylinder, lathe, tube, torus, TAU, glow, heat, count, both, scaleAbout, rotAbout, clamp01 } from './_h.js';

export const atom = {
  family: 'matter',
  build(p) {
    const C = [0, 0, 0.5];
    const electrons = Math.max(1, Math.min(6, Math.round(p.count ?? 6)));
    const spots = [[0.05, 0, 0.04], [-0.05, 0.02, -0.03], [0, -0.055, -0.02], [0.01, 0.05, 0.05], [-0.04, -0.03, 0.06], [0.045, 0.035, -0.055], [-0.01, 0.0, -0.075], [0.0, -0.01, 0.0]];
    const ball = ([x, y, z], i) => sphere(0.058, { seg: 10, bare: i > 1 }).at(C[0] + x, C[1] + y, C[2] + z);
    const tilts = [[1.15, 0, 0], [1.15, 0, TAU / 3], [1.15, 0, (2 * TAU) / 3]];
    const orbits = tilts.map((t) => torus(0.4, 0.007, { radial: 5, seg: 36 }).rot(...t).at(...C));
    const axes = tilts.map((t) => new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(t[0], t[1], t[2], 'ZYX')).toArray());
    const parts = [part('protons', 'cloth', 'a', ...spots.filter((_, i) => i % 2 === 0).map(ball)), part('neutrons', 'stone', null, ...spots.filter((_, i) => i % 2 === 1).map(ball)), part('orbits', 'iron', null, ...orbits)];
    for (let i = 0; i < electrons; i += 1) {
      const k = i % 3;
      parts.push(part(`e${i}`, 'cloth', 'b', sphere(0.036, { seg: 8, bare: true }).at(0.4 * (i < 3 ? 1 : -1), 0, 0).rot(...tilts[k]).at(...C)));
    }
    return {
      parts,
      anchors: { nucleus: C, top: [0, 0, 0.92], shell: [0.4, 0, 0.5] },
      sockets: { bond: { at: [0.42, 0, 0.5], dir: [1, 0, 0] } },
      channels: {
        angle: (m, v) => { for (let i = 0; i < electrons; i += 1) m.pose(`e${i}`, rotAbout(C, axes[i % 3], v * (1 + 0.37 * (i % 3)) + i * 0.9)); },
        count: count('e'), glow: glow(['protons'], 'ember', null, 0.5),
      },
      ranges: { angle: [0, TAU, 0.6], count: [0, electrons, electrons] },
      footprint: { w: 0.84, d: 0.84 }, eye: C,
    };
  },
};

const ELEMENT = { O: ['cloth', 'a', 0.15], C: ['iron', null, 0.16], H: ['paper', null, 0.1], N: ['cloth', 'd', 0.15], X: ['cloth', 'e', 0.14], o: ['cloth', 'a', 0.1] };

function layout(variant, n) {
  switch (variant) {
    case 'co2': return { atoms: [['C', 0, 0, 0.4], ['O', -0.4, 0, 0.4], ['O', 0.4, 0, 0.4]], bonds: [[0, 1, 2], [0, 2, 2]] };
    case 'oxygen': case 'o2': return { atoms: [['O', -0.17, 0, 0.35], ['O', 0.17, 0, 0.35]], bonds: [[0, 1, 2]] };
    case 'glucose': {
      const ringAt = (i, r, dz) => [r * Math.cos((TAU * i) / 6), r * Math.sin((TAU * i) / 6), 0.36 + (i % 2 ? 0.05 : -0.05) + dz];
      const atoms = Array.from({ length: 6 }, (_, i) => [i === 0 ? 'O' : 'C', ...ringAt(i, 0.3, 0)]);
      const bonds = Array.from({ length: 6 }, (_, i) => [i, (i + 1) % 6, 1]);
      for (let i = 1; i <= 4; i += 1) { atoms.push(['o', ...ringAt(i, 0.54, i % 2 ? 0.14 : -0.12)]); bonds.push([i, atoms.length - 1, 1]); }
      atoms.push(['C', ...ringAt(5, 0.56, 0.2)]); bonds.push([5, atoms.length - 1, 1]);
      atoms.push(['o', ...ringAt(5.35, 0.74, 0.38)]); bonds.push([atoms.length - 2, atoms.length - 1, 1]);
      return { atoms, bonds };
    }
    // pyruvate, CH3-CO-COO: three carbons in a chain, the ketone oxygen on the middle one, the carboxyl at the end
    // (energy c2.u3: glucose becomes two of these in glycolysis); a generic chain of two atoms stood for it before
    case 'pyruvate': return {
      atoms: [['C', -0.34, 0, 0.36], ['C', 0, 0.02, 0.44], ['C', 0.34, 0, 0.36], ['O', 0.02, 0.34, 0.52], ['O', 0.6, 0.14, 0.42], ['O', 0.5, -0.24, 0.28], ['H', -0.54, 0.16, 0.42], ['H', -0.5, -0.2, 0.3], ['H', -0.4, 0.02, 0.62]],
      bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 2], [2, 4, 2], [2, 5, 1], [0, 6, 1], [0, 7, 1], [0, 8, 1]],
    };
    case 'water': case undefined: case null: case '': return { atoms: [['O', 0, 0, 0.5], ['H', -0.26, 0, 0.3], ['H', 0.26, 0, 0.3]], bonds: [[0, 1, 1], [0, 2, 1]] };
    default: {
      const k = Math.max(2, Math.min(8, Math.round(n ?? 4)));
      const kinds = ['C', 'X', 'N', 'O'];
      return { atoms: Array.from({ length: k }, (_, i) => [kinds[i % 4], (i - (k - 1) / 2) * 0.3, 0, 0.36 + (i % 2 ? 0.14 : 0)]), bonds: Array.from({ length: k - 1 }, (_, i) => [i, i + 1, 1]) };
    }
  }
}

export const molecule = {
  family: 'matter',
  variants: ['water', 'co2', 'glucose', 'oxygen', 'generic-n'],
  build(p) {
    const { atoms, bonds } = layout(p.variant, p.count);
    const tally = {};
    const parts = atoms.map(([el, x, y, z]) => {
      const [material, tone, r] = ELEMENT[el];
      const name = el === 'o' ? 'O' : el;
      tally[name] = (tally[name] ?? 0) + 1;
      return part(`${name}${tally[name]}`, material, tone, sphere(r, { seg: 12, rows: 8 }).at(x, y, z));
    });
    const sticks = bonds.flatMap(([a, b, order]) => {
      const [pa, pb] = [atoms[a].slice(1), atoms[b].slice(1)];
      const offs = order === 2 ? [-0.04, 0.04] : [0];
      return offs.map((dz) => tube([[pa[0], pa[1], pa[2] + dz], [pb[0], pb[1], pb[2] + dz]], 0.028, { radial: 6, caps: false }));
    });
    const balls = parts.map((q) => q.id);
    const xs = atoms.map((a) => a[1]);
    const top = Math.max(...atoms.map((a) => a[3])) + 0.16;
    return {
      parts: [part('bonds', 'stone', null, ...sticks), ...parts],
      anchors: { centre: [0, 0, 0.4], top: [0, 0, top], first: atoms[0].slice(1) },
      sockets: { bond: { at: [Math.max(...xs) + 0.2, 0, 0.4], dir: [1, 0, 0] } },
      // count: the molecule put together atom by atom
      channels: { count: (m, v) => balls.forEach((id, i) => m.show(id, i < Math.max(1, Math.round(v)))), glow: glow(balls, 'ember', 'c', 0.5), heat: heat(balls), angle: (m, v) => m.pose(['bonds', ...balls], rotAbout([0, 0, 0], [0, 0, 1], v)) },
      ranges: { angle: [0, TAU, 0], glow: [0, 1, 0], count: [1, balls.length, balls.length] },
      footprint: { w: Math.max(...xs) - Math.min(...xs) + 0.4, d: 0.5 }, eye: atoms[0].slice(1),
    };
  },
};

const DROP = [[0, 0], [0.1, 0.012], [0.17, 0.05], [0.21, 0.12], [0.215, 0.2], [0.19, 0.3], [0.13, 0.42], [0.06, 0.55], [0.018, 0.66], [0, 0.7]];

/**
 * A bead: one glossy round grain on a small foot (a parcel of energy, an ATP, a grain of salt), a few more beside it
 * by `count`. Round 5's bead was the splashing drop with its puddle rings: as one joule on the capstone's sugar its
 * drops stood out of the top of the frame and its rings read as wire ellipses (critic r5, 8 and 11).
 */
function bead(p) {
  const R = 0.2;
  const ball = (k, x, y) => sphere(R * k, { seg: 16, rows: 10 }).at(x, y, R * k * 0.92);
  const foot = cylinder(R * 0.55, 0.012, { seg: 14 });
  const glint = tube([[-0.07, -0.13, 0.3], [-0.11, -0.1, 0.24], [-0.12, -0.08, 0.19]], 0.01, { radial: 4 });
  const others = [[0.7, 0.3, 0.12], [0.62, -0.26, 0.2], [0.55, 0.06, -0.3], [0.5, 0.36, -0.2]];
  return {
    parts: [part('drop0', 'water', p.tone ?? null, ball(1, 0, 0), foot), part('glint', 'paper', null, glint), ...others.map(([k, x, y], i) => part(`drop${i + 1}`, 'water', p.tone ?? null, ball(k, x, y)))],
    anchors: { tip: [0, 0, R * 1.9], centre: [0, 0, R * 0.92], ground: [0, 0, 0], top: [0, 0, R * 1.95] },
    sockets: { fall: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: { count: count('drop'), level: (m, v) => m.pose(['drop0', 'glint'], scaleAbout([0, 0, 0], 0.5 + 0.5 * clamp01(v))), heat: heat('drop*') },
    ranges: { count: [1, 5, 1], level: [0, 1, 1] },
    footprint: { w: R * 2.2, d: R * 2.2 }, eye: [0, 0, R],
  };
}

export const droplet = {
  family: 'matter',
  build(p) {
    if (/bead|grain/i.test(p?.variant ?? '')) return bead(p);
    const drop = (k, x, y, z) => lathe(DROP.map(([r, h]) => [r * k, h * k]), { seg: 16, rim: 9, crease: 70 }).at(x, y, z);
    const puddle = [lathe([[0, 0], [0.16, 0], [0.18, 0.006], [0, 0.012]], { seg: 16, rim: 9 }), torus(0.27, 0.007, { radial: 4, seg: 24 }).at(0, 0, 0.005), torus(0.4, 0.005, { radial: 4, seg: 28 }).at(0, 0, 0.004)];
    const others = [[0.42, 0.34, -0.1, 0.5], [0.34, -0.3, 0.12, 0.62], [0.3, -0.05, -0.34, 0.3], [0.26, 0.22, 0.3, 0.8]];
    const glint = tube([[-0.1, -0.17, 0.42], [-0.15, -0.14, 0.33], [-0.16, -0.12, 0.27]], 0.012, { radial: 4 });
    return {
      parts: [
        part('puddle', 'water', p.tone ?? null, ...puddle), part('drop0', 'water', p.tone ?? null, drop(1, 0, 0, 0.16)), part('glint', 'paper', null, glint),
        ...others.map(([k, x, y, z], i) => part(`drop${i + 1}`, 'water', p.tone ?? null, drop(k, x, y, z))),
      ],
      anchors: { tip: [0, 0, 0.86], centre: [0, 0, 0.36], ground: [0, 0, 0] },
      sockets: { fall: { at: [0, 0, 0], dir: [0, 0, -1] } },
      channels: { count: count('drop'), level: (m, v) => m.pose(['drop0', 'glint'], scaleAbout([0, 0, 0.16], 0.4 + 0.6 * clamp01(v))), heat: heat('drop*') },
      ranges: { count: [1, 5, 3], level: [0, 1, 1] },
      footprint: { w: 0.84, d: 0.84 }, eye: [0, 0, 0.36],
    };
  },
};

