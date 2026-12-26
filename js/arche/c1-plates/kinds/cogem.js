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
 * Added for the extended lessons u18-u19 (core: c18-feeling.js cogemChain, feeling, blockingEquilibrium, reconsolidate;
 * c19-pfc.js lesionMap, historyNeeded):
 * model "chain": { trials, show: [the four stage ids in display order] }   step 0 what each stage charges toward; 1 firing times
 *   after the bell.   asks (value): { what: 't'|'s', stage }   (order) { what: 'fires' }: stage ids in firing order (all hidden)
 * model "attend": { c, w }   motivated attention: step 0 two cues without feedback; 1 with the incentive loop, at rest.
 *   asks (value): { what: 'x', i, feedback }
 * model "feeling": { trials }   three cases (intact, cut, sated): step 0 w, z; 1 object-value against θ; 2 the object category.
 *   asks (value): { what: 'object'|'value'|'ov', case }   (pick) { what: 'resonates' }: the case in resonance
 * model "recon": { window, cycles }   a fear trace and a read-in blocker in three groups: step 0 before; 1 after.
 *   asks (value): { what: 'after', group }   (pick) { what: 'lost' }: the group whose trace falls below one half
 * model "lesion": {}   excitotoxic and aspiration lesions: step 0 what each removes; 1 performance of devaluation and reversal.
 *   asks (value): { what: 'perf', task, method }   (pick) { what: 'spared', method }: the task the method leaves intact
 * model "wells": { schedules: [[p, q]] }   step 0 the probabilities; 1 samples needed p(1 − p)/(p − q)².
 *   asks (value): { what: 'needed', i }   (pick) { what: 'hardest' }: the schedule (option value i) needing most history
 */
import { pairing, polyvalent, satiation, rewardFilter } from '../../../core/cmrb/cogem.js';
import { unblocking } from '../../../core/cmrb/c18-feeling.js';
import { steady } from '../../../core/cmrb/dipole.js';
import { PROTOCOLS, loopLearns, LOOP } from '../../../core/cmrb/c19-pfc.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';
// lesson u18-u19 additions (models chain, attend, feeling, recon, lesion, wells)
import { cogemChain, feeling, blockingEquilibrium, reconsolidate } from '../../../core/cmrb/c18-feeling.js';
import { lesionMap, LESIONS, historyNeeded } from '../../../core/cmrb/c19-pfc.js';

const ours = { en: 'Our toy circuit; every activity computed from its laws.', ru: 'Наш игрушечный контур; каждая активность посчитана по его законам.' };
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const unique = (xs, ok) => xs.filter(ok).length === 1;
const PROT = { delay: { en: 'delay', ru: 'задержка' }, trace: { en: 'trace', ru: 'след' }, pilot: { en: 'trace + timed support', ru: 'след + опора во времени' } };
const CASE = { untrained: { en: 'reward, untrained', ru: 'награда, без обучения' }, cue: { en: 'trained cue', ru: 'обученный знак' }, predicted: { en: 'predicted reward', ru: 'ожидаемая награда' }, omitted: { en: 'reward omitted', ru: 'награды нет' }, early: { en: 'early reward', ru: 'ранняя награда' } };
const STAGE_IDS = ['object', 'value', 'ov', 'motor'];
const STAGE = { object: { en: 'window: object', ru: 'окно: объект' }, value: { en: 'hearth: value', ru: 'очаг: ценность' }, ov: { en: 'table: object-value', ru: 'стол: объект-ценность' }, motor: { en: 'door: action', ru: 'дверь: действие' } };
const SHORT = { object: { en: 'window', ru: 'окно' }, value: { en: 'hearth', ru: 'очаг' }, ov: { en: 'table', ru: 'стол' }, motor: { en: 'door', ru: 'дверь' } };
const FEEL = [{ id: 'intact', args: {}, label: { en: 'intact', ru: 'цела' } }, { id: 'cut', args: { cut: true }, label: { en: 'cut', ru: 'разрыв' } }, { id: 'sated', args: { D: 0.2 }, label: { en: 'sated', ru: 'сыт' } }];
const RECON = [{ id: 'open', args: { reactivated: true, at: 0, event: 'anisomycin' }, label: { en: 'recall', ru: 'вспомнил' } }, { id: 'closed', args: { reactivated: false, event: 'anisomycin' }, label: { en: 'none', ru: 'нет' } }, { id: 'late', args: { reactivated: true, at: 6, event: 'anisomycin' }, label: { en: 'late', ru: 'поздно' } }];
const METHOD = { none: { en: 'none', ru: 'нет' }, excitotoxic: { en: 'toxin', ru: 'токсин' }, aspiration: { en: 'suction', ru: 'отсос' } };
const SET = [{ en: 'A', ru: 'А' }, { en: 'B', ru: 'Б' }, { en: 'C', ru: 'В' }];
const TASK = { devaluation: { en: 'devaluation', ru: 'обесценивание' }, reversal: { en: 'reversal', ru: 'переучивание' } };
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
    view(p, step, hide) {
      const r = rewardFilter(); const names = step === 0 ? ['untrained', 'cue'] : ['untrained', 'cue', 'predicted', 'omitted', 'early'];
      const bars = names.map((k) => ({ id: k, label: CASE[k], value: r[k], shown: num(r[k], 2), tone: r[k] < 0 ? 'ice' : 'gold' }));
      // while a case is asked, the inhibition's size is not printed (it is the dip the learner computes)
      const timed = hide ? 'timed inhibition arrives at the expected time' : 'timed inhibition 0.8 arrives at the expected time';
      return { lines: ['D = W_PD [P − Γ_P]⁺ − timed inhibition, W_PD = 1, Γ_P = 0.2', ...(step ? [timed] : [])], bars, max: 1, min: step ? -0.8 : 0, caption: { en: 'Our sketch: the book prints no equation for this filter.', ru: 'Наш набросок: книга не печатает уравнения этого фильтра.' }, cue: step ? 'bursts and a dip' : 'bursts before learning' };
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
  // ---- lesson u18-u19 additions --------------------------------------------------------------------------------------------
  chain: {
    check: (p) => (Number.isInteger(p.trials) && p.trials >= 1 && p.trials <= 20 && Array.isArray(p.show) && p.show.length === 4 && STAGE_IDS.every((s) => p.show.includes(s)) ? [] : ['a chain plate has 1 to 20 pairings and shows the four stages object, value, ov, motor in some order']),
    steps: () => 1,
    view(p, step, hide) {
      const c = cogemChain({ trials: p.trials }); const by = Object.fromEntries(c.stages.map((s) => [s.id, s]));
      const away = step === 1 && hide?.what === 'fires';
      const bars = p.show.map((id) => { const s = by[id]; const v = step ? s.t : s.s; return { id, label: SHORT[id], value: away ? NaN : v, shown: away ? '?' : num(v, 2), tone: step ? 'gold' : 'sand', hi: away }; });
      const lines = step ? ['fires at t₀ − ln(1 − θ/s), t₀ when the stage before it fires', 'θ = 0.5; the object-value cell θ = 1.2']
        : [`after ${p.trials} pairings: w = ${num(c.w, 2)}, z = ${num(c.z, 2)}`, 'each stage charges x = s (1 − e^(−t)) once the stage before it fires', 'window: object · hearth: value · table: object-value · door: action'];
      return { lines, bars, max: step ? Math.max(...c.stages.map((s) => s.t ?? 0)) : 2, caption: ours, cue: step ? (away ? 'which stage fires first?' : 'firing times after the bell') : 'what each stage is driven toward' };
    },
    answer(p, a) { const s = cogemChain({ trials: p.trials }).stages.find((x) => x.id === a?.stage); if (!s) return null; return a.what === 't' ? s.t : a.what === 's' ? s.s : null; },
    order(p, a, values) {
      if (a?.what !== 'fires') return null;
      const st = cogemChain({ trials: p.trials }).stages; if (st.some((s) => s.t === null)) return null;
      return [...st].sort((x, y) => x.t - y.t).map((s) => s.id).filter((id) => values.includes(id));
    },
  },
  attend: {
    check: (p) => (isNum(p.c, 0.5, 10) && isNum(p.w, 0.1, 2) ? [] : ['an attend plate has an incentive gain c in [0.5, 10] and a reinforcer weight w in [0.1, 2]']),
    steps: () => 1,
    view(p, step) {
      const e = blockingEquilibrium(step ? { c: p.c, w: p.w } : { c: 0, w: p.w });
      const bars = [{ id: 'x1', label: { en: 'valued cue', ru: 'ценный знак' }, value: e.x1, shown: num(e.x1), tone: 'gold' }, { id: 'x2', label: { en: 'new cue', ru: 'новый знак' }, value: e.x2, shown: num(e.x2), tone: 'sand' }];
      const lines = ['dx_i/dt = −x_i + (1 − x_i)(1 + c_i d) − x_i Σ_{k≠i}(1 + c_k d)', step ? `dd/dt = −d + w x_1, c = ${p.c}, w = ${p.w}: at rest x_2 = 1/(3 + c w x_1)` : 'no feedback yet: c = 0'];
      return { lines, bars, max: 1, caption: ours, cue: step ? 'feedback amplifies the valued cue' : 'equal shares without feedback' };
    },
    answer(p, a) { const e = blockingEquilibrium(a?.feedback ? { c: p.c, w: p.w } : { c: 0, w: p.w }); return a?.what === 'x' && (a.i === 1 || a.i === 2) ? (a.i === 1 ? e.x1 : e.x2) : null; },
  },
  feeling: {
    check: (p) => (Number.isInteger(p.trials) && p.trials >= 1 && p.trials <= 20 ? [] : ['a feeling plate has 1 to 20 pairings']),
    steps: () => 2,
    view(p, step) {
      const f0 = feeling({ trials: p.trials });
      let bars; const lines = ['value v = D w o · object-value = 1 + z v · o = 1 + a [ov − θ]⁺', ...(step ? ['hungry, loop intact · hungry, feedback cut · sated, D = 0.2'] : [])];
      if (step === 0) { bars = [{ id: 'w', label: { en: 'reinforcer w', ru: 'подкрепитель w' }, value: f0.w, shown: num(f0.w), tone: 'gold' }, { id: 'z', label: { en: 'incentive z', ru: 'побуждение z' }, value: f0.z, shown: num(f0.z), tone: 'gold' }]; lines.push('a = 0.5, θ = 1.2; a cut feedback leaves o = 1'); }
      else {
        const key = step === 1 ? 'ov' : 'object';
        bars = FEEL.map((c) => { const f = feeling({ trials: p.trials, ...c.args }); return { id: `${key}-${c.id}`, label: c.label, value: f[key], shown: num(f[key]), tone: step === 1 ? (f.active ? 'gold' : 'sand') : (f.resonates ? 'gold' : 'mercury') }; });
        lines.push(step === 1 ? 'the orbitofrontal cell is active at θ' : 'at rest, with the loop closed: o = (1 + a (1 − θ))/(1 − a z D w)');
      }
      return { lines, bars, max: step === 0 ? 1 : 2.6, ceiling: step === 1 ? { value: f0.theta, label: { en: `θ = ${f0.theta}`, ru: `θ = ${f0.theta}` } } : null, caption: ours, cue: ['what pairing taught', 'the orbitofrontal cell in three cases', 'the object category: amplified only in resonance'][step] };
    },
    answer(p, a) { const c = FEEL.find((x) => x.id === a?.case); if (!c || !['object', 'value', 'ov'].includes(a.what)) return null; return feeling({ trials: p.trials, ...c.args })[a.what]; },
    test: (p, a, v) => a?.what === 'resonates' && FEEL.some((c) => c.id === v) && feeling({ trials: p.trials, ...FEEL.find((c) => c.id === v).args }).resonates && unique(FEEL, (c) => feeling({ trials: p.trials, ...c.args }).resonates),
  },
  recon: {
    check: (p) => (isNum(p.window, 1, 12) && Number.isInteger(p.cycles) && p.cycles >= 1 && p.cycles <= 12 ? [] : ['a recon plate has a window of 1 to 12 hours and 1 to 12 read-in cycles']),
    steps: () => 1,
    view(p, step) {
      const bars = RECON.map((g) => { const r = reconsolidate({ ...g.args, window: p.window, cycles: p.cycles }); const v = step ? r.after[0] : r.before[0]; return { id: `${g.id}${step}`, label: g.label, value: v, shown: num(v), tone: step && r.open ? 'ice' : 'water' }; });
      const lines = [`recall opens the trace for ${p.window} h · a blocker of read-in in that window: w → (1 − η) w each cycle`, ...(step ? [`η = 0.5, ${p.cycles} read-in cycles`] : ['the fear trace before']), 'recall: blocker just after recall · none: blocker, no recall · late: blocker 6 h after recall'];
      return { lines, bars, max: 1, caption: ours, cue: step ? 'the trace after the blocker' : 'one fear trace, three groups' };
    },
    answer(p, a) { const g = RECON.find((x) => x.id === a?.group); return a?.what === 'after' && g ? reconsolidate({ ...g.args, window: p.window, cycles: p.cycles }).after[0] : null; },
    test: (p, a, v) => { if (a?.what !== 'lost') return false; const lost = (g) => reconsolidate({ ...g.args, window: p.window, cycles: p.cycles }).after[0] < 0.5; const g = RECON.find((x) => x.id === v); return Boolean(g) && lost(g) && unique(RECON, lost); },
  },
  lesion: {
    check: () => [],
    steps: () => 1,
    view(p, step, hide) {
      let bars; const lines = ['performance = (1 − cells)^needs (1 − fibres)^needs'];
      if (step === 0) { bars = Object.keys(METHOD).filter((m) => m !== 'none').flatMap((m, j) => [{ id: `c-${m}`, label: { en: 'cells', ru: 'клетки' }, value: LESIONS[m].cells, shown: num(LESIONS[m].cells, 1), tone: 'sand', sep: j > 0 }, { id: `f-${m}`, label: { en: 'fibres', ru: 'волокна' }, value: LESIONS[m].fibres, shown: num(LESIONS[m].fibres, 1), tone: 'water' }]); lines.push('left pair: toxin (an excitotoxic lesion) · right pair: aspiration'); }
      else {
        bars = Object.keys(TASK).flatMap((t, j) => Object.keys(METHOD).filter((m) => m !== 'none').map((m, k) => { const v = lesionMap(t, m); const away = hide?.what === 'spared' && m === hide.method; return { id: `${t}-${m}`, label: METHOD[m], value: away ? NaN : v, shown: away ? '?' : num(v, 1), tone: 'gold', sep: j > 0 && k === 0, hi: away }; }));
        lines.push('left: devaluation (needs the cells) · right: reversal (needs fibres passing by) · suction: aspiration');
      }
      return { lines, bars, max: 1, caption: { en: 'Our toy lesion map; every performance computed.', ru: 'Наша игрушечная карта повреждений; каждый результат посчитан.' }, cue: step ? 'what each task keeps' : 'what each method removes' };
    },
    answer: (p, a) => (a?.what === 'perf' && Object.hasOwn(TASK, a.task) && Object.hasOwn(METHOD, a.method) ? lesionMap(a.task, a.method) : null),
    test: (p, a, v) => a?.what === 'spared' && Object.hasOwn(METHOD, a.method) && Object.hasOwn(TASK, v) && lesionMap(v, a.method) >= 0.9 && unique(Object.keys(TASK), (t) => lesionMap(t, a.method) >= 0.9),
  },
  wells: {
    check: (p) => (Array.isArray(p.schedules) && p.schedules.length >= 2 && p.schedules.length <= 3 && p.schedules.every((s) => isNums(s, 0.01, 0.99, 2, 2) && s[0] > s[1]) ? [] : ['a wells plate has 2 or 3 schedules, each a better and a worse reward probability']),
    steps: () => 1,
    view(p, step) {
      const name = (s) => ({ en: `${s[0]} vs ${s[1]}`, ru: `${s[0]} против ${s[1]}` });
      const bars = step === 0
        ? p.schedules.flatMap((s, j) => s.map((q, k) => ({ id: `p${j}${k}`, label: { en: `${SET[j].en}${k + 1}`, ru: `${SET[j].ru}${k + 1}` }, value: q, shown: num(q, 1), tone: 'water', sep: j > 0 && k === 0 })))
        : p.schedules.map((s, j) => { const n = historyNeeded(s[0], s[1]); return { id: `n${j}`, label: { en: `set ${SET[j].en}`, ru: `набор ${SET[j].ru}` }, value: n, shown: num(n, 2), tone: 'gold' }; });
      const lines = [`reward probabilities: ${p.schedules.map((s, j) => `set ${SET[j].en} ${name(s).en}`).join(' · ')}`, ...(step ? ['samples needed: n = p(1 − p)/(p − q)²'] : [])];
      return { lines, bars, max: step ? Math.max(...p.schedules.map((s) => historyNeeded(s[0], s[1]))) : 1, caption: ours, cue: step ? 'history each schedule needs' : 'two schedules of wells' };
    },
    answer: (p, a) => { const i = at(p.schedules, a?.i); return a?.what === 'needed' && i !== null ? historyNeeded(...p.schedules[i]) : null; },
    test: (p, a, v) => { const i = at(p.schedules, v); const ns = p.schedules.map((s) => historyNeeded(s[0], s[1])); return a?.what === 'hardest' && i !== null && unique(ns, (n) => n === Math.max(...ns)) && ns[i] === Math.max(...ns); },
  },
};
const model = (p) => MODELS[p?.model] ?? null;
const keyOf = (p, a) => { if (!a) return null; try { const v = model(p).answer(p, a); return typeof v === 'number' ? v : null; } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'cogem',
  check: (p) => (model(p) ? model(p).check(p) : ['a cogem plate\'s model is "loop", "unblock", "polyvalent", "satiation", "dopamine", "trace", "chain", "attend", "feeling", "recon", "lesion" or "wells"']),
  steps: (p) => model(p).steps(p),
  // models that read `hide` (dopamine, chain, lesion) keep more than the asked column off the plate; the rest ignore it
  view: (p, { step, hide }) => { const v = model(p).view(p, step, hide); return { ...v, bars: masked(v.bars, keyOf(p, hide)) }; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  order: (p, a, values) => model(p).order?.(p, a, values) ?? null,
  extra: (p) => (p.model === 'unblock' ? [unblocking({ I: p.I, J: p.J, dJ: p.dJ, A: 1, B: 1 }).reliefIf] : []),
});
