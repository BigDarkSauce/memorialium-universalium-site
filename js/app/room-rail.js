/**
 * The rail of a lesson room: one step at a time. Phase strip, the question wall (on the opening
 * step), title, the step's sentence of at most sixty words, the ask, and the way on. Everything
 * here is drawn from a plain description of the step's state; the room decides, the rail shows.
 *
 * Every word the rail says of its own comes from model/strings.js, in the language of the document
 * the lesson was made from (s.t); the lesson's sentences are the lesson's.
 */
import { h, button, linkButton, fill, notice } from './dom.js';
import { stringsFor } from './model/strings.js';

const CONFIDENCE = Object.freeze(['guess', 'fairly-sure', 'certain']);
let groupSeq = 0;

function phaseStrip(strip, on, t) {
  return h('ol.mu-phases', { 'aria-label': t('phases.label') }, strip.map((p) => {
    const cls = ['mu-phases__item', p.current ? 'is-current' : '', p.done ? 'is-done' : '', p.present ? '' : 'is-absent'];
    const name = t.phase(p.phase);
    return h('li', { class: cls, 'aria-current': p.current ? 'step' : undefined, title: p.present ? undefined : t('phases.absent', name) },
      p.present && !p.current ? h('button', { type: 'button', title: t('phases.goto', name), on: { click: () => on.goto(p.first) } }, name) : h('span', null, name));
  }));
}

function hookCard(lesson, grammar, kind, t) {
  const wall = t(`wall.${grammar}`);
  if (kind === 'opens') {
    const head = ['puzzle', 'paradox', 'stakes', 'gap'].includes(lesson.hook.kind) ? t(`hook.${lesson.hook.kind}`) : t('hook.other');
    return h('section.mu-wall', { 'aria-label': wall },
      h('p.mu-caps', null, wall), h('h3.mu-wall__question', null, lesson.question),
      h('p.mu-wall__hook', null, h('span.mu-label', null, `${head}. `), lesson.hook.text));
  }
  return h('p.mu-wall.mu-wall--paid', null, h('span.mu-label', null, t('hook.paid')), lesson.hook.text);
}

function optionList(ask, name, { disabled, chosen, results }, t) {
  return h('div.mu-options', { role: 'radiogroup', 'aria-label': t('options.label') }, ask.options.map((option, i) => {
    const result = results ? (i === ask.answer ? 'correct' : i === chosen ? 'wrong' : undefined) : undefined;
    return h('label.mu-option', { dataset: { result, option: i } },
      h('input', { type: 'radio', name, value: i, disabled, checked: chosen === i }),
      h('span.mu-option__text', null, option.text),
      results && option.why ? h('span.mu-option__why', null, option.why) : null);
  }));
}

const confidently = (t, confidence) => (CONFIDENCE.includes(confidence) ? t(`confidently.${confidence}`) : '');

function predictForm(step, gate, grammar, on, t) {
  const name = `mu-predict-${(groupSeq += 1)}`;
  const committed = gate.status === 'committed';
  const options = optionList(step.ask, name, { disabled: gate.status !== 'open', chosen: committed ? gate.choice : undefined, results: false }, t);
  if (gate.status !== 'open') {
    return h('fieldset.mu-ask', { dataset: { ask: 'predict', status: gate.status } },
      h('legend.mu-ask__prompt', null, step.ask.prompt), options,
      h('p.mu-caption', { dataset: { role: 'gate-status' } }, committed ? t('predict.committed', confidently(t, gate.confidence)) : t('predict.skipped')));
  }
  const commit = button(t('predict.commit'), { kind: 'ink', attrs: { disabled: true, dataset: { act: 'commit' } } });
  const confidence = h('div.mu-confidence', { role: 'radiogroup', 'aria-label': t('confidence.label') },
    CONFIDENCE.map((value) => h('label', null, h('input', { type: 'radio', name: `${name}-c`, value }), t(`confidence.${value}`))));
  const form = h('fieldset.mu-ask', { dataset: { ask: 'predict', status: 'open' } },
    h('legend.mu-ask__prompt', null, h('span.mu-caps.mu-ask__fixture', null, t(`lectern.${grammar}`)), step.ask.prompt), options,
    h('div.mu-split', null, confidence, commit),
    button(t('predict.skip'), { kind: 'quiet', onClick: () => on.skipPredict(step), attrs: { dataset: { act: 'skip-predict' } } }));
  const read = () => ({ choice: form.querySelector(`input[name="${name}"]:checked`)?.value, confidence: form.querySelector(`input[name="${name}-c"]:checked`)?.value });
  form.addEventListener('change', () => { const r = read(); commit.disabled = r.choice === undefined || r.confidence === undefined; });
  commit.addEventListener('click', () => { const r = read(); if (r.choice !== undefined && r.confidence) on.commit(step, Number(r.choice), r.confidence); });
  return form;
}

function explainForm(step, status, on, t) {
  if (status.status === 'answered') {
    return h('fieldset.mu-ask', { dataset: { ask: 'explain', status: 'answered' } }, h('legend.mu-ask__prompt', null, step.ask.prompt),
      h('blockquote', null, status.text ?? ''), h('p.mu-caption', null, t('explain.kept')),
      optionList(step.ask, `mu-explain-${(groupSeq += 1)}`, { disabled: true, chosen: step.ask.answer, results: true }, t));
  }
  const area = h('textarea.mu-textarea', { 'aria-label': t('explain.label'), placeholder: t('explain.placeholder'), maxlength: 2000 });
  const save = button(t('explain.keep'), { kind: 'ink', attrs: { disabled: true, dataset: { act: 'explain' } } });
  area.addEventListener('input', () => { save.disabled = area.value.trim().length < 3; });
  save.addEventListener('click', () => on.explain(step, area.value.trim()));
  return h('fieldset.mu-ask', { dataset: { ask: 'explain', status: status.status } }, h('legend.mu-ask__prompt', null, step.ask.prompt), area, h('div.mu-cluster', null, save));
}

function checkForm(step, status, on, t) {
  const name = `mu-check-${(groupSeq += 1)}`;
  const kind = step.ask.kind;
  if (status.status === 'answered') {
    return h('fieldset.mu-ask', { dataset: { ask: kind, status: 'answered', correct: String(status.correct) } }, h('legend.mu-ask__prompt', null, step.ask.prompt),
      optionList(step.ask, name, { disabled: true, chosen: status.choice, results: true }, t),
      h('p.mu-caption', { dataset: { role: 'ask-result' } }, status.correct ? t('check.right') : t('check.wrong')));
  }
  const answer = button(kind === 'transfer' ? t('check.answerTransfer') : t('check.answer'), { kind: 'ink', attrs: { disabled: true, dataset: { act: 'answer' } } });
  const form = h('fieldset.mu-ask', { dataset: { ask: kind, status: status.status } }, h('legend.mu-ask__prompt', null, step.ask.prompt),
    optionList(step.ask, name, { disabled: false, results: false }, t), h('div.mu-cluster', null, answer),
    status.status === 'skipped' ? h('p.mu-caption', null, t('check.skippedEarlier')) : null);
  form.addEventListener('change', () => { answer.disabled = !form.querySelector(`input[name="${name}"]:checked`); });
  answer.addEventListener('click', () => { const v = form.querySelector(`input[name="${name}"]:checked`)?.value; if (v !== undefined) on.answer(step, Number(v)); });
  return form;
}

function answeredBlock(answered, t) {
  const ask = answered.step.ask;
  const g = answered.gate;
  const head = g.status === 'committed'
    ? t('verdict.said', ask.options[g.choice]?.text ?? '', confidently(t, g.confidence), g.choice === ask.answer)
    : t('verdict.skipped');
  return h('section.mu-verdict', { dataset: { outcome: g.status === 'committed' ? (g.choice === ask.answer ? 'hit' : 'miss') : 'skipped' } },
    h('p.mu-caps', null, t('verdict.head')), h('p', { dataset: { role: 'verdict' } }, head),
    optionList(ask, `mu-verdict-${(groupSeq += 1)}`, { disabled: true, chosen: g.status === 'committed' ? g.choice : undefined, results: true }, t));
}

function lockBlock(lock, grammar, on, t) {
  return h('section.mu-gate', { dataset: { role: 'gate' } },
    h('p.mu-caps', null, t(`lectern.${grammar}`)), h('h2', null, t('gate.head')),
    h('p.mu-say', null, t('gate.say', lock.step.title)),
    h('div.mu-cluster', null,
      button(t('gate.go'), { kind: 'ink', onClick: () => on.goto(lock.predict), attrs: { dataset: { act: 'to-predict' } } }),
      button(t('gate.skip'), { kind: 'quiet', onClick: () => on.skipPredict(lock.step), attrs: { dataset: { act: 'skip-gate' } } })));
}

function contrastBlock(contrast, t) {
  return h('div.mu-contrast', null,
    h('div.mu-contrast__side', { dataset: { side: 'misconception' } }, h('p.mu-caps', null, t('contrast.tempting')), h('p', null, contrast.misconception.say)),
    h('div.mu-contrast__side', { dataset: { side: 'corrected' } }, h('p.mu-caps', null, t('contrast.model')), h('p', null, contrast.corrected.say)));
}

function foldBlock(step, claims, unitWord, on, t) {
  const cited = (step.claims ?? []).map((id) => claims.get(id)).filter(Boolean);
  if (!(step.fold ?? []).length && cited.length === 0) return null;
  return h('details.mu-room__fold', null,
    h('summary', null, cited.length ? t('fold.moreCited', cited.length) : t('fold.more')),
    (step.fold ?? []).map((text) => h('p', null, text)),
    cited.map((claim) => h('p.mu-fold__claim', null,
      h('span.mu-prov', { dataset: { basis: claim.basis } }, claim.basis === 'document' ? `${unitWord} ${claim.anchor?.loc ?? '?'}` : claim.basis === 'outside' ? t('prov.outside') : t('prov.author')), ' ',
      h('button.mu-btn--quiet', { type: 'button', on: { click: () => on.showSources() } }, claim.text))));
}

function wayOn(s, on, t) {
  const { step, index, total, complete } = s;
  const last = index === total - 1;
  const openPredict = step.ask?.kind === 'predict' && s.gate.status === 'open';
  const openAsk = step.ask && step.ask.kind !== 'predict' && s.ask.status === 'open';
  const next = last
    ? [s.onward ? linkButton(t('way.onward', s.onward.title), s.onward.href, { kind: complete ? 'ink' : '', icon: 'next', attrs: { dataset: { act: 'onward' } } }) : null,
      button(t('way.map'), { kind: complete && !s.onward ? 'ink' : '', icon: 'map', onClick: () => on.leave(), attrs: { dataset: { act: 'finish' } } })]
    : openPredict ? null
      : button(openAsk ? t('way.skipAsk') : t('way.next'), { kind: complete ? 'ink' : '', icon: openAsk ? 'skip' : 'next', onClick: () => (openAsk ? on.skipAsk(step) : on.next()), attrs: { dataset: { act: 'next', complete: complete ? '1' : '0' } } });
  return h('nav.mu-way', { 'aria-label': t('way.label') },
    index > 0 ? button(t('way.back'), { icon: 'back', onClick: () => on.back(), attrs: { dataset: { act: 'back' } } }) : null,
    next,
    s.hasMotion ? button(t('way.replay'), { kind: 'quiet', icon: 'replay', onClick: () => on.replay(), attrs: { dataset: { act: 'replay' } } }) : null,
    !complete && !openPredict && !openAsk && s.hasMotion ? h('span.mu-caption', null, t('way.watch')) : null);
}

/**
 * Draw the rail for one step.
 * @param {HTMLElement} host
 * @param {object} s the step's state: { lesson, room, index, total, step, strip, hook, lock, answers, gate, ask, complete, hasMotion,
 *   claims (Map id -> claim), unitWord, cost, note, onward ({ title, href } of the next unit, or null),
 *   t (the chrome's words, from stringsFor(source.lang); English when absent) }
 * @param {object} on handlers: goto, next, back, leave, replay, commit, skipPredict, answer, explain, skipAsk, showSources, dismissCost
 */
export function renderRail(host, s, on) {
  const { step, lesson } = s;
  const t = s.t ?? stringsFor('en');
  const grammar = ['inquiry', 'debate', 'construction', 'proof', 'narrative'].includes(lesson.grammar) ? lesson.grammar : 'inquiry';
  const parts = [phaseStrip(s.strip, on, t)];
  if (s.cost) parts.push(h('p.mu-cost', { dataset: { role: 'cost' } }, s.cost, ' ', h('button.mu-btn--quiet', { type: 'button', on: { click: () => on.dismissCost() } }, t('dismiss'))));
  if (s.note) parts.push(notice('note', s.note.head, s.note.body));
  if (s.lock) {
    parts.push(lockBlock(s.lock, grammar, on, t), wayOn({ ...s, complete: false, hasMotion: false, step: { id: step.id }, gate: { status: 'done' }, ask: { status: 'done' } }, on, t));
    fill(host, parts);
    return;
  }
  if (s.hook) parts.push(hookCard(lesson, grammar, s.hook, t));
  parts.push(
    h('p.mu-room__phase', null, t.phase(step.phase), step.reveal ? h('span.mu-room__reveal', { dataset: { reveal: step.reveal } }, t('step.reveals', ['rule', 'surprise', 'boundary', 'explain', 'transfer'].includes(step.reveal) ? t(`reveal.${step.reveal}`) : step.reveal)) : null),
    h('h2.mu-room__title', { tabindex: -1 }, step.title),
    h('p.mu-say', null, step.say));
  if (step.contrast) parts.push(contrastBlock(step.contrast, t));
  for (const answered of s.answers ?? []) parts.push(answeredBlock(answered, t));
  if (step.ask?.kind === 'predict') parts.push(predictForm(step, s.gate, grammar, on, t));
  else if (step.ask?.kind === 'explain') parts.push(explainForm(step, s.ask, on, t));
  else if (step.ask) parts.push(checkForm(step, s.ask, on, t));
  parts.push(wayOn(s, on, t), foldBlock(step, s.claims, s.unitWord, on, t));
  fill(host, parts);
}
