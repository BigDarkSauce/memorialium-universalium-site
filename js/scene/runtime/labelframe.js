// What the label layer is handed for one frame (labels/labels.js update): the projected anchors and
// screen rectangles of the callout, the pins and the readouts the plan allows, and what to keep clear.
// No DOM: it reads the world and the camera's projection it is given.
//
//   labelFrame({ world, step, acted, st, quantities, values, project }) -> { callout, pins, readouts, avoid }

import { planLabels, screenRect } from './labelplan.js';

const OTHERS_WEIGHT = 0.3; // how much covering an actor the step is not about counts, against one it is about

/**
 * @param {object} o
 * @param {object} o.world js/scene/world/world.js @param {object} o.step the compiled step on show
 * @param {string[]} o.acted the actors the step's verbs act on
 * @param {{ selected: string | null, hover: string | null, hoverAt: number[] | null }} o.st
 * @param {object[]} o.quantities @param {Record<string, unknown>} o.values
 * @param {(p: number[] | null) => { x: number, y: number } | null} o.project
 */
export function labelFrame({ world, step, acted, st, quantities, values, project }) {
  const shown = {};
  for (const a of world.actors.values()) if (a.state) shown[a.id] = { lift: a.state.lift, alpha: a.state.alpha };
  // a step that runs the rule may show the values of what its verbs act on (labelplan.js)
  const plan = planLabels({ step: { ...step, who: step.run ? acted : [] }, selected: st.selected, hovered: st.hover, actors: shown, quantities, values });
  const rectOf = (id) => (shown[id] && shown[id].lift > 0.001 && shown[id].alpha > 0.05 ? screenRect(world.boxOf(id), project) : null);
  const off = { x: NaN, y: NaN };
  const pins = plan.pins.map((id) => (id === st.hover && st.hoverAt && id !== st.selected ? { id, ...(project(st.hoverAt) ?? off), rect: null } : { id, ...(project(world.anchor(id)) ?? off), rect: rectOf(id) }));
  const readouts = plan.readouts.map((qid) => {
    const on = quantities.find((q) => q.id === qid).show.on;
    return { id: qid, ...(project(world.centreOf(on)) ?? off), rect: rectOf(on) };
  });
  // an actor the shot leaves out of the frame still has its sentence: the callout stands alone then
  const callout = plan.callout ? { ...(project(world.anchor(plan.callout, 'callout')) ?? off), rect: rectOf(plan.callout) } : null;
  // what the step is about is kept clear; whatever else stands is covered only when nothing else is free
  // (the rectangle of a box overstates the thing in it: a tenth is taken off every side)
  const avoid = [];
  for (const id of Object.keys(shown)) {
    const r = rectOf(id);
    // `full`: the whole rectangle, which a readout keeps clear of where it can (labels/layout.js)
    if (r && !world.actors.get(id).model.flows) avoid.push({ x: r.x + r.w * 0.1, y: r.y + r.h * 0.1, w: r.w * 0.8, h: r.h * 0.8, k: plan.subjects.includes(id) ? 1 : OTHERS_WEIGHT, full: { x: r.x, y: r.y, w: r.w, h: r.h } });
  }
  return { callout, pins, readouts, avoid };
}
