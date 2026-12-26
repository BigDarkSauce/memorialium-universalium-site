/**
 * Film c19 (book cmrb): the station's hold, at the end of the lottery-lock scene (plan section 4, c19 "Hold": two orchards and
 * a full basket). The learner sates the animal on the main dish (fullness 0 to 1) and switches a lesion on the orbitofrontal
 * stage or the amygdala. Every number is computed by js/core/cmrb/c19-pfc.js satiationAt on the ch14.G toy of cogem.js:
 * the drives fall, the main dish's value (taste times drive, cue habituated) dims below the dessert's, choice p = V/(V + V')
 * shifts, and the difference score is percent before minus percent after; a lesion leaves the object-only 0.5 and a score of 0.
 */
import { lab, txt, FLOOR_Y, tree, gauge, clamp01 } from './c19-kit.js';
import { satiationAt } from '../../../../core/cmrb/c19-pfc.js';
import { f1, f2, LESIONS, LESION_NAMES } from './c19-values.js';

const FY = FLOOR_Y;
const TX = [-3.4, 1.0];
const state = (s) => ({ ...satiationAt({ fed: s.fed, lesion: LESIONS[s.lesion] ?? 'none' }), lesion: LESIONS[s.lesion] ?? 'none' });

export function judge(s) {
  const h = state(s);
  if (h.lesion !== 'none') return { won: false, say: `${LESION_NAMES[h.lesion]}: choice stays at 50% whatever the fullness, a score of ${f1(h.score)}. Set the stage back to intact.` };
  if (h.score < 30) return { won: false, say: `Score ${f1(h.score)} points: the main dish still holds ${f1(100 * h.after)}% of choices. Keep feeding it.` };
  return { won: true, say: `Sated: main dish ${f2(h.values[0])} against dessert ${f2(h.values[1])}; choice ${f1(100 * h.before)}% → ${f1(100 * h.after)}%, a shift of ${f1(h.score)} points. Try a lesion: it vanishes.` };
}

function layout(s, prev, mix) {
  const a = state(prev); const b = state(s); const u = clamp01(mix);
  const lerp = (x, y) => x + (y - x) * u;
  const vm = lerp(a.values[0], b.values[0]); const vd = lerp(a.values[1], b.values[1]); const p = lerp(a.after, b.after);
  const fed = lerp(prev.fed, s.fed); const lesion = b.lesion;
  const out = [
    { id: 'ho-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FY, 0], size: [12, 0.06, 4], g: 180, k: 0.35 },
    ...tree('ho-main', [TX[0], FY, -0.4], { crown: 1, fruit: Math.max(1, Math.round(8 * (1 - 0.8 * fed))), tint: '#c9653a' }),
    ...tree('ho-des', [TX[1], FY, -0.4], { crown: 1, fruit: 8, tint: '#e9d06a' }),
    { ...txt('main dish', [TX[0], FY + 1.95, -0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'ho-tn0' },
    { ...txt('dessert', [TX[1], FY + 1.95, -0.3], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'ho-tn1' },
    // the basket of eaten main dish
    { id: 'ho-basket', kind: 'bowl', material: 'brass', channel: 2, pos: [TX[0] + 0.95, FY + 0.25, 0.6], radius: 0.32, depth: 0.25, g: 40 },
    // value columns and the signpost at the fork
    ...gauge('ho-vm', [-1.7, FY + 0.05, 0.4], vm / 2.6, { h: 1.6 }), ...gauge('ho-vd', [-1.2, FY + 0.05, 0.4], vd / 2.6, { h: 1.6 }),
    { ...txt(`main ${f2(vm)}`, [-1.75, FY + 1.85, 0.5], { h: 0.12, ink: 'gold' }), id: 'ho-vmt' },
    { ...txt(`dessert ${f2(vd)}`, [-1.1, FY + 2.05, 0.5], { h: 0.12, ink: 'gold' }), id: 'ho-vdt' },
    { id: 'ho-post', kind: 'bar', material: 'wood', channel: 1, a: [0.3, FY, 0.4], b: [0.3, FY + 1.3, 0.4], thick: 0.05, g: 20 },
    { id: 'ho-arm', kind: 'bar', material: 'wood', channel: 1, a: [0.3, FY + 1.2, 0.4], b: [0.3 - 0.6 * (1 - 2 * p), FY + 1.2 + 0.1, 0.4], thick: 0.06, g: 20 },
    // difference score: two stone columns, before and after (percent choosing the main dish)
    ...gauge('ho-sb', [2.1, FY + 0.05, 0.6], b.before, { h: 1.2, mat: 'gold' }), ...gauge('ho-sa', [2.5, FY + 0.05, 0.6], p, { h: 1.2, mat: 'gold' }),
    { ...txt(`${f1(100 * b.before)}%  →  ${f1(100 * p)}%`, [2.3, FY + 1.5, 0.7], { h: 0.12, ink: 'gold' }), id: 'ho-st' },
    { ...txt(`score ${f1(100 * b.before - 100 * p)}`, [2.3, FY + 1.75, 0.7], { h: 0.14, ink: 'gold' }), id: 'ho-sc' },
    // the OFC office at the fork; a shutter drops for a lesion
    { id: 'ho-office', kind: 'slab', material: 'stone', channel: 1, tint: '#6b6157', pos: [-0.4, FY + 0.35, -0.7], size: [0.9, 0.7, 0.6], g: 60 },
    { ...txt(lesion === 'none' ? 'OFC and amygdala intact' : `${LESION_NAMES[lesion]}: shut`, [-0.4, FY + 0.95, -0.35], { h: 0.12, ink: lesion === 'none' ? 'gold' : 'rust', font: 'serif' }), id: `ho-of-${lesion}` },
  ];
  if (fed > 0.02) out.push({ id: 'ho-eaten', kind: 'spheres', material: 'glass', channel: 3, tint: '#c9653a', radius: 0.07, points: Array.from({ length: Math.round(1 + 7 * fed) }, (_, k) => [TX[0] + 0.95 + 0.12 * ((k % 3) - 1), FY + 0.32 + 0.07 * Math.floor(k / 3), 0.6]), g: 20 });
  if (lesion !== 'none') out.push({ id: 'ho-shutter', kind: 'slab', material: 'iron', channel: 1, pos: [-0.4, FY + 0.35, -0.38], size: [0.8, 0.6, 0.04], g: 40 });
  return out;
}

export const HOLD = Object.freeze({
  id: 'orchards',
  title: 'Your turn: two orchards and a full basket',
  goal: 'Feed the animal the main dish until its choices shift by 30 points or more, with OFC and amygdala intact.',
  start: Object.freeze({ fed: 0, lesion: 0 }),
  camera: Object.freeze({ pos: [0.8, 1.4, 8.6], look: [0.8, -0.4, 0] }),
  dials: Object.freeze([
    Object.freeze({ id: 'fed', label: 'fullness on the main dish', min: 0, max: 1, step: 0.1 }),
    Object.freeze({ id: 'lesion', label: 'lesion (0 none, 1 OFC, 2 amygdala)', min: 0, max: 2, step: 1 }),
  ]),
  judge: (s) => judge(s),
  readout: (s) => {
    const h = state(s);
    return `drives ${h.drives.map(f2).join(', ')} · cue ×${f2(h.hab)} · main ${f2(h.values[0])}, dessert ${f2(h.values[1])} · choice ${f1(100 * h.before)}% → ${f1(100 * h.after)}% · score ${f1(h.score)}`;
  },
  layout: (s, prev, mix) => layout(s, prev, mix),
  labels: (s) => {
    const h = state(s);
    return [
      lab('ho-l1', 'value = Σ taste × drive, the cue pathway habituating (our toy)', [-1.0, FY + 2.6, 0], { tone: 'gold', size: 'sm' }),
      lab('ho-l2', h.lesion === 'none' ? 'the signpost follows value' : 'the route from drive to choice is cut', [0.3, FY + 1.7, 0.6], { tone: h.lesion === 'none' ? 'light' : 'ember', size: 'xs' }),
    ];
  },
});
