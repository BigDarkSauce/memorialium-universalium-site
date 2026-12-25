/**
 * Checks on a lesson's words, in every language it declares. Pure.
 * Nothing may be missing or over budget; a caption names only what is on the stage; a question does not
 * hold its answer; a numeral is stated by a claim or computed by the model.
 */

import { overBudget, namesEarly, mentions, numeralsIn } from './text.js';
import { presentBefore } from './staging.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

function reader(lesson, lang, out) {
  const table = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, owner, optional = false) => {
    const text = Object.hasOwn(table, key) && typeof table[key] === 'string' ? table[key] : undefined;
    if ((text === undefined || text.trim() === '') && !optional) out.push(fault('lesson-string-missing', owner, `"${key}" has no text in "${lang}"`));
    return text ?? (optional ? undefined : '');
  };
}

function questionWords(q, lang, t, out) {
  const card = { title: t(`${q.id}.hook`, q.id), body: t(`${q.id}.hookBody`, q.id) };
  const label = t(`${q.id}.label`, q.id);
  for (const problem of [...overBudget(card, lang), ...overBudget({ title: label, body: '' }, lang)]) out.push(fault('lesson-budget', q.id, `question "${q.id}" (${lang}): ${problem}`));
  const terms = q.answerTerms?.[lang];
  if (!Array.isArray(terms) || terms.length === 0) { out.push(fault('lesson-spoiler', q.id, `question "${q.id}" does not declare its answer's key terms in "${lang}"`)); return; }
  if (mentions(`${label} ${card.title} ${card.body}`, terms)) out.push(fault('lesson-spoiler', q.id, `question "${q.id}" (${lang}) names its own answer`));
}

function numberFaults(node, texts, lesson, lang, opts) {
  const declared = list(node.numbers);
  const claims = new Set(list(lesson.know.nodes).filter((n) => n.type === 'claim').map((n) => n.id));
  const observables = opts.observables ?? new Set(list(lesson.mech?.observables).map((o) => o.id));
  const out = [];
  for (const n of numeralsIn(texts.join(' '))) {
    const d = declared.find((x) => x.value === n);
    const backed = d && (claims.has(d.stated) || observables.has(d.computed));
    if (!backed) out.push(fault('lesson-number', node.id, `node "${node.id}" (${lang}) says ${n}, which no claim states and the model does not compute`));
  }
  return out;
}

function nodeWords(node, lesson, ix, lang, t, out, opts) {
  const card = { title: t(`${node.id}.title`, node.id), body: t(`${node.id}.body`, node.id) };
  const caption = t(`${node.id}.caption`, node.id, true);
  const callouts = Object.values(isObj(node.callouts) ? node.callouts : {}).map((key) => t(key, node.id));
  for (const problem of overBudget({ ...card, ...(caption === undefined ? {} : { caption }), callouts }, lang)) out.push(fault('lesson-budget', node.id, `node "${node.id}" (${lang}): ${problem}`));
  if (isObj(node.offers)) for (const option of list(node.offers.options)) t(`${option.id}.label`, node.id);
  if (isObj(node.act)) for (const choice of list(node.act.choices)) t(`${node.id}.choice.${choice}`, node.id);
  // The learner's own work needs its words too: a first hint, a name for each thing to order, a line for each step.
  if (isObj(node.act) && node.act.type !== 'predict' && node.act.type !== undefined) {
    t(`${node.id}.hint`, node.id);
    for (const item of list(node.act.items)) t(`${opts.itemPrefix ?? 'proc'}.${item}`, node.id);
    for (const step of list(node.act.steps)) t(`${node.id}.step.${step?.id}`, node.id);
  }
  const texts = [card.title, card.body, caption ?? '', ...callouts];
  const present = new Set([...presentBefore(ix, node.id), ...list(node.introduces)]);
  for (const id of namesEarly(texts.join(' '), opts.bodies ?? list(lesson.bodies), present, lang)) out.push(fault('lesson-early-name', node.id, `node "${node.id}" (${lang}) names "${id}" before it is on the stage`));
  out.push(...numberFaults(node, texts, lesson, lang, opts));
}

/**
 * @param {{ observables?: Set<string>, bodies?: object[], itemPrefix?: string }} [opts] for a lesson whose model is not a
 *   mechanism: the names its model computes, the things its cards may name, and the string prefix of a rebuild's items
 * @returns faults with codes lesson-string-missing, lesson-budget, lesson-early-name, lesson-spoiler, lesson-number
 */
export function checkWords(lesson, ix, opts = {}) {
  const out = [];
  const languages = list(lesson.languages).length ? lesson.languages : ['en'];
  for (const lang of languages) {
    const t = reader(lesson, lang, out);
    for (const q of list(lesson.reason.questions)) questionWords(q, lang, t, out);
    for (const node of list(lesson.reason.nodes)) nodeWords(node, lesson, ix, lang, t, out, opts);
  }
  return out;
}
