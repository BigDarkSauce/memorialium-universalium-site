/**
 * Grammar proof scenes for processes: B6 procedure (taking PPE off) and A6 Calvin cycle (docs/research/41).
 * Placement reasons sit beside the coordinates; pictures are the model's state after each node.
 */
import { torso, hands, battery, shuttle } from '../_core/instruments.js';
import { beads } from '../_core/node-pictures.js';
import { port } from './compose.js';
import { gateBadge, stackPictures, ringArc } from './scene-parts.js';

const L = (o, lang) => o?.[lang] ?? o?.en ?? '';
const P = (en, ru) => ({ en, ru });
const r2 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------------------------------------------- B6
/** The removals read like a line of text, the respirator question ends it, and its two answers start the second
 *  line (the eye's return). Each "Dirty hands? -> Hand hygiene" pair is a gate on the transition it guards (a
 *  badge), not two nodes: it changes nothing worn. The respirator branch is above the mask branch because the
 *  source lists it first. Gaps between removals are wide enough for a gate. */
const STEP = { w: 128, h: 128 };
const B6_AT = Object.freeze({
  'off.door': [8, 60], 'off.gloves': [184, 60], 'off.goggles': [360, 60], 'off.gown': [536, 60], 'off.resp': [708, 66, 124, 116],
  'off.leave': [8, 290], 'off.respirator': [184, 290], 'off.mask': [184, 452], 'off.final': [420, 370], 'off.end': [640, 384, 112, 100],
});
const GATES = Object.freeze({ 'off.h1': 'off.c1', 'off.h2': 'off.c2', 'off.h3': 'off.c3' });

function walk(steps, s) {
  const by = new Map(steps.map((x) => [x.id, x]));
  const path = []; let at = 'off.door';
  for (let i = 0; at && i < 40; i += 1) {
    const st = by.get(at); path.push(at);
    if (st.kind === 'decide') at = st.test.condition ? (s.respirator ? st.yes : st.no) : (s.dirty ? st.yes : st.no);
    else at = st.next;
  }
  return path;
}

export const b6 = {
  id: 'b6', file: 's7-b6-ppe.lesson.json',
  title: P('B6 · Procedure', 'B6 · Порядок действий'),
  before: { src: '../docs/rebuild/slices/S7/b6/1440-en-light-01-n1.png', caption: P('Today: a list of steps; the branches are read, not seen.', 'Сейчас: список шагов; ветвления читаются, а не видны.') },
  initial: () => ({ dirty: false, respirator: false, ran: false }),
  controls: (s) => [
    { id: 'walk', label: P('Walk the steps', 'Пройти по шагам'), pressed: s.ran },
    { id: 'dirty', label: P('Hands get dirty', 'Руки загрязнились'), pressed: s.dirty },
    { id: 'respirator', label: P('Wearing a respirator', 'Надет респиратор'), pressed: s.respirator },
  ],
  act: (s, c) => (c === 'walk' ? { ...s, ran: true } : { ...s, [c]: !s[c], ran: true }),
  hint: P('Change the conditions and walk: the cursor takes the path the model computes, and every step shows what is still worn.', 'Измените условия и пройдите: курсор идёт по пути, который вычисляет модель, а каждый шаг показывает, что ещё надето.'),
  build(lesson, s, lang) {
    const m = lesson.model;
    const all = m.steps.filter((x) => x.procedure === 'off');
    const shown = all.filter((x) => Object.hasOwn(B6_AT, x.id));
    const box = (id) => { const [x, y, w = STEP.w, h = STEP.h] = B6_AT[id]; return { x, y, w, h }; };
    const items = m.items.map((i) => i.id);
    // What is worn before each step, walking the model's own order (the mask item is a respirator on that branch).
    const before = new Map(); const worn = new Set(m.procedures.find((p) => p.id === 'off').wearing);
    for (const st of all) { before.set(st.id, [...worn]); if (st.removes) worn.delete(st.removes); }
    const path = walk(all, s);
    // A step's number is its place on the branch it belongs to, so both branches count on from the shared steps.
    const numbered = (p) => p.filter((id) => shown.some((x) => x.id === id && x.kind === 'do'));
    const branches = [numbered(walk(all, { ...s, respirator: false })), numbered(walk(all, { ...s, respirator: true }))];
    const numberOf = (id) => { for (const b of branches) if (b.includes(id)) return b.indexOf(id) + 1; return 0; };
    const nodes = shown.map((st) => {
      const family = st.kind === 'decide' ? 'decision' : st.kind === 'clean' ? 'process' : st.kind === 'end' ? 'event' : 'step';
      const resp = st.id === 'off.respirator' || st.id === 'off.leave';
      const its = items.map((i) => (i === 'mask' && resp ? 'respirator' : i));
      const on = before.get(st.id).map((i) => (i === 'mask' && resp ? 'respirator' : i));
      const lifting = st.removes ? (st.removes === 'mask' && resp ? 'respirator' : st.removes) : null;
      let picture;
      if (st.kind === 'clean') picture = hands({ name: 'steps' });
      else if (st.kind === 'decide') picture = torso({ items: ['mask', 'respirator'], worn: ['respirator'], lifting: null, name: 'steps' });
      else if (st.kind === 'end') picture = torso({ items: its, worn: [], lifting: null, name: 'steps' });
      else picture = torso({ items: its, worn: on, lifting, name: 'steps' });
      const at = numberOf(st.id) - 1;
      const tier = st.id === 'off.gloves' ? 'focal' : 'main';
      return { id: st.id, family, box: box(st.id), label: L(st.label, lang), picture, tier, size: 13, mark: family === 'step' && at >= 0 ? String(at + 1) : undefined };
    });
    const by = new Map(all.map((x) => [x.id, x]));
    // A transition: the next shown step, passing through a gate when the model's next step is a hands check.
    const next = (id) => { const n = by.get(id).next; return GATES[n] ? { to: by.get(n).no, gate: n } : { to: n, gate: null }; };
    const R = {
      'off.door>off.gloves': (a, b) => [port(a, 'right'), port(b, 'left')],
      'off.gloves>off.goggles': (a, b) => [port(a, 'right'), port(b, 'left')],
      'off.goggles>off.gown': (a, b) => [port(a, 'right'), port(b, 'left')],
      'off.gown>off.resp': (a, b) => [port(a, 'right'), port(b, 'left')],
      // The line break: down from the question, back to the start of the second line, like the eye.
      'off.resp>off.leave': (a, b) => [port(a, 'bottom', 0.4), [a.x + a.w * 0.4, 244], [b.x + b.w / 2, 244], port(b, 'top')],
      'off.resp>off.mask': (a, b) => [port(a, 'bottom', 0.75), [a.x + a.w * 0.75, 600], [b.x + b.w / 2, 600], port(b, 'bottom')],
      'off.leave>off.respirator': (a, b) => [port(a, 'right'), port(b, 'left')],
      'off.respirator>off.final': (a, b) => [port(a, 'right'), [b.x + b.w * 0.3, a.y + a.h / 2], port(b, 'top', 0.3)],
      'off.mask>off.final': (a, b) => [port(a, 'right'), [b.x + b.w * 0.3, a.y + a.h / 2], port(b, 'bottom', 0.3)],
      'off.final>off.end': (a, b) => [port(a, 'right'), port(b, 'left')],
    };
    const edges = []; const extras = []; const gateOf = new Map();
    const link = (from, to, label, gate) => {
      const id = `${from}>${to}`; const pts = R[id](box(from), box(to));
      const len = pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
      edges.push({ id, type: 'before', from, to, provenance: 'stated', label, labelAt: label ? Math.min(0.5, 30 / len) : 0.5, points: pts, ...(gate ? { tail: lang === 'ru' ? 'а если руки грязные, сначала гигиена рук' : 'with hand hygiene first if hands are dirty' } : {}) });
      if (gate) { gateOf.set(id, gate); extras.push(...gateBadge(`gate.${gate}`, [r2((pts[0][0] + pts.at(-1)[0]) / 2), pts[0][1]], hands({ badge: true }), id)); }
    };
    for (const st of shown) {
      if (st.kind === 'decide') { link(st.id, st.yes, lang === 'ru' ? 'да' : 'yes'); link(st.id, st.no, lang === 'ru' ? 'нет' : 'no'); } else if (st.next) { const n = next(st.id); link(st.id, n.to, undefined, n.gate); }
    }
    // The cursor walks the computed path; a gate the walk passes through (dirty hands) is lit as it is crossed.
    const visible = path.filter((id) => Object.hasOwn(B6_AT, id));
    const runs = []; const runExtras = [];
    if (s.ran) {
      for (let i = 1; i < visible.length; i += 1) {
        const id = `${visible[i - 1]}>${visible[i]}`;
        runs.push({ edge: id, at: r2((i - 1) * 0.5), dur: 0.46 });
        const g = gateOf.get(id);
        if (g && path.includes(GATES[g])) runExtras.push({ verb: 'fade', id: `gate.${g}.lit`, to: 1, at: r2((i - 1) * 0.5 + 0.2), dur: 0.2 });
      }
    }
    return {
      id: 'gp-b6', size: { w: 840, h: 610 }, nodes, edges, extras, runs, runExtras, path,
      allowed: { model: new Set(['steps', 'hygiene']), quote: new Set() },
      focusWhy: P('Removing gloves is drawn heaviest: it is the first removal the procedure lists.', 'Снятие перчаток выделено: это первое снятие в порядке, который даёт источник.'),
      hidden: 0,
    };
  },
};

// ---------------------------------------------------------------------------------------------------- A6
/** A true ring, read clockwise from the top: fixation at 12 o'clock, every molecule between the step that makes it
 *  and the step that uses it. What enters comes in on a spoke from outside; what leaves leaves outward on a spoke:
 *  CO₂ from above, light-reaction energy in from the right and spent carriers back out to the right, sugar out
 *  below. Reduction is focal: the lesson asks where the energy is spent. */
const CX = 420; const CY = 330; const RX = 200; const RY = 180;
const ON_RING = Object.freeze({ 's.fix': -90, pga: -30, 's.reduce': 30, g3p: 90, 's.regen': 150, rubp: 210 });
const RING_ORDER = ['s.fix', 'pga', 's.reduce', 'g3p', 's.regen', 'rubp'];
const ringBox = (id) => { const a = (ON_RING[id] * Math.PI) / 180; const w = 150; const h = id === 's.reduce' ? 96 : 84; return { x: r2(CX + RX * Math.cos(a) - w / 2), y: r2(CY + RY * Math.sin(a) - h / 2), w, h }; };
const OUT = Object.freeze({
  co2: { x: 360, y: 8, w: 120, h: 58 }, energy: { x: 728, y: 292, w: 108, h: 110 }, spent: { x: 728, y: 452, w: 108, h: 110 },
  atp2: { x: 8, y: 292, w: 112, h: 98 }, adp2: { x: 8, y: 452, w: 112, h: 98 }, sugar: { x: 584, y: 486, w: 120, h: 56 },
});

/** A step's carbon as chains in, then chains out: the counts and lengths are the model's equation. */
function stepPicture(st, C, lang) {
  const chains = (side) => side.map((x) => ({ n: x.n, each: C(x.species), ink: 'c' }));
  const inn = beads(chains(st.in)); const out = beads(chains(st.out));
  const cin = st.in.reduce((t, x) => t + x.n * C(x.species), 0);
  const p = stackPictures([inn, out], { arrow: true });
  return { ...p, instrument: `step:${st.id}`, binds: [{ name: st.id, from: 'model' }], provenance: 'computed by the model (carbon balance)', says: P(`${cin} carbons in, ${cin} out, rearranged`, `${cin} атомов углерода вошло и вышло, переставлены`) };
}

export const a6 = {
  id: 'a6', file: 's7-a6-calvin.lesson.json',
  title: P('A6 · Cycle', 'A6 · Цикл'),
  before: { src: '../docs/rebuild/slices/S7/a6/s7-a6-calvin-1440-en-light-graph-full.png', caption: P('Today: a loop of boxes; carbon and energy are words on arrows.', 'Сейчас: петля прямоугольников; углерод и энергия — слова на стрелках.') },
  initial: () => ({ ran: false }),
  controls: (s) => [{ id: 'turn', label: P('Turn the cycle three times', 'Провернуть цикл три раза'), pressed: s.ran }],
  act: () => ({ ran: true }),
  hint: P('Turn the cycle: carbon travels the ring step by step while energy carriers flow in charged and leave spent, at the rates the model sums.', 'Проверните цикл: углерод идёт по кольцу шаг за шагом, а переносчики энергии входят заряженными и уходят разряженными со скоростями, которые суммирует модель.'),
  build(lesson, s, lang) {
    const m = lesson.model;
    const sp = new Map(m.species.map((x) => [x.id, x]));
    const C = (id) => sp.get(id).atoms.C;
    const step = new Map(m.steps.map((x) => [x.id, x]));
    const B = (id) => (ON_RING[id] === undefined ? OUT[id] : ringBox(id));
    const made = (id) => m.steps.flatMap((x) => x.out).find((o) => o.species === id)?.n ?? 0;
    const name = (id) => L(sp.get(id).short ?? sp.get(id).label, lang);
    const red = step.get('s.reduce').uses; const reg = step.get('s.regen').uses;
    const back = step.get('s.regen').in.find((x) => x.species === 'g3p').n;
    const nodes = [
      { id: 'rubp', family: 'state', box: B('rubp'), label: name('rubp'), picture: beads([{ n: made('rubp'), each: C('rubp'), ink: 'c' }], { says: P(`${made('rubp')} chains of ${C('rubp')} carbons`, `${made('rubp')} цепочки по ${C('rubp')} атомов углерода`) }) },
      { id: 'pga', family: 'state', box: B('pga'), label: name('pga'), picture: beads([{ n: made('pga'), each: C('pga'), ink: 'c' }], { says: P(`${made('pga')} chains of ${C('pga')} carbons`, `${made('pga')} цепочек по ${C('pga')} атома углерода`) }) },
      { id: 'g3p', family: 'state', box: B('g3p'), label: name('g3p'), picture: beads([{ n: back, each: C('g3p'), ink: 'c' }, { n: made('g3p') - back, each: C('g3p'), ink: 'accent' }], { says: P(`${back} chains go back round, ${made('g3p') - back} leaves`, `${back} цепочек идут на новый круг, ${made('g3p') - back} уходит`) }) },
      ...m.steps.map((st) => ({ id: st.id, family: 'process', box: B(st.id), label: L(st.label, lang), picture: stepPicture(st, C, lang), tier: st.id === 's.reduce' ? 'focal' : 'main', size: st.id === 's.reduce' ? 16 : 13 })),
      { id: 'co2', family: 'quantity', box: B('co2'), label: name('co2'), tier: 'context', picture: beads([{ n: 3, each: 1, ink: 'c' }], { says: P('3 carbons enter', 'входят 3 атома углерода') }) },
      { id: 'energy', family: 'quantity', plural: true, box: B('energy'), label: lang === 'ru' ? 'АТФ, НАДФН' : 'ATP, NADPH', tier: 'context', picture: stackPictures([battery({ n: red.atp, name: 'ATP' }), shuttle({ n: red.nadph, name: 'NADPH' })]) },
      { id: 'spent', family: 'quantity', box: B('spent'), label: lang === 'ru' ? 'АДФ, НАДФ⁺' : 'ADP, NADP⁺', tier: 'context', picture: stackPictures([battery({ n: red.atp, charged: false, name: 'ATP' }), shuttle({ n: red.nadph, loaded: false, name: 'NADPH' })]) },
      { id: 'atp2', family: 'quantity', box: B('atp2'), label: lang === 'ru' ? 'АТФ' : 'ATP', tier: 'context', picture: battery({ n: reg.atp, name: 'ATP' }) },
      { id: 'adp2', family: 'quantity', box: B('adp2'), label: lang === 'ru' ? 'АДФ' : 'ADP', tier: 'context', picture: battery({ n: reg.atp, charged: false, name: 'ATP' }) },
      { id: 'sugar', family: 'quantity', box: B('sugar'), label: lang === 'ru' ? 'сахар наружу' : 'sugar out', tier: 'context', picture: beads([{ n: 1, each: 3, ink: 'accent' }], { says: P('one 3-carbon sugar leaves', 'уходит один трёхуглеродный сахар') }) },
    ];
    for (const n of nodes) if (n.picture && !n.picture.binds) n.picture = { ...n.picture, instrument: n.picture.instrument ?? `beads:${n.id}`, binds: [{ name: n.id, from: 'model' }] };
    // Ring arcs follow the ellipse between the two boxes; a molecule is used by a step, a step makes a molecule.
    const verb = (f) => (f.startsWith('s.') ? (lang === 'ru' ? 'даёт' : 'makes') : (lang === 'ru' ? 'расходуется в' : 'is used by'));
    const edges = RING_ORDER.map((f, i) => {
      const t = RING_ORDER[(i + 1) % RING_ORDER.length];
      return { id: `${f}>${t}`, type: 'transforms-into', from: f, to: t, provenance: 'stated', phrase: verb(f), pulseInk: 'c', points: ringArc([CX, CY], [RX, RY], ON_RING[f], ON_RING[t] < ON_RING[f] ? ON_RING[t] + 360 : ON_RING[t], B(f), B(t)) };
    });
    const unit = lang === 'ru' ? 'на три оборота' : 'per three turns';
    const flow = (id, f, t, rate, pts, beadInk) => edges.push({ id, type: 'flows-into', from: f, to: t, rate, maxRate: 6, provenance: 'computed', unit, points: pts, beadInk });
    const re = B('s.reduce'); const rg = B('s.regen'); const g = B('g3p'); const fx = B('s.fix');
    flow('co2>fix', 'co2', 's.fix', 3, [[CX, OUT.co2.y + OUT.co2.h], [CX, fx.y]], 'c');
    flow('energy>reduce', 'energy', 's.reduce', red.atp, [[OUT.energy.x, re.y + 22], [re.x + re.w, re.y + 22]], 'e');
    flow('reduce>spent', 's.reduce', 'spent', red.atp, [[re.x + re.w, re.y + re.h - 22], [OUT.spent.x, re.y + re.h - 22]], 'ink-4');
    flow('atp2>regen', 'atp2', 's.regen', reg.atp, [[OUT.atp2.x + OUT.atp2.w, rg.y + 20], [rg.x, rg.y + 20]], 'e');
    flow('regen>adp2', 's.regen', 'adp2', reg.atp, [[rg.x, rg.y + rg.h - 18], [OUT.adp2.x + OUT.adp2.w, rg.y + rg.h - 18]], 'ink-4');
    flow('g3p>sugar', 'g3p', 'sugar', 1, [[g.x + g.w, OUT.sugar.y + 28], [OUT.sugar.x, OUT.sugar.y + 28]], 'accent');
    const runs = [];
    if (s.ran) {
      for (let turn = 0; turn < 3; turn += 1) {
        const t0 = turn * 3.1;
        runs.push({ edge: 'co2>fix', at: t0, dur: 0.5 });
        RING_ORDER.forEach((f, i) => runs.push({ edge: `${f}>${RING_ORDER[(i + 1) % 6]}`, at: r2(t0 + 0.5 + i * 0.42), dur: 0.42 }));
        runs.push({ edge: 'energy>reduce', at: t0 + 0.9, dur: 0.6 }, { edge: 'reduce>spent', at: t0 + 1.5, dur: 0.6 }, { edge: 'atp2>regen', at: t0 + 2.0, dur: 0.6 }, { edge: 'regen>adp2', at: t0 + 2.6, dur: 0.6 });
      }
      runs.push({ edge: 'g3p>sugar', at: 9.3, dur: 0.7 });
    }
    return {
      id: 'gp-a6', size: { w: 840, h: 610 }, nodes, edges, runs,
      allowed: { model: new Set([...nodes.map((n) => n.id), 'ATP', 'NADPH']), quote: new Set() },
      focusWhy: P(`Reduction is drawn largest: it spends ${red.atp} ATP and ${red.nadph} NADPH of the ${red.atp + reg.atp} ATP a three-turn cycle uses (computed from the steps).`, `Восстановление крупнее всего: оно тратит ${red.atp} АТФ и ${red.nadph} НАДФН из ${red.atp + reg.atp} АТФ на три оборота (вычислено по шагам).`),
    };
  },
};
