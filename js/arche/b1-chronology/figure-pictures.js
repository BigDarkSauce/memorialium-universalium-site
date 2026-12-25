/**
 * Pattern B1: what the model states about an event that a picture may show (docs/research/43 "Pictures"). Pure.
 *
 *   bindOf(lesson, event, { livesHidden, sources, span }) -> { life?, source?, span } | null
 *
 * `life`: the first of the event's actors whose birth and death the model states (an actor without them has no life
 * to draw). `source`: the first source on the line that is about the event and whose kind is not being asked (the
 * date gap would hint at the answer of a source act). Lives stay away while an anachronism act waits, as the lives
 * row does. The timeline figure type (js/figure/timeline/pictures.js) draws from this; a quoted number comes first.
 */
import { intervalOf } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const year = (v) => (/^\d{4}$/u.test(String(v)) ? Number(v) : NaN);

/**
 * @param {object} lesson
 * @param {object} e a mu-chron/1 event
 * @param {{ livesHidden: boolean, sources: Array<{ id: string, kind: string }>, span: { from: number, to: number } }} on
 *   what the node's state shows, and the axis's years (the scale a source's page is drawn on)
 */
export function bindOf(lesson, e, { livesHidden, sources, span }) {
  const out = {};
  if (!livesHidden) {
    const a = list(lesson.model?.actors).find((x) => list(e.actors).includes(x.id) && Number.isFinite(year(x.born)) && Number.isFinite(year(x.died)));
    if (a) out.life = { id: a.id, name: a.name, born: year(a.born), died: year(a.died) };
  }
  const shown = new Map(list(sources).map((s) => [s.id, s]));
  const s = list(lesson.model?.sources).find((x) => list(x.about).includes(e.id) && shown.has(x.id) && shown.get(x.id).kind !== 'unknown');
  const made = s ? intervalOf(s.made) : null;
  if (s && made) out.source = { id: s.id, made: made.from };
  if (!out.life && !out.source) return null;
  return { ...out, span: { from: span.from, to: span.to } };
}
