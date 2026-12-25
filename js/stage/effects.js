// What a break looks like. The spec owns the predicate; the engine owns the choreography.
// Seven effects (pop, smoke, burn, crack, leak, stall, collapse), each a deterministic set of
// particles: outlined toon puffs and shards, the same materials as everything else on the stage.
// A particle's position is a closed-form function of time since the effect began, seeded from the
// break's identity, so the same break always plays the same way.
//
// emit(), sample(), partMotion() and degraded() are pure and run under node --test.

import * as THREE from 'three';
import { stream } from '../core/util/rng.js';
import { finishSolid } from './shapes.js';

export const EFFECTS = Object.freeze(['pop', 'smoke', 'burn', 'crack', 'leak', 'stall', 'collapse']);

const MAX_PUFFS = 40;
const MAX_SHARDS = 28;

/**
 * @typedef {object} Particle
 * @property {'puff'|'shard'} kind
 * @property {string} tone a token name ("ink-3", "accent", "paper-lit")
 * @property {number} t0 birth, milliseconds after the effect begins
 * @property {number} life milliseconds
 * @property {[number, number, number]} p0 start, relative to the part (units of the part's size)
 * @property {[number, number, number]} v velocity per second
 * @property {number} g gravity per second squared (down is negative z)
 * @property {number} s0 @property {number} s1 scale at birth and at death
 * @property {number} flat 0..1: how far it has flattened onto the ground by the end
 * @property {number} spin radians per second
 */

const BOLD = 1.3; // recipes are written at sketch size; on the bench they must read from across the board
const P = (kind, tone, t0, life, p0, v, extra = {}) => {
  const q = { kind, tone, t0, life, p0, v, g: 0, s0: 0.1, s1: 0.2, flat: 0, spin: 0, ...extra };
  return { ...q, s0: q.s0 * BOLD, s1: q.s1 * BOLD };
};

const RECIPES = {
  pop(r) {
    const out = [P('puff', 'paper-lit', 0, 190, [0, 0, 0.5], [0, 0, 0.2], { s0: 0.2, s1: 0.95 })];
    for (let i = 0; i < 11; i += 1) {
      const a = (i / 11) * Math.PI * 2 + r.range(-0.2, 0.2);
      const speed = r.range(1.2, 2.2);
      out.push(P('shard', i % 3 === 0 ? 'ink' : 'accent', 20, r.range(480, 680), [0, 0, 0.5], [Math.cos(a) * speed, Math.sin(a) * speed, r.range(1.4, 2.6)], { g: -7.5, s0: r.range(0.07, 0.12), s1: 0.03, spin: r.range(-14, 14) }));
    }
    return out;
  },
  smoke(r) {
    return Array.from({ length: 10 }, (_, i) => P('puff', ['ink-4', 'ink-3', 'rule'][i % 3], i * 50, r.range(600, 740), [r.range(-0.12, 0.12), r.range(-0.12, 0.12), 0.55],
      [r.range(0.1, 0.32), r.range(-0.06, 0.06), r.range(0.55, 0.85)], { s0: 0.09, s1: r.range(0.26, 0.38) }));
  },
  burn(r) {
    const flames = Array.from({ length: 6 }, (_, i) => P('puff', i % 2 === 0 ? 'accent' : 'c', i * 45, r.range(300, 420), [r.range(-0.15, 0.15), r.range(-0.15, 0.15), 0.55],
      [r.range(-0.1, 0.1), 0, r.range(1.2, 1.8)], { s0: 0.2, s1: 0.04 }));
    const soot = Array.from({ length: 6 }, (_, i) => P('puff', i % 2 === 0 ? 'ink-2' : 'ink-3', 260 + i * 60, r.range(520, 630), [r.range(-0.1, 0.1), r.range(-0.1, 0.1), 0.75],
      [r.range(0.12, 0.3), 0, r.range(0.7, 1)], { s0: 0.1, s1: r.range(0.24, 0.34) }));
    return [...flames, ...soot];
  },
  crack(r) {
    const shards = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + r.range(-0.3, 0.3);
      return P('shard', i % 2 === 0 ? 'paper-3' : 'ink-2', 0, r.range(420, 560), [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.3], [Math.cos(a) * 0.9, Math.sin(a) * 0.9, r.range(0.5, 1.1)], { g: -6, s0: r.range(0.06, 0.1), s1: 0.05, spin: r.range(-8, 8) });
    });
    const dust = Array.from({ length: 4 }, (_, i) => P('puff', 'paper-3', 40 + i * 40, 520, [r.range(-0.2, 0.2), r.range(-0.2, 0.2), 0.12], [r.range(-0.3, 0.3), r.range(-0.3, 0.3), 0.18], { s0: 0.08, s1: 0.2 }));
    return [...shards, ...dust];
  },
  leak(r) {
    return Array.from({ length: 12 }, (_, i) => {
      const a = r.range(-0.7, 0.7) - 0.6;
      return P('puff', i % 3 === 0 ? 'd' : 'b', i * 50, r.range(520, 640), [0.2, -0.1, 0.38], [Math.cos(a) * r.range(0.4, 0.8), Math.sin(a) * r.range(0.4, 0.8), 0.5], { g: -5.5, s0: 0.06, s1: 0.11, flat: 1 });
    });
  },
  stall(r) {
    return Array.from({ length: 3 }, (_, i) => P('puff', 'paper-3', 120 + i * 150, 620, [r.range(-0.1, 0.1), 0, 0.7], [r.range(-0.08, 0.08), 0, 0.3], { s0: 0.05, s1: 0.13 }));
  },
  collapse(r) {
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + r.range(-0.2, 0.2);
      return P('puff', i % 2 === 0 ? 'paper-3' : 'rule', 300 + r.range(0, 60), r.range(560, 760), [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.08], [Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.12], { s0: 0.08, s1: r.range(0.2, 0.3) });
    });
  },
};

/**
 * The particles of one effect.
 * @param {string} effect one of EFFECTS
 * @param {string} seed identity of the break ("lesson/instrument/breakId")
 * @returns {Particle[]}
 * @throws {RangeError} for an unknown effect
 */
export function emit(effect, seed) {
  if (!Object.hasOwn(RECIPES, effect)) throw new RangeError(`effects: unknown effect ${JSON.stringify(effect)}; expected one of ${EFFECTS.join(', ')}`);
  return RECIPES[effect](stream(`${seed}/${effect}`));
}

/** When the last particle of a set has gone, milliseconds. @param {Particle[]} particles */
export function durationOf(particles) {
  return particles.reduce((m, q) => Math.max(m, q.t0 + q.life), 0);
}

/**
 * A particle at time t.
 * @param {Particle} q @param {number} t milliseconds since the effect began
 * @returns {{ alive: boolean, x: number, y: number, z: number, s: number, squash: number, turn: number }}
 */
export function sample(q, t) {
  const age = t - q.t0;
  if (age < 0 || age >= q.life) return { alive: false, x: 0, y: 0, z: 0, s: 0, squash: 1, turn: 0 };
  const u = age / q.life;
  const sec = age / 1000;
  const z = Math.max(0.02, q.p0[2] + q.v[2] * sec + 0.5 * q.g * sec * sec);
  const landed = z <= 0.021 ? 1 : 0;
  const grow = q.s0 + (q.s1 - q.s0) * (1 - (1 - u) * (1 - u));
  const fade = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1; // nothing is translucent here: a puff ends by shrinking
  return { alive: true, x: q.p0[0] + q.v[0] * sec, y: q.p0[1] + q.v[1] * sec, z, s: grow * fade, squash: 1 - 0.75 * q.flat * landed, turn: q.spin * sec };
}

/**
 * How the broken part itself moves while its effect plays, before it settles into degraded().
 * @param {string} effect @param {number} t milliseconds since the flare began @param {number} commit milliseconds at which the break commits
 * @returns {{ scale: number, dx: number, tiltX: number, tiltY: number }}
 */
export function partMotion(effect, t, commit = 160) {
  const flare = Math.min(1, Math.max(0, t / commit));
  const after = Math.max(0, t - commit);
  const swell = 1 + 0.12 * Math.sin(flare * Math.PI);
  const rest = degraded(effect);
  const settle = Math.min(1, after / 320);
  const ease = settle * settle * (3 - 2 * settle);
  const shudder = effect === 'stall' ? Math.sin(after / 22) * 0.035 * Math.exp(-after / 240) : 0;
  return { scale: t < commit ? swell : 1 + (rest.scale - 1) * ease, dx: shudder, tiltX: rest.tiltX * ease, tiltY: rest.tiltY * ease };
}

/**
 * The degraded state a part is left in once its break has committed.
 * @param {string} effect
 * @returns {{ tint: string|null, scale: number, tiltX: number, tiltY: number, mark: 'scorch'|'puddle'|'rubble'|null }}
 *   tint: a token name the part is multiplied by; tilt in radians; mark: what is left on the bench
 */
export function degraded(effect) {
  switch (effect) {
    case 'pop': return { tint: 'ink-4', scale: 0.92, tiltX: 0, tiltY: 0.06, mark: 'scorch' };
    case 'smoke': return { tint: 'rule', scale: 1, tiltX: 0, tiltY: 0, mark: null };
    case 'burn': return { tint: 'ink-3', scale: 0.96, tiltX: 0, tiltY: 0, mark: 'scorch' };
    case 'crack': return { tint: 'paper-4', scale: 1, tiltX: 0.07, tiltY: -0.05, mark: 'rubble' };
    case 'leak': return { tint: null, scale: 1, tiltX: 0, tiltY: 0, mark: 'puddle' };
    case 'stall': return { tint: 'paper-4', scale: 1, tiltX: 0, tiltY: 0, mark: null };
    case 'collapse': return { tint: 'paper-4', scale: 1, tiltX: 1.35, tiltY: 0.1, mark: 'rubble' };
    default: return { tint: null, scale: 1, tiltX: 0, tiltY: 0, mark: null };
  }
}

function pool(geometry, look, count) {
  const mesh = new THREE.InstancedMesh(geometry, look.materials.toon, count);
  const hull = new THREE.InstancedMesh(geometry, look.materials.hull, count);
  for (const m of [mesh, hull]) { m.count = 0; m.frustumCulled = false; m.raycast = () => {}; }
  mesh.setColorAt(0, new THREE.Color(1, 1, 1));
  return { mesh, hull };
}

/**
 * The effect layer of a scene: two instanced pools (four draw calls while something plays, none
 * otherwise).
 * @param {ReturnType<import('./look.js').acquireLook>} look
 * @returns {{ group: THREE.Group, play: (effect: string, at: [number, number, number], size: number, seed: string, startMs: number) => number,
 *   update: (nowMs: number) => boolean, clear: () => void, dispose: () => void }}
 *   play returns the effect's duration in milliseconds; update returns false once nothing is left
 */
export function effectLayer(look) {
  const white = '#ffffff'; // not a colour of the page: the identity the per-instance token colour multiplies
  const puffGeo = finishSolid(new THREE.IcosahedronGeometry(1, 1), white, true);
  const shardGeo = finishSolid(new THREE.TetrahedronGeometry(1, 0), white, false);
  const puffs = pool(puffGeo, look, MAX_PUFFS);
  const shards = pool(shardGeo, look, MAX_SHARDS);
  const group = new THREE.Group();
  group.add(puffs.mesh, puffs.hull, shards.mesh, shards.hull);
  group.visible = false;
  let running = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3(0.3, 0.5, 0.8).normalize();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const color = new THREE.Color();

  function write(target, index, run, particle, s) {
    const k = run.size;
    pos.set(run.at[0] + s.x * k, run.at[1] + s.y * k, run.at[2] + s.z * k);
    scl.set(s.s * k, s.s * k, s.s * k * s.squash);
    q.setFromAxisAngle(axis, s.turn);
    m.compose(pos, q, scl);
    target.mesh.setMatrixAt(index, m);
    target.hull.setMatrixAt(index, m);
    target.mesh.setColorAt(index, color.set(look.tokens.hex[particle.tone] ?? look.tokens.hex.ink));
  }

  return {
    group,
    play(effect, at, size, seed, startMs) {
      const particles = emit(effect, seed);
      running.push({ particles, at, size, start: startMs, end: startMs + durationOf(particles) });
      group.visible = true;
      return durationOf(particles);
    },
    update(nowMs) {
      running = running.filter((r) => nowMs < r.end);
      let [np, ns] = [0, 0];
      for (const run of running) {
        for (const particle of run.particles) {
          const s = sample(particle, nowMs - run.start);
          if (!s.alive) continue;
          if (particle.kind === 'puff' && np < MAX_PUFFS) { write(puffs, np, run, particle, s); np += 1; }
          if (particle.kind === 'shard' && ns < MAX_SHARDS) { write(shards, ns, run, particle, s); ns += 1; }
        }
      }
      for (const [target, n] of [[puffs, np], [shards, ns]]) {
        target.mesh.count = n;
        target.hull.count = n;
        target.mesh.instanceMatrix.needsUpdate = true;
        target.hull.instanceMatrix.needsUpdate = true;
        if (target.mesh.instanceColor) target.mesh.instanceColor.needsUpdate = true;
      }
      group.visible = running.length > 0;
      return running.length > 0;
    },
    clear() { running = []; group.visible = false; },
    dispose() { puffGeo.dispose(); shardGeo.dispose(); group.clear(); },
  };
}
