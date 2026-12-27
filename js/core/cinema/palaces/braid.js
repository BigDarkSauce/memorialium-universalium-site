/**
 * Gödel, Escher, Bach: the braid. A rising staircase whose top bends back down through its own core to its foot, a strange
 * loop of three threads. Part I turns one way in gold; Part II turns the other way in light.
 */
import { TAU } from './kit.js';

const STEPS = 64; const STEP_GRAINS = 40; const STRAND = 560;
const R = 5.4; const Y0 = -1.7; const RISE = 6.2; const TURNS = 1.08;

const braid = (dir, a0, form, says) => (count) => {
  const at = (u) => { const a = a0 + dir * TAU * TURNS * u; return { a, p: [R * Math.sin(a), Y0 + RISE * u, R * Math.cos(a)] }; };
  const stations = Array.from({ length: count }, (_, i) => at(count > 1 ? 0.05 + (0.9 * i) / (count - 1) : 0.5));
  const top = at(1).p; const foot = at(0).p;
  const c1 = [top[0] * 0.35, top[1] + 3.4, top[2] * 0.35]; const c2 = [foot[0] * 0.2, foot[1] - 3.0, foot[2] * 0.2];
  const loop = (u) => { const v = 1 - u; return [0, 1, 2].map((d) => v * v * v * top[d] + 3 * v * v * u * c1[d] + 3 * v * u * u * c2[d] + u * u * u * foot[d]); };
  function draw(pen) {
    for (let s = 0; s < STEPS; s += 1) {
      const u = (s + 0.5) / STEPS; const { a, p } = at(u);
      const radial = [Math.sin(a), 0, Math.cos(a)]; const tang = [Math.cos(a), 0, -Math.sin(a)];
      for (let j = 0; j < STEP_GRAINS; j += 1) {
        const r = (pen.r(62) - 0.5) * 1.5; const t = (pen.r(63) - 0.5) * 0.36;
        pen.put([p[0] + radial[0] * r + tang[0] * t, p[1] - 0.42 + (pen.r(64) - 0.5) * 0.05, p[2] + radial[2] * r + tang[2] * t], 'step', 0.34 + 0.2 * u);
      }
    }
    for (let s = 0; s < 3; s += 1) {
      for (let j = 0; j < STRAND; j += 1) {
        const u = j / (STRAND - 1); const c = loop(u); const ph = u * TAU * 9 + (s * TAU) / 3;
        const r = 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 0.04;
        pen.put([c[0] + r * Math.cos(ph), c[1] + r * Math.sin(ph) * 0.8, c[2] + r * Math.sin(ph)], `strand${s}`, 0.55);
      }
    }
  }
  return { form, says, stations, draw };
};

export const PALACE = Object.freeze({
  base: 'braid', says: 'A stair that ends where it began: the strange loop, braided from three threads.',
  boards: Object.freeze({
    part1: braid(1, -0.35, 'golden braid', 'The loop turning one way, in gold.'),
    part2: braid(-1, 0.35, 'eternal braid', 'The same loop turning the other way, in light.'),
  }),
});
