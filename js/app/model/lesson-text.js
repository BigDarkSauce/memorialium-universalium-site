/**
 * The text version of a lesson: everything the room shows, as an ordered list of plain blocks.
 * The room renders it into a visually hidden region for screen readers and for tests; it is also
 * what "copy as text" would give. Pure: strings in, strings out.
 *
 * The answer to a question is left out until the learner has settled that question, so the text
 * version never gives away what the visual version still withholds.
 */

import { stringsFor } from './strings.js';

const EN = stringsFor('en');

/** @typedef {{ tag: 'h1'|'h2'|'h3'|'p'|'li', text: string, step?: string, current?: boolean }} TextBlock */

const provenance = (claim, unitWord) => {
  if (claim.basis === 'document') return `From the document${claim.anchor?.loc !== undefined && claim.anchor?.loc !== null ? `, ${unitWord} ${claim.anchor.loc}` : ''}: “${claim.anchor?.quote ?? ''}”`;
  if (claim.basis === 'outside') return `From outside the document (${(claim.ext ?? []).length} record${(claim.ext ?? []).length === 1 ? '' : 's'})`;
  return 'The lesson author’s own synthesis';
};

function instrumentBlocks(inst) {
  const out = [{ tag: 'h3', text: `Figure: ${inst.title} (${inst.kind})` }];
  if (inst.epistemic?.represents) out.push({ tag: 'p', text: `It represents ${lower(inst.epistemic.represents)}.` });
  const labels = new Map();
  for (const n of inst.nodes ?? []) labels.set(n.id, n.label);
  for (const n of inst.nodes ?? []) out.push({ tag: 'li', text: [n.label, n.kind ? `(${n.kind})` : '', n.when !== undefined ? `, ${n.when}` : '', n.note ? `: ${n.note}` : ''].join(' ').replace(/\s+([,:])/g, '$1').trim() });
  for (const e of inst.edges ?? []) {
    const words = [e.label, e.kind && e.kind !== e.label ? e.kind : '', e.guard ? `when ${e.guard}` : '', e.sign ? `(${e.sign})` : ''].filter(Boolean).join(', ');
    out.push({ tag: 'li', text: `${labels.get(e.from) ?? e.from} → ${labels.get(e.to) ?? e.to}${words ? `: ${words}` : ''}` });
  }
  for (const p of inst.parts ?? []) out.push({ tag: 'li', text: `Part ${p.name} (${p.role}): ${p.what}` });
  for (const b of inst.breaks ?? []) out.push({ tag: 'li', text: `Fails at ${b.at} when ${b.when}: ${b.why}` });
  for (const f of inst.fns ?? []) out.push({ tag: 'li', text: `${f.label} = ${f.expr}` });
  for (const [name, v] of Object.entries(inst.vars ?? {})) {
    const range = v.type === 'enum' ? (v.values ?? []).join(' | ') : `${v.min} to ${v.max}`;
    out.push({ tag: 'li', text: `Variable ${name}: ${range}${v.unit ? ` ${v.unit}` : ''}, starts at ${v.init}` });
  }
  return out;
}

const lower = (text) => (text ? text[0].toLowerCase() + text.slice(1).replace(/[.]$/, '') : '');

function askBlocks(step, settled, t) {
  const ask = step.ask;
  const out = [{ tag: 'p', text: `${t(`text.${['predict', 'transfer', 'explain'].includes(ask.kind) ? ask.kind : 'check'}`)}: ${ask.prompt}`, step: step.id }];
  ask.options.forEach((option, i) => {
    const mark = settled ? (i === ask.answer ? t('text.correct') : '') : '';
    out.push({ tag: 'li', text: `${String.fromCharCode(97 + i)}. ${option.text}${mark}${settled && option.why ? `. ${option.why}` : ''}`, step: step.id });
  });
  return out;
}

/**
 * Build the text version.
 * @param {object} lesson a validated mu-lesson/1
 * @param {{ current?: number, settled?: Iterable<string>, unitWord?: string }} [o]
 *   current: index of the step on screen; settled: ids of steps whose question the learner has
 *   answered or skipped (their answers may be told); unitWord: "page" or "slide"
 * @returns {TextBlock[]}
 */
export function lessonText(lesson, o = {}) {
  const settled = new Set(o.settled ?? []);
  const unitWord = o.unitWord ?? 'page';
  const t = typeof o.t === 'function' ? o.t : EN;   // the headings of the text version follow the room's language
  const out = [
    { tag: 'h1', text: lesson.title },
    { tag: 'p', text: `${t('text.question')}: ${lesson.question}` },
    { tag: 'p', text: `${capital(lesson.hook?.kind ?? 'hook')}: ${lesson.hook?.text ?? ''}` },
  ];
  (lesson.steps ?? []).forEach((step, i) => {
    const current = i === o.current;
    out.push({ tag: 'h2', text: t('text.step', i + 1, lesson.steps.length, typeof t.phase === 'function' ? t.phase(step.phase) : step.phase, step.title), step: step.id, current });
    out.push({ tag: 'p', text: step.say, step: step.id, current });
    if (step.contrast) {
      out.push({ tag: 'p', text: `${t('text.misconception')}: ${step.contrast.misconception.say}`, step: step.id });
      out.push({ tag: 'p', text: `${t('text.corrected')}: ${step.contrast.corrected.say}`, step: step.id });
    }
    if (step.ask) out.push(...askBlocks(step, settled.has(step.id), t));
    for (const extra of step.fold ?? []) out.push({ tag: 'p', text: extra, step: step.id });
  });
  for (const inst of lesson.instruments ?? []) out.push(...instrumentBlocks(inst));
  if ((lesson.claims ?? []).length) out.push({ tag: 'h3', text: t('text.claims') });
  for (const claim of lesson.claims ?? []) out.push({ tag: 'li', text: `${claim.text} ${provenance(claim, unitWord)}` });
  return out.filter((b) => typeof b.text === 'string' && b.text.trim() !== '');
}

const capital = (text) => (text ? text[0].toUpperCase() + text.slice(1) : '');

/**
 * The text version as one string, a block per line.
 * @param {TextBlock[]} blocks
 * @returns {string}
 */
export function flatten(blocks) {
  return blocks.map((b) => (b.tag === 'li' ? `  - ${b.text}` : b.tag === 'p' ? b.text : `\n${b.text}`)).join('\n').trim();
}

/** Count the words of a text. @param {string} text @returns {number} */
export function words(text) {
  return (String(text ?? '').trim().match(/\S+/g) ?? []).length;
}
