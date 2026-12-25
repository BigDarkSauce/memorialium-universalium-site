// One question of the paper, drawn from the pure core's view (which holds no key): the stem, the answer
// control for its kind, and how sure. Nothing is marked here; the paper is judged only when handed in.
import { el, radios } from './dom.js';
import { relationFigure, relationSwatchEl } from '../../figure/_core/dom/relation-dom.js';

/** The control for a typed answer (text or a number, with its unit and the givens of a transfer). */
function typed(doc, t, view, value, set) {
  const id = 'exam-answer';
  const givens = (view.givens ?? []).map((g) => el(doc, 'li', {}, [`${g.label}: ${g.value}`]));
  return el(doc, 'div', { class: 'exam__typed' }, [
    givens.length ? el(doc, 'ul', { class: 'exam__givens' }, givens) : null,
    el(doc, 'label', { class: 'exam__label', for: id, text: view.kind === 'number' ? t('item.number') : t('item.type') }),
    el(doc, 'span', { class: 'exam__field' }, [
      el(doc, 'input', { id, class: 'exam__input', type: 'text', inputmode: view.kind === 'number' ? 'decimal' : 'text', autocomplete: 'off', spellcheck: 'false', value: value ?? '', maxlength: 120, oninput: (e) => set(e.target.value) }),
      view.unit ? el(doc, 'span', { class: 'exam__unit', text: view.unit }) : null,
    ]),
  ]);
}

/** An order: a list with a move-up and a move-down button on each step (keyboard and touch alike). */
function ordered(doc, t, view, value, set) {
  const ids = Array.isArray(value) && value.length === view.steps.length ? value : view.steps.map((s) => s.id);
  const label = (id) => view.steps.find((s) => s.id === id)?.label ?? id;
  const move = (i, d) => { const next = [...ids]; [next[i], next[i + d]] = [next[i + d], next[i]]; set(next, `[data-step="${next[i + d]}"] [data-move="${d}"]`); };
  return el(doc, 'div', { class: 'exam__order' }, [
    el(doc, 'p', { class: 'exam__label', id: 'exam-order-help', text: t('item.order') }),
    el(doc, 'ol', { class: 'exam__steps', 'aria-describedby': 'exam-order-help' }, ids.map((id, i) => el(doc, 'li', { class: 'exam__step', 'data-step': id }, [
      el(doc, 'span', { class: 'exam__step-text', text: label(id) }),
      el(doc, 'button', { type: 'button', class: 'tool exam__move', 'data-move': -1, disabled: i === 0, 'aria-label': `${t('item.up')}: ${label(id)}`, onclick: () => move(i, -1), text: '↑' }),
      el(doc, 'button', { type: 'button', class: 'tool exam__move', 'data-move': 1, disabled: i === ids.length - 1, 'aria-label': `${t('item.down')}: ${label(id)}`, onclick: () => move(i, 1), text: '↓' }),
    ]))),
  ]);
}

/** A relation: the two ends drawn with the learner's link between them, the choices each with its line. */
function edge(doc, t, view, value, set, lang) {
  const v = value && typeof value === 'object' ? value : {};
  const choices = view.relations.map((r) => ({ ...r, mark: relationSwatchEl(doc, r.id) }));
  return el(doc, 'div', { class: 'exam__edge' }, [
    relationFigure(doc, { from: view.from, to: view.to, type: v.relation ?? null, sign: v.sign, lang }),
    radios(doc, 'exam-relation', t('item.relation'), choices, v.relation, (id) => set({ ...v, relation: id })),
    view.signed ? radios(doc, 'exam-sign', '±', [{ id: '1', label: '+' }, { id: '-1', label: '−' }], v.sign === undefined ? undefined : String(v.sign), (s) => set({ ...v, sign: Number(s) })) : null,
  ]);
}

/**
 * @param {{ doc: Document, t: Function, i: number, n: number, view: object, answer: unknown, sure: number|null,
 *   setAnswer: (v: unknown, focus?: string) => void, setSure: (n: number) => void, left: string|null, lang?: string }} x
 */
export function drawItem({ doc, t, i, n, view, answer, sure, setAnswer, setSure, left, lang = 'en' }) {
  const control = view.kind === 'order' ? ordered(doc, t, view, answer, setAnswer)
    : view.kind === 'edge' ? edge(doc, t, view, answer, setAnswer, lang)
      : view.kind === 'choice' ? radios(doc, 'exam-choice', t('item.type'), view.options, answer, setAnswer)
        : typed(doc, t, view, answer, setAnswer);
  return [
    el(doc, 'p', { class: 'sitting__eyebrow' }, [t('item.of', { i: i + 1, n }), left ? ` · ${left}` : '']),
    el(doc, 'h2', { class: 'exam__stem', id: 'exam-title', text: view.prompt }),
    view.kind === 'number' ? el(doc, 'p', { class: 'exam__body', text: t('item.compute') }) : null,
    control,
    radios(doc, 'exam-sure', t('item.sure'), [1, 2, 3].map((k) => ({ id: String(k), label: t(`sure.${k}`) })), sure === null ? undefined : String(sure), (k) => setSure(Number(k))),
  ];
}
