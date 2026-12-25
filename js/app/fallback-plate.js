/**
 * A plain schematic, used only when the plate renderer (js/plate) or the bench (js/stage) is
 * missing or throws. It honours the same contract as a plate, mount(host, instrument, ctx), so
 * the room keeps working: line work only, core layout, the step's reveal, focus and marks, and a
 * scrubbable timeline for `play`. It makes no attempt at the house style of a real plate.
 */
import { layout } from '../core/layout/index.js';
import { solve } from '../core/check/index.js';
import { timeline } from '../core/time/timeline.js';
import { s } from './dom.js';

const HOP = 0.7;
let serial = 0;
const wrapChars = (text, n) => {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) { if ((line + ' ' + w).trim().length > n && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  if (line) lines.push(line);
  return lines.slice(0, 3);
};

function textBlock(x, y, lines, cls) {
  return s('text', { x, y: y - ((lines.length - 1) * 16) / 2 + 5, class: cls, 'text-anchor': 'middle' }, lines.map((l, i) => s('tspan', { x, dy: i === 0 ? 0 : 16 }, l)));
}

function drawGraph(svg, inst, geo, arrow) {
  const els = new Map();
  for (const e of inst.edges ?? []) {
    const route = geo.edges[e.id];
    if (!route) continue;
    const d = `M${route.points.map((p) => p.join(' ')).join('L')}`;
    const g = s('g', { class: 'mu-fb__edge', dataset: { id: e.id }, tabindex: 0, role: 'button', 'aria-label': `${e.label ?? e.kind ?? 'relation'}` },
      s('path', { d, class: 'mu-fb__hit' }), s('path', { d, class: 'mu-fb__line', 'marker-end': `url(#${arrow})` }),
      e.label || e.sign ? s('text', { x: route.label[0], y: route.label[1] - 6, class: 'mu-fb__elabel', 'text-anchor': 'middle' }, [e.label, e.sign].filter(Boolean).join(' ')) : null);
    els.set(e.id, g);
    svg.append(g);
  }
  for (const n of inst.nodes ?? []) {
    const box = geo.nodes[n.id];
    if (!box) continue;
    const g = s('g', { class: 'mu-fb__node', dataset: { id: n.id, kind: n.kind ?? '' }, tabindex: 0, role: 'button', 'aria-label': n.label },
      s('rect', { x: box.x - box.w / 2, y: box.y - box.h / 2, width: box.w, height: box.h, class: 'mu-fb__box' }),
      textBlock(box.x, box.y, wrapChars(n.label, Math.max(8, Math.floor(box.w / 8))), 'mu-fb__label'),
      s('text', { x: box.x, y: box.y - box.h / 2 - 7, class: 'mu-fb__mark', 'text-anchor': 'middle' }));
    els.set(n.id, g);
    svg.append(g);
  }
  return els;
}

function drawPlot(svg, inst, values) {
  const out = s('g', { class: 'mu-fb__plot' });
  const [x0, y0, w, hgt] = [90, 60, 820, 540];
  let solved;
  try { solved = solve(inst, values); } catch { solved = { series: {} }; }
  const all = Object.values(solved.series).flat().map((p) => p[1]).filter((v) => v !== null);
  const [lo, hi] = all.length ? [Math.min(...all), Math.max(...all)] : [0, 1];
  const span = hi - lo || 1;
  out.append(s('path', { d: `M${x0} ${y0}V${y0 + hgt}H${x0 + w}`, class: 'mu-fb__line' }),
    s('text', { x: x0 + w, y: y0 + hgt + 28, class: 'mu-fb__elabel', 'text-anchor': 'end' }, `${inst.x.var}${inst.x.unit ? ` (${inst.x.unit})` : ''}: ${inst.x.min} to ${inst.x.max}`),
    s('text', { x: x0 - 8, y: y0 - 12, class: 'mu-fb__elabel' }, `${Number(lo.toPrecision(3))} to ${Number(hi.toPrecision(3))}`));
  (inst.fns ?? []).forEach((f, i) => {
    const pts = (solved.series[f.id] ?? []).filter((p) => p[1] !== null).map(([px, py]) => `${(x0 + ((px - inst.x.min) / (inst.x.max - inst.x.min || 1)) * w).toFixed(1)} ${(y0 + hgt - ((py - lo) / span) * hgt).toFixed(1)}`);
    if (pts.length) out.append(s('path', { d: `M${pts.join('L')}`, class: 'mu-fb__curve', dataset: { id: f.id, n: i } }));
    out.append(s('text', { x: x0 + 14, y: y0 + 18 + i * 20, class: 'mu-fb__label' }, `${f.label} = ${f.expr}`));
  });
  svg.append(out);
  return out;
}

function drawBench(svg, inst) {
  const els = new Map();
  const parts = inst.parts ?? [];
  const cols = Math.min(4, Math.max(1, parts.length));
  parts.forEach((p, i) => {
    const x = cols === 1 ? 500 : 140 + (i % cols) * (720 / (cols - 1));
    const y = 120 + Math.floor(i / cols) * 130;
    const g = s('g', { class: 'mu-fb__node', dataset: { id: p.id, kind: p.role }, tabindex: 0, role: 'button', 'aria-label': p.name },
      s('rect', { x: x - 95, y: y - 44, width: 190, height: 88, class: 'mu-fb__box' }), textBlock(x, y - 8, wrapChars(p.name, 20), 'mu-fb__label'),
      s('text', { x, y: y + 30, class: 'mu-fb__elabel', 'text-anchor': 'middle' }, p.role), s('text', { x, y: y - 52, class: 'mu-fb__mark', 'text-anchor': 'middle' }));
    els.set(p.id, g);
    svg.append(g);
  });
  const top = 120 + Math.ceil(parts.length / cols) * 130;
  const names = new Map(parts.map((p) => [p.id, p.name]));
  (inst.ops ?? []).slice(0, Math.max(1, Math.floor((690 - top) / 22))).forEach((op, i) => {
    const line = s('g', { class: 'mu-fb__op', dataset: { id: op.id } }, s('text', { x: 60, y: top + i * 22, class: 'mu-fb__elabel' }, `${i + 1}. ${op.verb}${op.part ? ` ${names.get(op.part) ?? op.part}` : ''}: ${op.say}`));
    els.set(op.id, line);
    svg.append(line);
  });
  return els;
}

/**
 * Mount the schematic.
 * @param {HTMLElement} host
 * @param {object} instrument
 * @param {{ reducedMotion?: boolean, onSelect?: (id: string) => void, onEvent?: (e: object) => void }} [ctx]
 * @returns {{ setView: Function, timeline: object, select: Function, getState: Function, setState: Function, resize: Function, destroy: Function }}
 */
export function mount(host, instrument, ctx = {}) {
  const arrow = `mu-fb-arrow-${(serial += 1)}`;
  const svg = s('svg', { viewBox: '0 0 1000 700', class: 'mu-fb', role: 'group', 'aria-label': `Schematic of ${instrument.title}`, preserveAspectRatio: 'xMidYMid meet' },
    s('defs', null, s('marker', { id: arrow, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, orient: 'auto-start-reverse' }, s('path', { d: 'M1 1L9 5L1 9', class: 'mu-fb__arrow' }))));
  host.append(svg);
  const geo = instrument.kind === 'plot' || instrument.kind === 'bench' ? null : layout(instrument);
  let els = geo ? drawGraph(svg, instrument, geo, arrow) : instrument.kind === 'bench' ? drawBench(svg, instrument) : new Map();
  let plot = instrument.kind === 'plot' ? drawPlot(svg, instrument, {}) : null;
  let state = { set: {}, selected: null };
  let lastView = {};
  let tl = timeline({ duration: 0 }, { reducedMotion: ctx.reducedMotion });

  const pick = (event) => { const id = event.target.closest?.('[data-id]')?.dataset.id; if (id) { api.select(id); ctx.onSelect?.(id); } };
  svg.addEventListener('click', pick);
  svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });

  const api = {
    get timeline() { return tl; },
    setView(view = {}) {
      lastView = view;
      const shown = view.reveal === undefined || view.reveal === 'all' ? null : new Set(view.reveal);
      const focus = new Set(view.focus ?? []);
      const marks = new Map((view.mark ?? []).map((m) => [m.id, m.as]));
      for (const [id, el] of els) {
        const edge = (instrument.edges ?? []).find((e) => e.id === id);
        const visible = !shown || shown.has(id) || (edge && shown.has(edge.from) && shown.has(edge.to) && !instrument.edges.some((e) => shown.has(e.id)));
        el.classList.toggle('is-hidden', !visible);
        el.classList.toggle('is-focus', focus.has(id));
        el.classList.remove('is-played');
        const mark = el.querySelector('.mu-fb__mark');
        if (mark) mark.textContent = marks.get(id) ?? '';
      }
      state = { ...state, set: { ...(view.set ?? {}) } };
      if (plot) { plot.remove(); plot = drawPlot(svg, instrument, state.set); }
      const path = Array.isArray(view.play?.path) ? view.play.path.filter((id) => els.has(id)) : [];
      tl = timeline({ duration: path.length * HOP, cues: path.map((id, i) => ({ t: (i + 1) * HOP, name: id })) }, { reducedMotion: ctx.reducedMotion });
      path.forEach((id, i) => tl.add({ from: i * HOP, to: (i + 1) * HOP, apply: (u) => els.get(id).classList.toggle('is-played', u > 0) }));
      tl.on('end', () => ctx.onEvent?.({ type: 'end', id: instrument.id, value: tl.t }));
      return api;
    },
    select(id) {
      for (const [key, el] of els) el.classList.toggle('is-selected', key === id);
      state = { ...state, selected: id ?? null };
    },
    getState: () => ({ ...state, set: { ...state.set } }),
    setState(next) { if (next?.set) api.setView({ ...lastView, set: next.set }); if (next && 'selected' in next) api.select(next.selected); },
    resize() {},
    destroy() { tl.pause(); svg.remove(); els = new Map(); },
  };
  return api;
}
