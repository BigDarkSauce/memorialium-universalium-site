// draftCapstone: the course's final lesson with no model. A statechart with one state per unit
// (per chapter, or per run of chapters, when there are too many for a lesson chart), joined in
// the document's own order. It claims only what can be computed: that the last part is reachable
// from "not yet read", in how many transitions, and that every part lies on that path. The
// prediction asks for that number before the chart is played. Its claims are marked as the
// author's synthesis, since the order is read off the outline rather than quoted.

import { LESSON_FORMAT, LIMITS } from '../ir/schema.js';
import { fixLesson } from '../ir/fix.js';
import { validateCourse } from '../ir/course.js';
import { COURSE_FORMAT } from '../ir/schema.js';
import { teachableUnits } from '../ir/units.js';
import { label, speaker } from './draft-text.js';

const MAX_PARTS = LIMITS.statechart.states - 1; // one state is "not yet read"

/** Parts of the course, few enough for a lesson chart: units, else chapters, else runs of chapters. */
function partsOf(outline) {
  const chapters = outline?.chapters ?? [];
  if (chapters.flatMap((c) => c.units ?? []).length === 0) throw new RangeError('draftCapstone: the outline has no units');
  // reference lists, title pages and the like are not parts of the path a reader learns along
  const taught = new Set(teachableUnits(outline).map((u) => u.id));
  const units = chapters.flatMap((c) => c.units ?? []).filter((u) => taught.has(u.id));
  if (units.length <= MAX_PARTS) return units.map((u) => ({ title: u.title || u.id, units: [u.id] }));
  const runsOf = (items, title) => {
    const size = Math.ceil(items.length / MAX_PARTS);
    const runs = [];
    for (let i = 0; i < items.length; i += size) {
      const run = items.slice(i, i + size);
      runs.push({ title: run.length > 1 ? `${title(run[0])} … ${title(run[run.length - 1])}` : title(run[0]), units: run.flatMap((r) => r.units) });
    }
    return runs;
  };
  const byChapter = chapters.map((c) => ({ title: c.title || c.id, units: (c.units ?? []).filter((u) => taught.has(u.id)).map((u) => u.id) })).filter((c) => c.units.length > 0);
  // too few chapters would put most units on one state, which ties nothing together: use runs of units instead
  const lumped = byChapter.some((c) => c.units.length > Math.max(2, Math.ceil(units.length / 2)));
  if (lumped) return runsOf(units.map((u) => ({ title: u.title || u.id, units: [u.id] })), (p) => p.title);
  if (byChapter.length <= MAX_PARTS) return byChapter;
  return runsOf(byChapter, (p) => p.title);
}

/**
 * "In how many transitions?" The answer is not written down here: the validator plays `path` on
 * the chart and counts (ask.computed), and refuses the lesson when the option marked right
 * states another number.
 */
function countAsk(t, kind, n, start, last, path) {
  const values = [n - 1, n, n + 1]; // n is at least 1, so all three are distinct and none is negative
  return {
    kind, prompt: t('capPredictPrompt', { start, last }),
    options: values.map((v) => ({ text: t('capSteps', { n: v }), why: v === n ? t('capRight') : t('capWrong', { n }), value: v })),
    answer: values.indexOf(n), ...(kind === 'predict' ? { confidence: true } : {}),
    computed: { expr: 'steps', path },
  };
}

function chartOf(t, parts) {
  const last = parts.length;
  const nodes = [
    { id: 'start', label: t('capStart'), kind: 'initial', from: [parts[0].units[0]] },
    ...parts.map((p, i) => ({ id: `p${i + 1}`, label: label(p.title), kind: i === last - 1 ? 'terminal' : 'state', from: p.units })),
  ];
  const edges = parts.map((p, i) => ({ id: `r${i + 1}`, from: i === 0 ? 'start' : `p${i}`, to: `p${i + 1}`, label: t('capEvent'), units: [...new Set([...(i === 0 ? [] : parts[i - 1].units.slice(-1)), ...p.units.slice(0, 1)])] }));
  return {
    id: 'path', kind: 'statechart', title: label(t('capTitle')),
    epistemic: {
      represents: t('capRepresents'), question: t('capChartQuestion'), assumptions: [t('capAssume')], simplifications: [t('capSimplify')],
      behaviour: 'deterministic', establishes: [t('capEstablishes')], cannot: [t('capCannot')], check: countAsk(t, 'check', last, nodes[0].label, nodes[last].label, edges.map((e) => e.id)),
    },
    nodes, edges,
    props: [
      { kind: 'reach', state: `p${last}`, expect: 'holds' },
      { kind: 'always-can-reach', state: `p${last}`, expect: 'holds' },
    ],
  };
}

/**
 * Check a capstone lesson the way the course gate does: the lesson itself, then the rule that
 * every unit appears on a state or a transition. Deterministic fixes are applied first.
 * @param {object} lesson
 * @param {{ source: object, outline: object }} ctx
 * @returns {{ lesson: object, ok: boolean, faults: import('../ir/shape.js').Fault[] }} fault paths start at the lesson
 */
export function checkCapstoneLesson(lesson, { source, outline }) {
  const fixed = fixLesson(lesson, { source, outline, capstone: true });
  const course = { format: COURSE_FORMAT, course: { id: 'capstone-check' }, source, outline, lessons: { capstone: fixed.lesson } };
  const prefix = 'lessons.capstone';
  const faults = validateCourse(course, source).faults
    .filter((f) => f.path === prefix || f.path.startsWith(`${prefix}.`) || f.path.startsWith(`${prefix}[`))
    .map((f) => ({ ...f, path: f.path.slice(prefix.length).replace(/^\./, ''), ...(f.fix ? { fix: { ...f.fix, at: f.fix.at.slice(2) } } : {}) }));
  return { lesson: fixed.lesson, ok: faults.length === 0, faults };
}

/**
 * Build the capstone lesson without any model.
 * @param {{ source: object, outline: object }} input
 * @returns {{ lesson: object, ok: boolean, faults: import('../ir/shape.js').Fault[] }}
 * @throws {RangeError} the outline has no units
 */
export function draftCapstone({ source, outline }) {
  const parts = partsOf(outline);
  const t = speaker(source?.lang);
  const chart = chartOf(t, parts);
  const n = parts.length;
  const startLabel = chart.nodes[0].label;
  const lastLabel = chart.nodes[n].label;
  const allIds = [...chart.nodes.map((x) => x.id), ...chart.edges.map((x) => x.id)];
  const show = (view) => ({ ref: 'path', view });
  const lesson = {
    format: LESSON_FORMAT, id: 'l-capstone', unit: 'capstone', title: label(source?.meta?.title || t('capTitle'), 90), grammar: 'inquiry',
    question: t('capQuestion'), hook: { kind: 'gap', text: t('capHook'), resolvedIn: 's3' },
    instruments: [chart],
    steps: [
      { id: 's1', phase: 'orientation', title: t('capIntroTitle'), say: t('capIntro'), show: show({ reveal: ['start'], focus: ['start'], frame: 'overview' }), claims: ['k2'] },
      { id: 's2', phase: 'prediction', title: t('predictTitle'), say: t('capPredictSay'), show: show({ reveal: chart.nodes.map((x) => x.id), frame: 'overview' }), ask: countAsk(t, 'predict', n, startLabel, lastLabel, chart.edges.map((e) => e.id)), claims: ['k2'] },
      { id: 's3', phase: 'explanation', title: t('capRevealTitle'), say: t('capReveal'), show: show({ reveal: allIds, play: { path: chart.edges.map((e) => e.id) }, frame: 'overview' }), reveal: 'rule', claims: ['k1'] },
      { id: 's4', phase: 'transfer', title: t('transferTitle'), say: t('capTransfer'), show: show({ reveal: 'all', frame: 'overview' }), reveal: 'transfer', claims: ['k2'] },
    ],
    claims: [{ id: 'k1', text: t('capClaim', { n }), basis: 'author' }, { id: 'k2', text: t('capOwn'), basis: 'author' }],
  };
  return checkCapstoneLesson(lesson, { source, outline });
}
