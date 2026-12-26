/**
 * Plate kind "conditioning" (cmrb lesson u4): what a learner of predictions learns, computed by js/core/cmrb/c04-learning.js.
 * The learner is OUR toy (each present cue's weight moves by rate·(outcome − prediction)); it reproduces the facts the
 * book states in words: irrelevant cues are not learned, a redundant cue is blocked, a surprise unblocks it. Drawn as
 * lanterns and weights in js/lesson3/kinds/conditioning.js.
 *
 * model "dining": { meals, empties, rate }   each meal comes with the bell in the wallpapered room; between meals the room
 *   stays empty `empties` times.   step 0 no learning yet; 1 after the first meal; 2 after every meal
 *   asks (value): { what: 'weight', cue: 'bell' | 'wallpaper' } (after every meal)
 * model "blocking": { first, seconds: [shock sizes], rate, n1, n2 }   phase one: buzzer and a shock of size `first`; phase two:
 *   buzzer and light together, shock of each size in `seconds`.   step 0 the buzzer after phase one; 1 the light's weight
 *   after phase two for each second shock (negative: the light predicts relief)
 *   asks (value): { what: 'light', i } · (pick) { what: 'relief' } / { what: 'blocked' }: the second shock (its index from
 *   1) after which the light predicts relief / stays unlearned (|weight| < 0.05)
 * model "drives": { channels: [{ name: { en, ru }, drive, cue }] }   step 0 drives and cues; 1 hierarchy: drives compete
 *   first; 2 heterarchy: drive and cue add, then compete.   asks (value): { what: 'score', order, i }
 *   (pick) { what: 'released', order }: the channel (index from 1) whose behaviour is released, or 0 for none
 */
import { surprise, dining, blocking, choose } from '../../../core/cmrb/c04-learning.js';
import { makeKind, num, isNum, isNums } from './cmrb-view.js';

const ours = { en: 'Our toy learner: weights move by rate × surprise. Computed.', ru: 'Наш игрушечный ученик: веса сдвигаются на темп × удивление. Посчитано.' };
const CUE = Object.freeze({ bell: { en: 'bell', ru: 'колокол' }, wallpaper: { en: 'wallpaper', ru: 'обои' }, buzzer: { en: 'buzzer', ru: 'зуммер' } });
const block = (p, s) => blocking({ first: p.first, second: s, rate: p.rate, n1: p.n1, n2: p.n2 });
const say = (v, lang) => v?.[lang] ?? v?.en ?? String(v);

const MODELS = {
  dining: {
    check: (p) => (Number.isInteger(p.meals) && p.meals >= 2 && p.meals <= 40 && Number.isInteger(p.empties) && p.empties >= 1 && p.empties <= 4 && isNum(p.rate, 0.01, 1) ? [] : ['a dining plate has 2 to 40 meals, 1 to 4 empty visits each and a rate in (0, 1]']),
    steps: () => 2,
    view(p, step) {
      const all = dining(p.meals, p.empties); const first = all.slice(0, 1 + p.empties);
      const w = step === 0 ? {} : surprise(step === 1 ? first : all, { rate: p.rate }).weights;
      const bars = ['bell', 'wallpaper'].map((c) => ({ id: c, label: CUE[c], value: w[c] ?? 0, shown: num(w[c] ?? 0), tone: c === 'bell' ? 'gold' : 'sand' }));
      return { lines: ['Δw = rate × (outcome − Σ w of the cues present)', `meals: ${step === 0 ? 0 : step === 1 ? 1 : p.meals}, rate ${p.rate}`], bars, max: 1, caption: ours, cue: ['before any meal', 'after the first meal', 'after every meal'][step] };
    },
    answer: (p, a) => (a?.what === 'weight' && (a.cue === 'bell' || a.cue === 'wallpaper') ? surprise(dining(p.meals, p.empties), { rate: p.rate }).weights[a.cue] ?? 0 : null),
    bar: (p, a) => (a?.what === 'weight' ? a.cue : null),
  },
  blocking: {
    check: (p) => (isNum(p.first, 0.1, 10) && isNums(p.seconds, 0, 10, 2, 4) && isNum(p.rate, 0.01, 1) && Number.isInteger(p.n1) && Number.isInteger(p.n2) && p.n1 >= 1 && p.n2 >= 1 && p.n1 <= 60 && p.n2 <= 60 ? [] : ['a blocking plate has a first shock, 2 to 4 second shocks, a rate and the trials of both phases']),
    steps: () => 1,
    view(p, step) {
      const one = block(p, p.first).afterPhaseOne;
      const bars = step === 0 ? [{ id: 'buzz', label: CUE.buzzer, value: one, shown: num(one), tone: 'gold' }]
        : p.seconds.map((s, i) => { const v = block(p, s).light; return { id: `l${i}`, label: { en: `light, shock ${s}`, ru: `свет, удар ${s}` }, value: v, shown: num(v), tone: v < 0 ? 'ice' : 'gold' }; });
      return { lines: [`phase one: buzzer → shock ${p.first}`, ...(step ? ['phase two: buzzer + light → shock of each size'] : [])], bars, max: Math.max(1, ...p.seconds.map((s) => block(p, s).light)), min: Math.min(0, ...p.seconds.map((s) => block(p, s).light)), caption: ours, cue: step ? 'what the light learned' : 'the buzzer predicts the shock' };
    },
    answer: (p, a) => (a?.what === 'light' && Number.isInteger(a.i) && a.i >= 1 && a.i <= p.seconds.length ? block(p, p.seconds[a.i - 1]).light : null),
    test(p, a, v) {
      if (!(Number.isInteger(v) && v >= 1 && v <= p.seconds.length)) return false;
      const ok = (s) => (a?.what === 'relief' ? block(p, s).light < -0.05 : a?.what === 'blocked' ? Math.abs(block(p, s).light) < 0.05 : false);
      return ok(p.seconds[v - 1]) && p.seconds.filter(ok).length === 1;
    },
    bar: (p, a) => (a?.what === 'light' ? `l${a.i - 1}` : null),
  },
  drives: {
    check: (p) => (Array.isArray(p.channels) && p.channels.length >= 2 && p.channels.length <= 3 && p.channels.every((c) => isNum(c.drive, 0, 10) && isNum(c.cue, 0, 10) && c.name?.en && c.name?.ru) ? [] : ['a drives plate has 2 or 3 channels, each with a name, a drive and a cue']),
    steps: () => 2,
    view(p, step, lang) {
      if (step === 0) return { lines: ['drive: inside the body · cue: in the world'], bars: p.channels.flatMap((c, i) => [{ id: `d${i}`, label: { en: `${c.name.en}: drive`, ru: `${c.name.ru}: влечение` }, value: c.drive, shown: num(c.drive, 1), tone: 'ember', sep: i > 0 }, { id: `c${i}`, label: { en: `${c.name.en}: cue`, ru: `${c.name.ru}: знак` }, value: c.cue, shown: num(c.cue, 1), tone: 'gold' }]), max: 1, caption: ours, cue: 'drives and cues' };
      const order = step === 1 ? 'hierarchy' : 'heterarchy'; const r = choose(p.channels.map((c) => ({ name: c.name.en, drive: c.drive, cue: c.cue })), { order });
      const rel = r.released ? say(p.channels.find((c) => c.name.en === r.released).name, lang) : lang === 'ru' ? 'ничего' : 'nothing';
      return { lines: [step === 1 ? 'hierarchy: the strongest drive wins first' : 'heterarchy: drive + cue, then they compete', `released: ${rel}`], bars: r.scores.map((v, i) => ({ id: `${order[2]}${i}`, label: p.channels[i].name, value: v, shown: num(v, 1), tone: 'gold' })), max: Math.max(1, ...r.scores), caption: ours, cue: order };
    },
    answer(p, a) {
      if (a?.what !== 'score' || !['hierarchy', 'heterarchy'].includes(a.order) || !(Number.isInteger(a.i) && a.i >= 1 && a.i <= p.channels.length)) return null;
      return choose(p.channels.map((c) => ({ name: c.name.en, drive: c.drive, cue: c.cue })), { order: a.order }).scores[a.i - 1];
    },
    test(p, a, v) {
      if (a?.what !== 'released' || !['hierarchy', 'heterarchy'].includes(a.order)) return false;
      const r = choose(p.channels.map((c) => ({ name: c.name.en, drive: c.drive, cue: c.cue })), { order: a.order });
      const want = r.released ? p.channels.findIndex((c) => c.name.en === r.released) + 1 : 0;
      return v === want;
    },
    bar: (p, a) => (a?.what === 'score' ? `${a.order[2]}${a.i - 1}` : null),
    hideLine: (a) => a?.what === 'released',
  },
};
const model = (p) => MODELS[p?.model] ?? null;

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'conditioning',
  check: (p) => (model(p) ? model(p).check(p) : [`a conditioning plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view(p, { step, lang, hide }) {
    const v = model(p).view(p, step, lang);
    if (hide && model(p).hideLine?.(hide)) return { ...v, lines: v.lines.map((l) => l.replace(/^(released|): .*$/, '$1: ?')), cueHidden: v.cue };
    return v;
  },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
});
