/**
 * Pattern A1, file 7 of 8: CONTRACT. What the model represents, assumes, omits and cannot show
 * (MASTER_PROMPT 7.2), generated from the lesson's mechanism and from how this pattern draws it. Pure.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { contractOf } from '../../core/lesson2/index.js';

const list = (v) => (Array.isArray(v) ? v : []);

// FILL: what this pattern's picture itself simplifies, whatever the lesson (shown with the lesson's own limits).
const PICTURE = Object.freeze({
  en: Object.freeze([
    'The membrane is drawn as a short flat strip; a real one is a closed, folded sheet.',
    'Tokens are glyphs many times larger than the particles they stand for.',
    'One machine of each kind is drawn; a real membrane holds many.',
  ]),
  ru: Object.freeze([
    'Мембрана показана коротким плоским участком; настоящая замкнута и уложена складками.',
    'Частицы показаны значками, во много раз крупнее настоящих.',
    'Показана одна машина каждого вида; в настоящей мембране их много.',
  ]),
});

/**
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {object} compiled from compile()
 * @param {string} [lang]
 * @returns {object} the fields of lesson2's contractOf, plus `picture`, `fidelity` and how each entity is drawn
 */
export function contractFor(lesson, compiled, lang = 'en') {
  const base = contractOf(lesson, lang);
  const drawn = new Map(compiled.seated.map((s) => [s.entity, s]));
  return {
    ...base,
    entities: base.entities.map((e) => ({ ...e, drawnAs: drawn.get(e.id)?.outline ? 'outline' : drawn.has(e.id) ? 'part' : 'not drawn' })),
    fidelity: [
      ...list(lesson.bodies).map((b) => ({ id: b.id, level: b.fidelity, ...(b.source ? { source: `${b.source.database} ${b.source.entry}` } : {}) })),
      ...compiled.seated.filter((s) => s.outline).map((s) => ({ id: s.id, level: 'F0' })),
    ],
    picture: [...(PICTURE[lang] ?? PICTURE.en)],
    stochastic: !base.deterministic,
  };
}
