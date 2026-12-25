/**
 * Grammar proof scenes for belief: B3 evidence map and A12 derivation (docs/research/41).
 * Argument relations never move (relations.js motionOf); a learner's change shows as recomputed pictures.
 */
import { lineFault } from '../../arche/a12-derivation/model.js';
import { balance, sequence, lawOfCosines } from '../_core/instruments.js';
import { quotedScale, ratioBars, scatter } from '../_core/instruments-data.js';
import { inferenceBar } from '../_core/connect.js';
import { port } from './compose.js';

const L = (o, lang) => o?.[lang] ?? o?.en ?? '';
const P = (en, ru) => ({ en, ru });

/** Where in the paper the claim's quote stands: a page of lines with the quoted line inked. Model data. */
export function sourceSpot(block, last) {
  const at = Math.min(1, Math.max(0, block / last));
  const lines = 7; const hit = Math.min(lines - 1, Math.round(at * (lines - 1)));
  const objects = [{ id: 'page', kind: 'path', d: 'M 0 0 L 22 0 L 22 26 L 0 26 Z', ink: 'rule', fill: 'paper', width: 0.8 }];
  for (let i = 0; i < lines; i += 1) objects.push({ id: `ln${i}`, kind: 'path', d: `M 3 ${3 + i * 3.4} L 19 ${3 + i * 3.4}`, ink: i === hit ? 'accent' : 'rule-soft', width: i === hit ? 2 : 1 });
  const part = at < 0.34 ? P('early', 'в начале') : at < 0.67 ? P('in the middle', 'в середине') : P('late', 'ближе к концу');
  return { source: 'model', instrument: 'sourceSpot', binds: [{ name: `block:${block}`, from: 'quote' }], w: 22, h: 26, objects, provenance: 'stated by the source (quote location)', says: P(`quoted ${part.en} in the paper (block ${block})`, `цитата ${part.ru} статьи (блок ${block})`) };
}

/** How a finding was found: a simulated spread, an algebraic identity or one worked case. Model data. */
function methodGlyph(design) {
  const o = [];
  if (design === 'simulation') {
    const ys = [8, 5, 10, 6, 9, 4, 7, 11, 6, 8];
    ys.forEach((y, i) => o.push({ id: `d${i}`, kind: 'dot', x: 3 + i * 3.2, y, r: 1.3, ink: 'ink-2' }));
    o.push({ id: 'line', kind: 'path', d: 'M 0 7.5 L 34 7.5', ink: 'ink', width: 1 });
  } else if (design === 'example') o.push({ id: 'one', kind: 'dot', x: 17, y: 7, r: 3, ink: 'ink' });
  else o.push({ id: 'eq', kind: 'path', d: 'M 6 5 L 28 5 M 6 10 L 28 10', ink: 'ink', width: 1.6 }, { id: 'tri', kind: 'path', d: 'M 6 13 L 28 13', ink: 'ink-3', width: 1, dash: '2 2' });
  const says = { simulation: P('found by simulation (no number quoted)', 'найдено моделированием (без числа в цитате)'), example: P('found in one worked case', 'найдено на одном примере'), analytic: P('shown by algebra', 'показано алгеброй') }[design] ?? P('method not named', 'метод не назван');
  return { source: 'model', instrument: `method:${design}`, binds: [{ name: `method:${design}`, from: 'model' }], w: 34, h: 14, objects: o, provenance: 'the method the lesson records', says };
}

// ---------------------------------------------------------------------------------------------------- B3
const W = 150; const H = 96;
/** Toulmin order: what is claimed on top (the lesson's proposal, focal), what holds it up below it, what holds that
 *  up lower still. Qualifiers sit beside the finding they narrow; the two procedure steps hang below what they need,
 *  as context. Every support climbs into the underside of what it holds up, and a fan keeps x order. */
const B3_AT = Object.freeze({
  'k.proposal': [300, 8, 240, 140], 'k.power': [8, 190], 'k.basic': [176, 190], 'k.example': [345, 190], 'k.same': [600, 190],
  'k.none': [176, 344], 'k.lmcm': [345, 344], 'k.sphere': [514, 344], 'k.liberal': [682, 344],
  'k.test': [404, 504, 128, 96], 'k.rule': [548, 504, 128, 96], 'k.welch': [692, 504, 140, 96],
});
/** A finding with a quoted number is drawn on a scale; the numbers are those of its result's quote. */
const QUOTED = Object.freeze({
  'k.sphere': { result: 'r.sphere', lo: 86, hi: 97, marks: [94], target: 95 },
  'k.liberal': { result: 'r.liberal', lo: 86, hi: 97, marks: [90], target: 95 },
  'k.welch': { result: 'r.welch', lo: 86, hi: 97, marks: [95.0, 95.7], target: 95 },
  'k.example': { result: 'r.example', lo: 10, hi: 12, marks: [], span: [10.24, 11.76], target: null },
});
const numbersIn = (text) => (String(text).match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

function quotedPicture(q, m) {
  const r = m.results.find((x) => x.id === q.result);
  const vals = [...q.marks, ...(q.span ?? []), ...(q.target === null ? [] : [q.target])];
  const binds = vals.map((v) => ({ name: `${r.id}:${v}`, from: 'quote', cites: [`block ${r.quote.block}`] }));
  return quotedScale({ lo: q.lo, hi: q.hi, marks: q.marks, span: q.span ?? null, target: q.target, binds, says: r.text });
}

export const b3 = {
  id: 'b3', file: 's7-b3-tqmp.lesson.json',
  title: P('B3 · Evidence map', 'B3 · Карта доводов'),
  before: { src: '../docs/rebuild/slices/S7/b3/1440-en-light-all.png', caption: P('Today: cards in columns; support and qualification look alike.', 'Сейчас: карточки в столбцах; поддержка и уточнение выглядят одинаково.') },
  initial: () => ({ off: [] }),
  controls: (s) => [{ id: 'reset', label: P('Restore every claim', 'Вернуть все утверждения'), pressed: false, disabled: !s.off.length, runs: false }],
  act: (s, c) => (c === 'reset' ? { off: [] } : s),
  pick: (s, id) => (Object.hasOwn(B3_AT, id) && id !== 'k.proposal' ? { off: s.off.includes(id) ? s.off.filter((x) => x !== id) : [...s.off, id] } : s),
  hint: P('Press a claim to withdraw it: the balance of what it held up is recomputed. Belief relations never move.', 'Нажмите на утверждение, чтобы снять его: весы того, что оно держало, пересчитаются. Связи доводов не движутся.'),
  build(lesson, s, lang) {
    const m = lesson.model;
    const last = Math.max(...m.claims.map((c) => c.quote?.block ?? 0));
    const live = m.relations.filter((r) => !s.off.includes(r.from));
    const box = (id) => { const [x, y, w = W, h = H] = B3_AT[id]; return { x, y, w, h }; };
    const steps = ['k.test', 'k.rule'];
    const nodes = m.claims.map((c) => {
      const into = live.filter((r) => r.to === c.id && r.type !== 'depends-on');
      const n = (t) => into.filter((r) => r.type === t).length;
      const method = m.methods.find((x) => x.id === c.method);
      let picture;
      if (into.length) picture = balance({ supports: n('supports'), qualifies: n('qualifies'), name: `${c.id}:relations` });
      else if (QUOTED[c.id]) picture = quotedPicture(QUOTED[c.id], m);
      else if (steps.includes(c.id)) picture = sequence({ at: steps.indexOf(c.id), of: steps.length, name: 'steps' });
      else if (method) picture = methodGlyph(method.design);
      else picture = sourceSpot(c.quote.block, last);
      const family = c.kind === 'finding' ? 'evidence' : 'claim';
      const tier = c.id === 'k.proposal' ? 'focal' : steps.includes(c.id) || s.off.includes(c.id) ? 'context' : 'main';
      return { id: c.id, family, box: box(c.id), label: L(c.short, lang), picture, tier, size: tier === 'focal' ? 16 : 13 };
    });
    const fanIn = (to, from) => { const ins = live.filter((r) => r.to === to).map((r) => r.from).sort((a, b) => box(a).x - box(b).x); return ins.length < 2 ? 0.5 : 0.15 + (0.7 * ins.indexOf(from)) / (ins.length - 1); };
    const edges = live.map((r) => {
      const a = box(r.from); const b = box(r.to);
      const end = port(b, 'bottom', fanIn(r.to, r.from));
      const start = port(a, 'top');
      // An order relation runs octilinear: straight up, then one 45° slant into what it needs.
      const pts = r.type === 'depends-on' && Math.abs(start[0] - end[0]) > 1
        ? [start, [start[0], end[1] + Math.abs(start[0] - end[0])], end]
        : [start, end];
      return { id: r.id, type: r.type, from: r.from, to: r.to, provenance: r.quote ? 'stated' : 'synthesis', points: pts };
    });
    const extras = s.off.map((id) => ({ id: `off.${id}`, kind: 'text', x: box(id).x + box(id).w - 4, y: box(id).y - 6, text: lang === 'ru' ? 'снято' : 'withdrawn', size: 13, anchor: 'end', ink: 'accent-ink', role: 'note' }));
    const quote = new Set(m.results.flatMap((r) => numbersIn(r.quote?.text).map((v) => `${r.id}:${v}`)));
    // The 95 of a "95% interval" is the nominal level the result itself names.
    for (const r of m.results) if (/95%/.test(r.text.en)) quote.add(`${r.id}:95`);
    for (const c of m.claims) if (c.quote) quote.add(`block:${c.quote.block}`);
    return {
      id: 'gp-b3', size: { w: 840, h: 610 }, nodes, edges, extras, runs: [], dim: s.off,
      allowed: { model: new Set([...m.claims.map((c) => `${c.id}:relations`), 'steps', ...m.methods.map((x) => `method:${x.design}`)]), quote },
      focusWhy: P('The proposal is drawn largest: the lesson records it as the paper’s proposal; everything else is drawn as what holds it up or narrows it.', 'Предложение крупнее всего: урок записывает его как предложение статьи; остальное нарисовано как то, что его держит или уточняет.'),
    };
  },
};

// ---------------------------------------------------------------------------------------------------- A12
/** Natural deduction: premises stand on a bar, the line they license stands under it, the rule is named at the
 *  bar's end. The derivation reads downwards, so a conclusion is always below everything it rests on. The last
 *  line (the interval the lesson computes) is focal. Each line's label is its formula; its picture is what the
 *  formula says about sizes, computed from the lesson's example values. */
const A12_ROWS = Object.freeze({
  p1: [8, 12, 268], p2: [292, 12, 168], p3: [476, 12, 190],
  s1: [180, 134, 300], s2: [220, 256, 220], s3: [110, 378, 270], p4: [410, 378, 300],
  s4: [230, 500, 360, 104],
});
const KIND_WORD = { premise: P('premise', 'посылка'), definition: P('definition', 'определение'), estimator: P('estimate', 'оценка'), step: P('step', 'шаг') };
const RULE_WORD = { substitute: P('substitute', 'подстановка'), factor: P('factor', 'вынести'), 'sqrt-both': P('root of both sides', 'корень из обеих частей'), estimate: P('estimate', 'оценить') };

function a12Picture(id, v, broken) {
  const rho = v.r; const cites = ['model.example.values.r'];
  const binds = [{ name: 'r', from: 'model', cites }];
  const k = broken ? 1 + rho : 1 - rho;
  switch (id) {
    case 'p1': return lawOfCosines({ rho, slip: broken, cites, from: 'model' });
    case 'p2': return ratioBars({ bars: [{ v: 1, ink: 'a', label: 'σ₁' }, { v: 1, ink: 'b', label: 'σ₂' }], binds, says: P('σ₁ and σ₂ drawn equal', 'σ₁ и σ₂ равны') });
    case 'p3': return scatter({ rho, binds, says: P(`a cloud with correlation ρ = ${rho}`, `облако с корреляцией ρ = ${rho}`) });
    case 's1': return ratioBars({ bars: [{ v: 2, ink: 'a', label: '2σ²' }, { v: 2 * rho, ink: 'b', label: '2ρσ²' }, { v: 2 - 2 * rho, ink: 'accent', label: 'σ_D²' }], binds, says: P('σ² + σ², minus 2ρσ², leaves a sliver', 'σ² + σ² минус 2ρσ² оставляет полоску') });
    case 's2': return ratioBars({ max: 4, bars: [{ v: 2, ink: 'a', label: '2σ²' }, { v: k, ink: 'b', label: broken ? '1 + ρ' : '1 − ρ' }, { v: 2 * k, ink: 'accent', label: 'σ_D²' }], binds, says: broken ? P('with the slipped sign σ_D² comes out near 4σ²', 'с ошибкой знака σ_D² выходит около 4σ²') : P('2σ² times (1 − ρ): small', '2σ² на (1 − ρ): мало') });
    case 's3': return ratioBars({ max: 2, bars: [{ v: Math.SQRT2, ink: 'a', label: '√2' }, { v: Math.sqrt(k), ink: 'b', label: broken ? '√(1 + ρ)' : '√(1 − ρ)' }, { v: Math.SQRT2 * Math.sqrt(k), ink: 'accent', label: 'σ_D' }], binds, says: P('√2, √(1 − ρ) and their product σ_D, in units of σ', '√2, √(1 − ρ) и их произведение σ_D в единицах σ') });
    case 'p4': return quotedScale({ lo: 0, hi: 1, marks: [rho], target: null, binds, says: P(`r = ${rho} stands in for ρ`, `r = ${rho} вместо ρ`) });
    default: return ratioBars({ bars: [{ v: v.S1, ink: 'a', label: `S = ${v.S1}` }, { v: Math.SQRT2 * v.S1 * Math.sqrt(k), ink: 'accent', label: `S_D = ${(Math.SQRT2 * v.S1 * Math.sqrt(k)).toFixed(2)}` }], binds: [...binds, { name: 'S1', from: 'model', cites: ['model.example.values.S1'] }], says: P('S_pool against the S_D it gives', 'S_pool против получающегося S_D') });
  }
}

export const a12 = {
  id: 'a12', file: 's7-a12-cousineau.lesson.json',
  title: P('A12 · Derivation', 'A12 · Вывод'),
  before: { src: '../docs/rebuild/slices/S7/a12/s7-a12-cousineau-1440-en-light-graph-full.png', caption: P('Today: a column of equations joined by plain arrows.', 'Сейчас: столбец уравнений, соединённых простыми стрелками.') },
  initial: () => ({ broken: false, checked: false }),
  controls: (s) => [
    { id: 'check', label: P('Check every step', 'Проверить каждый шаг'), pressed: s.checked },
    { id: 'break', label: P('Slip a sign in “factor”', 'Ошибиться в знаке при «вынести»'), pressed: s.broken },
  ],
  act: (s, c) => (c === 'check' ? { ...s, checked: true } : c === 'break' ? { ...s, broken: !s.broken, checked: true } : s),
  hint: P('Check the steps: the model re-derives each line from the lines above its bar. Slip a sign and see where the proof stops holding.', 'Проверьте шаги: модель заново выводит каждую строку из строк над чертой. Ошибитесь в знаке — и увидите, где вывод перестаёт держаться.'),
  build(lesson, s, lang) {
    const lines = lesson.model.lines.map((l) => (s.broken && l.id === 's2' ? { ...l, rhs: '2*sigma^2*(1 + rho)', say: { en: 'σ_D² = 2σ²(1 + ρ)', ru: 'σ_D² = 2σ²(1 + ρ)' } } : l));
    const model = { ...lesson.model, lines };
    const vals = lesson.model.example.values;
    const shown = lines.filter((l) => Object.hasOwn(A12_ROWS, l.id));
    const claimOf = new Map(lesson.know.nodes.map((n) => [n.id, n]));
    const box = (id) => { const [x, y, w, h = 90] = A12_ROWS[id]; return { x, y, w, h }; };
    const verdicts = new Map(); const bad = new Set();
    for (const l of shown.filter((x) => x.kind === 'step')) {
      const fault = s.checked ? lineFault(model, l.id) : null;
      const rests = l.from.some((f) => bad.has(f));
      if (fault || rests) bad.add(l.id);
      verdicts.set(l.id, fault ? 'fail' : rests ? 'warn' : 'pass');
    }
    // The slip changes what the slipped line and every line resting on it say about sizes; the triangle (p1) shows
    // the side the slip claims.
    const slipped = (id) => s.broken && (id === 'p1' || ['s2', 's3', 's4'].includes(id));
    const nodes = shown.map((l) => {
      const page = claimOf.get(l.claim)?.anchor?.page;
      const kind = `${L(KIND_WORD[l.kind], lang)}${page ? (lang === 'ru' ? `, с. ${page}` : `, p. ${page}`) : ''}`;
      return {
        id: l.id, family: l.kind === 'step' ? 'derivation' : l.kind === 'definition' ? 'concept' : 'claim', box: box(l.id),
        label: L(l.say, lang), name: `${kind}: ${L(l.say, lang)}`, picture: a12Picture(l.id, vals, slipped(l.id)),
        tier: l.id === 's4' ? 'focal' : 'main', size: l.id === 's4' ? 16 : 13,
      };
    });
    const edges = []; const extras = []; const runs = []; let order = 0;
    for (const l of shown.filter((x) => x.kind === 'step')) {
      const b = box(l.id); const ps = l.from.map(box);
      const x0 = Math.min(b.x, ...ps.map((p) => p.x)); const x1 = Math.max(b.x + b.w, ...ps.map((p) => p.x + p.w));
      const barY = b.y - 14;
      const v = verdicts.get(l.id);
      extras.push(...inferenceBar({ id: `bar.${l.id}`, x: x0, y: barY, w: x1 - x0, rule: L(RULE_WORD[l.rule], lang), size: 16 }).map((o) => ({ ...o, stands: [`bar.${l.id}`], ...(o.kind === 'text' && v === 'fail' && s.checked ? { ink: 'b-ink' } : {}) })));
      for (const f of l.from) {
        const p = box(f); const id = `d.${l.id}.${f}`;
        // The premise drops onto the bar; when the model checks the step, ✓ or ✕ is stamped on its line, in proof order.
        edges.push({ id, type: 'math-depends', from: l.id, to: f, provenance: 'computed', verdict: v, points: [[p.x + p.w / 2, p.y + p.h], [p.x + p.w / 2, barY]] });
        if (s.checked) runs.push({ edge: id, at: order * 0.6, dur: 0.45 });
      }
      order += 1;
    }
    const say = s.checked ? (bad.size ? P(`${bad.size} line(s) no longer follow`, `строк, которые больше не следуют: ${bad.size}`) : P('every step follows by its rule', 'каждый шаг следует по своему правилу')) : null;
    return {
      id: 'gp-a12', size: { w: 840, h: 620 }, nodes, edges, extras, runs, note: say,
      allowed: { model: new Set(Object.keys(vals)), quote: new Set() },
      focusWhy: P('The last line is drawn largest: it is where the derivation ends.', 'Последняя строка крупнее всего: на ней кончается вывод.'),
    };
  },
};
