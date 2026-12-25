/**
 * Grammar proof scenes for causal patterns: A11 ocean chain and A2 TCP loops (docs/research/41).
 * Placement reasons are written beside each coordinate. Pictures come only from the lesson's model.
 */
import { propagate as propagateChain } from '../../arche/a11-causal-chain/model.js';
import { propagate as propagateLoop, loopSign, runSeries, lossesOf } from '../../arche/a2-loop/model.js';
import * as I from '../_core/instruments.js';
import { port } from './compose.js';

const L = (o, lang) => o?.[lang] ?? o?.en ?? '';
const P = (en, ru) => ({ en, ru });
const r2 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------------------------------------------- A11
/**
 * Reading follows causality: down the left column (burn -> air -> sea), then right across the fan. The focal node is
 * the quantity the lesson's control changes (fuel burned), drawn 1.6x; the side branches (pH, fish, plants) are
 * context at 0.75x; the carbonate -> shell -> reef chain is the main path. Boxes never move between states.
 */
const MAIN = { w: 140, h: 100 }; const CTX = { w: 112, h: 80 };
const A11_BOX = Object.freeze({
  burn: { x: 22, y: 20, w: 176, h: 140, tier: 'focal' },
  air: { x: 40, y: 196, ...MAIN }, sea: { x: 40, y: 336, ...MAIN },
  ph: { x: 262, y: 116, ...CTX, tier: 'context' }, carb: { x: 262, y: 230, ...MAIN },
  fish: { x: 262, y: 358, ...CTX, tier: 'context' }, plants: { x: 262, y: 470, ...CTX, tier: 'context' },
  shell: { x: 452, y: 230, ...MAIN }, reef: { x: 642, y: 230, ...MAIN },
});
/** Each variable's instrument: what the quantity is, moved one step by the computed direction. */
const A11_PIC = Object.freeze({
  burn: I.flame, air: (o) => I.beadRow({ ...o, n: 4, ink: 'ink-3' }), sea: I.vessel, ph: I.gauge,
  carb: (o) => I.beadRow({ ...o, n: 5, ink: 'c' }), fish: I.rangeArc, plants: I.blade, shell: I.wall, reef: I.stack,
});
/** Fan from the sea's right side: a separate port and elbow per target, ordered so no two lanes cross. */
/** Subjects that take a plural verb in English ("Carbonate ions raise ..."). */
const A11_PLURAL = new Set(['carb', 'plants']);
const FAN = Object.freeze({ 'l.ph': [0.15, 206], 'l.carb': [0.38, 230], 'l.fish': [0.62, null], 'l.plants': [0.85, 214] });

export const a11 = {
  id: 'a11', file: 's7-a11-ocean.lesson.json',
  title: P('A11 · Ocean chain', 'A11 · Цепь в океане'),
  before: { src: '../docs/rebuild/slices/S7/a11/s7-a11-ocean-1440-en-light-graph-full.png', caption: P('Today: boxes and arrows, the direction told only in words.', 'Сейчас: прямоугольники и стрелки, направление только словами.') },
  initial: () => ({ set: 'burn', dir: 'up', ran: false }),
  controls: (s, lesson) => {
    const v = lesson.model.vars.find((x) => x.id === s.set);
    return [
      { id: 'up', label: P(`Raise: ${v.label.en}`, `Повысить: ${v.label.ru}`), pressed: s.ran && s.dir === 'up' },
      { id: 'down', label: P(`Lower: ${v.label.en}`, `Понизить: ${v.label.ru}`), pressed: s.ran && s.dir === 'down' },
    ];
  },
  act: (s, c) => (c === 'up' || c === 'down' ? { ...s, dir: c, ran: true } : s),
  pick: (s, id) => (Object.hasOwn(A11_BOX, id) ? { ...s, set: id, ran: true } : s),
  hint: P('Press a quantity, then raise or lower it: the model propagates the signs.', 'Нажмите на величину и повысьте или понизьте её: модель распространит знаки.'),
  build(lesson, s, lang) {
    const m = lesson.model;
    // Before a run every instrument rests; after it, each shows the direction the model computed.
    const res = s.ran ? propagateChain(m, { set: { var: s.set, dir: s.dir } }) : {};
    const box = (id) => { const { tier, ...b } = A11_BOX[id]; return b; };
    const nodes = m.vars.map((v) => ({
      id: v.id, family: 'quantity', box: box(v.id), tier: A11_BOX[v.id].tier ?? 'main', label: L(v.label, lang), size: A11_BOX[v.id].tier === 'focal' ? 16 : 13,
      plural: A11_PLURAL.has(v.id),
      picture: A11_PIC[v.id]({ dir: res[v.id] ?? 'none', name: v.id, subject: v.label }),
    }));
    const edges = m.links.map((l) => {
      const a = box(l.from); const b = box(l.to);
      let pts;
      if (FAN[l.id]) {
        const [t, ex] = FAN[l.id]; const sy = a.y + a.h * t; const ty = b.y + b.h / 2;
        pts = ex === null ? [[a.x + a.w, ty], [b.x, ty]] : [[a.x + a.w, sy], [ex, sy], [ex, ty], [b.x, ty]];
      } else if (a.x + a.w <= b.x) pts = [port(a, 'right'), [b.x, a.y + a.h / 2 > b.y && a.y + a.h / 2 < b.y + b.h ? a.y + a.h / 2 : b.y + b.h / 2]];
      else pts = [[b.x + b.w / 2, a.y + a.h], [b.x + b.w / 2, b.y]];
      return { id: l.id, type: 'causes', from: l.from, to: l.to, sign: l.sign, provenance: l.claim ? 'stated' : 'synthesis', points: pts };
    });
    // The change travels in the order it arrives (depth from the set variable); each reached instrument is shown.
    const depth = { [s.set]: 0 }; const runs = []; const runExtras = [];
    for (let i = 0; i < m.links.length; i += 1) {
      for (const l of m.links) {
        if (depth[l.from] === undefined || depth[l.to] !== undefined) continue;
        depth[l.to] = depth[l.from] + 1;
        runs.push({ edge: l.id, at: r2(depth[l.from] * 0.75) });
        runExtras.push({ verb: 'indicate', id: `${l.to}.outline`, at: r2(depth[l.to] * 0.75), dur: 0.5 });
      }
    }
    const set = box(s.set);
    const extras = [{ id: 'set.tag', kind: 'text', x: set.x + set.w / 2, y: set.y - 6, text: s.dir === 'up' ? (lang === 'ru' ? 'задано ↑' : 'set ↑') : (lang === 'ru' ? 'задано ↓' : 'set ↓'), size: 13, anchor: 'middle', ink: 'accent-ink', role: 'note' }];
    return {
      id: 'gp-a11', size: { w: 800, h: 560 }, nodes, edges, extras, runs: s.ran ? runs : [], runExtras: s.ran ? runExtras : [],
      allowed: { model: new Set(m.vars.map((v) => v.id)), quote: new Set() },
      focusWhy: P('Fuel burned is drawn largest: it is the quantity the lesson’s control changes.', 'Сжигание топлива крупнее всего: эту величину меняет управление урока.'),
    };
  },
};

// ---------------------------------------------------------------------------------------------------- A2
/** The lesson's own grid (`at`): queue on top, loss below, resends left, window right. The shared link
 *  queue → loss runs down the middle, so loop R closes on the left and loop B on the right, each a ring.
 *  The queue is focal (1.6x): both loops pass through it and the lesson asks which of them governs it. */
const A2_CENTER = (at) => [115 + at[0] * 290, [97, 277, 457][at[1]]];
const A2_SIZE = Object.freeze({ queue: [240, 154] });
const A2_XY = (id, at) => { const [w, h] = A2_SIZE[id] ?? [150, 96]; const [cx, cy] = A2_CENTER(at); return { x: cx - w / 2, y: Math.max(20, cy - h / 2), w, h }; };
const LOOP_AT = Object.freeze({ R: [258, 300], B: [552, 300] });
const A2_PIC = Object.freeze({
  retx: (o) => I.beadRow({ ...o, n: 4, ink: 'a' }), queue: I.stack, loss: I.drops,
});

function seriesPicture(series, losses) {
  const max = Math.max(...series); const n = series.length - 1;
  const pts = series.map((v, i) => [r2((i / n) * 60), r2(22 - (v / max) * 20)]);
  const objects = [{ id: 'run', kind: 'path', d: `M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')}`, ink: 'ink', width: 1.2 }];
  for (const i of losses) objects.push({ id: `loss${i}`, kind: 'dot', x: pts[i][0], y: pts[i][1], r: 1.6, ink: 'accent' });
  return { source: 'model', instrument: 'series', binds: [{ name: 'win', from: 'model' }], w: 60, h: 24, objects, provenance: 'computed by the model (window per round)', says: P(`the window grows, halves at ${losses.length} losses, grows again`, `окно растёт, делится пополам при ${losses.length} потерях и растёт снова`) };
}

function ringArrow(id, [cx, cy], sign, lang) {
  const r = 26; const k = r * 0.5523;
  const d = `M ${cx} ${cy - r} C ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} C ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} C ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}`;
  const word = sign === 1 ? (lang === 'ru' ? 'усиливает' : 'reinforcing') : (lang === 'ru' ? 'уравновешивает' : 'balancing');
  return [
    { id: `${id}.ring`, kind: 'path', d, ink: 'ink-3', width: 1.6, stands: [`loop.${id}`] },
    { id: `${id}.tip`, kind: 'path', d: `M ${cx - r - 5} ${cy - 6} L ${cx - r} ${cy + 1} L ${cx - r + 5} ${cy - 6}`, ink: 'ink-3', width: 1.6, stands: [`loop.${id}`] },
    { id: `${id}.name`, kind: 'text', x: cx, y: cy + 6, text: id, size: 17, anchor: 'middle', ink: 'ink', weight: 700, stands: [`loop.${id}`] },
    { id: `${id}.word`, kind: 'text', x: cx, y: cy + r + 18, text: `${sign === 1 ? '+' : '−'} ${word}`, size: 12, anchor: 'middle', ink: 'ink-2', role: 'note', stands: [`loop.${id}`] },
  ];
}

export const a2 = {
  id: 'a2', file: 's7-a2-tcp.lesson.json',
  title: P('A2 · Two loops', 'A2 · Две петли'),
  before: { src: '../docs/rebuild/slices/S7/a2/s7-a2-tcp-1440-en-light-graph-full.png', caption: P('Today: a ring of labelled arrows; which loop is which is read from text.', 'Сейчас: кольцо подписанных стрелок; какая петля какая, читается из текста.') },
  initial: () => ({ loop: null, cut: [] }),
  controls: (s) => [
    { id: 'R', label: P('Run loop R', 'Запустить петлю R'), pressed: s.loop === 'R' },
    { id: 'B', label: P('Run loop B', 'Запустить петлю B'), pressed: s.loop === 'B' },
    { id: 'cut', label: P('Cut “halve the window”', 'Убрать «окно пополам»'), pressed: s.cut.includes('l.halve') },
  ],
  act: (s, c) => (c === 'cut' ? { ...s, cut: s.cut.includes('l.halve') ? [] : ['l.halve'], loop: null } : { ...s, loop: c }),
  pick: (s, id) => (id.startsWith('loop.') ? { ...s, loop: id.slice(5) } : s),
  hint: P('Run a loop: the signs around it are multiplied by the model, and the motion says what the loop does.', 'Запустите петлю: модель перемножает знаки по кругу, и движение показывает, что делает петля.'),
  build(lesson, s, lang) {
    const m = lesson.model;
    const res = propagateLoop(m, { set: { var: 'queue', dir: 'up' }, cut: s.cut });
    const series = runSeries(m.run);
    const at = Object.fromEntries(m.vars.map((v) => [v.id, A2_XY(v.id, v.at)]));
    const ran = Boolean(s.loop);
    const nodes = m.vars.map((v) => ({
      id: v.id, family: 'quantity', box: at[v.id], label: L(v.label, lang), tier: v.id === 'queue' ? 'focal' : 'main', size: v.id === 'queue' ? 16 : 13,
      plural: lang !== 'ru' && /s$/.test(v.label.en.split(' ').at(-1)), name: L(v.label, lang),
      picture: v.id === 'win' ? seriesPicture(series, lossesOf(series)) : A2_PIC[v.id]({ dir: ran ? res[v.id] : 'none', name: v.id, subject: v.label }),
    }));
    const q = at.queue; const lo = at.loss; const rx = at.retx; const w = at.win;
    const route = {
      'l.full': [port(q, 'bottom'), port(lo, 'top')],                                   // the shared spine
      'l.resend': [port(lo, 'left'), [rx.x + rx.w / 2, lo.y + lo.h / 2], port(rx, 'bottom')], // one turn: around R
      'l.load': [port(rx, 'top'), [rx.x + rx.w / 2, q.y + q.h / 2], port(q, 'left')],
      'l.send': [port(w, 'top'), [w.x + w.w / 2, q.y + q.h / 2], port(q, 'right')],       // one turn: around B
      'l.halve': [port(lo, 'right'), [w.x + w.w / 2, lo.y + lo.h / 2], port(w, 'bottom')],
    };
    const live = m.links.filter((l) => !s.cut.includes(l.id));
    const edges = live.map((l) => ({ id: l.id, type: 'feeds-back', from: l.from, to: l.to, sign: l.sign, provenance: 'stated', points: route[l.id] }));
    const extras = [];
    const signs = {};
    for (const loop of m.loops) {
      if (loop.links.some((id) => s.cut.includes(id))) continue;
      signs[loop.id] = loopSign(m, loop.id);
      extras.push(...ringArrow(loop.id, LOOP_AT[loop.id], signs[loop.id], lang));
    }
    const runs = []; const runExtras = [];
    const loop = m.loops.find((x) => x.id === s.loop && signs[x.id] !== undefined);
    if (loop) {
      // A reinforcing loop goes round again, faster each lap; a balancing loop goes round once, slower, and rests.
      const laps = signs[loop.id] === 1 ? [0.8, 0.55, 0.38] : [0.8, 1.2];
      let t = 0;
      laps.forEach((dur, lap) => {
        if (signs[loop.id] === -1 && lap > 0) return;
        for (const id of loop.links) { runs.push({ edge: id, at: r2(t), dur }); t += dur; }
      });
      runExtras.push({ verb: 'indicate', id: `${loop.id}.ring`, at: 0, dur: r2(t) });
    }
    return {
      id: 'gp-a2', size: { w: 810, h: 530 }, nodes, edges, extras, runs, runExtras,
      allowed: { model: new Set(m.vars.map((v) => v.id)), quote: new Set() },
      focusWhy: P('Router queues are drawn largest: both loops pass through them (computed from the links).', 'Очереди крупнее всего: через них проходят обе петли (вычислено по связям).'),
    };
  },
};
