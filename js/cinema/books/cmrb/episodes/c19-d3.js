/**
 * Film c19, deep dive 3: "What-to-Where search and the meaning of word sequences" (plan: coverage/s6.json c19d3, clusters
 * ch14.N, O). It branches from the scene "sluice-sieve".
 *   search-vps            a tower room of eight windows and a brass telescope: the seven pART steps of Bichot and Desimone's
 *                         search; a VLPFC prime on VPA by the ART Matching Rule (c19-pfc.js vpa); a flare that overrides (ch14.N)
 *   synchronized-feature  a stack of sieves primed from the top: folded feedback, the balanced on-centre that stays silent
 *                         alone and fires with matched input (laminar.js primeChain), a driving prime that hallucinates (ch14.O.1-2)
 *   dog-eats-dog          two strings of words: the list chunk DOG EATS DOG masks DOG (wm.js maskingField) and finds a
 *                         different drive; three kinds of attention (ch14.O.3)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, cloud, trail, gauge, pane, sieve, comb, cam, S3, shot, phonedPlay, slateFit, rod, FT, phoned } from './c19-kit.js';
import { funnelUp } from './c15-kit.js';
import { grid, near, shuntRest, control } from './c19-rigor.js';
import { vpa, FIELD } from '../../../../core/cmrb/c19-pfc.js';
import { primeChain, onCenter } from '../../../../core/cmrb/laminar.js';
import { maskingInputs, maskingField } from '../../../../core/cmrb/wm.js';
import * as V from './c19-values.js';

const { f2, f3 } = V;
const FY = FLOOR_Y;

/** What a phone shows per caption (c17-kit phonePlan): 'w' the whole set, every word whole; 's' the slate alone, legible; or a named frame. */
const PHONE = {
  'search-vps': { w: [[-0.22, -0.2, -0.6], 7.8], S: [[0, 1.35, -2.9], 4.6], plan: ['w', 's', 's', 'w', 'w', 'w', 'w', 'w'] },
  'synchronized-feature': { w: [[-1.07, 0, -0.2], 9.5], S: [[-3.1, 1.5, -0.8], 5.6], l: [[3.0, -0.1, 0.25], 3.4], plan: ['w', 'w', 's', 'l', 's', 'w', 'w'] },
  // dog-eats-dog: the bead strings and their combs (with the slate above them), then the gauges and the feeling, each legible
  'dog-eats-dog': { w: [[-1.3, 0.0, -0.4], 5.4], g: [[3.3, -0.4, -0.4], 3.7], m: [[0.4, -0.2, -0.2], 5.4], plan: ['w', 'g', 'm', 'g', 'w'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c19d3',
  title: 'What-to-Where search and the meaning of word sequences',
  scenes: [
    {
      id: 'search-vps', dur: 34, title: 'Eight windows and a telescope',
      beats: [
        { at: 0.4, say: 'Bichot and Desimone: hold a target in mind, then find it among eight.' },
        { at: 4.8, say: 'ITp feeds VPA by position; ITa feeds VPS, broadly tuned, then VLPFC.' },
        { at: 9.2, say: `VLPFC primes VPA: the matching window brightens, ${f3(V.VPA8.plain[1])} to ${f3(V.VPA8.primed[1])}.` },
        { at: 13.6, say: 'Mismatched windows go dark. Bright VPA wakes FEF there, about 20 ms later.' },
        { at: 18.0, say: 'The eyes land on the target; mismatched objects never draw them.' },
        { at: 22.4, say: `A strong flare overrides the prime: ${f2(V.FLARE.primed[5])} against ${f3(V.FLARE.primed[1])}.` },
        { at: 26.8, say: 'VPA to FEF is a learned map, like FACADE\'s aligned boundary and surface maps.' },
        { at: 30.6, say: 'A primed VPS match resonates and stores the object in VLPFC.' },
      ],
      camera: [cam(0, [0.0, 2.4, 8.4], [0, -0.2, 0], 10), cam(17, [1.2, 2.8, 7.6], [0.2, -0.3, 0], 10), cam(34, [0.0, 2.4, 8.4], [0, -0.2, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0), shot(30.8)],
      model: { text: 'our toy VPA cells: on-centre 1/0.8, surround 1, weak extrafoveal input 0.05', right: -0.8, up: 0.86 },
    },
    {
      id: 'synchronized-feature', dur: 30, title: 'A stack of sieves primed from the top',
      beats: [
        { at: 0.4, say: 'Every cortical area shares one laminar circuit: one rule at every stage.' },
        { at: 4.8, say: 'A prime folds at layer 6 and reaches layer 4: folded feedback.' },
        { at: 9.2, say: `Balanced on-centre: primed but alone, layer 4 sits at ${f3(V.CHAIN[0].layer4)}: silent.` },
        { at: 13.6, say: `Matched input arrives: that stage fires, ${f3(V.CHAIN_IN[1].layer4)}; the stages synchronize.` },
        { at: 18.0, say: `A driving prime would fire at ${f2(V.DRIVING)} on its own: a hallucination.` },
        { at: 22.4, say: 'Seeing: surface-shroud resonance. Knowing: feature-category. Both together: seeing and knowing.' },
        { at: 26.4, say: 'VPA attention filters and steers; alone, it is neither.' },
      ],
      camera: [cam(1.6, [0.0, 1.0, 9.0], [0, 0.4, 0], 10), cam(15, [0.8, 1.6, 8.6], [0.2, 0.6, 0], 10), cam(30, [0.0, 1.2, 9.2], [0, 0.5, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'our on-centre: Eₜ = 1, Jₜ = 0.9, threshold 0.1', up: 0.86 },
    },
    {
      id: 'dog-eats-dog', dur: 24, title: 'DOG and DOG EATS DOG',
      beats: [
        { at: 0.4, say: 'DOG warms someone whose dogs were friendly. DOG EATS DOG does not.' },
        { at: 4.8, say: `Heard alone, the chunk DOG wins: ${f3(V.DOG_ALONE[0])}.` },
        { at: 9.2, say: `Heard whole, DOG EATS DOG masks it: ${f3(V.DOG_WHOLE[1])} against ${f3(V.DOG_WHOLE[0])}.` },
        { at: 13.6, say: 'Different list chunks in VLPFC resonate with different drives in the amygdala.' },
        { at: 18.0, say: 'Three attentions: prototype, surface and motivated. One architecture.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 8.6], [0, 0.0, 0], 9.5), cam(12, [0.6, 1.2, 8.2], [0.2, 0.0, 0], 9.5), cam(24, [0.0, 1.6, 9.0], [0, 0.1, 0], 9.5)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2)],
      model: { text: 'our Masking Field toy: word chunks of one and three words', right: 0.1, up: 0.6 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 14; on Wikipedia, frontal eye fields and visual search (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Frontal_eye_fields',
  note: 'Our own words and drawings. The VPA cells, the on-centre numbers and the word chunks are our toys (js/core/cmrb/c19-pfc.js, laminar.js, wm.js); the 20 ms lead and the 800 ms hold are the experiment\'s reports.',
});

// =============================================== search-vps =================================================================
const R = 2.3; const ang = (k) => -Math.PI / 2 + ((k + 0.5) / 8) * Math.PI * 2; // windows round the room, the viewer at the open side
const winAt = (k) => [R * Math.cos(ang(k)) * 1.2, FY + 1.1, R * Math.sin(ang(k)) * 0.8 - 0.4];
const searchVps = set('sv', (l) => {
  const primed = l >= 9.4; const flare = l >= 22.6; const r = flare ? V.FLARE : V.VPA8;
  const lit = (k) => (primed ? r.primed[k] : r.plain[k]) / 0.12;
  const target = l < 13.8 ? null : r.fef; const swing = ease((l - 15.0) / 1.2); const back = ease((l - 22.6) / 1.0);
  const out = [floor('sv-floor'), { id: 'sv-room', kind: 'slab', material: 'stone', channel: 1, tint: '#3a342e', pos: [0, FY + 0.05, -0.4], size: [6.2, 0.1, 4.0], g: 140, k: 0.4 }];
  for (let k = 0; k < 8; k += 1) {
    const p = winAt(k); const yaw = -Math.atan2(p[0], -(p[2] + 0.4) || 1e-6);
    out.push(...pane(`sv-w${k}`, p, clamp01(lit(k)), { yaw, tint: k === 1 ? '#e8b06a' : '#9fc4d8' }), ...rod(`sv-w${k}-stand`, [p[0], p[1] - 0.35, p[2]], { floorY: FY + 0.1 }));
    const name = k === 1 ? 'target' : flare && k === 5 ? 'flare' : null;
    if (name) out.push({ ...txt(name, [p[0], p[1] + 0.55, p[2] + 0.1], { h: 0.13, ink: 'gold' }), id: `sv-wl${k}` });
  }
  const aim = target === null ? [0, FY + 1.1, -2] : winAt(flare ? (back < 1 ? 1 : target) : target);
  const aimNow = target === null ? aim : aim.map((x, d) => [0, FY + 1.1, -2][d] + (x - [0, FY + 1.1, -2][d]) * (flare ? 1 : swing));
  const base = [0, FY + 1.0, -0.4]; const dir = aimNow.map((x, d) => x - base[d]); const L = Math.hypot(...dir) || 1;
  const tip = base.map((x, d) => x + (dir[d] / L) * 0.9);
  out.push({ id: 'sv-mount', kind: 'bar', material: 'brass', channel: 1, a: [0, FY + 0.1, -0.4], b: [base[0], base[1] - 0.075, base[2]], thick: 0.05, g: 20 });
  out.push({ id: 'sv-scope', kind: 'bar', material: 'brass', channel: 2, a: base, b: tip, thick: 0.07, g: 40 });
  out.push({ id: 'sv-eye', kind: 'lens', material: 'glass', channel: 2, pos: tip.map((x, d) => x + (dir[d] / L) * 0.05), radius: 0.1, thick: 0.05, rot: [0, Math.atan2(dir[0], dir[2]), 0], g: 20 });
  out.push({ id: 'sv-lectern', kind: 'slab', material: 'stone', channel: 1, tint: '#7a6e60', pos: [-2.2, FY + 0.55, 1.3], size: [0.6, 0.9, 0.4], g: 40 });
  out.push({ ...txt('template: amber ring', [-2.2, FY + 1.15, 1.6], { h: 0.13, ink: 'gold', font: 'serif' }), id: 'sv-card' });
  if (target !== null && !flare) out.push({ ...txt('VPA leads FEF by about 20 ms', [1.6, FY + 0.4, 1.0], { h: 0.13, ink: 'gold' }), id: 'sv-lag' });
  out.push(...slateFit('sv-sl', [0, 1.35, -2.9], [
    '1 ITp, ITa → PFC · 2 ITp → VPA (extrafoveal) · 3 ITa → PRC, VPS → VLPFC',
    '4 VLPFC → VPS, VPA: modulatory expectations (ART Matching Rule)',
    '5 matched VPA enhanced, mismatched suppressed · 6 VPA → FEF → saccade',
    '7 primed VPS match resonates; the category is stored in VLPFC',
  ], { h: 0.14, froms: [1, 2, 3, 7], w: 8.4 }));
  return out;
}, (l, end) => [
  lab('task', 'fixate a cue, hold it over a delay, find it among eight, hold the gaze 800 ms', [0, FY + 2.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 4.8) }),
  lab('dark', 'every other pane darkens: the off-surround', [0, FY + 2.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('learn', 'pane-to-mount wiring set by use: a learned map, as in the McCollough effect', ([0, FY + 2.3, 0.6]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 27.2, 27.8, 30.2, 30.6) }),
  lab('brk', 'the analogy breaks: no reader at the lectern; the template is a pattern of activity in VLPFC', [0, FY - 0.25, 1.6], { tone: 'dim', size: 'xs', alpha: end(31.0) }),
]);

// =============================================== synchronized-feature =======================================================
const LY = (k) => FY + 0.8 + 0.72 * k; // sieve levels, 0 lowest
const sieves = set('sf', (l) => {
  const prime = clamp01((l - 5.0) / 2); const input = l >= 13.8 && l < 18.2; const driving = l >= 18.2 && l < 22.6;
  const levels = input ? V.CHAIN_IN : V.CHAIN;
  const top = LY(3) + 0.85;
  const out = [floor('sf-floor'), ...funnelUp('sf-spout', [0, top, 0]),
    ...[[-0.92, -0.62], [0.92, -0.62], [-0.92, 0.62], [0.92, 0.62]].flatMap(([x, z], i) => rod(`sf-frame-post${i}`, [x, top, z], { thick: 0.03 })),
    ...[-0.62, 0.62].map((z, i) => ({ id: `sf-frame-rail${i}`, kind: 'bar', material: 'iron', channel: 1, a: [-0.92, top + 0.03, z], b: [0.92, top + 0.03, z], thick: 0.03, g: 14 })),
    { id: 'sf-frame-cross', kind: 'bar', material: 'iron', channel: 1, a: [0, top + 0.03, -0.62], b: [0, top + 0.03, 0.62], thick: 0.03, g: 14 },
    ...rod('sf-gauge-post', [2.0, LY(3) + 0.3, 0.08], { thick: 0.03 })];
  for (let k = 0; k < 4; k += 1) {
    const v = driving ? V.DRIVING : prime > 0 ? levels[k].layer4 : 0; const fires = v > 0.1;
    out.push(sieve(`sf-s${k}`, [0, LY(k), 0], 1.8, 1.2, { n: 6, rot: [Math.PI / 2, 0, 0] }));
    out.push({ id: `sf-tray${k}`, kind: 'slab', material: 'brass', channel: 1, pos: [0, LY(k) - 0.22, 0], size: [1.8, 0.04, 1.2], g: 40 });
    out.push(...gauge(`sf-g${k}`, [2.0, LY(k) - 0.3, 0.2], v / 0.6, { h: 0.55, mat: fires ? (driving ? 'rust' : 'gold') : 'brass' }));
    out.push({ ...txt(`layer 4: ${f3(v)}`, [3.0, LY(k) - 0.05, 0.25], { h: 0.13, ink: fires ? (driving ? 'rust' : 'gold') : 'chalk' }), id: `sf-v${k}` });
    out.push({ ...txt(['V1', 'V2', 'V4', 'IT'][k], [-1.3, LY(k), 0.2], { h: 0.14, ink: 'gold', font: 'serif' }), id: `sf-n${k}` });
  }
  if (prime > 0) out.push({ ...trail('light', [[0, LY(3) + 0.6, 0.1], [0, LY(0) - 0.2, 0.1]], { g: Math.round(60 + 80 * prime), jitter: 0.05 }), id: 'sf-prime' });
  if (input) out.push({ ...cloud('sand', [0, LY(1) - 0.05, 0], [0.9, 0.12, 0.6], { g: 360 }), id: 'sf-grain' });
  if (input) out.push({ id: 'sf-col', kind: 'tubes', material: 'brass', channel: 3, tint: '#ffd36b', paths: [[[0, LY(1) - 0.11, 0.25], [0, LY(1) + 0.2, 0.25]]], thick: 0.08, g: 40 });
  out.push(...slateFit('sf-sl', [-3.1, 1.5, -0.8], [
    'layer 4: x = (B(E_b + E_t) − C·J_t) / (A + E_b + E_t + J_t)',
    `prime alone (E_b = 0): ${f3(V.CHAIN[0].layer4)} < 0.1`,
    `matched input E_b = 0.5: ${f3(V.CHAIN_IN[1].layer4)}`,
    `driving prime (J_t = 0): ${f2(V.DRIVING)}`,
  ], { h: 0.13, froms: [2, 2, 3, 4], w: 5.0 }));
  return out;
}, (l, end) => [
  lab('fold', 'the pattern settles in each lower tray (layer 6) and loosens matching holes above (layer 4)', [0, FY + 0.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 13.2, 13.6) }),
  lab('gamma', 'matched grain passes and the sieves hum together: gamma synchrony (MEG and fMRI)', [2.6, FY + 0.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('hall', 'a prime that drives would make the brain see what it expects', [0, FY + 0.35, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 18.4, 19.0, 22.2, 22.6) }),
  lab('brk', 'the analogy breaks: the prime alone never drives activity; the column appears only with matched input', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(23.0) }),
]);

// =============================================== dog-eats-dog ===============================================================
const dogs = set('dd', (l) => {
  const whole = l >= 9.4; const x = whole ? V.DOG_WHOLE : V.DOG_ALONE; const w = x[1] > x[0] ? 1 : 0; const feel = l >= 13.8;
  const out = [floor('dd-floor'), { id: 'dd-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3e33', pos: [-1.0, FY + 0.35, 0], size: [4.4, 0.7, 1.4], g: 140 }];
  const words = whole ? ['DOG', 'EATS', 'DOG'] : ['DOG'];
  out.push(...rod('dd-thread-postL', [-3.0, FY + 0.94, 0.2], { floorY: FY + 0.7, mat: 'wood', thick: 0.035 }), ...rod('dd-thread-postR', [0.6, FY + 0.94, 0.2], { floorY: FY + 0.7, mat: 'wood', thick: 0.035 }));
  out.push(...rod('dd-rack-post', [-2.57, FY + 2.72, -0.85], { mat: 'wood', thick: 0.04 }));
  out.push({ id: 'dd-thread', kind: 'tubes', material: 'thread', channel: 1, paths: [[[-3.0, FY + 0.95, 0.2], [0.6, FY + 0.95, 0.2]]], thick: 0.012, g: 30 });
  out.push({ id: 'dd-beads', kind: 'spheres', material: 'glass', channel: 2, tint: '#cfe7f2', radius: 0.13, points: words.map((_, k) => [-2.4 + 1.0 * k, FY + 0.95, 0.2]), g: 50 });
  words.forEach((wd, k) => out.push({ ...txt(wd, [-2.4 + 1.0 * k, FY + 0.76, 0.78], { h: 0.2, ink: 'gold' }), id: `dd-w${k}-${wd}` }));
  out.push(...comb('dd-c0', -2.4, w === 0 ? FY + 1.35 : FY + 2.3, w === 0 ? 0.2 : -0.85, 1, { step: 1.0 }));
  out.push(...comb('dd-c1', -2.4, w === 1 ? FY + 1.35 : FY + 2.6, w === 1 ? 0.2 : -0.85, 3, { step: 1.0 }));
  out.push({ ...txt('chunk DOG', [-3.2, w === 0 ? FY + 1.35 : FY + 2.3, 0.25], { h: 0.15, ink: 'chalk' }), id: 'dd-cn0' });
  out.push({ ...txt('chunk DOG EATS DOG', [0.25, w === 1 ? FY + 1.35 : FY + 2.6, 0.25], { h: 0.15, ink: 'chalk' }), id: 'dd-cn1' });
  out.push(...gauge('dd-g0', [2.0, FY + 0.1, 0.3], x[0], { h: 1.2, mat: w === 0 ? 'gold' : 'brass' }), ...gauge('dd-g1', [2.5, FY + 0.1, 0.3], x[1], { h: 1.2, mat: w === 1 ? 'gold' : 'brass' }));
  out.push({ ...txt(`${f3(x[0])}  ${f3(x[1])}`, [2.25, FY + 1.5, 0.4], { h: 0.15, ink: 'gold' }), id: 'dd-gv' });
  if (feel) {
    out.push({ id: 'dd-warm', kind: 'water', material: 'honey', channel: 2, pos: [3.5, FY + 0.3, 0.2], radius: 0.4, ripples: 0.2, g: 60, alpha: w === 0 ? 1 : 0.3 });
    out.push({ ...cloud('ash', [3.5, FY + 1.0, -0.4], [0.6, 0.4, 0.3], { g: w === 1 ? 160 : 20 }), id: 'dd-cold' });
    out.push({ ...txt(w === 1 ? 'a different drive: a wary feeling' : 'warmth', [3.3, FY + 1.5, 0.3], { h: 0.15, ink: 'gold', font: 'serif' }), id: `dd-f${w}` });
  }
  out.push(...slateFit('dd-sl', [-1.2, 2.85, -1.8], ['prototype attention: feature-category resonance', 'surface attention: surface-shroud resonance', 'motivated attention: cognitive-emotional resonance'], { h: 0.15, from: 4 }));
  return out;
}, (l, end) => [
  lab('mask', 'the longer list chunk masks the word it contains', [-1.0, FY + 2.2, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('brk', 'the analogy breaks: honey and ash stand for amygdala drive representations; a chunk is learned weights, not a comb', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(18.4) }),
]);

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Tower and spout',
  anchors: Object.freeze([
    Object.freeze({ noun: 'telescope', shares: 'swings to the brightest window and fixes it' }),
    Object.freeze({ noun: 'window', shares: 'brightens when a matching ship passes outside' }),
    Object.freeze({ noun: 'funnel', shares: 'pours one pattern down into every tray below' }),
  ]),
});

export const CAST = Object.freeze([
  part('a VLPFC template primes VPA', 'lighthouse', 'glass', 'search-vps', 'a modulatory prime: matched weak extrafoveal input enhanced, mismatched suppressed by the off-surround', 'a lighthouse room of eight windows whose panes brighten over matching ships and darken over others',
    'c19d3.search-vps', 'No reader at the lectern; the template is a pattern of activity held in VLPFC.'),
  part('VPA drives FEF', 'telescope', 'brass', 'search-vps', 'the brightest VPA cell drives FEF at the same position, and a strong enough onset overrides the prime', 'a brass telescope that swings to the brightest window, stolen by a flare',
    'c19d3.telescope', 'A telescope turns once; FEF choices compete, and the map from VPA to FEF is learned.'),
  part('folded feedback', 'sieve', 'iron', 'synchronized-feature', 'a balanced 6-to-4 on-centre: alone below threshold, firing only with matched bottom-up input', 'a tower of iron sieves whose holes a pattern poured from the top loosens without any grain passing',
    'c19d3.sieve', 'The prime alone never drives activity; the bright column appears only with matched input.'),
  part('word sequences carry value', 'bead', 'glass', 'dog-eats-dog', 'the list chunk of the whole sequence masks its parts and resonates with its own drive', 'two bead strings, DOG and DOG EATS DOG, with combs that fit them',
    'c19d3.bead', 'Honey and ash stand for amygdala drive representations; chunks are learned weights, not combs.'),
]);

export const PROOFS = Object.freeze({
  'c19d3.search-vps': P('A primed window brightens only when weak: for extrafoveal inputs E_b 0.01 to 0.3 with the target in four of the eight windows (32 cases), every VPA value (primed and unprimed) equals the shunting cell dx/dt = −x + (1 − x)E − (1 + x)J integrated by RK4 to rest (and rectified), the matched window is enhanced above its unprimed level exactly when E_b lies below the crossover 1/8 solved by hand from (E_b + E_t − J_t)(A + E_b) = E_b(A + E_b + E_t + J_t), i.e. E_b = A(E_t − J_t)/(2J_t), every mismatched window is silenced, and FEF picks the target. Negative control: a crossover claimed at 0.2 mispredicts E_b = 0.15, which the check catches.',
    () => {
      const edge = (1 * (1 - 0.8)) / (2 * 0.8); // A(E_t − J_t)/(2 J_t), the root of the crossover equation: 0.125
      const enhances = (cut) => ([Eb, t]) => {
        const r = vpa(Array.from({ length: 8 }, (_, k) => ({ Eb, match: k === t })));
        const m = Math.max(0, shuntRest({ E: Eb + 1, J: 0.8 })); const plain = shuntRest({ E: Eb, J: 0 }); const mis = Math.max(0, shuntRest({ E: Eb, J: 1 }));
        if (!near(r.primed[t], m, 1e-9) || !near(r.plain[t], plain, 1e-9)) return `matched ${r.primed[t]} vs RK4 ${m}`;
        if (!r.primed.every((v, k) => k === t || near(v, mis, 1e-9))) return 'a mismatched window differs from its integration';
        if ((m > plain) !== (Eb < cut)) return `enhanced ${m > plain} at E_b ${Eb}`;
        if (!r.primed.every((v, k) => k === t || v === 0)) return 'a mismatched window stayed lit';
        return r.fef === t ? true : `FEF chose ${r.fef}`;
      };
      const cases = grid([0.01, 0.03, 0.05, 0.08, 0.1, 0.15, 0.2, 0.3], [0, 3, 5, 7]);
      return control(every(cases, enhances(edge)), () => cases.some((c) => enhances(0.2)(c) !== true), 'a wrong crossover passed');
    }),
  'c19d3.telescope': P('A flare steals the telescope: for a mismatched onset of strength 0.5 to 8 in one window and the target in four other windows (28 cases), the onset\'s and the primed target\'s VPA values equal the shunting cell integrated by RK4 to rest (rectified), the onset draws FEF exactly when it is stronger than the hand-solved edge E* = (1 + 2m)/(1 − m) = 1.288, where m is the primed target\'s value (the surround J_s = 1 alone is not enough), and FEF goes to whichever integrated value is larger. Negative control: an edge claimed at the surround strength 1 mispredicts E = 1.25, which the check catches.',
    () => {
      const m = (0.05 + 1 - 0.8) / (1 + 0.05 + 1 + 0.8); const eStar = (1 + 2 * m) / (1 - m);
      const steals = (cut) => ([E, t]) => {
        const flare = t === 5 ? 4 : 5;
        const r = vpa(Array.from({ length: 8 }, (_, k) => ({ Eb: k === flare ? E : 0.05, match: k === t })));
        const fv = Math.max(0, shuntRest({ E, J: 1 })); const tv = Math.max(0, shuntRest({ E: 1.05, J: 0.8 }));
        if (!near(r.primed[flare], fv, 1e-9) || !near(r.primed[t], tv, 1e-9)) return `flare ${r.primed[flare]} vs RK4 ${fv}`;
        if ((r.fef === flare) !== (fv > tv)) return `FEF ${r.fef}`;
        return (r.fef === flare) === (E > cut) ? true : `E ${E}: steals ${r.fef === flare}, edge ${cut}`;
      };
      const cases = grid([0.5, 1, 1.25, 1.5, 2, 4, 8], [0, 2, 3, 7]);
      return control(every(cases, steals(eStar)), () => cases.some((c) => steals(1)(c) !== true), 'the surround as edge passed');
    }),
  'c19d3.sieve': P('Primed, not driven: for top-down inhibition J_t of 0.8 to 1 (balanced or nearly, E_t = 1) and matched input at each of four stages (20 cases), every stage\'s layer 4 equals the shunting cell integrated by RK4 to rest, every primed stage stays below threshold 0.1 alone and only the stage with input E_b = 0.5 fires. Negative control: an unbalanced prime (J_t = 0.6) fires a stage with no input, which the check catches; with no balancing inhibition at all the prime alone integrates to 0.5.',
    () => {
      const chain = ([Jt, at]) => {
        const c = primeChain({ levels: 4, Et: 1, Jt, theta: 0.1, input: { level: at, Eb: 0.5 } }).levels;
        for (const s of c) {
          const want = shuntRest({ E: (s.level === at ? 0.5 : 0) + 1, J: Jt });
          if (!near(s.layer4, want, 1e-9)) return `stage ${s.level}: ${s.layer4} vs RK4 ${want}`;
          if (s.fires !== (s.level === at)) return `stage ${s.level} fires ${s.fires}`;
        }
        return true;
      };
      return control(every(grid([0.8, 0.85, 0.9, 0.95, 1.0], [0, 1, 2, 3]), chain),
        () => chain([0.6, 0]) !== true && near(shuntRest({ E: 1, J: 0 }), 0.5, 1e-9) && near(onCenter({ A: 1, B: 1, C: 1, Eb: 0, Et: 1, Jt: 0 }), 0.5, 1e-12), 'an unbalanced prime stayed silent');
    }),
  'c19d3.bead': P('A list masks its word: for every sequence of DOG and EATS of one to four words that contains DOG, the Masking Field (wm.js) chooses the chunk DOG EATS DOG exactly when its three words have all been heard, and DOG otherwise.',
    () => {
      const seqs = []; for (let L = 1; L <= 4; L += 1) for (let m = 0; m < (1 << L); m += 1) { let s = ''; for (let i = 0; i < L; i += 1) s += (m >> i) & 1 ? 'E' : 'D'; if (s.includes('D')) seqs.push(s); }
      return every(seqs, (s) => {
        const I = Object.values(maskingInputs(s, V.DOG_CHUNKS)); const x = maskingField(I, [1, 3], FIELD);
        return (x[1] > x[0]) === (I[1] === 1) ? true : `${s}: ${x.map((v) => v.toFixed(3))}`;
      });
    }, { cases: 26, domain: 'every sequence of the words DOG and EATS, one to four long, that contains DOG' }),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'search-vps': searchVps, 'synchronized-feature': sieves, 'dog-eats-dog': dogs }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
