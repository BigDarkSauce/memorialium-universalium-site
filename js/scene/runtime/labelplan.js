// Which labels a frame may show (research note 18, C.3; critic round 1, item 3). Pure: no DOM.
//
// The references show one callout at a time. So a frame carries: the step's one callout; at most
// two readouts, and only of the actors the step is about (or the one the learner selected); and a
// name pin only for the actor under the pointer or the selected one. An actor that is still a
// drawing on the page, or has not been added, never gets a pin or a readout.
//
//   planLabels({ step, selected, hovered, actors, quantities, values }) -> { callout, pins, readouts, subjects }
//     step        { on, callout: { on, text } | null, who? }   who: the actors the verbs of the step act on
//     actors      { id: { lift, alpha } }        as drawn now
//     quantities  [{ id, show: { on, as } }]     the scene's, in spec order
//     values      { quantityId: number }
//   screenRect(box, project) -> { x, y, w, h } | null     the rectangle a world box covers on the stage
//   invitedVars(scene, stepSpec) -> [variable name]        the controls a `handover` step hands over

export const READOUTS_PER_STEP = 2;

const list = (x) => (x === null || x === undefined ? [] : Array.isArray(x) ? x : [x]);
const standing = (a) => Boolean(a) && a.lift >= 1 && a.alpha > 0.5;

/** @returns {{ callout: string | null, pins: string[], readouts: string[], subjects: string[] }} */
export function planLabels({ step, selected = null, hovered = null, actors = {}, quantities = [], values = {} }) {
  const calloutOn = step?.callout?.text && actors[step.callout.on] ? step.callout.on : null;
  const pins = [];
  for (const id of [selected, hovered]) if (id && standing(actors[id]) && !pins.includes(id)) pins.push(id);
  // whom the frame is about, most important first
  const subjects = [];
  for (const id of [selected, ...list(step?.on), step?.callout?.on]) if (id && actors[id] && !subjects.includes(id)) subjects.push(id);
  // one readout per subject in turn, so two subjects each show a value before one shows two
  const per = subjects.map((id) => (standing(actors[id]) ? quantities.filter((q) => q.show?.on === id && Number.isFinite(values[q.id])) : []));
  const readouts = [];
  const fill = (lists) => {
    for (let round = 0; readouts.length < READOUTS_PER_STEP && lists.some((qs) => qs.length > round); round += 1) {
      for (const qs of lists) if (qs.length > round && readouts.length < READOUTS_PER_STEP && !readouts.includes(qs[round].id)) readouts.push(qs[round].id);
    }
  };
  fill(per);
  // a step whose subject carries no value (a load that rises) may show what its verbs act on instead
  if (readouts.length === 0) fill(list(step?.who).filter((id) => !subjects.includes(id)).map((id) => (standing(actors[id]) ? quantities.filter((q) => q.show?.on === id && Number.isFinite(values[q.id])) : [])));
  return { callout: calloutOn, pins, readouts, subjects };
}

/**
 * @param {{ min: number[], max: number[] } | null} box
 * @param {(p: number[]) => { x: number, y: number } | null} project
 * @returns {{ x: number, y: number, w: number, h: number } | null} null when any corner is behind the eye
 */
export function screenRect(box, project) {
  if (!box) return null;
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  for (let i = 0; i < 8; i += 1) {
    const p = project([i & 1 ? box.max[0] : box.min[0], i & 2 ? box.max[1] : box.min[1], i & 4 ? box.max[2] : box.min[2]]);
    if (!p) return null;
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Does an expression name a variable? Its identifiers are compared whole, so "R2" is not found in "R20". */
const mentions = (expr, name) => typeof expr === 'string' && expr.split(/[^A-Za-z0-9_.]+/).includes(name);

/**
 * The rule variables a `handover` step gives to the learner. In order of trust: a variable that
 * feeds a parameter of the actor the step points at ("r2.R": "R2"); else the real-valued variables
 * no step ever sets (they were always the learner's); else every real-valued variable.
 * @param {object} scene mu-scene/1 @param {object} stepSpec one of scene.steps
 * @returns {string[]}
 */
export function invitedVars(scene, stepSpec) {
  const vars = scene?.rule?.vars ?? {};
  const names = Object.keys(vars);
  if (!stepSpec || stepSpec.shot !== 'handover' || names.length === 0) return [];
  const who = [stepSpec.callout?.on, ...list(stepSpec.on), ...list(stepSpec.do).flatMap((a) => list(a.who))].filter(Boolean);
  const direct = [];
  for (const [key, value] of Object.entries(scene.rule.params ?? {})) {
    if (!who.some((id) => key.startsWith(`${id}.`))) continue;
    for (const name of names) if ((value === name || mentions(value, name)) && !direct.includes(name)) direct.push(name);
  }
  if (direct.length > 0) return direct;
  const real = names.filter((n) => (vars[n]?.type ?? 'real') !== 'int' && (vars[n]?.type ?? 'real') !== 'bool');
  const set = new Set((scene.steps ?? []).flatMap((s) => list(s.do).flatMap((a) => Object.keys(a.set ?? {}))));
  const untouched = real.filter((n) => !set.has(n));
  return untouched.length > 0 ? untouched : real;
}
