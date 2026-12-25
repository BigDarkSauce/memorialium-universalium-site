// The paper's first screen: the coverage map (what the lessons ask about, what a paper can ask, what the
// record shows), which lessons go on the paper, its length, timed or not, and the demo clock.
import { el, radios } from './dom.js';
import { titleOf } from './lessons.js';

const sum = (byFacet, key) => Object.values(byFacet).reduce((s, f) => s + f[key], 0);

function coverageTable(doc, t, lessons, coverage, lang) {
  const rows = coverage.lessons.map((c) => {
    const l = lessons.find((x) => x.id === c.id);
    const shown = sum(c.byFacet, 'shown') + sum(c.byFacet, 'secure');
    return el(doc, 'tr', {}, [
      el(doc, 'th', { scope: 'row', text: titleOf(l, lang) }),
      ...[sum(c.byFacet, 'cells'), sum(c.byFacet, 'production'), shown, sum(c.byFacet, 'secure')].map((v) => el(doc, 'td', { text: String(v) })),
    ]);
  });
  return el(doc, 'table', { class: 'exam__cover' }, [
    el(doc, 'caption', { class: 'exam__caption', text: t('cover.caption') }),
    el(doc, 'thead', {}, [el(doc, 'tr', {}, ['cover.lesson', 'cover.cells', 'cover.askable', 'cover.shown', 'cover.secure'].map((k) => el(doc, 'th', { scope: 'col', text: t(k) })))]),
    el(doc, 'tbody', {}, rows),
  ]);
}

/**
 * @param {{ doc: Document, t: Function, lang: string, lessons: object[], coverage: object, chosen: Set<string>, size: number,
 *   timed: boolean, missing: object[], offsetDays: number, on: Record<string, Function>, sizes: number[], note: string }} x
 */
export function drawIntro({ doc, t, lang, lessons, coverage, chosen, size, timed, missing, offsetDays, on, sizes, note }) {
  const boxes = lessons.map((l) => el(doc, 'label', { class: 'exam__option' }, [
    el(doc, 'input', { type: 'checkbox', name: 'exam-lesson', value: l.id, checked: chosen.has(l.id), onchange: (e) => on.lesson(l.id, e.target.checked) }),
    el(doc, 'span', { text: titleOf(l, lang) }),
  ]));
  return [
    el(doc, 'p', { class: 'sitting__eyebrow', text: t('intro.eyebrow') }),
    el(doc, 'h2', { class: 'sitting__title', id: 'exam-title', text: t('intro.title') }),
    el(doc, 'p', { class: 'exam__body', text: t('intro.body') }),
    el(doc, 'fieldset', { class: 'exam__group' }, [el(doc, 'legend', { class: 'exam__legend', text: t('intro.lessons') }), ...boxes]),
    missing.length ? el(doc, 'p', { class: 'exam__note', text: t('intro.missing', { list: missing.map((m) => m.id).join(', ') }) }) : null,
    radios(doc, 'exam-size', t('intro.size'), sizes.map((n) => ({ id: String(n), label: String(n) })), String(size), (v) => on.size(Number(v))),
    radios(doc, 'exam-timed', '', [{ id: 'no', label: t('intro.untimed') }, { id: 'yes', label: t('intro.timed', { m: size * 2 }) }], timed ? 'yes' : 'no', (v) => on.timed(v === 'yes')),
    note ? el(doc, 'p', { class: 'exam__note', role: 'status', text: note }) : null,
    el(doc, 'h3', { class: 'exam__h', text: t('cover.title') }),
    coverageTable(doc, t, lessons, coverage, lang),
    el(doc, 'p', { class: 'exam__note', text: t('demo.note') }),
    el(doc, 'div', { class: 'exam__row' }, [
      el(doc, 'button', { type: 'button', class: 'tool', 'data-demo': '2', 'aria-pressed': String(offsetDays === 2), onclick: () => on.demo(2), text: t('demo.later') }),
      el(doc, 'button', { type: 'button', class: 'tool', 'data-demo': '0', 'aria-pressed': String(offsetDays === 0), onclick: () => on.demo(0), text: t('demo.real') }),
    ]),
  ];
}
