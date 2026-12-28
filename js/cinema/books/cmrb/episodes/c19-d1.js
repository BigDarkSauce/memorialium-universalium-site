/**
 * Film c19, deep dive 1: "Desirability: satiation, MOTIVATOR and taste-drive cells" (plan: coverage/s6.json c19d1, clusters
 * ch14.E, F, G). It branches from the scene "lottery-lock".
 *   desirability-selective  two orchards and a signpost at the fork: Rudebeck's satiation test and its difference score on our
 *                           toy (c19-pfc.js satiationAt), with the OFC and amygdala lesions (ch14.E)
 *   motivator-amygdala      a lighthouse, a harbour bell and a tide clock: MOTIVATOR's channels and our reward-filter toy
 *                           (cogem.js rewardFilter); the book prints no equation for the SNc filter (ch14.F)
 *   learning-value          a spice rack with lamps of hunger over wax moulds: taste-drive products, 2.40 → 0.79 → 0.32
 *                           against 1.09 (cogem.js tasteValue), learned value categories (learn.js instar) (ch14.G)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, strike, cloud, trail, lantern, gauge, tree, cam, S3, shot, phonedPlay, slateFit, strikeLine, rod, FT, bellHung2, phoned } from './c19-kit.js';
import { grid, near, rk4Scalar, control } from './c19-rigor.js';
import { sncFilter } from '../../../../core/cmrb/timing.js';
import { satiation, rewardFilter, tasteValue, MEALS } from '../../../../core/cmrb/cogem.js';
import { instar } from '../../../../core/cmrb/learn.js';
import { satiationAt } from '../../../../core/cmrb/c19-pfc.js';
import * as V from './c19-values.js';

const { f1, f2, sgn } = V;
const FY = FLOOR_Y;

/** What a phone shows per caption (c17-kit phonePlan): 'w' the whole set, every word whole; 's' the slate alone, legible; or a named frame. */
const PHONE = {
  'desirability-selective': { w: [[0.8, -0.6, -0.6], 9.2], S: [[0, 0.95, -2.2], 4.7], plan: ['w', 'w', 's', 'w', 's', 'w', 'w'] },
  'motivator-amygdala': { w: [[1.04, -0.4, -0.4], 9.0], S: [[-0.6, 0.7, -2.4], 5.6], plan: ['w', 'w', 'w', 'w', 's', 'w', 'w', 's'] },
  'learning-value': { w: [[0.84, -0.3, -0.4], 9.2], S: [[3.1, 0.75, -1.2], 4.8], plan: ['w', 's', 's', 'w', 's', 's', 'w', 'w'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c19d1',
  title: 'Desirability: satiation, MOTIVATOR and taste-drive cells',
  scenes: [
    {
      id: 'desirability-selective', dur: 32, title: 'Two orchards and a signpost',
      beats: [
        { at: 0.4, say: 'Rudebeck and colleagues, 2017: some objects lead to food 1, others to food 2.' },
        { at: 4.8, say: 'The monkey eats one food until sated; then it chooses between object pairs.' },
        { at: 9.2, say: 'Difference score: percent choosing the sated food\'s object, before minus after.' },
        { at: 13.6, say: `Our toy: ${f1(100 * V.SAT.before)}% before, ${f1(100 * V.SAT.after)}% after, a shift of ${f1(V.SAT.score)} points.` },
        { at: 18.0, say: 'Intact and VLPFC-lesioned monkeys shift. OFC-lesioned monkeys do not.' },
        { at: 22.4, say: 'MOTIVATOR lowers the sated food\'s drives, and reads choice at FEF.' },
        { at: 26.8, say: `Lesion amygdala or OFC: the one route to choice is cut. Score ${f1(V.SAT_OFC.score)}.` },
      ],
      camera: [cam(0, [0.0, 1.8, 9.2], [0, -0.4, 0], 10), cam(16, [0.8, 2.2, 8.6], [0.2, -0.4, 0], 10), cam(32, [0.0, 2.0, 9.4], [0, -0.3, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy: tastes, drives and the choice rule p = V₁/(V₁ + V₂)', up: 0.86 },
    },
    {
      id: 'motivator-amygdala', dur: 34, title: 'A lighthouse, a bell and a tide clock',
      beats: [
        { at: 0.4, say: 'MOTIVATOR: seen food runs ITA to ORB; tasted food, RHIN to MORB.', concept: 'MOTIVATOR' },
        { at: 4.8, say: 'The amygdala keeps the lamp lit toward rewards that are expected.' },
        { at: 9.2, say: 'The SNc bell rings only for surprises: unexpected, bigger, smaller, late.' },
        { at: 13.6, say: 'Striosomes are a tide clock: timed inhibition at the hour reward is due.' },
        { at: 18.0, say: `Our toy: unpredicted reward ${f2(V.SNC.untrained)}; trained cue ${f2(V.SNC.cue)}; predicted ${f2(V.SNC.predicted)}.` },
        { at: 22.4, say: `Omitted: ${sgn(f2(V.SNC.omitted))}, a dip. Early: ${f2(V.SNC.early)}, before the clock rises.` },
        { at: 26.8, say: 'Bursts strengthen, dips weaken: Now Print signals, broadcast far and wide.' },
        { at: 30.6, say: 'The book prints no equation here; chapter 15 derives the timing.' },
      ],
      camera: [cam(1.6, [0.0, 1.8, 9.4], [0, -0.2, 0], 10.5), cam(17, [-0.8, 1.6, 8.8], [-0.2, -0.2, 0], 10.5), cam(34, [0.6, 1.8, 9.2], [0.3, -0.1, 0], 10.5)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0), shot(30.8)],
      model: { text: 'our toy reward filter: the book prints no equation for the SNc filter', up: 0.86 },
    },
    {
      id: 'learning-value', dur: 34, title: 'A spice rack with lamps of hunger',
      beats: [
        { at: 0.4, say: 'Lateral hypothalamus: taste-drive cells multiply a taste by its matching need.' },
        { at: 4.8, say: 'Sweet, salty, umami, fat: four jars, each under a lamp of hunger.' },
        { at: 9.2, say: 'Amygdala value categories sum them, learned by competitive learning.' },
        { at: 13.6, say: 'Top-down matching protects them: the ART Matching Rule, as in IT.' },
        { at: 18.0, say: `Main dish while hungry: ${f2(V.MAIN_HUNGRY)}. After the meal: ${f2(V.MAIN_FED)}.` },
        { at: 22.4, say: `Seen again and again, its cue habituates: ${f2(V.MAIN_HAB)}.` },
        { at: 26.8, say: `The dessert, through a fresh pathway: ${f2(V.DESSERT_FED)}, about ${f1(V.RATIO)} times more.` },
        { at: 30.6, say: 'A seen cue primes its tastes; today\'s drives still multiply them.' },
      ],
      camera: [cam(1.6, [0.0, 1.6, 9.0], [0, 0.0, 0], 10), cam(17, [0.6, 1.4, 8.6], [0.2, 0.0, 0], 10), cam(34, [0.0, 1.6, 9.0], [0, 0.1, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0), shot(30.8)],
      model: { text: 'our toy meals (Phase 3 numbers): tastes and drives in 0..1', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 14; on Wikipedia, orbitofrontal cortex and amygdala (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Orbitofrontal_cortex',
  note: 'Our own words and drawings. The satiation choice rule, the reward-filter numbers and the meals are our toys (js/core/cmrb/cogem.js, c19-pfc.js); the book prints no equation for the SNc filter.',
});

// =============================================== desirability-selective ======================================================
const OX = [-2.4, 2.4];
const desirability = set('ds', (l) => {
  const eat = ease((l - 5.0) / 4.0); const lesioned = l >= 27.0; const shift = lesioned ? 0 : ease((l - 13.8) / 2.0);
  const p = lesioned ? 0.5 : V.SAT.before + (V.SAT.after - V.SAT.before) * shift; // chance of choosing food 1's object
  const out = [
    floor('ds-floor'),
    { id: 'ds-hill', kind: 'slab', material: 'stone', channel: 1, tint: '#3c4a33', pos: [0, FY + 0.06, -0.6], size: [7.2, 0.1, 2.6], g: 160, k: 0.4 },
    ...tree('ds-t1', [OX[0], FY + 0.1, -1.0], { fruit: Math.max(1, Math.round(8 - 6 * eat)), tint: '#c9653a' }),
    ...tree('ds-t2', [OX[1], FY + 0.1, -1.0], { fruit: 8, tint: '#e9d06a' }),
    { ...txt('food 1', [OX[0], FY + 1.85, -0.9], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'ds-n1' },
    { ...txt('food 2', [OX[1], FY + 1.85, -0.9], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'ds-n2' },
    { id: 'ds-path', kind: 'spheres', material: 'stone', channel: 2, tint: '#a39b8e', radius: 0.07, points: Array.from({ length: 14 }, (_, k) => { const u = k / 13; const side = k % 2 ? 1 : -1; return [side * 2.2 * u, FY + 0.13, 0.9 - 1.6 * u]; }), g: 40 },
    { id: 'ds-post', kind: 'bar', material: 'wood', channel: 1, a: [0, FY + 0.1, 0.9], b: [0, FY + 1.3, 0.9], thick: 0.05, g: 20 },
    { id: 'ds-arm', kind: 'bar', material: 'wood', channel: 1, a: [0, FY + 1.36, 0.9], b: [0.65 * (1 - 2 * p), FY + 1.36, 0.9 - 0.2], thick: 0.06, g: 20 },
    ...lantern('ds-lamp', [-0.9, FY + 0.1, 0.9], { glow: 1 - 0.75 * eat, h: 0.5 }),
  ];
  out.push({ ...txt('drive for food 1', [-0.9, FY + 1.05, 1.0], { h: 0.12, ink: 'chalk' }), id: 'ds-lt' });
  if (lesioned) out.push({ id: 'ds-office', kind: 'slab', material: 'iron', channel: 1, pos: [0.0, FY + 0.45, 0.55], size: [0.7, 0.7, 0.08], g: 40, from: 6 });
  // the difference score: two columns, before and after
  out.push(...gauge('ds-b', [3.7, FY + 0.1, 0.6], V.SAT.before, { h: 1.4, mat: 'gold', from: 2 }), ...gauge('ds-a', [4.2, FY + 0.1, 0.6], p, { h: 1.4, mat: 'gold', from: 3 }));
  out.push({ ...txt('before  after', [3.95, FY + 0.1, 0.75], { h: 0.12, ink: 'chalk', from: 2 }), id: 'ds-ba' });
  out.push({ ...txt(lesioned ? `lesion: ${f1(V.SAT_OFC.score)} points` : `${f1(100 * V.SAT.before)}% − ${f1(100 * p)}% = ${f1(100 * (V.SAT.before - p))}`, [3.95, FY + 1.75, 0.75], { h: 0.14, ink: lesioned ? 'rust' : 'gold', from: 3 }), id: `ds-sc${lesioned ? 'L' : ''}` });
  out.push(...slateFit('ds-sl', [0, 1.25, -2.2], [
    'difference score = % before − % after (choices of the sated food\'s object)',
    'controls and VLPFC lesions shift · OFC (and amygdala) lesions do not',
  ], { h: 0.15, froms: [2, 4], w: 7.2 }));
  return out;
}, (l, end) => [
  lab('lamp', 'the stomach lamp dims for food 1 only: selective satiety', ([-0.9, FY + 1.35, 1.2]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 12.8, 13.2) }),
  lab('sign', 'the signpost swings toward food 2', [0, FY + 1.6, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 14.2, 14.8, 17.6, 18.0) }),
  lab('fef', 'choice read where the eyes are sent: the frontal eye field', ([0, FY + 1.6, 1.2]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('shut', 'the office is shuttered: the signpost stays where it was', ([0, FY + 1.6, 1.2]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'ember', size: 'xs', alpha: end(27.4) }),
  lab('brk', 'the analogy breaks: the lamp stands for many drive signals on hypothalamic cells, not one light', ([0, FY - 0.25, 1.4]).map((v, i) => v + [0, 2, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 18.4, 19.0, 22.2, 22.6) }),
]);

// =============================================== motivator-amygdala ==========================================================
const CASES = Object.freeze([['surprise', V.SNC.untrained], ['cue', V.SNC.cue], ['predicted', V.SNC.predicted], ['omitted', V.SNC.omitted], ['early', V.SNC.early]]);
const caseAt = (l) => (l < 18.2 ? -1 : l < 22.6 ? Math.min(2, Math.floor((l - 18.2) / 1.4)) : l < 27.0 ? 3 + Math.min(1, Math.floor((l - 22.6) / 2.0)) : 4);
const motivator = set('ma', (l) => {
  const c = caseAt(l); const d = c >= 0 ? CASES[c][1] : 0; const tide = clamp01((l - 13.8) / 4);
  const out = [
    floor('ma-floor'),
    { id: 'ma-sea', kind: 'water', material: 'water', channel: 2, pos: [0, FY + 0.06, 1.0], radius: 2.4, ripples: 0.6, g: 120 },
    { id: 'ma-tower', kind: 'slab', material: 'stone', channel: 1, tint: '#d8d0c2', pos: [-3.0, FY + 1.0, -0.6], size: [0.6, 2.0, 0.6], g: 120 },
    { id: 'ma-lens', kind: 'lens', material: 'glass', channel: 2, pos: [-3.0, FY + 2.33, -0.6], radius: 0.32, thick: 0.18, g: 60 },
    { ...trail('light', [[-2.8, FY + 2.2, -0.5], [-0.6, FY + 1.2, 0.8], [1.2, FY + 0.6, 1.4]], { g: 220, jitter: 0.12 }), id: 'ma-beam' },
    { id: 'ma-belltower', kind: 'slab', material: 'stone', channel: 1, tint: '#6b6157', pos: [1.6, FY + 0.9, -0.8], size: [0.9, 1.8, 0.7], g: 120, from: 2 },
    ...bellHung2('ma-bell', [1.6, FY + 2.62, -0.6], { r: 0.32, swing: Math.abs(d) > 0.01 ? 0.12 * Math.sign(d) * Math.abs(d) * 3 * Math.sin(l * 9) : 0, side: -0.95, from: 2 }),
    // the tide clock: a turned glass tube (up the outside, down the inside) with the brass tide rising in its hollow
    { id: 'ma-clock', kind: 'lathe', material: 'glass', channel: 2, pos: [2.6, FT, -0.4], profile: [[0.2, 0], [0.2, 1.47], [0.16, 1.47], [0.16, 0.06], [0, 0.06]], g: 60, from: 3 },
    { id: 'ma-tide', kind: 'bar', material: 'brass', channel: 2, a: [2.6, FY + 0.14, -0.4], b: [2.6, FY + 0.12 + 1.2 * tide, -0.4], thick: 0.1, g: 30, from: 3 },
    { ...txt('reward due', [2.1, FY + 1.32, -0.3], { h: 0.11, ink: 'chalk', from: 3 }), id: 'ma-due' },
    { ...txt('ITA → ORB  (seen)', [-1.2, FY + 0.35, 1.9], { h: 0.14, ink: 'gold', font: 'serif' }), id: 'ma-p0' },
    { ...txt('RHIN → MORB  (tasted)', [2.6, FY + 0.35, 1.9], { h: 0.14, ink: 'gold', font: 'serif' }), id: 'ma-p1' },
  ];
  // the dopamine columns, the latest case lit
  out.push({ id: 'ma-base', kind: 'slab', material: 'stone', channel: 1, tint: '#4d4439', pos: [4.25, FY + 1.0, -0.2], size: [2.1, 0.04, 0.3], g: 30, from: 4 });
  out.push(...rod('ma-base-rodL', [3.25, FY + 0.98, -0.3], { from: 4 }), ...rod('ma-base-rodR', [5.25, FY + 0.98, -0.3], { from: 4 }));
  CASES.forEach(([name, v], k) => {
    if (c < k) return;
    const x = 3.4 + 0.42 * k; const y0 = FY + 1.0; const top = y0 + 0.8 * v;
    out.push({ id: `ma-d${k}`, kind: 'bar', material: v < 0 ? 'rust' : 'gold', channel: 3, a: [x, v < 0 ? y0 - 0.02 : y0 + 0.02, -0.1], b: [x, Math.abs(v) < 0.04 ? y0 + 0.04 : top, -0.1], thick: 0.07, g: 24, from: 4 });
    out.push({ ...txt(sgn(f2(v)), [x, v < 0 ? top - 0.14 : Math.max(top, y0) + 0.14, 0], { h: 0.1, ink: v < 0 ? 'rust' : 'gold' }), id: `ma-dv${k}` });
    out.push({ ...txt(name, [x, FY + 2.0 + 0.14 * (k % 2), 0], { h: 0.1, ink: 'chalk' }), id: `ma-dn${k}` });
  });
  const msl = slateFit('ma-sl', [-0.6, 1.45, -2.4], [
    'our toy: dopamine = PPTN drive above threshold − timed striosomal inhibition',
    'W_PD = 1, Γ_P = 0.2, W_RP = W_SP = 1, learned W_iS = 0.8, inhibition 0.8 (ours)',
    'Phase 2: "the book\'s SNc equation"',
    'the book prints only the variables (Fig. 14.4a); its caption writes GP for Γ_P',
  ], { h: 0.14, froms: [4, 4, 7, 7] });
  out.push(...msl, strikeLine(msl, 'Phase 2: "the book\'s SNc equation"', 'ma-sl-slate-strike', { from: 7 }));
  return out;
}, (l, end) => [
  lab('lamp', 'the keeper keeps the lamp toward ships expected home: sustained cortex-amygdala-OFC resonance', [-2.0, FY + 2.6, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.0, 9.4) }),
  lab('surp', 'a ship nobody expected: the bell rings', [1.6, FY + 2.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('tide', 'the tide clock silences the bell for ships due at their hour', [2.6, FY + 1.8, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('comp', 'complementary: one follows expectations, the other learns from their failures', [0, FY + 2.75, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 27.2, 27.8, 30.2, 30.6) }),
  lab('brk', 'the analogy breaks: the bell is graded firing, and the clock a population of timed cells (chapter 15)', ([0, FY - 0.25, 1.6]).map((v, i) => v + [-0.4, 0.9, 0][i]), { tone: 'dim', size: 'xs', alpha: end(31.0) }),
]);

// =============================================== learning-value ==============================================================
const JARS = Object.freeze([['sweet', '#e8a0b8'], ['salty', '#e8eef2'], ['umami', '#9a6a44'], ['fat', '#e8d070']]);
const JX = (k) => -2.8 + 1.0 * k; const JY = FY + 1.5;
const learning = set('lv', (l) => {
  const fed = ease((l - 18.2) / 1.6); const hab = ease((l - 22.6) / 1.4); const dessert = l >= 27.0;
  const drives = MEALS.hungry.map((h, i) => h + fed * (MEALS.fed[i] - h));
  const vMain = tasteValue(MEALS.main, drives, 1 + hab * (MEALS.habituated - 1)); const vDes = tasteValue(MEALS.dessert, drives);
  const out = [
    floor('lv-floor'),
    { id: 'lv-rack', kind: 'slab', material: 'stone', channel: 1, tint: '#3b332b', pos: [-1.3, (FT + JY + 1.1) / 2, -0.6], size: [4.6, JY + 1.1 - FT, 0.12], g: 140, k: 0.4 },
    { id: 'lv-shelf', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4e42', pos: [-1.3, JY - 0.42, -0.29], size: [4.4, 0.08, 0.5], g: 50 },
  ];
  JARS.forEach(([name, tint], k) => {
    const lit = drives[k];
    out.push({ id: `lv-j${k}`, kind: 'slab', material: 'glass', channel: 2, tint, pos: [JX(k), JY - 0.08, -0.3], size: [0.42, 0.6, 0.42], g: 60 });
    out.push({ ...cloud('light', [JX(k), JY + 0.55, -0.3], [0.3, 0.2, 0.2], { g: Math.round(20 + 160 * lit), k: 0.4 + lit }), id: `lv-lamp${k}` });
    out.push({ ...txt(name, [JX(k), JY + 1.05, -0.25], { h: 0.13, ink: 'gold', font: 'serif' }), id: `lv-n${k}` });
    out.push({ ...txt(`×${f2(lit)}`, [JX(k), JY + 0.85, -0.25], { h: 0.12, ink: 'chalk', from: 1 }), id: `lv-d${k}` });
  });
  // beams to the two moulds, weighted by taste × drive
  const beam = (k, to, w) => (w > 0.02 ? { ...trail('light', [[JX(k), JY - 0.4, -0.2], [to, FY + 0.7, 0.5]], { g: Math.round(20 + 120 * w), jitter: 0.05 }), id: `lv-b${k}-${to > 0 ? 'd' : 'm'}` } : null);
  JARS.forEach((_, k) => { out.push(beam(k, -1.8, MEALS.main[k] * drives[k] * (1 - 0.6 * hab))); if (dessert) out.push(beam(k, 0.8, MEALS.dessert[k] * drives[k])); });
  [['main dish', -1.8, vMain], ['dessert', 0.8, vDes]].forEach(([name, x, v], k) => {
    out.push({ id: `lv-m${k}`, kind: 'slab', material: 'wax', channel: 1, tint: '#c8a97a', pos: [x, FY + 0.3, 0.5], size: [0.9, 0.5, 0.7], g: 70, ...(k === 1 ? { from: 1 } : {}) });
    out.push({ id: `lv-f${k}`, kind: 'slab', material: 'wax', channel: 3, tint: '#f0d090', pos: [x, FY + 0.56 + 0.15 * v, 0.5], size: [0.7, 0.04 + 0.3 * v, 0.5], g: 50, ...(k === 1 ? { from: 6 } : { from: 2 }) });
    out.push({ ...txt(`${name}: ${f2(v)}`, [x, FY + 0.12, 1.15], { h: 0.15, ink: 'gold', ...(k === 1 ? { from: 6 } : { from: 2 }) }), id: `lv-mv${k}` });
  });
  if (hab > 0) out.push({ ...cloud('smoke', [-1.8, FY + 1.0, 0.3], [0.8, 0.5, 0.3], { g: Math.round(150 * hab) }), id: 'lv-smoke' });
  const lsl = slateFit('lv-sl', [3.1, 0.75, -1.2], [
    'taste-drive cell: taste × drive',
    'value = Σ taste × drive',
    `main (0.1, 0.8, 0.9, 0.6), drives 1: ${f2(V.MAIN_HUNGRY)}`,
    `drives (1, 0.3, 0.3, 0.3): ${f2(V.MAIN_FED)}`,
    `cue habituated × 0.4: ${f2(V.MAIN_HAB)}`,
    `dessert (1, 0, 0, 0.3), fresh: ${f2(V.DESSERT_FED)} = ${f1(V.RATIO)}×`,
    'Phase 2: dimmed the dessert\'s own sweet drive',
  ], { h: 0.14, froms: [1, 2, 4, 4, 5, 6, 6] });
  out.push(...lsl, strikeLine(lsl, 'Phase 2: dimmed the dessert\'s own sweet drive', 'lv-sl-slate-strike', { from: 6 }));
  return out;
}, (l, end) => [
  lab('glu', 'real cells: glucose-sensitive neurons in LH are excited by low glucose and by its taste', [-1.3, JY + 1.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('mould', 'the best-fitting mould fills: a value category learned by competitive learning', [0, FY + 1.75, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('art', 'it shines back up to the jars it matched: top-down expectation, stabilising what was learned', [0, FY + 1.75, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('brk', 'the analogy breaks: light adds; the cells multiply, and the mould shape stands for adaptive weights', ([0, FY - 0.25, 1.4]).map((v, i) => v + [0, 0.9, 0][i]), { tone: 'dim', size: 'xs', alpha: end(31.0) }),
]);

// =============================================== cast and proofs =============================================================
export const ANCHORS = Object.freeze({
  domain: 'Harbour and pantry',
  anchors: Object.freeze([
    Object.freeze({ noun: 'bell', shares: 'rings only when a ship arrives that nobody expected' }),
    Object.freeze({ noun: 'spice rack', shares: 'jars of tastes, each lit as brightly as its hunger' }),
    Object.freeze({ noun: 'mould', shares: 'fills only for the pattern it was shaped by' }),
  ]),
});

export const CAST = Object.freeze([
  part('selective satiation', 'orchard', 'leaf', 'desirability-selective', `food-specific drives fall; the sated food's value dims and choice shifts (${f1(V.SAT.score)} points in our toy), unless OFC or amygdala is lesioned`, 'two orchards and a signpost at the fork that swings to the food still wanted',
    'c19d1.desirability-selective', 'The stomach lamp stands for many drive signals; real satiety acts on hypothalamic cells, not one lamp.'),
  part('the SNc reward expectation filter', 'bell', 'brass', 'motivator-amygdala', 'dopamine bursts for unexpected reward, falls silent for predicted reward and dips for omitted reward; our toy, since the book prints no equation', 'a harbour bell that rings only for unexpected ships, silenced by a tide clock for ships due at their hour',
    'c19d1.motivator-amygdala', 'The bell is graded firing, and the tide clock a population of timed cells (chapter 15), not one clock.'),
  part('taste-drive cells', 'spice rack', 'glass', 'learning-value', 'each taste multiplied by its drive; value sums them, so a sated taste counts for little', 'a rack of tinted jars, each under a lamp as bright as its hunger',
    'c19d1.learning-value', 'Light adds; the cells multiply, and real tastes are many receptor signals, not four jars.'),
  part('learned value categories', 'mould', 'wax', 'learning-value', 'a value category learns, by the instar law, the taste-drive pattern that won it, and is protected by top-down matching', 'wax moulds that fill for the pattern of light they were shaped by',
    'c19d1.mould', 'A mould is fixed once cast; a category keeps learning, slowly, and is protected by matching.'),
]);

export const PROOFS = Object.freeze({
  'c19d1.desirability-selective': P('Two orchards: at fullness 0 to 1 in steps of 0.05 (21 cases), the intact choice from satiationAt turns to the dessert (below 50%) exactly past the fullness u* = 0.459 solved by hand as the root of the quadratic V_main(u) = V_dessert(u) built from the meal constants, and the difference score rises with every step of fullness; at full it equals cogem.js satiation() (score and values, 42.39 points), and an OFC or amygdala lesion leaves choice at 50% with a score of 0 in both modules. Negative control: a crossover claimed at u* + 0.1 mispredicts fullness 0.5, which the check catches.',
    () => {
      const m = MEALS.main; const ds = MEALS.dessert; const a = 1 - MEALS.habituated; const c = 1 - MEALS.fed[1];
      const P0 = m[0] + m[1] + m[2] + m[3]; const Q = (m[1] + m[2] + m[3]) * c; const dD = (ds[1] + ds[2] + ds[3]) * c;
      const qa = a * Q; const qb = -(Q + a * P0 - dD); const qc = P0 - (ds[0] + ds[1] + ds[2] + ds[3]);
      const uStar = (-qb - Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
      const fulls = Array.from({ length: 21 }, (_, k) => k / 20);
      const crosses = (u0) => fulls.every((fed) => (satiationAt({ fed }).after < 0.5) === (fed > u0));
      const r = every(fulls, (fed) => {
        const s = satiationAt({ fed });
        if ((s.after < 0.5) !== (fed > uStar)) return `choice ${s.after} at fullness ${fed}, crossover ${uStar}`;
        return fed === 0 || s.score > satiationAt({ fed: fed - 0.05 }).score ? true : 'the score fell';
      });
      if (!r.ok) return r;
      const full = satiationAt({ fed: 1 }); const cg = satiation();
      const lesions = ['ofc', 'amygdala'].every((l) => satiationAt({ fed: 1, lesion: l }).after === 0.5 && satiationAt({ fed: 1, lesion: l }).score === 0 && satiation({ lesion: l }).score === 0);
      const agree = near(full.score, cg.score, 1e-12) && near(full.values[0], cg.values.after[0], 1e-12) && near(full.values[1], cg.values.after[1], 1e-12) && lesions;
      const r2 = agree ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `full ${full.score} vs cogem ${cg.score}` };
      return control(r2, () => !crosses(uStar + 0.1), 'a shifted crossover passed');
    }),
  'c19d1.motivator-amygdala': P('A bell for surprises, borne out by the timed filter: interleaving 20 rewarded trials with omitted-reward probes in the SNc toy (timing.js sncFilter, 20 cases), the net burst at the reward shrinks with every pairing yet stays positive (the reward grows predicted, the bell falls silent), while the probe with the reward omitted dips below zero, deeper with every pairing, never by more than the reward itself; and our static sketch (cogem.js rewardFilter) shows the same signs, 0.8, 0.6, 0, −0.8 and 0.8. Negative control: a probe before any pairing does not dip, which the dip check catches.',
    () => {
      const blocks = [{ trials: 1, mag: 0, learn: false }];
      for (let n = 0; n < 20; n += 1) blocks.push({ trials: 1, mag: 1 }, { trials: 1, mag: 0, learn: false });
      const res = sncFilter(blocks).map((b) => b[0]);
      const st = rewardFilter();
      const shown = [st.untrained, st.cue, st.predicted, st.omitted, st.early].map((v) => Math.round(v * 10) / 10);
      if (JSON.stringify(shown) !== JSON.stringify([0.8, 0.6, 0, -0.8, 0.8])) return { ok: false, cases: 1, fault: `static sketch ${shown}` };
      const dips = (pr) => pr.dip < 0 && pr.net < 0 && pr.dip > -1;
      const r = every(Array.from({ length: 20 }, (_, n) => n), (n) => {
        const tr = res[1 + 2 * n]; const pr = res[2 + 2 * n];
        if (!(tr.net > 0)) return `pairing ${n + 1}: net ${tr.net}`;
        if (n > 0 && !(tr.net < res[2 * n - 1].net)) return `pairing ${n + 1}: the burst did not shrink`;
        if (!dips(pr)) return `probe ${n + 1}: dip ${pr.dip}`;
        return n === 0 || pr.dip < res[2 * n].dip ? true : `probe ${n + 1}: the dip did not deepen`;
      });
      return control(r, () => !dips(res[0]), 'a probe before pairing dipped');
    }),
  'c19d1.learning-value': P('Lamps of hunger: for salty, umami and fat drives 0.05 to 1 and a cue pathway fresh or habituated to 0.4 (40 cases), the dessert beats the main dish under cogem.js tasteValue exactly when the drive lies below the crossover solved by hand from the meal constants, d* = (h·m_sweet − d_sweet)/(d_rest − h·m_rest) (0.45 fresh; 1.55, beyond full hunger, habituated, so a habituated main dish always loses); and the toy\'s 2.40, 0.79, 0.32 and 1.09 come out. Negative control: a crossover claimed at 0.6 mispredicts drives 0.5 and 0.55, which the check catches.',
    () => {
      const shown = [tasteValue(MEALS.main, MEALS.hungry), tasteValue(MEALS.main, MEALS.fed), tasteValue(MEALS.main, MEALS.fed, 0.4), tasteValue(MEALS.dessert, MEALS.fed)].map((v) => V.f2(v));
      if (JSON.stringify(shown) !== JSON.stringify(['2.40', '0.79', '0.32', '1.09'])) return { ok: false, cases: 1, fault: `shown ${shown}` };
      const m = MEALS.main; const ds = MEALS.dessert; const mr = m[1] + m[2] + m[3]; const dr = ds[1] + ds[2] + ds[3];
      const dStar = (h) => (h * m[0] - ds[0]) / (dr - h * mr);
      const cases = grid(Array.from({ length: 20 }, (_, k) => 0.05 * (k + 1)), [1, 0.4]);
      const agrees = (cut) => ([d, h]) => {
        const drives = [1, d, d, d]; const vm = tasteValue(MEALS.main, drives, h); const vd = tasteValue(MEALS.dessert, drives);
        if (near(vm, vd, 1e-12)) return true;
        return (vd > vm) === (d < cut(h)) ? true : `drive ${d}, pathway ${h}: ${vm} vs ${vd}, crossover ${cut(h)}`;
      };
      return control(every(cases, agrees(dStar)), () => cases.some((c) => agrees((h) => (h === 1 ? 0.6 : dStar(h)))(c) !== true), 'a wrong crossover passed');
    }),
  'c19d1.mould': P('A mould that fills: for sampling signals 0.25 to 2 and learning times 0.5 to 4 (20 cases), the instar law dz/dt = f(h − z) integrated by RK4 weight by weight from a fresh mould toward the winning taste-drive pattern agrees with learn.js instar to 10⁻⁹, and on the integrated weights the mould is closer to the pattern and matches it better (dot product) than at half the time. Negative control: an integration stopped at half the time disagrees with instar, which the check catches.',
    () => {
      const h = MEALS.main.map((t, i) => t * MEALS.hungry[i]); const z0 = [0.25, 0.25, 0.25, 0.25];
      const rk = (f, t) => z0.map((z, i) => rk4Scalar((v) => f * (h[i] - v), z, t, 2000));
      const dist = (z) => Math.hypot(...z.map((v, i) => v - h[i])); const dot = (z) => z.reduce((a, v, i) => a + v * h[i], 0);
      return control(every(grid([0.25, 0.5, 1, 2], [0.5, 1, 2, 3, 4]), ([f, t]) => {
        const z = rk(f, t); const zb = rk(f, t / 2); const w = instar(z0, h, f, t);
        if (!z.every((v, i) => near(v, w[i], 1e-9))) return `RK4 ${z} vs instar ${w}`;
        return dist(z) < dist(zb) && dot(z) > dot(zb) ? true : 'not closer';
      }), () => !rk(1, 1).every((v, i) => near(v, instar(z0, h, 1, 2)[i], 1e-9)), 'a half-time run matched instar');
    }),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'desirability-selective': desirability, 'motivator-amygdala': motivator, 'learning-value': learning }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
