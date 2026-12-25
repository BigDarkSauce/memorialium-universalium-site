/**
 * The sampling lesson's capstone (plan 3.13, P4.4): not a statechart, said so at the top, but the
 * derivation the lesson builds, as a tree whose numbers the sampling model computes at the size chosen.
 * A pressed step shows its arithmetic and the claim that licenses it; a step can be folded.
 */
import { deriveChart } from '../core/chart/index.js';
import { mountStageFigure } from '../figure/stage.js';
import { stepsOf } from '../figure/derivation-tree/steps.js';
import { pictureOf } from '../figure/derivation-tree/model.js';
import { el, panel } from './dom.js';
import { treeFit } from './tree-fit.js';
import { reasonSaid } from './words-ru.js';

export function createTree({ doc, win, els, lesson, formulas, lang, t, live, setNow }) {
  const sizes = lesson.model.sizes;
  let n = sizes.includes(20) ? 20 : sizes[0];
  let selected = 'se'; const folded = new Set();
  const tree0 = () => stepsOf(lesson, { n, lang });
  const figure = mountStageFigure(els.host, { label: t.treeLabel });
  const derived = deriveChart(lesson);

  const whyPanel = panel(doc, els.rail, t.treeHead, 'why', t.below); const why = whyPanel.body;
  why.append(el(doc, 'p', { class: 'cap-why', text: t.treeWhy }), el(doc, 'p', { class: 'cap-why' }, [`${t.reasonLabel}: `, el(doc, 'span', { 'data-reason': true, text: reasonSaid(derived.reason ?? '', lang) ?? '' })]));
  const sizeRow = el(doc, 'div', { class: 'cap-sizes', role: 'radiogroup', 'aria-label': t.size });
  for (const s of sizes) sizeRow.append(el(doc, 'button', { class: 'chip', type: 'button', role: 'radio', 'aria-checked': String(s === n), 'data-size': s, 'aria-label': `${t.size}: ${s}`, text: `n = ${s}` }));
  const sizePanel = panel(doc, els.rail, t.size, 'size', t.below); const sizeBody = sizePanel.body;
  // The steps as buttons too, so the keyboard reaches every one (the plate's marks are for the pointer).
  const stepRow = el(doc, 'div', { class: 'cap-sizes', role: 'group', 'aria-label': t.choose });
  for (const s of Object.values(tree0().steps)) stepRow.append(el(doc, 'button', { class: 'tool tool--small', type: 'button', 'data-step': s.id, 'aria-pressed': String(s.id === selected), text: s.title }));
  sizeBody.append(sizeRow, el(doc, 'p', { class: 'cap-why', text: t.choose }), stepRow);
  const stepPanel = panel(doc, els.rail, t.work, 'step', t.below); const stepBody = stepPanel.body;
  const marks = [whyPanel.mark, sizePanel.mark, stepPanel.mark];

  const tree =() => stepsOf(lesson, { n, lang });

  function card() {
    const s = tree().steps[selected];
    const kids = s.children.length;
    stepBody.replaceChildren(
      el(doc, 'p', { class: 'cap-summary', text: s.title }),
      el(doc, 'p', { class: 'cap-work', 'data-work': selected, text: s.work }),
      s.claim ? el(doc, 'p', { class: 'cap-why' }, [`${t.claim}: ${s.claim.provenance}, `, el(doc, 'span', { text: s.claim.text })]) : null,
      kids ? el(doc, 'button', { class: 'tool', type: 'button', 'data-fold': selected, text: folded.has(selected) ? t.unfold : t.fold }) : null,
    );
    setNow(`${s.title}: ${s.value}`);
    for (const m of marks) m();
  }

  // The tree takes the stage whole when its text stays at 12 px or more (tree-fit.js); a stage too narrow
  // for it gets one column; it scrolls only when even that cannot be shown whole.
  function draw() {
    const r = els.view.getBoundingClientRect();
    const box = { w: Math.max(100, r.width - 8), h: Math.max(100, r.height - 8) };
    const spread = pictureOf({ tree: tree(), folded, selected, formulas });
    const column = pictureOf({ tree: tree(), folded, selected, formulas, narrow: true });
    const fit = treeFit(box, spread.fig.size, column.fig.size);
    const pic = fit.narrow ? column : spread;
    figure.load(pic.fig, formulas);
    figure.show(0);
    els.host.style.height = `${fit.height}px`;
    els.host.style.width = `${Math.ceil(pic.fig.size.w * fit.scale)}px`;
    els.host.dataset.fit = fit.narrow ? 'column' : 'spread';
    card();
  }

  sizeRow.addEventListener('click', (e) => {
    const s = Number(e.target.closest('[data-size]')?.dataset.size);
    if (!sizes.includes(s)) return;
    n = s;
    for (const b of sizeRow.children) b.setAttribute('aria-checked', String(Number(b.dataset.size) === n));
    draw(); live(`n = ${n}: ${tree().steps[selected].value}`);
  });
  stepBody.addEventListener('click', (e) => {
    const id = e.target.closest('[data-fold]')?.dataset.fold;
    if (!id) return;
    if (folded.has(id)) folded.delete(id); else folded.add(id);
    draw();
  });
  function choose(id) {
    selected = id; draw();
    for (const b of stepRow.children) b.setAttribute('aria-pressed', String(b.dataset.step === id));
    const s = tree().steps[id]; live(`${s.title}: ${s.work}`);
  }
  stepRow.addEventListener('click', (e) => { const id = e.target.closest('[data-step]')?.dataset.step; if (id) choose(id); });
  figure.onPick(({ stands }) => { const id = stands?.[0]?.startsWith('step:') ? stands[0].slice(5) : null; if (id) choose(id); });

  return {
    start: async () => { els.parts.hidden = true; draw(); },
    back: () => {}, reset: () => { folded.clear(); selected = 'se'; draw(); },
    resize: () => draw(), settled: () => Promise.resolve(),
    dispose: () => figure.dispose(),
  };
}
