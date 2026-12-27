/**
 * Episode 10 of the GEB cinema, "Minds and symbols": the screenplay (ep10-play.js) and its formations (ep10-forms.js)
 * made into a pure function of time by js/cinema/film.js. Labels are pinned to the trails and ants and read the computed
 * colony (js/core/geb/minds-cinema.js); bodies: the stone floor (channel 2), the mound of needles (root, 3), the pool of the eddy
 * (water, 1).
 *
 *   makeEpisode({ n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { shortShare, PARAMS, NEURONS, firing, network } from '../../core/geb/minds-cinema.js';
import { drift } from '../camera.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT } from './ep10-play.js';
import { createForms, nodeAt, RUNS, runOf, NEST, FOOD_B, GROUND, POOL, TRACK, THETA, SIDE_AT, SPOTS, FEW, TICKS, sideLit, foodOf, forkOf, NEURON_AT, NERVES, SWEEP, SWEEP_BASE, NET_AT, NET_NERVES } from './ep10-forms.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const up = (p, h = 0.5) => [p[0], p[1] + h, p[2]];

/** The shot showing at local time, and the colony run and tick it draws (null for other shots). */
export function shotOf(scene, local) {
  const sh = scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
  const m = sh && /^colony:(\w+):(\d+)/.exec(sh.key);
  return { shot: sh, run: m ? m[1] : null, tick: m ? +m[2] : null };
}
/** The tick from which the short trail has stayed lit, up to `tick`. */
export function litSince(tick) {
  const fr = RUNS.main().frames; let on = 0;
  for (let t = 0; t <= tick; t += 1) if (Math.min(...fr[t].scent.S) < THETA) on = t + 1;
  return on;
}

/** The mound: needles and twigs heaped into a dome (paths relative to the nest), a fixed pseudo-random heap. */
const h01 = (i, s) => { let x = Math.imul((i + 1) ^ Math.imul(s + 3, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const NEEDLES = Object.freeze(Array.from({ length: 150 }, (_, k) => {
  const r = 0.8 * Math.sqrt(h01(k, 1)); const a = h01(k, 2) * Math.PI * 2; const dome = (q) => 0.72 * Math.sqrt(Math.max(0, 1 - (q / 0.9) ** 2));
  const c = [r * Math.cos(a), dome(r), r * Math.sin(a)]; const b = h01(k, 3) * Math.PI * 2; const len = 0.13 + 0.16 * h01(k, 4);
  const e = (s) => { const x = c[0] + s * len * Math.cos(b); const z = c[2] + s * len * Math.sin(b); return [x, dome(Math.hypot(x, z)) + 0.01, z]; };
  return Object.freeze([e(-0.5), e(0), e(0.5)]);
}));
/** Twigs at the mound's foot: they run down its flank and into the floor, so the heap rests on the ground (scene check). */
export const FOOT_TWIGS = Object.freeze(Array.from({ length: 12 }, (_, k) => {
  const a = (k / 12) * Math.PI * 2 + 0.3; const dome = (q) => 0.72 * Math.sqrt(Math.max(0, 1 - (q / 0.9) ** 2));
  const at = (r, y = dome(r) + 0.01) => [r * Math.cos(a), y, r * Math.sin(a)];
  return Object.freeze([at(0.5), at(0.68), at(0.84), at(0.97, -0.24)]);
}));

export function makeEpisode({ n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ n });
  const midS = nodeAt('S', 2.5); const midL = nodeAt('L', 5);

  function labelsAt(scene, local) {
    const sid = scene.as ?? scene.id; // a deep dive's scene may borrow an episode scene's set (scene.as)
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const { run, tick } = shotOf(scene, local);
    if ((sid === 'paths' || sid === 'choice') && tick !== null) {
      const share = Math.round(100 * shortShare(RUNS.main(), Math.max(0, tick - 40), tick + 1));
      const a = sid === 'paths' ? end(6.4, 7.2) : end(0, 0.01);
      L('share-s', `short way: ${share}% of trips`, up(midS, 0.7), { tone: 'gold', alpha: a });
      L('share-l', `long way: ${100 - share}%`, up(midL, 0.6), { tone: 'light', alpha: a });
    }
    if (sid === 'signal' && tick !== null) {
      const ant = RUNS.main().frames[tick].ants[TRACK]; const p = ant.node === 0 && ant.br !== 'B' ? NEST : nodeAt(ant.br, ant.node);
      L('one-ant', 'one ant: a signal', up(p, 0.45), { tone: 'gold', size: 'xs', alpha: end(0.8, 1.6) * (ant.br === 'S' && ant.node > 0 ? 1 : 0.35) });
      L('the-trail', `the trail: a symbol, lit ${tick - litSince(tick)} ticks`, up(nodeAt('S', 3.6), 1.2), { tone: 'light', alpha: end(11.8, 12.6) });
    }
    if (sid === 'threshold' && tick !== null) {
      const sc = runOf('few').frames[tick].scent; const top = Math.max(...sc.S, ...sc.L);
      L('few', `${FEW} ants · strongest scent ${top.toFixed(1)} · a trail needs ${THETA}`, up(midS, 0.8), { tone: 'ember', alpha: end(5.8, 6.6) });
    }
    if (sid === 'state') {
      const fr = RUNS.main().frames[290]; const on = (br) => fr.ants.filter((a) => a.br === br && !(a.node === 0 && br !== 'B')).length;
      const home = fr.ants.filter((a) => a.node === 0 && a.br !== 'B').length;
      L('st-ants', `${fr.ants.length} positions, one per ant`, [NEST[0] + 0.4, GROUND + 1.0, NEST[2]], { tone: 'light', alpha: fade(local, 5.2, 6.0, 9.6, 10.2) });
      L('st-s', `${on('S')} ants on the short way`, up(midS, 0.8), { tone: 'light', alpha: fade(local, 10.2, 11.0, 14.6, 15.2) });
      L('st-l', `${on('L')} on the long way · ${home} at home`, up(midL, 0.6), { tone: 'light', alpha: fade(local, 10.2, 11.0, 14.6, 15.2) });
      const lit = ['S', 'L'].filter((br) => Math.min(...fr.scent[br]) >= THETA).map((br) => (br === 'S' ? 'the short trail' : 'the long trail'));
      L('st-sym', `lit: ${lit.join(' and ') || 'nothing'}`, up(midS, 0.8), { tone: 'gold', size: 'md', alpha: end(15.2, 16.0) });
    }
    if (sid === 'sweep') SWEEP.forEach((b, k) => {
      L(`sw${k}`, `${b.M} ants`, [b.x, SWEEP_BASE - 0.4, 0.3], { tone: 'light', size: 'md', alpha: end(1.0 + k * 0.2, 1.8 + k * 0.2) });
      L(`sv${k}`, `${b.lit} of 10`, [b.x, SWEEP_BASE + b.h + 0.35, 0.3], { tone: b.lit ? 'gold' : 'ember', size: 'md', alpha: end(4.6 + k * 0.3, 5.4 + k * 0.3) });
    });
    if (sid === 'net') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const m = /^net:(\d+):(\d+):(\d+)$/.exec(sh.key);
      const st = network({ kicks: { A: +m[1], C: +m[2] }, steps: Math.max(1, +m[3]) })[+m[3]];
      const names = { A: 'A', B: 'B, woken by A', C: 'C', D: 'D, needs B and C' };
      for (const g of ['A', 'B', 'C', 'D']) {
        const on = st[g].reduce((a, v) => a + v, 0);
        L(`net-${g}`, `${names[g]} · ${on ? 'active' : 'dormant'}`, [NET_AT[g][0], NET_AT[g][1] - NET_AT.r - 0.45, 0], { tone: on ? 'gold' : 'light', size: 'md', alpha: end(3.6, 4.4) });
      }
    }
    if (sid === 'brain') {
      const sh = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const m = /^neurons:(\d+):(\d+)$/.exec(sh.key);
      const st = firing({ kick: +m[1], steps: Math.max(1, +m[2]) })[+m[2]]; const count = (g) => st[g].reduce((a, v) => a + v, 0);
      L('nA', `fires: ${count('A')} of ${NEURONS.N}`, [NEURON_AT.A[0], NEURON_AT.A[1] - NEURON_AT.r - 0.55, 0], { tone: count('A') ? 'gold' : 'light', size: 'md', alpha: end(5.8, 6.4) });
      L('nB', `fires: ${count('B')} of ${NEURONS.N}`, [NEURON_AT.B[0], NEURON_AT.B[1] - NEURON_AT.r - 0.55, 0], { tone: count('B') ? 'gold' : 'light', size: 'md', alpha: end(5.8, 6.4) });
      L('kick', `nudged: ${m[1]}`, [NEURON_AT.A[0], NEURON_AT.A[1] + NEURON_AT.r + 0.5, 0], { tone: 'ember', size: 'md', alpha: end(5.8, 6.4) });
    }
    if (sid === 'eddy') {
      L('eddy', 'the eddy keeps its shape', [POOL[0], POOL[1] + 0.9, POOL[2] - 2.4], { tone: 'light', alpha: fade(local, 3.6, 4.4, 5.8, 6.4) });
      if (run === 'stop') {
        const v = Math.max(...RUNS.stop().frames[tick].scent.S);
        L('stop', `no ant walks · scent ${v.toFixed(1)}`, up(midS, 0.7), { tone: 'ember', alpha: end(11.2, 12.0) });
      }
    }
    if (sid === 'wake' && tick !== null) {
      const fr = RUNS[run]().frames[tick]; const lit = Math.min(...fr.scent.B) >= THETA;
      if (run === 'main') L('new', lit ? 'a new trail' : tick >= SIDE_AT ? 'new sugar' : '', up(FOOD_B, 0.6), { tone: lit ? 'gold' : 'light', alpha: fade(local, 1.0, 1.8) * (1 - span(local, 16.4, 16.9)) });
      else L('shut', 'short way shut: the new trail never wakes', up(FOOD_B, 0.6), { tone: 'ember', alpha: end(18.0, 18.8) });
    }
    if (sid === 'whole') {
      L('ants', `${PARAMS.M} ants, each with its own few rules`, [-3.6, GROUND + 0.5, 1.6], { tone: 'light', alpha: fade(local, 11.0, 11.8, scene.dur - 0.8, scene.dur) });
      L('one', 'one colony that knows the way', [2.6, GROUND + 3.2, -1.2], { tone: 'gold', size: 'md', alpha: end(5.8, 6.6) });
    }
    return out;
  }

  // ---- bodies --------------------------------------------------------------------------------------------------------
  const GROUNDED = {
    hill: (l) => solidity(l, 3.8), paths: () => 1, choice: () => 1, threshold: () => 1, signal: () => 1, state: () => 1, wake: () => 1, drop: () => 1,
    whole: (l) => solidity(l, -2, 20.05), eddy: (l) => Math.max(solidity(l, -2, 0.45), solidity(l, 12.0)),
  };
  const ground = (g) => [
    { id: 'floor', kind: 'slab', material: 'stone', channel: 2, solid: g, pos: [0, GROUND - 0.14, -1.5], size: [34, 26, 0.2], rot: [-Math.PI / 2, 0, 0] },
    { id: 'hill', kind: 'tubes', material: 'root', channel: 3, solid: g, pos: NEST, paths: NEEDLES, thick: 0.028 },
    { id: 'hill-foot', kind: 'tubes', material: 'root', channel: 3, solid: g, pos: NEST, paths: FOOT_TWIGS, thick: 0.028 },
  ];
  const CURTAIN_PATH = Object.freeze(Array.from({ length: 13 }, (_, k) => { const p = nodeAt('S', (k / 12) * PARAMS.LS); return [p[0], GROUND + 3.0 + 0.3 * Math.sin(k * 0.9), p[2] - 0.6 + 0.45 * Math.sin(p[0] * 0.7)]; }));
  function bodiesAt(scene, local, t) {
    const sid = scene.as ?? scene.id;
    const out = []; const g = GROUNDED[sid]?.(local) ?? 0;
    if (g > 0) out.push(...ground(g));
    if (sid === 'whole') out.push({ id: 'curtain', kind: 'band', material: 'glass', channel: 1, solid: 0.55 * solidity(local, 7.4, scene.dur + 0.05), path: CURTAIN_PATH, width: 2.4, twist: 0, closed: false });
    if (sid === 'sweep') SWEEP.forEach((b, k) => out.push({ id: `comb${k}`, kind: 'bar', material: 'wax', channel: 2, solid: solidity(local, 3.8, scene.dur + 0.05), a: [b.x, SWEEP_BASE, 0], b: [b.x, SWEEP_BASE + b.h, 0], thick: 0.3, float: 'a bar chart: how many of ten computed colonies of each size keep a trail lit' }));
    if (sid === 'net') out.push({ id: 'net-nerves', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 4.0, scene.dur + 0.05), paths: NET_NERVES, thick: 0.02, straight: true, float: 'a wiring diagram of four groups of neurons, drawn in the air' });
    if (sid === 'brain') out.push({ id: 'nerves', kind: 'tubes', material: 'thread', channel: 2, solid: solidity(local, 4.0, scene.dur + 0.05), paths: NERVES, thick: 0.022, straight: true, float: 'a wiring diagram of two groups of neurons, drawn in the air' });
    if (sid === 'eddy') out.push({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: solidity(local, 3.0, 10.45), pos: POOL, radius: 3.6, ripple: [POOL[0], POOL[2], t - local + 3.6, 0.6] });
    return out;
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  if (play !== PLAY) return film;
  const dropScene = film.ep.scenes.find((x) => x.id === 'drop');
  /** The hold: the learner drops sugar at a spot; the frame is the computed colony, 120 ticks after the sugar fell there. */
  // the phone keeps the whole clearing in view: both ways and every spot the learner may choose
  const HOLD_CAMERA = Object.freeze({ pos: [0, 7.4, 8.6], look: [0, -1.7, -0.9], fov: 42, span: 11.5, phone: Object.freeze({ look: [0.04, -1.42, -1.17], span: 11.5 }) });
  const keyOf = (state) => (state === 'none' ? 'colony:main:290' : `colony:spot-${state}:${TICKS}`);
  function holdFrame(state, prev, mix, time) {
    const labels = [];
    if (state !== 'none') {
      const fork = forkOf(`spot-${state}`); const lit = sideLit(`spot-${state}`);
      labels.push({ id: 'drop-out', text: lit ? 'a new trail woke' : 'no trail wakes here', at: up(foodOf(fork), 0.7), tone: lit ? 'gold' : 'ember', size: 'md', alpha: Math.min(1, mix * 2) });
    }
    return {
      from: F.get(keyOf(prev)), to: F.get(keyOf(state)), fromKey: keyOf(prev), toKey: keyOf(state), mix, lift: 0.3, stagger: 0.3, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.6), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels, bodies: ground(1),
    };
  }
  return { ...film, holdFrame, hold: Object.freeze({ id: 'drop', start: 'none', t: dropScene.start + 1.2, spots: SPOTS.map((x) => Object.freeze({ id: x.id, says: x.says, lit: sideLit(`spot-${x.id}`) })) }) };
}
