// The cartography page: a document read into questions, the questions on a strip at the top, and
// the chosen question drawn as a plate. Opening a category makes the broad node transparent and
// draws its meaning inside it; clicking the empty space of that panel folds it back.
//
// The upload path is the one the rest of the project uses: pdf.js reads the PDF, the deck reader
// reads the PPTX, the segmenter finds the units, and the map builder turns the units into
// questions. Nothing a model wrote is ever executed.

import { ingestPdf, PDF_OPEN_OPTIONS } from '../core/ingest/pdf.js';
import { ingestPptx } from '../core/ingest/pptx.js';
import { segment } from '../core/segment/segment.js';
import { deriveMap } from '../core/carto/derive.js';
import { checkMap } from '../core/carto/schema.js';
import { drawPlate, plateFocus, plateView } from './plate.js';
import { drawChart } from './chartplate.js';
import { checkStatechart, mutationScore } from '../core/check/statechart.js';

const WORKER_URL = new URL('../../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const DEFAULT_MAP = new URL('../../examples/carto/carbohydrate-metabolism-iii.json', import.meta.url).href;
const CHARTS = [
  new URL('../../examples/carto/citric-acid-cycle.chart.json', import.meta.url).href,
  new URL('../../examples/carto/pyruvate-dehydrogenase-mechanism.chart.json', import.meta.url).href,
  new URL('../../examples/carto/pyruvate-dehydrogenase-switch.chart.json', import.meta.url).href,
];

const state = {
  map: null,
  questionId: null,
  expandedId: null,
  view: 'map',
  scale: 1,
  viewBox: null,
  charts: [],
  chartIndex: 0,
  status: 'Reading…',
  busy: false,
};

const el = {};

function need(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`carto: the page is missing #${id}`);
  return node;
}

/**
 * The question windows along the top: one per question, in the order the document teaches them.
 */
function renderStrip() {
  const strip = el.strip;
  strip.replaceChildren();
  const questions = state.map?.questions ?? [];
  questions.forEach((q, i) => {
    const win = document.createElement('button');
    win.type = 'button';
    win.className = 'mu-carto-window';
    win.setAttribute('role', 'tab');
    win.setAttribute('aria-selected', String(q.id === state.questionId));
    win.dataset.qid = q.id;
    win.dataset.index = String(i);
    const title = document.createElement('span');
    title.className = 'mu-carto-window__title';
    title.textContent = q.title;
    const ask = document.createElement('span');
    ask.className = 'mu-carto-window__ask';
    ask.textContent = q.question;
    const n = document.createElement('span');
    n.className = 'mu-carto-window__n';
    n.textContent = String(i + 1);
    win.append(n, title, ask);
    win.addEventListener('click', () => {
      state.questionId = q.id;
      state.expandedId = null;
      state.viewBox = null;
      state.scale = 1;
      render();
    });
    strip.append(win);
  });
  const active = strip.querySelector('[aria-selected="true"]');
  if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/**
 * The plate: the drawing of the chosen question.
 */
function renderPlate() {
  const host = el.host;
  host.replaceChildren();
  if (!state.map) return;
  const plate = drawPlate(state.map, { questionId: state.questionId, expandedId: state.expandedId });
  const focus = plateFocus(state.map, { questionId: state.questionId, expandedId: state.expandedId });
  const view = state.viewBox ?? plateView(state.map, { questionId: state.questionId, expandedId: state.expandedId }, state.scale);
  plate.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
  plate.dataset.plate = state.view;
  host.append(plate);
  const zoom = focus.w / Math.max(1, view.w);
  el.zoomIn.disabled = zoom >= 3.9;
  el.zoomOut.disabled = zoom <= 0.62;
  el.zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
}

/**
 * The charts: the checked statecharts of the document, each drawn as a plate with the verdicts the
 * checker computed for it.
 */
function renderCharts() {
  const list = el.chartList;
  list.replaceChildren();
  state.charts.forEach((entry, i) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'mu-carto-charttab';
    item.setAttribute('aria-pressed', String(i === state.chartIndex));
    const name = document.createElement('span');
    name.className = 'mu-carto-charttab__name';
    name.textContent = entry.chart.title;
    const verdict = document.createElement('span');
    verdict.className = `mu-carto-charttab__verdict ${entry.report.ok ? 'is-ok' : 'is-bad'}`;
    verdict.textContent = entry.report.ok ? `checked · ${Math.round(entry.mutation.score * 100)}% mutations caught` : `${entry.report.faults.length} faults`;
    item.append(name, verdict);
    item.addEventListener('click', () => {
      state.chartIndex = i;
      render();
    });
    list.append(item);
  });
  const entry = state.charts[state.chartIndex];
  el.chartHost.replaceChildren();
  if (!entry) {
    el.status.textContent = 'No chart to draw.';
    return;
  }
  const plate = drawChart(entry.chart);
  el.chartHost.append(plate);

  const report = el.report;
  report.replaceChildren();
  const head = document.createElement('h2');
  head.textContent = entry.chart.title;
  const stats = document.createElement('p');
  stats.className = 'mu-carto-note';
  const s = entry.report.stats;
  stats.textContent = `${s.states} states · ${s.transitions} transitions · ${s.vars} variables · ${s.configurations} configurations · the search was exhaustive`;
  report.append(head, stats);
  const verdict = document.createElement('p');
  verdict.className = `mu-carto-verdict ${entry.report.ok ? 'is-ok' : 'is-bad'}`;
  verdict.textContent = entry.report.ok
    ? `No faults. ${entry.report.facts.filter((f) => f.id.startsWith('reach:') || f.id.startsWith('fires:')).length} reachability facts hold; ${entry.mutation.killed} of ${entry.mutation.total} single edits are noticed (${Math.round(entry.mutation.score * 100)}%).`
    : `${entry.report.faults.length} faults: ${entry.report.faults.map((f) => f.message).join(' ')}`;
  report.append(verdict);
  const list2 = document.createElement('ul');
  list2.className = 'mu-carto-facts';
  for (const f of entry.report.facts) {
    if (!f.id || f.id.startsWith('reach:') || f.id.startsWith('fires:')) continue;
    const li = document.createElement('li');
    li.className = `mu-carto-fact is-${f.verdict}`;
    const claim = document.createElement('span');
    claim.className = 'mu-carto-fact__claim';
    claim.textContent = f.claim;
    const says = document.createElement('span');
    says.className = 'mu-carto-fact__says';
    says.textContent = f.says ? `— ${f.says}` : f.detail;
    li.append(claim, says);
    list2.append(li);
  }
  report.append(list2);
}

/**
 * Draw whatever the current view is.
 */
function render() {
  el.mapView.hidden = state.view !== 'map';
  el.chartView.hidden = state.view !== 'charts';
  el.strip.hidden = state.view !== 'map';
  if (state.view === 'map') {
    renderStrip();
    renderPlate();
  } else {
    renderCharts();
  }
  el.status.textContent = state.status;
}

/**
 * Where the pointer is on the sheet, in sheet coordinates.
 * @param {SVGSVGElement} plate
 * @param {PointerEvent} event
 */
function sheetPoint(plate, event) {
  const rect = plate.getBoundingClientRect();
  const box = plate.viewBox.baseVal;
  const fx = rect.width ? (event.clientX - rect.left) / rect.width : 0.5;
  const fy = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
  return { x: box.x + fx * box.width, y: box.y + fy * box.height, fx, fy };
}

/**
 * Open or fold a category. Opening makes the broad node transparent and draws its meaning inside.
 * @param {string|null} id
 */
function setExpanded(id) {
  state.expandedId = state.expandedId === id ? null : id;
  state.viewBox = null;
  state.scale = 1;
  render();
}

/**
 * The view now on show.
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
function currentView() {
  if (state.viewBox) return state.viewBox;
  return plateView(state.map, { questionId: state.questionId, expandedId: state.expandedId }, state.scale);
}

/**
 * Zoom about a point of the sheet, keeping that point where it is.
 * @param {number} factor
 * @param {{ x: number, y: number, fx: number, fy: number }} [at]
 */
function zoom(factor, at = null) {
  const view = currentView();
  const w = view.w * factor;
  const h = view.h * factor;
  const focus = plateFocus(state.map, { questionId: state.questionId, expandedId: state.expandedId });
  if (w < focus.w * 0.25 || w > focus.w * 3.6) return;
  const fx = at?.fx ?? 0.5;
  const fy = at?.fy ?? 0.5;
  state.viewBox = {
    x: Math.round((view.x + fx * view.w - fx * w) * 10) / 10,
    y: Math.round((view.y + fy * view.h - fy * h) * 10) / 10,
    w: Math.round(w * 10) / 10,
    h: Math.round(h * 10) / 10,
  };
  render();
}

/**
 * Read a file into a map.
 * @param {File} file
 */
async function readFile(file) {
  state.busy = true;
  state.status = `Reading ${file.name}…`;
  render();
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let source;
    if (/\.pdf$/i.test(file.name)) {
      const pdfjs = await import('../../vendor/pdfjs/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = WORKER_URL;
      const task = pdfjs.getDocument({ ...PDF_OPEN_OPTIONS, data: bytes, isEvalSupported: false, verbosity: 0 });
      const pdf = await task.promise;
      source = await ingestPdf(pdf, { name: file.name });
      await task.destroy?.().catch?.(() => undefined);
    } else {
      source = await ingestPptx(bytes, { name: file.name });
    }
    if (!source.blocks?.length) throw new Error('This document has no readable text layer.');
    const outline = segment(source);
    const map = deriveMap(source, outline);
    const checked = checkMap(map);
    state.map = map;
    state.questionId = map.questions[0]?.id ?? null;
    state.expandedId = null;
    state.viewBox = null;
    state.scale = 1;
    state.status = checked.ok
      ? `${file.name}: ${map.questions.length} questions read from the document.`
      : `${file.name}: read, with ${checked.faults.length} faults to fix.`;
    state.view = 'map';
    el.tabs.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === 'map')));
  } catch (err) {
    state.status = `The file could not be read: ${err?.message ?? err}`;
  } finally {
    state.busy = false;
    render();
  }
}

/**
 * Load the shipped map and the checked charts.
 */
async function load() {
  try {
    const map = await (await fetch(DEFAULT_MAP)).json();
    const checked = checkMap(map);
    state.map = map;
    state.questionId = map.questions?.[0]?.id ?? null;
    state.status = checked.ok
      ? `${map.title} — ${map.questions.length} questions.`
      : `${map.title} — ${checked.faults.length} faults in the map.`;
  } catch (err) {
    state.status = `The shipped map could not be read: ${err?.message ?? err}`;
  }
  for (const href of CHARTS) {
    try {
      const chart = await (await fetch(href)).json();
      const report = checkStatechart(chart);
      const mutation = mutationScore(chart);
      state.charts.push({ chart, report, mutation, href });
    } catch (err) {
      state.charts.push({ chart: { title: href, nodes: [], edges: [] }, report: { ok: false, faults: [{ message: String(err?.message ?? err) }], facts: [], stats: {} }, mutation: { score: 0, killed: 0, total: 0 } });
    }
  }
  render();
}

/**
 * Mount the page.
 */
export function start() {
  el.host = need('carto-host');
  el.strip = need('carto-strip');
  el.status = need('carto-status');
  el.tabs = need('carto-tabs');
  el.mapView = need('carto-map');
  el.chartView = need('carto-charts');
  el.chartList = need('carto-chart-list');
  el.chartHost = need('carto-chart-host');
  el.report = need('carto-report');
  el.zoomIn = need('carto-zoom-in');
  el.zoomOut = need('carto-zoom-out');
  el.zoomLabel = need('carto-zoom-label');
  el.zoomFit = need('carto-zoom-fit');
  el.file = need('carto-file');

  el.tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view]');
    if (!button) return;
    state.view = button.dataset.view;
    el.tabs.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-selected', String(b === button)));
    render();
  });

  el.host.addEventListener('click', (event) => {
    const card = event.target.closest('.mu-carto-cat');
    if (card && card.dataset.id && card.dataset.id !== 'central') {
      setExpanded(card.dataset.id);
      return;
    }
    if (state.expandedId) setExpanded(null);
  });

  el.host.addEventListener('keydown', (event) => {
    const card = event.target.closest?.('.mu-carto-cat');
    if (card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      setExpanded(card.dataset.id);
    }
  });

  el.host.addEventListener('wheel', (event) => {
    if (state.view !== 'map') return;
    event.preventDefault();
    const plate = el.host.querySelector('svg');
    if (!plate) return;
    const at = sheetPoint(plate, event);
    zoom(event.deltaY < 0 ? 1 / 1.12 : 1.12, at);
  }, { passive: false });

  let drag = null;
  el.host.addEventListener('pointerdown', (event) => {
    const plate = el.host.querySelector('svg');
    if (!plate || event.target.closest('.mu-carto-cat')) return;
    drag = { x: event.clientX, y: event.clientY, view: currentView(), rect: plate.getBoundingClientRect() };
    plate.setPointerCapture?.(event.pointerId);
  });
  el.host.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = (event.clientX - drag.x) / Math.max(1, drag.rect.width) * drag.view.w;
    const dy = (event.clientY - drag.y) / Math.max(1, drag.rect.height) * drag.view.h;
    state.viewBox = { ...drag.view, x: Math.round((drag.view.x - dx) * 10) / 10, y: Math.round((drag.view.y - dy) * 10) / 10 };
    render();
  });
  const endDrag = () => { drag = null; };
  el.host.addEventListener('pointerup', endDrag);
  el.host.addEventListener('pointercancel', endDrag);

  el.zoomIn.addEventListener('click', () => zoom(1 / 1.25));
  el.zoomOut.addEventListener('click', () => zoom(1.25));
  el.zoomFit.addEventListener('click', () => {
    state.viewBox = null;
    state.scale = 1;
    render();
  });

  el.file.addEventListener('change', () => {
    const file = el.file.files?.[0];
    if (file) readFile(file);
    el.file.value = '';
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.expandedId) setExpanded(null);
    if ((event.key === '+' || event.key === '=') && event.target === document.body) zoom(1.25);
    if (event.key === '-' && event.target === document.body) zoom(1 / 1.25);
  });

  load();
}
