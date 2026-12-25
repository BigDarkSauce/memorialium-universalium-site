/**
 * The proof page of pattern A7's drawing (assets/a7-demo.html): the sampling lesson walked node by node with
 * no room around it. It uses only what the room will use: the reasoning core for the state, the pattern's
 * begin / tick / setParams / stateOf, and the drawing contract figureKey / transition / trackersOf / freeOf /
 * pictureOf. SPACE (or Next) reveals the next node; Ctrl+Z (or Back) shows the node before, settled.
 *
 * The address may name ?walk=q1|q1b|q2, ?lang=en|ru, ?theme=day|night, ?node=<index>, and ?thumbs=1 to lay
 * every node's graph thumbnail over the page at 130 and at 74 px wide.
 * For tools/shots-a7.mjs the page says where it is on <html>: data-node, data-busy, data-ready; and
 * `globalThis.muA7Demo` gives the figure and the state.
 */
import { mountStageFigure } from './stage.js';
import { initState, reveal, choose, switchQuestion, stateAt } from '../core/reason/index.js';
import * as a7 from '../arche/a7-sampling/index.js';

const WALKS = Object.freeze({ q1: ['q1', 'q1'], q1b: ['q1', 'q1.branch.o.range'], q2: ['q2', 'q2'] });
const OPTION_AT = Object.freeze({ n8b: 'o.count', n8c: 'o.range' });
const THUMB_WIDTHS = Object.freeze([130, 74]);
const root = document.documentElement;
const $ = (sel) => document.querySelector(sel);
const json = async (url) => { const res = await fetch(url); if (!res.ok) throw new Error(`${url.pathname} did not load (${res.status})`); return res.json(); };

async function start() {
  const params = new URLSearchParams(location.search);
  if (['day', 'night'].includes(params.get('theme'))) root.dataset.theme = params.get('theme');
  const lang = params.get('lang') === 'ru' ? 'ru' : 'en'; root.lang = lang;
  const walk = Object.hasOwn(WALKS, params.get('walk')) ? params.get('walk') : 'q1';
  const lesson = await json(new URL('../../examples/slices/s2-sampling.lesson.json', import.meta.url));
  const fixture = await json(new URL('../arche/a7-sampling/fixture.json', import.meta.url));
  const formulas = { 'se-rule': await json(new URL('../../assets/formulas/se-rule.json', import.meta.url)) };
  const compiled = a7.compile(lesson);
  const [qid, walkKey] = WALKS[walk]; const ids = fixture.walks[walkKey];
  const compact = matchMedia('(max-width: 760px)').matches;
  const opts = { compact, lang };
  const figure = mountStageFigure($('[data-stage]'), { label: lesson.strings[lang].title ?? lesson.strings.en.title });

  /** The reasoning state with nodes 0..i of the walk revealed. */
  function reasonAt(i) {
    const graph = lesson.reason; let state = initState(graph);
    if (qid === 'q2') {
      for (const id of fixture.walks.q1) { if (OPTION_AT[id]) state = choose(graph, state, OPTION_AT[id]); state = reveal(graph, state, id); }
      state = switchQuestion(graph, state, 'q2');
    }
    for (const id of ids.slice(0, i + 1)) { if (OPTION_AT[id]) state = choose(graph, state, OPTION_AT[id]); state = reveal(graph, state, id); }
    return stateAt(lesson, state.questions[qid], { lang });
  }

  let at = -1; let s = null; let run = null; let st = null; let key = ''; let ticking = 0; let token = 0;

  function say() {
    $('[data-count]').textContent = `${Math.max(0, at + 1)} / ${ids.length}`;
    $('[data-title]').textContent = at < 0 ? lesson.strings[lang][`${qid}.hook`] : s.card.title;
    $('[data-body]').textContent = at < 0 ? lesson.strings[lang][`${qid}.hookBody`] : s.card.body;
    $('[data-readouts]').textContent = at < 0 ? '' : st.readouts.map((r) => `${r.label}: ${Number.isInteger(r.value) ? r.value : (Math.round(r.value * 10) / 10).toFixed(1)}${r.unit ? ` ${st.words[`unit.${r.unit}`] ?? r.unit}` : ''}`).join(' · ');
    $('[data-act="back"]').disabled = at < 0;
    $('[data-act="next"]').disabled = at >= ids.length - 1 && root.dataset.busy !== 'true';
    root.dataset.node = at < 0 ? '' : ids[at];
  }
  const rest = () => { root.dataset.busy = 'false'; say(); };
  const stop = () => { token += 1; if (ticking) cancelAnimationFrame(ticking); ticking = 0; };

  /** Show `next` after `prev`: the same figure with new trackers while the key holds, else the move between the two. */
  async function draw(prev, next, mine) {
    const k = a7.figureKey(next, opts);
    if (prev && k === key) { figure.show(0, undefined, a7.trackersOf(next)); return; }
    const t = a7.transition(prev, next, opts);
    figure.load(t.fig, formulas); key = k;
    await figure.play(0);
    if (mine === token) figure.show(0, undefined, a7.trackersOf(st));
  }

  /** Draw the samples the node adds, a frame at a time, until the run holds. */
  function tickOn(mine) {
    let last = null;
    const step = async (now) => {
      if (mine !== token) return;
      const dt = last === null ? 0.016 : (now - last) / 1000; last = now;
      const before = st;
      run = a7.tick(lesson, compiled, run, dt);
      st = a7.stateOf(lesson, compiled, s, run, { lang });
      await draw(before, st, mine);
      if (mine !== token) return;
      say();
      if (run.done) { ticking = 0; rest(); } else ticking = requestAnimationFrame(step);
    };
    ticking = requestAnimationFrame(step);
  }

  /** Jump to node `i`, settled at its count; -1 is the empty sheet. */
  function goTo(i) {
    stop();
    at = Math.min(ids.length - 1, Math.max(-1, i));
    if (at < 0) { s = null; run = null; st = null; key = ''; figure.load({ format: 'mu-fig/1', id: 'a7-empty', size: { w: 10, h: 10 }, trackers: {}, objects: [], beats: [{ id: 'empty', anims: [], hold: 0 }] }); rest(); return; }
    s = reasonAt(at); run = a7.begin(lesson, compiled, s, null); st = a7.stateOf(lesson, compiled, s, run, { lang });
    const p = a7.pictureOf(st, opts);
    figure.load(p.fig, formulas); figure.show(0, undefined, p.trackers); key = a7.figureKey(st, opts);
    rest();
  }

  async function next() {
    if (root.dataset.busy === 'true') { goTo(at); return; }        // a press while it moves finishes the node
    if (at >= ids.length - 1) return;
    stop(); const mine = token;
    const prev = st;
    at += 1; s = reasonAt(at);
    run = a7.begin(lesson, compiled, s, run); st = a7.stateOf(lesson, compiled, s, run, { lang });
    root.dataset.busy = 'true'; say();
    await draw(prev, st, mine);
    if (mine !== token) return;
    if (run.done) rest(); else tickOn(mine);
  }
  const back = () => goTo(at - 1);

  figure.onDrag(({ tracker, value }) => {
    const free = st && a7.freeOf(st);
    if (!free || tracker !== free.param) return;
    run = a7.setParams(lesson, compiled, s, run, { [free.param]: value });
    st = a7.stateOf(lesson, compiled, s, run, { lang });
    figure.show(0, undefined, a7.trackersOf(st)); say();
  });
  $('[data-act="next"]').addEventListener('click', next);
  $('[data-act="back"]').addEventListener('click', back);
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    const inButton = event.target instanceof HTMLButtonElement;
    if (event.code === 'Space' && !inButton) { event.preventDefault(); next(); }
    else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && (event.key === 'z' || event.key === 'Z' || event.code === 'KeyZ')) { event.preventDefault(); back(); }
  });

  const wanted = Number(params.get('node'));
  goTo(params.has('node') && Number.isInteger(wanted) ? wanted : -1);
  /** For the shot tool: the move into node `i` from the node before it, held `seconds` into it. */
  function midOf(i, seconds) {
    goTo(i - 1); const prev = st;
    at = i; s = reasonAt(i); run = a7.begin(lesson, compiled, s, run); st = a7.stateOf(lesson, compiled, s, run, { lang });
    const t = a7.transition(prev, st, opts);
    figure.load(t.fig, formulas); key = '';
    figure.show(0, seconds);
    say();
  }
  /** Every node of the walk as the graph would show it: the pattern's wordless picture, at two widths. */
  function showThumbs() {
    const wall = document.createElement('div');
    Object.assign(wall.style, { position: 'fixed', inset: '0', display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: '10px', padding: '12px', overflow: 'auto', background: 'var(--mu-paper)', zIndex: '5' });
    wall.dataset.thumbs = 'true';
    const kept = [];
    for (const width of THUMB_WIDTHS) ids.forEach((id, i) => {
      const s2 = reasonAt(i);
      const picture = a7.pictureOf(a7.stateOf(lesson, compiled, s2, a7.begin(lesson, compiled, s2, null), { lang }), { thumb: true, lang });
      const cell = document.createElement('div');
      Object.assign(cell.style, { width: `${width}px`, height: `${Math.round((width * picture.fig.size.h) / picture.fig.size.w)}px`, border: '1px solid var(--mu-rule)', borderRadius: '6px' });
      cell.dataset.thumb = id;
      wall.append(cell);
      const small = mountStageFigure(cell, { label: id });
      small.load(picture.fig, {}); small.show(0, undefined, picture.trackers);
      kept.push(small);
    });
    document.body.append(wall);
    return kept.length;
  }
  if (params.get('thumbs') === '1') showThumbs();
  globalThis.muA7Demo = { figure, ids, opts, goTo, next, back, midOf, at: () => at, state: () => st, free: () => (st ? a7.freeOf(st) : null) };
  root.dataset.ready = 'true';
}

start().catch((error) => {
  const box = $('[data-error]');
  box.hidden = false; box.textContent = `The figure could not start: ${error.message}`;
  root.dataset.ready = 'error';
});
