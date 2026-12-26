/**
 * Plate kind "bipole" (cmrb lesson u7; station c07): how boundaries form and choose, computed by js/core/cmrb/boundary.js.
 * Drawn on the stage by the shared cmrb set (lesson3/kinds/cmrb-view.js).
 *
 * model "cells": { edges: [s], Gamma }   the double filter front end: step 0 the net input s of an odd simple cell at each edge;
 *   1 the two polarity cells ON = max(s − Γ, 0), OFF = max(−s − Γ, 0); 2 the complex cell c = ON + OFF = max(|s| − Γ, 0).
 *   asks (value): { what: 'on'|'off'|'complex', i }
 * model "endcut": { n, from, to, tonic?, gain?, k?, r? }   end cuts along a line's axis (boundary.endCutLine): step 0 the
 *   vertical input; 1 the first competitive stage w_v; 2 vertical survivors y_v = max(w_v − T, 0); 3 end cuts y_h = max(T − w_v, 0).
 *   asks (value): { what: 'wv'|'yv'|'yh', i }   (i is the cell number, 0 .. n − 1)
 * model "pole": { w, v, a, theta, cases: [{ name, L, R, shared? }] }   the bipole with one normalized inhibitory pool
 *   (boundary.bipole): step 0 excitation w(L + R); 1 inhibition v S/(a + S) (or each flank's own); 2 u against θ.
 *   asks (value): { what: 'u'|'inhibition', i }   (pick) { what: 'fires' }: the case (from 1) that fires
 * model "cc": { shares, cycles }   the CC loop's square-law choice (boundary.ccLoop): step k the shares after k cycles.
 *   asks (value): { what: 'share', cycle, i }   (i from 1)
 */
import * as K from '../../../core/cmrb/boundary.js';
import { makeKind, num, isNum, isNums, pos } from './cmrb-view.js';
import { masked } from './cmrb-mask.js';
import { MORE as MORE_U7 } from './bipole-more.js';

const L = (en, ru = en) => ({ en, ru });
const tone = (v) => (v < 0 ? 'ice' : 'gold');
const bar = (id, label, value, t = tone(value), extra = {}) => ({ id, label, value, shown: num(value), tone: t, ...extra });
const at = (list, i) => (Number.isInteger(i) && i >= 1 && i <= list.length ? i - 1 : null);
const ours = { en: 'Our model: our toy numbers; every value computed.', ru: 'Наша модель: числа наши; каждое значение посчитано.' };
const lineOf = (p) => K.endCutLine({ n: p.n, from: p.from, to: p.to, tonic: p.tonic ?? 1, gain: p.gain ?? 2, k: p.k ?? 0.8, r: p.r ?? 3 });
const poleOf = (p, c) => K.bipole(c.L, c.R, { w: p.w, v: p.v, a: p.a, theta: p.theta, shared: c.shared !== false });
const nameOf = (c, k) => c.name ?? L(`case ${k + 1}`, `случай ${k + 1}`);

const MODELS = {
  cells: {
    check: (p) => (isNums(p.edges, -5, 5, 1, 3) && isNum(p.Gamma, 0, 2) ? [] : ['a cells plate has 1 to 3 edges and a threshold Gamma']),
    steps: () => 2,
    view(p, step) {
      const lines = [`simple: ON = max(s − Γ, 0),  OFF = max(−s − Γ, 0),  Γ = ${p.Gamma}`];
      const E = (k) => L(`edge ${k + 1}`, `край ${k + 1}`);
      let bars;
      if (step === 0) bars = p.edges.map((s, k) => bar(`s${k}`, E(k), s));
      else if (step === 1) bars = p.edges.flatMap((s, k) => [bar(`on${k}`, L(`ON ${k + 1}`, `ВКЛ ${k + 1}`), K.simple(s, p.Gamma), 'gold', { sep: k > 0 }), bar(`off${k}`, L(`OFF ${k + 1}`, `ВЫКЛ ${k + 1}`), K.simple(-s, p.Gamma), 'gold')]);
      else { lines.push('complex: c = ON + OFF = max(|s| − Γ, 0)'); bars = p.edges.map((s, k) => bar(`cx${k}`, E(k), K.complex(s, p.Gamma), 'gold')); }
      const m = Math.max(...p.edges.map(Math.abs));
      return { lines, bars, min: step === 0 ? -m : 0, max: m, caption: ours, cue: ['net input at each edge', 'two one-way valves', 'pooled: the sign is lost'][step] };
    },
    answer(p, a) {
      const i = at(p.edges, a?.i); if (i === null) return null; const s = p.edges[i];
      return { on: K.simple(s, p.Gamma), off: K.simple(-s, p.Gamma), complex: K.complex(s, p.Gamma) }[a.what] ?? null;
    },
    bar: (p, a) => ({ on: 'on', off: 'off', complex: 'cx' }[a?.what] ? `${{ on: 'on', off: 'off', complex: 'cx' }[a.what]}${a.i - 1}` : null),
  },
  endcut: {
    check: (p) => (Number.isInteger(p.n) && p.n >= 6 && p.n <= 10 && Number.isInteger(p.from) && Number.isInteger(p.to) && p.from >= 0 && p.to > p.from && p.to < p.n - 1 ? [] : ['an endcut plate has 6 to 10 cells and a line from..to that ends before the last cell']),
    steps: () => 3,
    view(p, step) {
      const r = lineOf(p); const T = p.tonic ?? 1; const c = (i) => (i >= p.from && i <= p.to ? 1 : 0);
      const key = ['in', 'wv', 'yv', 'yh'][step];
      const vals = { in: Array.from({ length: p.n }, (_, i) => c(i)), wv: r.wv, yv: r.yv, yh: r.yh }[key];
      const lines = [
        `w_v = max(0, T + g c − k N/r),  T = ${T}, g = ${p.gain ?? 2}, k = ${p.k ?? 0.8}, r = ${p.r ?? 3}`,
        ...(step >= 2 ? ['y_v = max(w_v − T, 0),  y_h = max(T − w_v, 0)'] : []),
      ];
      const bars = vals.map((v, i) => bar(`${key}${i}`, L(`p${i}`), v, step === 3 ? 'ember' : step === 0 ? 'sand' : 'gold'));
      return { lines, bars, max: Math.max(1, ...vals), caption: { en: `Our line: cells ${p.from} to ${p.to} hold a vertical line; it ends there.`, ru: `Наша линия: клетки ${p.from}–${p.to} несут вертикальную линию; там она кончается.` }, cue: ['the line and its end', 'first competition', 'nothing past the end: the gap', 'end cuts close it'][step] };
    },
    answer(p, a) { const r = lineOf(p); return ['wv', 'yv', 'yh'].includes(a?.what) && Number.isInteger(a.i) && a.i >= 0 && a.i < p.n ? r[a.what][a.i] : null; },
    bar: (p, a) => (['wv', 'yv', 'yh'].includes(a?.what) ? `${a.what}${a.i}` : null),
  },
  pole: {
    check: (p) => (pos(p.w) && pos(p.v) && pos(p.a) && isNum(p.theta, 0, 10) && Array.isArray(p.cases) && p.cases.length >= 2 && p.cases.length <= 4 && p.cases.every((c) => isNum(c.L, 0, 5) && isNum(c.R, 0, 5)) ? [] : ['a pole plate has w, v, a > 0, theta and 2 to 4 cases { L, R, shared? }']),
    steps: () => 2,
    view(p, step) {
      const rs = p.cases.map((c) => poleOf(p, c)); const key = ['excitation', 'inhibition', 'u'][step];
      const lines = [`u = w (L + R) − v S/(a + S),  S = L + R,  w = ${p.w}, v = ${p.v}, a = ${p.a}`, ...(p.cases.some((c) => c.shared === false) ? ['own pools: inhibition v L/(a + L) + v R/(a + R)'] : [])];
      const bars = p.cases.map((c, k) => bar(`${key}${k}`, nameOf(c, k), rs[k][key], step === 1 ? 'ice' : 'gold'));
      return { lines, bars, max: Math.max(p.theta, ...bars.map((b) => b.value)), ceiling: step === 2 ? { value: p.theta, label: L(`fires above θ = ${p.theta}`, `срабатывает выше θ = ${p.theta}`) } : undefined, caption: ours, cue: ['excitation from the flanks', 'one shared pool of inhibition', 'net input against θ'][step] };
    },
    answer(p, a) { const i = at(p.cases, a?.i); return i !== null && (a.what === 'u' || a.what === 'inhibition') ? poleOf(p, p.cases[i])[a.what] : null; },
    test: (p, a, v) => a?.what === 'fires' && at(p.cases, v) !== null && poleOf(p, p.cases[v - 1]).fires && p.cases.filter((c) => poleOf(p, c).fires).length === 1,
    bar: (p, a) => (a?.what === 'u' || a?.what === 'inhibition' ? `${a.what}${a.i - 1}` : null),
  },
  cc: {
    check: (p) => (isNums(p.shares, 0.01, 10, 2, 5) && Number.isInteger(p.cycles) && p.cycles >= 1 && p.cycles <= 4 ? [] : ['a cc plate has 2 to 5 shares and 1 to 4 cycles']),
    steps: (p) => p.cycles,
    view(p, step) {
      const c = K.ccLoop(p.shares, p.cycles).cycles[step];
      const bars = c.map((v, i) => bar(`c${step}g${i}`, L(`grouping ${i + 1}`, `группа ${i + 1}`), v, i === 0 ? 'gold' : 'sand'));
      return { lines: ['each cycle: x_i → x_i² / Σ_k x_k²'], bars, max: 1, caption: { en: `Our loop: after ${step} of ${p.cycles} cycles.`, ru: `Наш цикл: после ${step} из ${p.cycles} проходов.` }, cue: step ? `cycle ${step}` : 'fuzzy start' };
    },
    answer(p, a) { const r = K.ccLoop(p.shares, p.cycles); return a?.what === 'share' && Number.isInteger(a.cycle) && a.cycle >= 0 && a.cycle <= p.cycles && at(p.shares, a.i) !== null ? r.cycles[a.cycle][a.i - 1] : null; },
    bar: (p, a) => (a?.what === 'share' ? `c${a.cycle}g${a.i - 1}` : null),
  },
};
// u7 extension: models endgap, xjunction (documented in bipole-more.js)
Object.assign(MODELS, MORE_U7);
const model = (p) => MODELS[p?.model] ?? null;
const answerOf = (p, a) => { try { return model(p).answer(p, a); } catch { return null; } };

export const { KIND, check, steps, answer, test, order, facts, draw, view, askBar } = makeKind({
  KIND: 'bipole',
  check: (p) => (model(p) ? model(p).check(p) : [`a bipole plate's model is one of ${Object.keys(MODELS).join(', ')}`]),
  steps: (p) => model(p).steps(p),
  view: (p, { step, hide }) => { const v = model(p).view(p, step); return hide ? { ...v, bars: masked(v.bars, answerOf(p, hide)) } : v; },
  answer: (p, a) => model(p).answer(p, a),
  test: (p, a, v) => model(p).test?.(p, a, v) ?? false,
  askBar: (p, a) => model(p)?.bar(p, a) ?? null,
});
