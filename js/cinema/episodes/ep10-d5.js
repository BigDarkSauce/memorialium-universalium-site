/**
 * Episode 10, deep dive 5: "Castes, signals and purpose" (plan s3.dv21). It branches from the scene where one ant is a
 * passing signal and asks how free, random ants make a reliable colony: a threshold of kindling where lone sparks die
 * and a few catch; drops of rain that wander at random yet keep a steady rill (and a gas, which only gives pressure);
 * castes as filings on glass whose distribution moves toward an intruder and so knows where he is; and signals that
 * swap all their members on the way and still arrive where they fit. Every number is computed by a named toy model
 * (js/core/geb/castes-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { makeKit, fade, g01 } from './ep10-kit.js';
import { post, backLegs, bar, floated, phonedPlay } from './ep10-stand-b.js';
import { kindle, kindleShare, KINDLING, rill, RILL, gas, castes, GRID, signal, TRACK } from '../../core/geb/castes-cinema.js';

const FLOOR = -1.4;
// kindling on the floor
/** The kindling lies on the hearth stone (its top 0.24 below FLOOR). */
const STICK_Y = FLOOR - 0.27;
const stickAt = (i) => { const { W } = KINDLING; const x = i % W; const y = Math.floor(i / W); return [(x - (W - 1) / 2) * 0.62, STICK_Y, (y - (KINDLING.H - 1) / 2) * 0.62 + 0.2]; };
const STICKS = Object.freeze(Array.from({ length: KINDLING.W * KINDLING.H }, (_, i) => { const c = stickAt(i); const a = g01(i, 3) * Math.PI; const d = [0.24 * Math.cos(a), 0, 0.24 * Math.sin(a)]; return Object.freeze([[c[0] - d[0], c[1] + 0.05, c[2] - d[2]], [c[0] + d[0], c[1] + 0.08, c[2] + d[2]]]); }));
export const SHARE = Object.freeze([1, 2, 3, 4, 5].map((k) => Object.freeze({ sparks: k, caught: kindleShare(k) })));
const RUNS = { 1: kindle({ seed: 1, sparks: 1 }), 3: kindle({ seed: 1, sparks: 3 }) };
// the rill and the gas box
const RILL_RUN = rill({ seed: 1, drops: 2000 });
const RILL_AT = Object.freeze({ x: -2.4, top: 3.2, bottom: 0.5, w: 1.3 });
const GAS_BOX = Object.freeze({ c: [2.6, 1.4, 0], s: 2.6 });
export const RILL_WORST = Object.freeze((() => { let w = 0; for (let s = 1; s <= 20; s += 1) for (const v of rill({ seed: s, drops: 2000 }).hist[120]) w = Math.max(w, Math.abs(v - 1 / RILL.BINS)); return w; })());
// filings on glass
const cellXY = ([x, y]) => [(x - (GRID.W - 1) / 2) * 0.42, (y - (GRID.H - 1) / 2) * 0.42 + 0.75, 0.05];
const INTRUDER = Object.freeze([11, 3]);
const CALM = castes({ seed: 2 }); const ALARM = castes({ seed: 2, intruder: INTRUDER });
// the signal on a groove
const SIG = signal({ seed: 1 });
const trackAt = (cell) => [-4.4 + cell * 0.25, -0.2, 0];
export const SIGNALS = Object.freeze((() => { const s = Array.from({ length: 20 }, (_, k) => signal({ seed: k + 1 })); const c = Array.from({ length: 20 }, (_, k) => signal({ seed: k + 1, structured: false })); return { kept: s.reduce((a, x) => a + x.overlap * TRACK.SIZE, 0) / 20, delivered: s.filter((x) => x.delivered).length, control: c.filter((x) => x.delivered).length, worst: Math.max(...s.map((x) => x.overlap)) }; })());

const cam = (at, pos, look, span = 9.8) => ({ at, pos, look, span });
const sh = (key, at, dur = 0.8) => ({ at, key, dur, stagger: 0.2, lift: 0.1 });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  sparks: [[0, [0.03, -0.78, -0.32], 9.6], [11.8, [0, -1.18, -0.19], 9.6], [18.8, [-0.06, -1.72, 0.22], 9.6]],
  rill: [[0, [0.07, 2.36, 0.04], 10.4], [6.4, [0.02, 0.2, -0.08], 10.4]],
  filings: [[0, [0.03, 1.81, -0.06], 9.6], [17.7, [-0.04, 0.49, 0.04], 9.6]],
  beads: [[0, [0.48, 0.99, -0.23], 10.6], [6.6, [0.48, -0.78, 0.05], 10.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d5',
  title: 'Castes, signals and purpose',
  scenes: [
    { id: 'sparks', dur: 32, title: 'A threshold of sparks',
      beats: [
        { at: 0.4, say: 'Dry sticks: a stick catches only when two of its neighbours burn.' },
        { at: 5.6, say: `One spark alone glows and dies: ${SHARE[0].caught} fires in twenty tries.` },
        { at: 11.0, say: `Two sparks catch ${SHARE[1].caught} times in twenty; three or more, every time.` },
        { at: 16.4, say: 'A threshold: too few starters fizzle, enough of them snowball.' },
        { at: 21.6, say: 'Ants work alike: a task lasts only when enough ants reinforce it.' },
        { at: 26.8, say: 'Each ant just reminds the next it is not alone. That is enough.' },
      ],
      camera: [cam(2, [0, 5.4, 8.4], [0, FLOOR, 0.2], 9.6), cam(32, [0.6, 5.0, 8.2], [0, FLOOR, 0.2], 9.6)],
      shots: [{ at: 0.4, key: 'kindle:1:0', dur: 3.2, stagger: 0.6, lift: 0.6 }, sh('kindle:1:2', 6.2), sh('kindle:1:4', 8.0), { at: 11.0, key: 'kindle:3:0', dur: 1.2, stagger: 0.3, lift: 0.2 }, sh('kindle:3:2', 13.0), sh('kindle:3:4', 15.0), sh('kindle:3:6', 17.4), sh('kindle:3:8', 20.0)] },
    { id: 'rill', dur: 30, title: 'Random drops, a steady rill',
      beats: [
        { at: 0.4, say: 'Each raindrop wanders at random, yet the rill keeps its course.' },
        { at: 5.6, say: 'Two thousand random drops between two banks: their spread settles evenly.' },
        { at: 11.0, say: 'Follow one drop: unpredictable. Count them all: steady.' },
        { at: 16.0, say: 'Ants are free only within such banks, so they are reliable parts.' },
        { at: 21.2, say: 'A gas settles too, but tells only pressure, volume and heat.' },
        { at: 26.0, say: 'A colony builds layer on layer between the ant and the whole.' },
      ],
      camera: [cam(2, [0, 1.0, 10.4], [0, 0.9, 0], 10.4), cam(30, [0.4, 0.9, 10.0], [0, 0.9, 0], 10.4)],
      shots: [{ at: 0.4, key: 'rill:0', dur: 3.4, stagger: 0.6, lift: 0.6 }, { at: 5.6, key: 'rill:120', dur: 3.6, stagger: 0.8, lift: 0.3 }] },
    { id: 'filings', dur: 34, title: 'Castes as filings',
      beats: [
        { at: 0.4, say: 'Castes: a queen, males, soldiers, and workers whose job changes with age.' },
        { at: 5.8, say: `A toy colony: ${GRID.WORKERS} workers and ${GRID.SOLDIERS} soldiers wander a grid.` },
        { at: 11.2, say: 'Endless motion, yet the mix of castes holds: the comings and goings keep it.' },
        { at: 16.6, say: 'An anteater arrives: soldiers drift toward him, and the mix changes.' },
        { at: 22.0, say: 'Read from above, the mix says where he is, to within one cell.' },
        { at: 27.6, say: 'Filing by filing, noise; as a distribution, knowledge.' },
      ],
      camera: [cam(2, [0, 1.0, 10.4], [0, 0.6, 0], 9.6), cam(34, [-0.4, 1.2, 10.0], [0, 0.6, 0], 9.6)],
      shots: [{ at: 0.4, key: 'filings:calm', dur: 3.4, stagger: 0.6, lift: 0.6 }, { at: 16.6, key: 'filings:alarm', dur: 3.6, stagger: 0.9, lift: 0.2 }] },
    { id: 'beads', dur: 36, title: 'A signal on its errand',
      beats: [
        { at: 0.4, say: 'A signal: a team that forms, walks, and dissolves where it is needed.' },
        { at: 5.8, say: 'On the way members drop off and locals join, like a bead shedding drops.' },
        { at: 11.2, say: `Of ${TRACK.SIZE} starting members, on average ${SIGNALS.kept.toFixed(2)} arrive.` },
        { at: 16.4, say: 'It stops where the caste mix has a gap it fits, like a dimple.' },
        { at: 21.6, say: `Shuffle the mix at random: ${SIGNALS.control} of twenty signals deliver.` },
        { at: 26.8, say: 'From an ant\'s view, aimless wandering; from the colony\'s, an errand.' },
        { at: 31.6, say: 'Sped up over evolution, errands look like boiling. Here and now, they mean.' },
      ],
      camera: [cam(2, [0, 1.4, 9.6], [0, -0.2, 0], 9.8), cam(36, [0.5, 1.2, 9.4], [0.4, -0.2, 0], 9.8)],
      shots: [{ at: 0.4, key: 'beads:0', dur: 3.0, stagger: 0.5, lift: 0.6 }, sh('beads:8', 7.0, 1.4), sh('beads:16', 9.6, 1.4), sh('beads:24', 12.2, 1.4), sh(`beads:${SIG.path.length - 1}`, 14.8, 1.4)] },
  ],
}, PHONE));

const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const PROOFS = Object.freeze({
  'minds.kindling': P('over 20 fires for each number of sparks, one spark never catches, the share never falls as sparks are added, and three or more always catch', () => {
    const k = SHARE.map((x) => x.caught);
    const ok = k[0] === 0 && k.every((v, i) => i === 0 || v >= k[i - 1]) && k.slice(2).every((v) => v === 20);
    return ok ? { ok: true, cases: 100 } : { ok: false, cases: 100, fault: `shares ${k}` };
  }),
  'minds.rill': P('in 20 rills of 2000 random drops the spread across the channel settles within 0.03 of even in every band, while one drop crosses the channel; in 20 gases only the wall hits are steady (within 20% per 20 ticks)', () => {
    let cases = 0;
    for (let s = 1; s <= 20; s += 1) {
      cases += 1; const R = rill({ seed: s, drops: 2000 }); if (R.hist[120].some((v) => Math.abs(v - 1 / RILL.BINS) > 0.03)) return { ok: false, cases, fault: `rill ${s}` };
      const h = gas({ seed: s }).hits.slice(40); const w = []; for (let i = 0; i + 20 <= h.length; i += 20) w.push(h.slice(i, i + 20).reduce((a, b) => a + b, 0));
      const m = w.reduce((a, b) => a + b, 0) / w.length; if (w.some((x) => Math.abs(x - m) > 0.2 * m)) return { ok: false, cases, fault: `gas ${s}` };
    }
    const tr = RILL_RUN.track; if (Math.max(...tr) - Math.min(...tr) < RILL.BANK) return { ok: false, cases, fault: 'the drop did not wander' };
    return { ok: true, cases };
  }),
  'minds.castes': P('in 20 colonies, each with an intruder at a different cell, the peak of soldier density read from above lies within one cell of the intruder', () => {
    let cases = 0;
    for (let s = 1; s <= 20; s += 1) { cases += 1; const p = [(s * 5) % GRID.W, (s * 3) % GRID.H]; const c = castes({ seed: s, intruder: p }); if (Math.max(Math.abs(c.decoded[0] - p[0]), Math.abs(c.decoded[1] - p[1])) > 1) return { ok: false, cases, fault: `colony ${s}` }; }
    return { ok: true, cases };
  }),
  'minds.signals': P('20 signals keep at most one in ten of their starting members yet all stop where the caste mix has its gap; with the mix shuffled at random none of 20 delivers', () => {
    let cases = 0;
    for (let s = 1; s <= 20; s += 1) { cases += 2; const a = signal({ seed: s }); const b = signal({ seed: s, structured: false }); if (a.overlap > 0.1 || !a.delivered || b.delivered) return { ok: false, cases, fault: `signal ${s}` }; }
    return { ok: true, cases };
  }),
});
export const ANCHORS = Object.freeze({ domain: 'Plates and filings', anchors: Object.freeze([Object.freeze({ noun: 'iron filings', shares: 'each grain moves blindly, the whole draws the field' })]) });
const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a group effort that needs enough starters', 'spark', 'ember', 'sparks', 'too few ants fizzle, enough snowball', 'one spark dies; a few together light the kindling', 'minds.kindling',
    'ant teams dissolve when their task is done; a fire only burns out'),
  C('random wandering, steady trend', 'lightning', 'water', 'rill', 'free ants inside constraints make a reliable distribution', 'a path chosen by many tiny random steps', 'minds.rill',
    'drops are pushed by gravity alone; ants also read scent and each other'),
  C('the caste distribution as knowledge', 'iron filings', 'iron', 'filings', 'the mix of castes shifts toward an intruder, and so records where he is', 'filings that settle into a pattern around a magnet', 'minds.castes',
    'filings obey a magnet passively; the colony reorganises itself, and only its level reads the pattern'),
  C('a signal that swaps its members', 'current', 'mercury', 'beads', 'a team that loses and gains members yet arrives where it fits', 'a current carries whatever floats into it, and keeps flowing', 'minds.signals',
    'in a colony the plate is made of the ants, and the signals reshape it'),
]);

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Ant colony; Emergence; Random walk, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Ant_colony',
  note: 'A deep dive of episode 10. Captions are original; every fire, spread, colony and signal is a computed toy model (js/core/geb/castes-cinema.js).',
});

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const K = makeKit({ glyph, n });
  const F = K.sets((key, p) => {
    const [name, a, b] = key.split(':');
    if (name === 'kindle') {
      const fr = RUNS[a].frames[Number(b)];
      STICKS.forEach((s, i) => { const v = fr[i]; p.seg(v === -1 ? 0 : 10, s[0], s[1], 'root', { body: 2, thick: 0.02 }); });
      fr.forEach((v, i) => { const c = stickAt(i); if (v > 0) p.cloud(70, [c[0], c[1] + 0.3, c[2]], [0.45, 0.6, 0.45], 'fire', { k: 1.3 }); if (v === -1) p.cloud(26, [c[0], c[1] + 0.02, c[2]], [0.45, 0.04, 0.45], 'ash', { k: 0.6 }); });
      p.rect(1200, [0, FLOOR - 0.3, 0.2], [9.6, 5.8], 'stone', { plane: 'xz', body: 3, k: 0.25 });
    }
    if (name === 'rill') {
      const t = Number(a); const x = t === 0 ? RILL_RUN.final.map((_, i) => (g01(i, 9) - 0.5) * 0.2) : RILL_RUN.final;
      x.forEach((v, i) => p.points([[RILL_AT.x + v * RILL_AT.w, RILL_AT.bottom + (RILL_AT.top - RILL_AT.bottom) * g01(i, 8), 0.1]], 'water', { k: i === 0 ? 2.2 : 0.9, ...(i === 0 ? { tone: 'gold' } : {}) }));
      for (const sgn of [-1, 1]) p.seg(300, [RILL_AT.x + sgn * (RILL_AT.w + 0.1), RILL_AT.top, 0], [RILL_AT.x + sgn * (RILL_AT.w + 0.1), RILL_AT.bottom, 0], 'stone', { body: 2, thick: 0.08 });
      p.cloud(900, GAS_BOX.c, [GAS_BOX.s * 0.92, GAS_BOX.s * 0.92, 0.6], 'light', { k: 1.0 });
      p.rect(500, GAS_BOX.c, [GAS_BOX.s, GAS_BOX.s], 'iron', { body: 1, k: 0.3, thick: 0.02 });
      if (t) RILL_RUN.hist[t].forEach((v, k) => p.seg(60, [RILL_AT.x - RILL_AT.w + (k + 0.5) * (2 * RILL_AT.w / RILL.BINS), RILL_AT.bottom - 0.2, 0.2], [RILL_AT.x - RILL_AT.w + (k + 0.5) * (2 * RILL_AT.w / RILL.BINS), RILL_AT.bottom - 0.2 - v * 6, 0.2], 'wax', { body: 3, thick: 0.1 }));
    }
    if (name === 'filings') {
      const c = a === 'alarm' ? ALARM : CALM;
      c.workers.forEach((w) => p.points([cellXY(w)], 'iron', { per: 16, thick: 0.3, k: 0.9 }));
      c.soldiers.forEach((q) => p.points([cellXY(q)], 'rust', { per: 22, thick: 0.26, k: 1.3 }));
      p.rect(1400, [0, 0.75, -0.12], [7.3, 4.7], 'glass', { body: 1, k: 0.25 });
      if (a === 'alarm') { const m = cellXY(INTRUDER); p.seg(240, [m[0] - 0.45, m[1], 0.45], [m[0] + 0.5, m[1], 0.45], 'iron', { body: 3, thick: 0.12 }); }
    }
    if (name === 'beads') {
      const t = Math.min(Number(a), SIG.path.length - 1); const st = SIG.path[t]; const c = trackAt(st.cell);
      p.ball(160, [c[0], c[1] + 0.42, c[2]], 0.41, 'mercury', { body: 1, k: 0.6 });
      st.members.forEach((m) => p.ball(34, [c[0], c[1] + 0.42, c[2]], 0.34, m < TRACK.SIZE ? 'gold' : 'rust', { solidBall: true }));
      // originals who stayed behind lie where they left the team
      for (let k = 1; k <= t; k += 1) SIG.path[k - 1].members.forEach((m) => { if (m < TRACK.SIZE && !SIG.path[k].members.includes(m)) p.ball(40, [trackAt(SIG.path[k].cell)[0], -0.05, 0.25], 0.12, 'gold', { solidBall: true }); });
      p.seg(1200, trackAt(0), trackAt(TRACK.L - 1), 'stone', { body: 2, thick: 0.25 });
      p.disc(300, [trackAt(TRACK.NEED)[0], -0.1, 0.0], 0.45, 'iron', { plane: 'xz', body: 3 });
    }
  });

  const L = (out, id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'sm', alpha: 1, ...o });
  function labelsAt(scene, local) {
    const out = []; const end = (x, y) => fade(local, x, y, scene.dur - 0.8, scene.dur); const sid = scene.id;
    if (sid === 'sparks') {
      L(out, 'one', `1 spark: ${SHARE[0].caught} of 20 catch`, [0, FLOOR + 0.2, 3.0], { tone: 'ember', size: 'md', alpha: fade(local, 6.0, 6.8, 10.4, 11.0) });
      L(out, 'three', `2 sparks: ${SHARE[1].caught} of 20 · 3 or more: 20 of 20`, [0, FLOOR + 0.2, 3.0], { tone: 'gold', size: 'md', alpha: end(12.0, 12.8) });
    }
    if (sid === 'rill') {
      L(out, 'drop', 'one drop', [RILL_AT.x + RILL_RUN.final[0] * RILL_AT.w, RILL_AT.bottom + (RILL_AT.top - RILL_AT.bottom) * g01(0, 8) + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 11.2, 12.0, 15.6, 16.2) });
      L(out, 'even', `spread: every band within ${Math.ceil(RILL_WORST * 100)}% of even (20 rills)`, [RILL_AT.x + 0.2, RILL_AT.top + 0.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.0, 9.8) });
      L(out, 'gas', 'a gas: only pressure is steady', [GAS_BOX.c[0], GAS_BOX.c[1] + GAS_BOX.s / 2 + 0.4, 0.3], { tone: 'light', alpha: end(21.6, 22.4) });
      L(out, 'model', 'a model: drops between two banks', [RILL_AT.x, RILL_AT.top + 0.4, 0.3], { tone: 'light', size: 'xs', alpha: end(1.0, 1.8) * (1 - fade(local, 8.6, 9.2)) });
    }
    if (sid === 'filings') {
      L(out, 'w', 'workers', [-1.0, 3.45, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 6.0, 6.8, 21.6, 22.2) });
      L(out, 's', 'soldiers', [1.0, 3.45, 0.3], { tone: 'ember', size: 'xs', alpha: fade(local, 6.0, 6.8, 21.6, 22.2) });
      const at = cellXY(INTRUDER);
      L(out, 'dec', `read from above: the anteater is at cell ${ALARM.decoded.join(', ')} (true: ${INTRUDER.join(', ')})`, [0, 3.45, 0.3], { tone: 'gold', alpha: end(22.4, 23.2) });
      L(out, 'one', 'one filing: a random walk', [-2.4, -1.3, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 27.8, 28.6, 33.0, 33.8) });
      void at;
    }
    if (sid === 'beads') {
      const shot = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const t = Math.min(Number(shot.key.split(':')[1]), SIG.path.length - 1);
      const st = SIG.path[t]; const kept = st.members.filter((m) => m < TRACK.SIZE).length; const c = trackAt(st.cell);
      L(out, 'kept', `starting members still in it: ${kept} of ${TRACK.SIZE}`, [c[0], c[1] + 1.15, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.8, 6.6) });
      L(out, 'need', 'the gap it fits', [trackAt(TRACK.NEED)[0], -1.05, 0.5], { tone: 'light', size: 'xs', alpha: end(16.6, 17.4) });
      L(out, 'ctl', `20 of 20 deliver here · shuffled mix: ${SIGNALS.control} of 20`, [0, -1.7, 0.5], { tone: 'gold', alpha: end(21.8, 22.6) });
    }
    return out;
  }

  function bodiesAt(scene, local, t) {
    const out = []; const sid = scene.id; const all = (x = 3.8) => solidity(local, x, scene.dur + 0.05);
    if (sid === 'sparks') {
      const shot = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const [, a, b] = shot.key.split(':'); const fr = RUNS[a].frames[Number(b)];
      out.push({ id: `sticks-${a}-${b}`, kind: 'tubes', material: 'root', channel: 2, solid: solidity(local, Math.max(3.6, shot.at + shot.dur), Infinity) * (1 - fade(local, scene.dur - 0.8, scene.dur)), paths: STICKS.filter((_, i) => fr[i] !== -1), thick: 0.035, straight: true });
      const hearth = { id: 'hearth', kind: 'slab', material: 'stone', channel: 3, solid: all(2.5) * 0.6, pos: [0, FLOOR - 0.3, 0.2], size: [9.6, 5.8, 0.12], rot: [-Math.PI / 2, 0, 0] };
      // the hearth stone on four short feet
      out.push(hearth, ...[[-4.5, -2.5], [4.5, -2.5], [-4.5, 2.9], [4.5, 2.9]].map(([x, z], k) => post(`sparks-hearth-foot${k}`, [x, FLOOR - 0.36, z], hearth, { thick: 0.03 })));
    }
    if (sid === 'rill') {
      for (const sgn of [-1, 1]) { const xb = RILL_AT.x + sgn * (RILL_AT.w + 0.1); const bank = { id: `bank${sgn}`, kind: 'bar', material: 'stone', channel: 2, solid: all(), a: [xb, RILL_AT.top, 0], b: [xb, RILL_AT.bottom, 0], thick: 0.1 };
        out.push(bank, post(`rill-bank${sgn}-post`, [xb, RILL_AT.bottom + 0.4, 0.126], bank)); }
      out.push({ id: 'pool', kind: 'water', material: 'water', channel: 3, solid: all(3.0), pos: [RILL_AT.x, -1.35, 0.9], radius: 1.6, ripple: [RILL_AT.x, 0.9, t - local + 4, 0.4] });
      { const h = GAS_BOX.s / 2; const box = { id: 'box', kind: 'grid', material: 'iron', channel: 1, solid: all(), xs: [GAS_BOX.c[0] - h, GAS_BOX.c[0] + h], ys: [GAS_BOX.c[1] - h, GAS_BOX.c[1] + h], z: 0.3, thick: 0.035 };
        out.push(box, post('rill-box-legL', [GAS_BOX.c[0] - h, GAS_BOX.c[1] - h, 0.3], box), post('rill-box-legR', [GAS_BOX.c[0] + h, GAS_BOX.c[1] - h, 0.3], box)); }
      if (local >= 5.6) {
        const held = { channel: 3, solid: solidity(local, 9.2, scene.dur + 0.05) };
        RILL_RUN.hist[120].forEach((v, k) => { const x = RILL_AT.x - RILL_AT.w + (k + 0.5) * (2 * RILL_AT.w / RILL.BINS); out.push({ id: `h${k}`, kind: 'bar', material: 'wax', channel: 3, ...held, a: [x, RILL_AT.bottom - 0.2, 0.2], b: [x, RILL_AT.bottom - 0.2 - v * 6, 0.2], thick: 0.1 }); });
        // the bars hang from a thin rail between the two bank posts
        out.push(bar('rill-rail-bar', [RILL_AT.x - RILL_AT.w - 0.1, RILL_AT.bottom - 0.165, 0.12], [RILL_AT.x + RILL_AT.w + 0.1, RILL_AT.bottom - 0.165, 0.12], held, { thick: 0.03 }));
      }
    }
    if (sid === 'filings') {
      const pane = { id: 'pane', kind: 'slab', material: 'glass', channel: 1, solid: all() * 0.5, pos: [0, 0.75, -0.2], size: [7.3, 4.7, 0.08] };
      out.push(pane, ...backLegs('filings-pane', pane));
      const m = solidity(local, 17.0, scene.dur + 0.05); const p = cellXY(INTRUDER);
      out.push(post('filings-magnet-post', [p[0], p[1] - 0.14, 0.45], { channel: 3, solid: m }));
      out.push({ id: 'magnet', kind: 'bar', material: 'iron', channel: 3, solid: m, a: [p[0] - 0.45, p[1], 0.45], b: [p[0] + 0.45, p[1], 0.45], thick: 0.14 });
      out.push({ id: 'magnet-n', kind: 'bar', material: 'rust', channel: 3, solid: m, a: [p[0] + 0.3, p[1], 0.45], b: [p[0] + 0.5, p[1], 0.45], thick: 0.15 });
    }
    if (sid === 'beads') {
      const shot = scene.shots.filter((x) => x.at <= local).at(-1) ?? scene.shots[0]; const tt = Math.min(Number(shot.key.split(':')[1]), SIG.path.length - 1); const c = trackAt(SIG.path[tt].cell);
      const s = solidity(local, shot.at + shot.dur + 0.1, (scene.shots.find((x) => x.at > shot.at)?.at ?? scene.dur) + 0.05);
      out.push({ id: `bead${tt}`, kind: 'spheres', material: 'mercury', channel: 1, solid: s, points: [[c[0], c[1] + 0.42, c[2]]], radius: 0.4 });
      // the groove and the dimple sunk in it are one object; the groove stands on two legs near its ends
      const groove = { id: 'beads-groove-bar', kind: 'bar', material: 'stone', channel: 2, solid: all(), a: trackAt(0), b: trackAt(TRACK.L - 1), thick: 0.14 };
      out.push(groove, ...[trackAt(0)[0] + 0.3, trackAt(TRACK.L - 1)[0] - 0.3].map((x, k) => post(`beads-leg${k}`, [x, -0.2 - 0.14, 0], groove)));
      out.push({ id: 'beads-groove-dimple', kind: 'bowl', material: 'iron', channel: 3, solid: all(), pos: [trackAt(TRACK.NEED)[0], -0.05, 0], radius: 0.45, depth: 0.2 });
    }
    return out;
  }
  return makeFilm({ play: PLAY, forms: F, labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
}
