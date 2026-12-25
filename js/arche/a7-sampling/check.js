/**
 * Pattern A7: can every picture of a lesson be drawn? Pure.
 *
 * The lesson check of js/core cannot ask this (the core does not know a pattern), so a lesson could pass it
 * and fail on the sheet: more marks than a figure may hold, a column taller than its box, a label with no
 * free place. Here every node is drawn as the room would draw it: on both sheets, in each language, as it
 * opens, with its prediction committed, at every sample size the learner may set, and small for the graph.
 *
 *   figureFaults(lesson) -> [{ code: 'lesson-figure', id: nodeId, message }]
 */
import { stateAt } from '../../core/reason/index.js';
import { validateFig } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { sampleConfig } from '../../core/lesson2/sample-run.js';
import { rolesOf } from './roles.js';
import { begin } from './beats.js';
import { stateOf } from './state.js';
import { pictureOf, transition } from './figure.js';
import { stateFor } from './node-state.js';

const list = (v) => (Array.isArray(v) ? v : []);
const MAX_FAULTS = 40;

/** Every way the room can show one node: [what, question state, learner's params]. */
function waysOf(lesson, node, cfg) {
  const ways = [['as it opens', stateFor(lesson, node.id), undefined]];
  if (cfg.nodes[node.id]?.prediction !== undefined) ways.push(['with its prediction committed', stateFor(lesson, node.id, { committed: list(node.act?.choices)[0] ?? '0' }), undefined]);
  if (list(node.free).includes('n')) for (let n = 1; n <= cfg.compiled.nMax; n += 1) ways.push([`at sample size ${n}`, stateFor(lesson, node.id), { n }]);
  return ways;
}

/**
 * @param {object} lesson a mu-lesson/2 lesson of this pattern that the core's lesson check accepts
 * @returns {{ code: string, id: string, message: string }[]} never throws for a lesson's content
 */
export function figureFaults(lesson) {
  const out = []; const seen = new Set();
  const report = (id, message) => {
    const key = `${id}|${message}`;
    if (seen.has(key) || out.length >= MAX_FAULTS) return;
    seen.add(key); out.push({ code: 'lesson-figure', id, message });
  };
  let cfg;
  try { rolesOf(lesson); cfg = sampleConfig(lesson); } catch (e) { return [{ code: 'lesson-figure', id: '', message: `the lesson cannot be drawn by this pattern: ${String(e?.message ?? e).slice(0, 160)}` }]; }
  const languages = list(lesson.languages).length ? lesson.languages : ['en'];
  const checked = { inks: FIG_INKS };
  for (const node of list(lesson.reason?.nodes)) {
    for (const lang of languages) for (const [what, qs, params] of waysOf(lesson, node, cfg)) {
      try {
        const s = stateAt(lesson, qs, { lang });
        const state = stateOf(lesson, null, s, begin(lesson, null, s, null, params ? { params } : {}), { lang });
        for (const compact of [false, true]) {
          const sheet = compact ? 'compact' : 'wide';
          for (const p of [pictureOf(state, { compact }), transition(null, state, { compact })]) {
            for (const f of validateFig(p.fig, checked)) report(node.id, `node "${node.id}" (${lang}, ${sheet} sheet, ${what}): ${f.message}`);
          }
        }
        for (const f of validateFig(pictureOf(state, { thumb: true }).fig, checked)) report(node.id, `node "${node.id}" (thumbnail, ${what}): ${f.message}`);
      } catch (e) {
        if (!(e instanceof RangeError) && e?.name !== 'SampleError' && e?.name !== 'ReasonError') throw e;
        report(node.id, `node "${node.id}" (${lang}, ${what}) cannot be drawn: ${String(e.message).slice(0, 200)}`);
      }
    }
  }
  return out;
}
