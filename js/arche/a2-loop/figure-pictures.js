/**
 * Pattern A2, node pictures and the run's directions (docs/research/43, R3). Pure.
 * Once a node shows the run (the graph), the window's last computed step (up when it grows, down when a loss halves
 * it) is set on the lesson's run variable and propagated along the shown links by the model's own `propagate`:
 * each box's direction-only instrument moves one fixed step that way, and each link the run passed along keeps its
 * trail. Before the run is shown every picture stands at rest. A lesson without a table draws no picture and is
 * reported by picturesMissing (never decorated).
 *
 *   hasPictures(lessonId)        directionsOf(lesson, state) -> { dirs: { varId: dir }, ran: Set<linkId> }
 *   pictureFor(lessonId, v)      picturesMissing(lesson, lang)      pictureFaults(lesson)
 */
import * as I from '../../figure/_core/instruments.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { sameAsSiblings, unboundPictures } from '../../figure/_core/picture-checks.js';
import { propagate } from './model.js';

/** runVar: the variable whose computed series the run's graph plots. Until a spec carries `vars[].picture`. */
const TABLES = Object.freeze({
  's7-a2-tcp': Object.freeze({
    runVar: 'win',
    pics: Object.freeze({
      queue: I.stack,
      loss: I.drops,
      retx: (o) => I.beadRow({ ...o, n: 4, ink: 'b' }),
      win: I.vessel,
    }),
  }),
});

const list = (v) => (Array.isArray(v) ? v : []);
export const hasPictures = (lessonId) => Object.hasOwn(TABLES, String(lessonId));

export function directionsOf(lessonId, state) {
  const t = hasPictures(lessonId) ? TABLES[lessonId] : null;
  const s = list(state?.graph?.series);
  if (!t || s.length < 2 || s.at(-1) === s.at(-2)) return { dirs: {}, ran: new Set() };
  const dirs = propagate({ vars: list(state.vars), links: list(state.links) }, { set: { var: t.runVar, dir: s.at(-1) > s.at(-2) ? 'up' : 'down' } });
  const moved = (id) => dirs[id] !== undefined && dirs[id] !== 'none';
  return { dirs, ran: new Set(list(state.links).filter((l) => moved(l.from) && moved(l.to)).map((l) => l.id)) };
}

/** @param {string} lessonId @param {{ id: string, label: string, dir?: string }} v */
export function pictureFor(lessonId, v) {
  const make = hasPictures(lessonId) ? TABLES[lessonId].pics[v.id] : undefined;
  if (typeof make !== 'function') return null;
  return make({ dir: v.dir ?? 'none', name: v.id, subject: { en: v.label, ru: v.label } });
}

const labelOf = (v, lang) => v.label?.[lang] ?? v.label?.en ?? v.id;

export function picturesMissing(lesson, lang = 'en') {
  return pictureGaps(list(lesson?.model?.vars).map((v) => ({ id: v.id, family: 'quantity', picture: pictureFor(lesson?.id, { id: v.id, label: labelOf(v, lang) }) })), lang);
}

export function pictureFaults(lesson) {
  const vars = list(lesson?.model?.vars);
  const nodes = vars.map((v) => ({ id: v.id, picture: pictureFor(lesson?.id, { id: v.id, label: labelOf(v, 'en') }) }));
  return [...unboundPictures(nodes, { model: new Set(vars.map((v) => v.id)), quote: new Set() }), ...sameAsSiblings(nodes)];
}
