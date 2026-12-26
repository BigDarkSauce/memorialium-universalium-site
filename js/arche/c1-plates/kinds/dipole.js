/**
 * Plate kind "dipole" (cmrb lesson u4): the gated dipole, computed by js/core/cmrb/dipole.js. Two opponent channels share
 * a tonic arousal I; the ON channel also gets the phasic input J. Each channel's signal passes its own habituative
 * transmitter (dy/dt = A(B − y) − S y) and the channels compete. Drawn as twin cisterns in js/lesson3/kinds/dipole.js.
 *
 * model "steady": { I, J, A, B }   step 0 the inputs S1 = I + J and S2 = I; 1 the transmitters y1 < y2; 2 the gated signals
 *   T1, T2; 3 the net ON = T1 − T2; 4 J switched off: OFF rebound = I (y2 − y1), then decaying as e^(−(A + I) t)
 *   asks (value): { what: 'on' } · { what: 'rebound' } · { what: 'y', i } · { what: 'T', i } · { what: 'ratio' } (OFF/ON)
 *                 · { what: 'later', t } (the rebound t time units after J goes off)
 * model "inverted-u": { A, B, G, J, levels: [I] }   a threshold Γ = G inside each channel, f(w) = [w − Γ]⁺; the steady ON
 *   response to J at each arousal level I.   asks (value): { what: 'on', i } · (pick) { what: 'best' }: the level with the
 *   largest response (option values: the levels)
 */
import * as D from '../../../core/cmrb/dipole.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';

const ours = { en: 'Our toy parameters; every level computed from the dipole’s equations.', ru: 'Параметры наши; каждый уровень посчитан по уравнениям диполя.' };

const MODELS = {
  steady: {
    check: (p) => (isNum(p.I, 0, 100) && pos(p.J) && pos(p.A) && pos(p.B) ? [] : ['a steady dipole has I ≥ 0, J, A, B > 0']),
    steps: () => 4,
    view(p, step, hide) {
      const d = D.steady(p); const later = D.offsetRebound(1, p);
      const two = (a, b, ids, names, tone) => [{ id: ids[0], label: names[0], value: a, shown: num(a), tone }, { id: ids[1], label: names[1], value: b, shown: num(b), tone }];
      const ON = { en: 'ON', ru: 'ВКЛ' }; const OFF = { en: 'OFF', ru: 'ВЫКЛ' };
      const ch = (w, k) => ({ en: `${w.en} ${k === 0 ? 'ON' : 'OFF'}`, ru: `${w.ru} ${k === 0 ? 'ВКЛ' : 'ВЫКЛ'}` });
      const lines = ['S1 = I + J,  S2 = I'];
      let bars;
      if (step === 0) bars = two(p.I + p.J, p.I, ['s1', 's2'], [ch({ en: 'input', ru: 'вход' }, 0), ch({ en: 'input', ru: 'вход' }, 1)], 'sand');
      else if (step === 1) { lines.push('y_k = AB/(A + S_k)'); bars = two(d.y1, d.y2, ['y1', 'y2'], [ch({ en: 'store', ru: 'запас' }, 0), ch({ en: 'store', ru: 'запас' }, 1)], 'water'); }
      else if (step === 2) { lines.push('T_k = S_k y_k'); bars = two(d.T1, d.T2, ['T1', 'T2'], [ch({ en: 'gated', ru: 'сигнал' }, 0), ch({ en: 'gated', ru: 'сигнал' }, 1)], 'gold'); }
      else if (step === 3) { lines.push('ON = T1 − T2 = A²BJ/((A + I)(A + I + J))'); bars = [{ id: 'on', label: ON, value: d.on, shown: num(d.on), tone: 'gold' }, { id: 'off0', label: OFF, value: 0, shown: num(0), tone: 'ice' }]; }
      else { lines.push('J off: OFF = I (y2 − y1),  decays as e^(−(A + I) t)'); bars = [{ id: 'on0', label: ON, value: 0, shown: num(0), tone: 'gold' }, { id: 'reb', label: OFF, value: d.rebound, shown: num(d.rebound), tone: 'ice' }, { id: 'later', label: { en: 'OFF, t = 1', ru: 'ВЫКЛ, t = 1' }, value: hide?.what === 'rebound' ? NaN : later, shown: hide?.what === 'rebound' ? '?' : num(later), tone: 'ice', sep: true }]; }
      return { lines, bars, max: step === 0 ? p.I + p.J : step >= 3 ? d.on * 1.25 : p.B, caption: ours, cue: ['inputs: tonic and phasic', 'the busier store drains', 'gated signals', 'net ON', 'J off: the rebound'][step] };
    },
    answer(p, a) {
      const d = D.steady(p); const i = Number.isInteger(a?.i) && (a.i === 1 || a.i === 2) ? a.i : null;
      if (a?.what === 'on') return d.on;
      if (a?.what === 'rebound') return d.rebound;
      if (a?.what === 'ratio') return d.ratio;
      if (a?.what === 'y' && i) return i === 1 ? d.y1 : d.y2;
      if (a?.what === 'T' && i) return i === 1 ? d.T1 : d.T2;
      if (a?.what === 'later' && isNum(a.t, 0, 100)) return D.offsetRebound(a.t, p);
      return null;
    },
    bar: (p, a) => ({ on: 'on', rebound: 'reb', later: 'later' }[a?.what] ?? (a?.what === 'y' || a?.what === 'T' ? `${a.what}${a.i}` : null)),
  },
  'inverted-u': {
    check: (p) => (pos(p.A) && pos(p.B) && isNum(p.G, 0, 10) && pos(p.J) && isNums(p.levels, 0, 100, 2, 6) ? [] : ['an Inverted U plate has A, B, J > 0, a threshold G and 2 to 6 arousal levels']),
    steps: () => 1,
    view(p, step) {
      const on = p.levels.map((I) => D.invertedU(p, I));
      const bars = p.levels.map((I, i) => ({ id: `on${i}`, label: { en: `I = ${I}`, ru: `I = ${I}` }, value: step ? on[i] : I, shown: step ? num(on[i]) : num(I, 2), tone: step ? 'gold' : 'sand' }));
      return { lines: ['f(w) = [w − Γ]⁺ in each channel, before its gate', ...(step ? [`ON = A²B[f(I + J) − f(I)] / ((A + f(I))(A + f(I + J))),  Γ = ${p.G}, J = ${p.J}`] : [])], bars, max: step ? Math.max(...on) : Math.max(...p.levels), caption: ours, cue: step ? 'response to the same J' : 'arousal levels' };
    },
    answer: (p, a) => (a?.what === 'on' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.levels.length ? D.invertedU(p, p.levels[a.i - 1]) : null),
    test: (p, a, v) => a?.what === 'best' && p.levels.includes(v) && p.levels.every((I) => I === v || D.invertedU(p, v) > D.invertedU(p, I)),
    bar: (p, a) => (a?.what === 'on' ? `on${a.i - 1}` : null),
  },
};
/**
 * Added for the extended lesson u18 (models are only added here, never changed):
 * model "excitability" (dipole.js invertedUThreshold, invertedUSlope): { A, B, G, levels: [I] }   f(w) = [w − Γ]⁺, Γ = G. Step 0
 *   the smallest phasic input that gets any response at each arousal level, J* = [Γ − I]⁺; 1 the gain just above it,
 *   A²B/(A + f(I))². Under-aroused: a high threshold, then full gain; over-aroused: no threshold, little gain.
 *   asks (value): { what: 'threshold', i } · { what: 'slope', i }
 */
Object.assign(MODELS, {
  excitability: {
    check: (p) => (pos(p.A) && pos(p.B) && isNum(p.G, 0, 10) && isNums(p.levels, 0, 100, 2, 5) ? [] : ['an excitability plate has A, B > 0, a threshold G and 2 to 5 arousal levels']),
    steps: () => 1,
    view(p, step) {
      const bars = p.levels.map((I, i) => { const v = step ? D.invertedUSlope(p, I) : D.invertedUThreshold(p, I); return { id: `${step ? 's' : 't'}${i}`, label: { en: `I = ${I}`, ru: `I = ${I}` }, value: v, shown: num(v), tone: step ? 'gold' : 'sand' }; });
      return { lines: [`f(w) = [w − Γ]⁺ in each channel, Γ = ${p.G}; arousal I = ${p.levels.join(', ')}`, step ? 'gain just above threshold: A²B/(A + f(I))²' : 'smallest phasic input that gets a response: J* = [Γ − I]⁺'], bars, max: Math.max(1, ...bars.map((b) => b.value)), caption: ours, cue: step ? 'how sharply each level answers' : 'how much it takes to answer at all' };
    },
    answer(p, a) {
      if (!(Number.isInteger(a?.i) && a.i >= 1 && a.i <= p.levels.length)) return null;
      return a.what === 'threshold' ? D.invertedUThreshold(p, p.levels[a.i - 1]) : a.what === 'slope' ? D.invertedUSlope(p, p.levels[a.i - 1]) : null;
    },
    bar: (p, a) => ({ threshold: `t${a?.i - 1}`, slope: `s${a?.i - 1}` }[a?.what] ?? null),
  },
});
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'dipole',
  check: (p) => (model(p) ? model(p).check(p) : ['a dipole plate\'s model is "steady" or "inverted-u"']),
  steps: (p) => model(p).steps(p),
  // While the rebound is asked, its later, decayed value is hidden too (it would give the rebound away).
  view: (p, { step, hide }) => model(p).view(p, step, hide),
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
  extra: (p) => (p.model === 'steady' ? [D.steady(p).ratio, p.A + p.I] : []),
});
