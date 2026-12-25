// Authoring shorthands for the hand-written example courses. They only save typing: everything
// they return is plain mu-lesson/1 data, and the build (../build.mjs) validates the result with
// the same validator the app uses.

/**
 * A question with options.
 * @param {'predict'|'check'|'explain'|'transfer'} kind
 * @param {string} prompt
 * @param {number} answer index of the right option
 * @param {[string, string, number?][]} options [text, why] or [text, why, value]; each wrong
 *   option's why names the wrong model and what it would predict; value is the number the option
 *   states, required on every option of a predict or check that writes a number
 * @param {{ expr: string, set?: Record<string, unknown>, path?: string[] }} [computed] how the
 *   shown instrument computes the answer, required once two options state numbers; the build
 *   rejects the lesson if the right option's value disagrees
 * @returns {object} Ask (confidence is set on a predict)
 */
export function ask(kind, prompt, answer, options, computed) {
  return {
    kind, prompt, options: options.map(([text, why, value]) => ({ text, why, ...(value === undefined ? {} : { value }) })), answer,
    ...(kind === 'predict' ? { confidence: true } : {}),
    ...(computed ? { computed } : {}),
  };
}

/**
 * A claim that rests on the document. The build fills anchor.loc from the cited block.
 * @param {string} id
 * @param {string} text
 * @param {number} block block index in the SourceDoc
 * @param {string} quote copied character for character from that block
 * @returns {object} Claim
 */
export const doc = (id, text, block, quote) => ({ id, text, basis: 'document', anchor: { block, quote } });

/**
 * A claim that is the lesson author's own synthesis (general knowledge, a worked number, a bridge).
 * @param {string} id
 * @param {string} text
 * @returns {object} Claim
 */
export const own = (id, text) => ({ id, text, basis: 'author' });

/**
 * One step of a lesson.
 * @param {string} id
 * @param {string} phase a phase of the lesson's grammar
 * @param {string} title
 * @param {string} say at most 60 words
 * @param {string} ref instrument id
 * @param {object} view View
 * @param {object} [extra] ask, reveal, contrast, claims, fold
 * @returns {object} Step
 */
export const step = (id, phase, title, say, ref, view, extra = {}) => ({
  id, phase, title, say, show: { ref, view }, claims: [], ...extra,
});

/**
 * A glyph: a small drawing in a 100 x 100 box. Each shape is [t, at, size, tone, fill, extra].
 * @param {...[string, [number, number], [number, number], string, string, object?]} shapes
 * @returns {{ shapes: object[] }}
 */
export function glyph(...shapes) {
  return { shapes: shapes.map(([t, at, size, tone, fill, extra = {}]) => ({ t, at, size, tone, fill, ...extra })) };
}

/**
 * A graph node.
 * @param {string} id
 * @param {string} label
 * @param {object} [extra]
 * @returns {object}
 */
export const node = (id, label, extra = {}) => ({ id, label, ...extra });

/**
 * A graph edge.
 * @param {string} id
 * @param {string} from
 * @param {string} to
 * @param {object} [extra]
 * @returns {object}
 */
export const edge = (id, from, to, extra = {}) => ({ id, from, to, ...extra });

/**
 * The lesson envelope.
 * @param {object} fields id, unit, title, grammar, question, hook, instruments, steps, claims, intents
 * @returns {object} Lesson
 */
export const lesson = (fields) => ({ format: 'mu-lesson/1', ...fields });

/**
 * Attach each lesson's scene (mu-scene/1) as its last field. A lesson with no scene is an error:
 * every lesson of an example course carries one.
 * @param {Record<string, object>} lessons by unit id @param {Record<string, object>} scenes by the same ids
 * @returns {Record<string, object>}
 */
export function withScenes(lessons, scenes) {
  return Object.fromEntries(Object.entries(lessons).map(([key, one]) => {
    if (!Object.hasOwn(scenes, key)) throw new RangeError(`withScenes: lesson "${key}" has no scene`);
    return [key, { ...one, scene: scenes[key] }];
  }));
}
