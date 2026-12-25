/**
 * Linked figures (plan 3.7, first two types). A figure draws the same state the stage draws, under the
 * same ids: hovering a bar tells the room which stage bodies it stands for, and the room can light a bar
 * when the learner points at those bodies.
 *
 *   const figure = mountFigure(host, 'bar-ledger' | 'trace', { label })
 *   figure.update(figureData)    figureData is `frame(...).figure` from a pattern
 *   figure.onHover(cb)           cb({ id, ids }) on entering a mark that stands for stage bodies; cb(null) on leaving
 *   figure.highlight(ids)        light every mark that stands for one of these stage ids ([] clears)
 *   figure.dispose()
 */
import { createSurface } from './_core/draw.js';
import { frameAt as barLedger, MODEL as BAR_LEDGER, COMPACT as BAR_LEDGER_COMPACT } from './bar-ledger/model.js';
import { frameAt as trace, MODEL as TRACE, COMPACT as TRACE_COMPACT } from './trace/model.js';

import * as dotPlot from './dot-plot/model.js';
import * as numberLine from './number-line/model.js';
import * as axesCurve from './axes-curve/model.js';
import * as formula from './formula/model.js';
import { chartType, treeType } from './capstone-types.js';
import * as evidenceMap from './evidence-map/model.js';
import * as timeline from './timeline/model.js';
import * as matrix from './matrix/model.js';
import * as decisionTree from './decision-tree/model.js';
import * as causalChain from './causal-chain/model.js';
import * as annotatedPassage from './annotated-passage/model.js';
import * as tradeoff from './tradeoff/model.js';
import * as stockFlow from './stock-flow/model.js';
import * as frequencyTree from './frequency-tree/model.js';
import * as massBalance from './mass-balance/model.js';
import * as gradientWall from './gradient-wall/model.js';
import * as cycleRing from './cycle-ring/model.js';
import * as stateCycle from './state-cycle/model.js';
import * as feedbackLoop from './feedback-loop/model.js';
import * as circuitLoop from './circuit-loop/model.js';

/**
 * The figure types of the engine (plan 3.7): pure models that turn data into objects of a mu-fig/1
 * description, drawn by js/figure/stage.js. Each exports ID, scaleOf, placesOf and objectsOf.
 */
export const FIGURE_TYPES = Object.freeze({
  [dotPlot.ID]: dotPlot, [numberLine.ID]: numberLine, [axesCurve.ID]: axesCurve, [formula.ID]: formula,
  [chartType.ID]: chartType, [treeType.ID]: treeType,
  [evidenceMap.ID]: evidenceMap,
  [timeline.ID]: timeline,
  [matrix.ID]: matrix,
  [decisionTree.ID]: decisionTree,
  [causalChain.ID]: causalChain,
  [annotatedPassage.ID]: annotatedPassage,
  [tradeoff.ID]: tradeoff,
  [stockFlow.ID]: stockFlow,
  [frequencyTree.ID]: frequencyTree,
  [massBalance.ID]: massBalance,
  [gradientWall.ID]: gradientWall,
  [cycleRing.ID]: cycleRing,
  [feedbackLoop.ID]: feedbackLoop,
  [circuitLoop.ID]: circuitLoop,
  [stateCycle.ID]: stateCycle,
});

const KINDS = Object.freeze({
  'bar-ledger': Object.freeze({ model: BAR_LEDGER, compact: BAR_LEDGER_COMPACT, frameAt: barLedger, label: 'Counts on each side' }),
  trace: Object.freeze({ model: TRACE, compact: TRACE_COMPACT, frameAt: trace, label: 'Count over time' }),
});
export const FIGURE_KINDS = Object.freeze(Object.keys(KINDS));
const DIM = '0.35';

/** The drawing size of a figure: 320 by 200, or 320 by 140 when compact (two fit a 320 by 300 rail). */
export const figureSize = (kind, compact = false) => {
  if (!Object.hasOwn(KINDS, kind)) throw new RangeError(`unknown figure "${kind}"; figures: ${FIGURE_KINDS.join(', ')}`);
  const m = compact ? KINDS[kind].compact : KINDS[kind].model;
  return { w: m.w, h: m.h };
};

/**
 * @param {Element} host
 * @param {'bar-ledger'|'trace'} kind
 * @param {{ label?: string, compact?: boolean }} [opts] `compact`: the 140-high drawing
 */
export function mountFigure(host, kind, { label, compact = false } = {}) {
  if (!Object.hasOwn(KINDS, kind)) throw new RangeError(`unknown figure "${kind}"; figures: ${FIGURE_KINDS.join(', ')}`);
  const { frameAt, label: fallback } = KINDS[kind];
  const model = compact ? KINDS[kind].compact : KINDS[kind].model;
  const surface = createSurface(host, model, label ?? fallback);
  let primitives = [];
  let lit = new Set();
  let hover = null;
  let disposed = false;

  const linked = () => primitives.filter((p) => p.ids?.length);
  function shade() {
    for (const p of linked()) {
      const node = surface.nodeOf(p.id);
      if (!node) continue;
      const on = lit.size === 0 || p.ids.some((id) => lit.has(id));
      node.style.setProperty('opacity', on ? '1' : DIM);
    }
  }

  function over(event) {
    if (!hover) return;
    const id = event.target?.dataset?.figureId;
    const mark = id ? primitives.find((p) => p.id === id && p.ids?.length) : null;
    hover(mark ? { id: mark.id, ids: [...mark.ids] } : null);
  }
  const out = () => { if (hover) hover(null); };
  surface.svg.addEventListener('pointerover', over);
  surface.svg.addEventListener('pointerleave', out);

  return {
    kind,
    update(data) {
      if (disposed) return;
      primitives = frameAt(model, data ?? null);
      surface.draw(primitives);
      shade();
    },
    onHover(cb) { hover = typeof cb === 'function' ? cb : null; },
    highlight(ids = []) { lit = new Set(ids); shade(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      surface.svg.removeEventListener('pointerover', over);
      surface.svg.removeEventListener('pointerleave', out);
      surface.dispose();
    },
  };
}
