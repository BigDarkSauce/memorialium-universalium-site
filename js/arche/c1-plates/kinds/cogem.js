/**
 * Plate kind "cogem" (cmrb lessons u18, u19, u20; stations c18-c20): cognitive-emotional circuits, computed by
 * js/core/cmrb/cogem.js (pairing, polyvalent, satiation, rewardFilter), c18-feeling.js (unblocking) and c19-pfc.js (loopLearns).
 * Drawn on the stage by the shared cmrb set (lesson3/kinds/cogem.js).
 *
 * model "loop": { trials, drives: [D] }   the hearth house: a bell (object category) paired with food (value category) for
 *   `trials` trials. Step 0 before pairing: the bell only primes its object-value cell (1 < θ); 1 after pairing: the conditioned
 *   reinforcer weight w (object → value) and the incentive weight z (value → object-value); 2 the bell alone at each drive:
 *   the object-value cell 1 + z·(D·w) against θ.
 *   asks (value): { what: 'w' } · { what: 'z' } · { what: 'ov', i }   (pick) { what: 'fires' }: the drive (its value) that fires it
 * model "unblock": { I, J, dJ }   a dipole at rest under tonic I and shock J meets a shock changed by ±dJ (equally novel).
 *   Step 0 the steady ON (fear); 1 the net response just after a rise and after a fall (below zero: relief).
 *   asks (value): { what: 'up' } · { what: 'down' } · { what: 'reliefIf' } (the smallest fall that gives relief)
 * model "polyvalent": { R: [reinforcer], D: [drive] }   step 0 R and D; 1 the products R·D; 2 the sums R + D.
 *   asks (value): { what: 'product', i } · { what: 'sum', i }   (pick) { what: 'winner', rule: 'product'|'sum' }: option i
 * model "satiation": { lesion? }   the main dish and the dessert: step 0 values when hungry; 1 after eating the main dish to
 *   satiety; 2 the share of choices for the main dish before and after; 3 the difference score, with and without lesions.
 *   asks (value): { what: 'value', food: 1|2, fed: bool } · { what: 'share', fed: bool } · { what: 'score', lesion }
 * model "dopamine": {}   our sketch of the SNc: D = W_PD [P − Γ_P]⁺ − timed inhibition, for five cases.
 *   asks (value): { what: 'case', name: untrained|cue|predicted|omitted|early }
 * model "trace": { protocols: [delay|trace|pilot] }   the cortex-amygdala-OFC loop's activity when the reward arrives, against
 *   the learning threshold θ.   asks (value): { what: 'a', name }   (pick) { what: 'fails' }: the protocol that cannot learn
 */
import { pairing, polyvalent, satiation, rewardFilter } from '../../../core/cmrb/cogem.js';
import { unblocking } from '../../../core/cmrb/c18-feeling.js';
import { steady } from '../../../core/cmrb/dipole.js';
import { PROTOCOLS, loopLearns, LOOP } from '../../../core/cmrb/c19-pfc.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';

const ours = { en: 'Our toy circuit; every activity computed from its laws.', ru: 'Наш игрушечный контур; каждая активность посчитана по его законам.' };
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const unique = (xs, ok) => xs.filter(ok).length === 1;
const PROT = { delay: { en: 'delay', ru: 'задержка' }, trace: { en: 'trace', ru: 'след' }, pilot: { en: 'trace + timed support', ru: 'след + опора во времени' } };
const CASE = { untrained: { en: 'reward, untrained', ru: 'награда, без обучения' }, cue: { en: 'trained cue', ru: 'обученный знак' }, predicted: { en: 'predicted reward', ru: 'ожидаемая награда' }, omitted: { en: 'reward omitted', ru: 'награды нет' }, early: { en: 'early reward', ru: 'ранняя награда' } };
const FOOD = [{ en: 'main dish', ru: 'основное блюдо' }, { en: 'dessert', ru: 'десерт' }];

const MODELS = {
  loop: {
    check: (p) => (Number.isInteger(p.trials) && p.trials >= 1 && p.trials <= 20 && isNums(p.drives, 0, 1, 1, 3) ? [] : ['a loop plate has 1 to 20 pairing trials and 1 to 3 drives in [0, 1]']),
    steps: () => 2,
    view(p, step) {
      const r = pairing({ trials: p.trials });
      let bars; const lines = ['object → value: w · value → object-value: z'];
      if (step === 0) { const b = pairing({ trials: 0 }); bars = [{ id: 'ov0', label: { en: 'bell: object-value', ru: 'колокол: объект-ценность' }, value: b.before.ov[0], shown: num(b.before.ov[0], 2), tone: 'sand' }]; lines.push('before pairing: object-value = 1 (only primed)'); }
      else if (step === 1) { bars = [{ id: 'w', label: { en: 'reinforcer w', ru: 'подкрепитель w' }, value: r.w[0], shown: num(r.w[0]), tone: 'gold' }, { id: 'z', label: { en: 'incentive z', ru: 'побуждение z' }, value: r.z[0], shown: num(r.z[0]), tone: 'gold' }]; lines.push(`after ${p.trials} pairings: dw/dt and dz/dt by gated steepest descent`); }
      else { bars = p.drives.map((D, i) => { const v = pairing({ trials: p.trials, D }).after.ov[0]; return { id: `ov${i + 1}`, label: { en: `drive D = ${D}`, ru: `влечение D = ${D}` }, value: v, shown: num(v), tone: v >= r.theta ? 'gold' : 'sand' }; }); lines.push('object-value = 1 + z · (D · w), fires at θ'); }
      return { lines, bars, max: step === 1 ? 1 : 2, ceiling: step === 1 ? null : { value: r.theta, label: { en: `threshold θ = ${r.theta}`, ru: `порог θ = ${r.theta}` } }, caption: ours, cue: ['the bell only primes', 'what pairing taught', 'the bell alone, at each drive'][step] };
    },
    answer(p, a) {
      const r = pairing({ trials: p.trials });
      if (a?.what === 'w') return r.w[0];
      if (a?.what === 'z') return r.z[0];
      const i = at(p.drives, a?.i);
      return a?.what === 'ov' && i !== null ? pairing({ trials: p.trials, D: p.drives[i] }).after.ov[0] : null;
    },
    test: (p, a, v) => a?.what === 'fires' && p.drives.includes(v) && pairing({ trials: p.trials, D: v }).fires[0] && unique(p.drives, (D) => pairing({ trials: p.trials, D }).fires[0]),
  },
  unblock: {
    check: (p) => (pos(p.I) && pos(p.J) && pos(p.dJ) && p.dJ <= p.J ? [] : ['an unblock plate has I, J > 0 and a change dJ in (0, J]']),
    steps: () => 1,
    view(p, step) {
      const u = unblocking({ I: p.I, J: p.J, dJ: p.dJ, A: 1, B: 1 });
      const on = steady({ I: p.I, J: p.J, A: 1, B: 1 }).on;
      const bars = step === 0 ? [{ id: 'on', label: { en: `fear, shock ${p.J}`, ru: `страх, удар ${p.J}` }, value: on, shown: num(on), tone: 'gold' }]
        : [{ id: 'up', label: { en: `shock rises to ${p.J + p.dJ}`, ru: `удар растёт до ${p.J + p.dJ}` }, value: u.up, shown: num(u.up), tone: 'gold' }, { id: 'down', label: { en: `shock falls to ${p.J - p.dJ}`, ru: `удар падает до ${p.J - p.dJ}` }, value: u.down, shown: num(u.down), tone: u.down < 0 ? 'ice' : 'gold' }];
      return { lines: [`a dipole at rest: tonic I = ${p.I}, shock J = ${p.J}, A = B = 1`, ...(step ? ['just after the change, before the gates move'] : [])], bars, max: Math.max(on, u.up), min: Math.min(0, u.down), caption: ours, cue: step ? 'equal novelty, opposite signs' : 'fear at rest' };
    },
    answer(p, a) { const u = unblocking({ I: p.I, J: p.J, dJ: p.dJ, A: 1, B: 1 }); return { up: u.up, down: u.down, reliefIf: u.reliefIf }[a?.what] ?? null; },
  },
  polyvalent: {
    check: (p) => (isNums(p.R, 0, 10, 2, 3) && isNums(p.D, 0, 10, 2, 3) && p.R.length === p.D.length ? [] : ['a polyvalent plate has 2 or 3 reinforcers R and as many drives D']),
    steps: () => 2,
    view(p, step) {
      const r = polyvalent({ R: p.R, D: p.D });
      const name = (i) => ({ en: `food ${i + 1}`, ru: `еда ${i + 1}` });
      const bars = step === 0 ? p.R.flatMap((R, i) => [{ id: `R${i}`, label: { en: `R, food ${i + 1}`, ru: `R, еда ${i + 1}` }, value: R, shown: num(R, 1), tone: 'sand', sep: i > 0 }, { id: `D${i}`, label: { en: `D, food ${i + 1}`, ru: `D, еда ${i + 1}` }, value: p.D[i], shown: num(p.D[i], 1), tone: 'water' }])
        : (step === 1 ? r.product : r.sum).map((v, i) => ({ id: `${step === 1 ? 'p' : 's'}${i}`, label: name(i), value: v, shown: num(v, 2), tone: 'gold' }));
      return { lines: ['value input = reinforcer R × drive D', ...(step === 2 ? ['the alternative: R + D'] : [])], bars, max: Math.max(...p.R, ...p.D, ...r.sum), caption: ours, cue: ['two keys each', 'products: both keys needed', 'sums: either key'][step] };
    },
    answer(p, a) { const r = polyvalent({ R: p.R, D: p.D }); const i = at(p.R, a?.i); if (i === null) return null; return a.what === 'product' ? r.product[i] : a.what === 'sum' ? r.sum[i] : null; },
    test(p, a, v) { const r = polyvalent({ R: p.R, D: p.D }); const xs = a?.rule === 'sum' ? r.sum : r.product; const i = at(p.R, v); return a?.what === 'winner' && i !== null && unique(xs, (x) => x === Math.max(...xs)) && xs[i] === Math.max(...xs); },
  },
  satiation: {
    check: () => [],
    steps: () => 3,
    view(p, step) {
      const s = satiation(); const lo = satiation({ lesion: 'ofc' }); const am = satiation({ lesion: 'amygdala' });
      let bars; const lines = ['value = Σ taste × drive (× pathway gain)'];
      if (step <= 1) bars = (step === 0 ? s.values.before : s.values.after).map((v, i) => ({ id: `v${step}${i}`, label: FOOD[i], value: v, shown: num(v, 2), tone: 'gold' }));
      else if (step === 2) { lines.push('choice share p = V_main/(V_main + V_dessert)'); bars = [{ id: 'pb', label: { en: 'main dish, hungry', ru: 'основное, голоден' }, value: s.before, shown: num(s.before), tone: 'mercury' }, { id: 'pa', label: { en: 'main dish, sated', ru: 'основное, сыт' }, value: s.after, shown: num(s.after), tone: 'mercury' }]; }
      else { lines.push('difference score = 100 (p before − p after)'); bars = [{ id: 'sn', label: { en: 'intact', ru: 'без повреждения' }, value: s.score, shown: num(s.score, 2), tone: 'gold' }, { id: 'so', label: { en: 'orbitofrontal lesion', ru: 'орбитофронтальное повреждение' }, value: lo.score, shown: num(lo.score, 2), tone: 'sand' }, { id: 'sa', label: { en: 'amygdala lesion', ru: 'повреждение миндалины' }, value: am.score, shown: num(am.score, 2), tone: 'sand' }]; }
      return { lines, bars, max: step === 3 ? 50 : step === 2 ? 1 : 2.5, caption: ours, cue: ['both foods, hungry', 'after the main dish', 'how often the main dish is chosen', 'the shift, and lesions'][step] };
    },
    answer(p, a) {
      const s = satiation();
      if (a?.what === 'value' && (a.food === 1 || a.food === 2)) return (a.fed ? s.values.after : s.values.before)[a.food - 1];
      if (a?.what === 'share') return a.fed ? s.after : s.before;
      if (a?.what === 'score') return satiation({ lesion: a.lesion ?? 'none' }).score;
      return null;
    },
  },
  dopamine: {
    check: () => [],
    steps: () => 1,
    view(p, step) {
      const r = rewardFilter(); const names = step === 0 ? ['untrained', 'cue'] : ['untrained', 'cue', 'predicted', 'omitted', 'early'];
      const bars = names.map((k) => ({ id: k, label: CASE[k], value: r[k], shown: num(r[k], 2), tone: r[k] < 0 ? 'ice' : 'gold' }));
      return { lines: ['D = W_PD [P − Γ_P]⁺ − timed inhibition, W_PD = 1, Γ_P = 0.2', ...(step ? ['timed inhibition 0.8 arrives at the expected time'] : [])], bars, max: 1, min: step ? -0.8 : 0, caption: { en: 'Our sketch: the book prints no equation for this filter.', ru: 'Наш набросок: книга не печатает уравнения этого фильтра.' }, cue: step ? 'bursts and a dip' : 'bursts before learning' };
    },
    answer: (p, a) => (a?.what === 'case' && Object.hasOwn(CASE, a.name) ? rewardFilter()[a.name] : null),
  },
  trace: {
    check: (p) => (Array.isArray(p.protocols) && p.protocols.length >= 2 && p.protocols.every((k) => Object.hasOwn(PROTOCOLS, k)) ? [] : ['a trace plate lists 2 or 3 protocols: delay, trace, pilot']),
    steps: () => 1,
    view(p, step) {
      const bars = p.protocols.map((k) => { const r = loopLearns(PROTOCOLS[k]); return { id: k, label: PROT[k], value: step ? r.a : PROTOCOLS[k].us, shown: step ? num(r.a) : num(PROTOCOLS[k].us, 0), tone: step ? (r.learns ? 'gold' : 'sand') : 'water' }; });
      return { lines: ['dx/dt = −x + cue + g x, g = 0.5 · after the cue: a timed support p', ...(step ? [`learning needs a ≥ θ = ${LOOP.theta} when the reward comes`] : ['reward time (s)'])], bars, max: step ? 1 : 6, ceiling: step ? { value: LOOP.theta, label: { en: 'θ', ru: 'θ' } } : null, caption: ours, cue: step ? 'the loop when the reward comes' : 'when the reward comes' };
    },
    answer: (p, a) => (a?.what === 'a' && p.protocols.includes(a.name) ? loopLearns(PROTOCOLS[a.name]).a : null),
    test: (p, a, v) => a?.what === 'fails' && p.protocols.includes(v) && !loopLearns(PROTOCOLS[v]).learns && unique(p.protocols, (k) => !loopLearns(PROTOCOLS[k]).learns),
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'cogem',
  check: (p) => (model(p) ? model(p).check(p) : ['a cogem plate\'s model is "loop", "unblock", "polyvalent", "satiation", "dopamine" or "trace"']),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  extra: (p) => (p.model === 'unblock' ? [unblocking({ I: p.I, J: p.J, dJ: p.dJ, A: 1, B: 1 }).reliefIf] : []),
});
