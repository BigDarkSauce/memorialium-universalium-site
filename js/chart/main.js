/**
 * The capstone page (s4.html, plan 3.13). The thylakoid lesson has persisting states, so its capstone is
 * its statechart, derived (examples/slices/s4-thylakoid.chart.json), laid out at authoring time
 * (assets/charts/), simulated by the one engine; the sampling lesson has none, so its capstone is a
 * derivation tree. `?lesson=chart|tree`, `?lang=en|ru`, `?theme=day|night`.
 * <html data-ready> is "yes" once the first picture is drawn, "error" when the page could not start;
 * <html data-busy> is set while a step plays.
 */
import { UI, langOf } from './ui-words.js';
import { chartHash } from '../figure/chart/layout.js';
import { createPlate } from './plate-view.js';
import { createTree } from './tree-view.js';
import { el, wireScroller } from './dom.js';
import { pageClock, ledgerKeyOf } from '../learn/clock.js';
import { createStore, openStorage } from '../learn/store.js';
import { watchNotation } from '../shell/notate.js';

watchNotation(document.body, window);   // notation drawn as notation in the panels: σ_D², CO2

const THEMES = new Set(['day', 'night']);
const CHART = './examples/slices/s4-thylakoid.chart.json';
const LESSONS = Object.freeze({ chart: './examples/slices/s1-thylakoid.lesson.json', tree: './examples/slices/s2-sampling.lesson.json' });
const FORMULAS = Object.freeze(['se-rule', 'mean']);

async function json(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

function words(doc, t, lang) {
  doc.documentElement.lang = lang;
  for (const node of doc.querySelectorAll('[data-word]')) { const w = t[node.dataset.word]; if (typeof w === 'string') node.textContent = w; }
  for (const node of doc.querySelectorAll('[data-word-label]')) { const w = t[node.dataset.wordLabel]; if (typeof w === 'string') node.setAttribute('aria-label', w); }
  doc.title = `${t.title}: Memorialium Universalium`;
}

/**
 * The learner's record, read and never written: the page only inks what was met in a lesson. A record that
 * cannot be read leaves every state in pencil until it is visited here, and the plate says so.
 */
async function readRecord(win) {
  try {
    const clock = pageClock(win);
    const storage = await openStorage(win);
    if (storage.kind === 'memory') return { events: [], now: clock.now(), known: false };
    const store = await createStore({ now: clock.now, storage, key: ledgerKeyOf(clock) });
    return { events: store.events(), now: clock.now(), known: true };
  } catch { return { events: [], now: Date.now(), known: false }; }
}

async function load(mode, lang) {
  if (mode === 'tree') {
    const [lesson, ...fs] = await Promise.all([json(LESSONS.tree), ...FORMULAS.map((id) => json(`./assets/formulas/${id}.json`))]);
    return { lesson, formulas: Object.fromEntries(FORMULAS.map((id, i) => [id, fs[i]])) };
  }
  const [chart, lesson, wide, compact] = await Promise.all([
    json(CHART), json(LESSONS.chart), json(`./assets/charts/light_reactions.${lang}.wide.layout.json`), json(`./assets/charts/light_reactions.${lang}.compact.layout.json`),
  ]);
  for (const L of [wide, compact]) if (L.hash !== chartHash(chart)) throw new Error('the stored layout belongs to another version of the chart: rerun tools/chart-layout.mjs');
  return { chart, lesson, layouts: { wide, compact } };
}

/** Tabs over the rail's panels; the style sheet shows them, and one panel at a time, only on a narrow page. */
function panelTabs(doc, rail) {
  const panels = [...rail.querySelectorAll('.cap-panel')];
  const tabs = el(doc, 'div', { class: 'cap-tabs', role: 'tablist' });
  const show = (name) => {
    for (const p of panels) p.toggleAttribute('data-on', p.dataset.panel === name);
    for (const b of tabs.children) { const on = b.dataset.show === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }
  };
  for (const p of panels) tabs.append(el(doc, 'button', { class: 'chip', type: 'button', role: 'tab', 'data-show': p.dataset.panel, text: p.dataset.short ?? p.getAttribute('aria-label') }));
  tabs.addEventListener('click', (e) => { const name = e.target.closest('[data-show]')?.dataset.show; if (name) show(name); });
  rail.prepend(tabs);
  if (panels.length) show(panels[0].dataset.panel);
}

async function main() {
  const doc = document; const win = window; const root = doc.documentElement;
  const params = new URLSearchParams(win.location.search);
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const lang = langOf(win); const t = UI[lang];
  words(doc, t, lang);
  const els = { stage: doc.querySelector('[data-region="stage"]'), view: doc.querySelector('[data-view]'), host: doc.querySelector('[data-host]'), parts: doc.querySelector('[data-parts]'), rail: doc.querySelector('[data-region="rail"]'), now: doc.querySelector('[data-now]') };
  const liveNode = doc.querySelector('[data-live]');
  const live = (text) => { liveNode.textContent = ''; win.setTimeout(() => { liveNode.textContent = text; }, 30); };
  const setNow = (text) => { els.now.textContent = text; };
  els.view.setAttribute('aria-label', t.plateLabel);
  wireScroller(doc, els.view, doc.querySelector('[data-stage-down]'));
  const mode = params.get('lesson') === 'tree' ? 'tree' : 'chart';
  doc.body.dataset.mode = mode;
  for (const tab of doc.querySelectorAll('[data-lesson]')) {
    const on = tab.dataset.lesson === mode;
    tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
    tab.addEventListener('click', () => { if (!on) { params.set('lesson', tab.dataset.lesson); win.location.search = params.toString(); } });
  }
  try {
    const got = await load(mode, lang);
    const record = mode === 'tree' ? null : await readRecord(win);
    const view = mode === 'tree'
      ? createTree({ doc, win, els, lesson: got.lesson, formulas: got.formulas, lang, t, live, setNow })
      : createPlate({ doc, win, els, chart: got.chart, layouts: got.layouts, lesson: got.lesson, lang, t, live, setNow, record });
    panelTabs(doc, els.rail);
    // The figure's text alternative is said to a screen reader and drawn for no one.
    els.host.querySelector('.mu-fig__alt')?.setAttribute('data-sr', '');
    doc.querySelector('[data-act="back"]').addEventListener('click', () => view.back());
    doc.querySelector('[data-act="reset"]').addEventListener('click', () => view.reset());
    if (mode === 'tree') doc.querySelector('[data-act="back"]').hidden = true;
    let pending = 0;
    win.addEventListener('resize', () => { win.clearTimeout(pending); pending = win.setTimeout(() => view.resize(), 120); });
    await view.start();
    root.dataset.ready = 'yes';
  } catch (e) {
    root.dataset.ready = 'error';
    els.rail.replaceChildren(el(doc, 'p', { class: 'cap-why', role: 'alert', text: `The capstone could not start: ${e.message}` }));
  }
}

main();
