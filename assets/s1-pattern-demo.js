/**
 * Builder's demo of pattern A1 on the S1 lesson. Not the lesson room and not linked from the app: it walks
 * the lesson through the core's state functions and draws what the pattern's frame() says, to be photographed.
 *
 *   ?q=q1|q2   &reveal=n1,n2,...   &choose=o.count   &pick=n9:stops (pick and commit)   &lang=en|ru
 *   &run=seconds (advance the mechanism before the shot)   &lift=0..1 (the learner's handle)   &pose=diagram|object
 *   &whole=1 (ignore the node's focus)   &fit=bottom
 *
 * window.__demo = { ready (the stage), state(), measure(frames, dpr) }
 */
import { createStage } from '../js/stage2/index.js';
import { patternOf } from '../js/arche/index.js';
import { mountFigure } from '../js/figure/index.js';
import { initState, reveal, choose, switchQuestion, answer, commit, setView, stateAt } from '../js/core/reason/index.js';

const query = new URLSearchParams(location.search);
const lang = query.get('lang') === 'ru' ? 'ru' : 'en';
const canvas = document.getElementById('stage');
const el = (id) => document.getElementById(id);
const STEP_S = 0.1;
const MAX_RUN_S = 120;

function dress(narrow) {
  document.documentElement.style.height = '100%';
  Object.assign(document.body.style, { margin: '0', height: '100%', background: 'var(--mu-paper)', overflow: 'hidden', fontFamily: 'system-ui, sans-serif' });
  Object.assign(canvas.style, { display: 'block', width: '100vw', height: '100vh', touchAction: 'none' });
  const panel = { position: 'absolute', background: 'var(--mu-paper-lit)', border: '1px solid var(--mu-rule)', borderRadius: '10px', boxSizing: 'border-box' };
  Object.assign(el('card').style, { ...panel, left: '16px', bottom: '16px', width: narrow ? 'calc(100vw - 32px)' : '360px', padding: '12px 16px', color: 'var(--mu-ink)' });
  const figure = { ...panel, right: '16px', width: narrow ? '45vw' : '300px', height: narrow ? '120px' : '188px', padding: '4px' };
  Object.assign(el('bars').style, { ...figure, top: '16px' });
  Object.assign(el('trace').style, narrow ? { ...figure, top: '16px', right: 'auto', left: '16px' } : { ...figure, top: '216px' });
}

/** Reveal node by node as the room does, starting the run at each state so every node warms once. */
function walk(lesson, pattern, compiled) {
  const graph = lesson.reason;
  const second = query.get('q') === 'q2';
  let state = initState(graph);
  // Question 2's crowd waits on question 1's answer: a walk of q2 starts from a finished q1.
  if (second) {
    const answer = graph.questions[0].answerNode;
    for (let guard = 0; guard < 60 && !state.questions[state.active].revealed.includes(answer); guard += 1) {
      const offer = graph.nodes.find((n) => n.offers && state.questions[state.active].revealed.includes(n.id) && !state.questions[state.active].chosen[n.offers.id]);
      state = offer ? choose(graph, state, offer.offers.options[0].id) : reveal(graph, state);
    }
  }
  state = switchQuestion(graph, state, second ? 'q2' : 'q1');
  let run = null;
  const picks = (query.get('choose') ?? '').split(',').filter(Boolean);
  for (const id of (query.get('reveal') ?? '').split(',').filter(Boolean)) {
    state = reveal(graph, state, id);
    run = pattern.begin(lesson, compiled, stateAt(lesson, state.questions[state.active], { lang }), run);
    for (const option of picks) { try { state = choose(graph, state, option); } catch { /* not on offer yet */ } }
  }
  return { state, run };
}

function showCard(card, readouts) {
  const host = el('card');
  host.replaceChildren();
  const title = document.createElement('div');
  title.textContent = card.title;
  Object.assign(title.style, { fontWeight: '600', fontSize: '18px', marginBottom: '4px' });
  const body = document.createElement('div');
  body.textContent = card.body;
  Object.assign(body.style, { fontSize: '14px', lineHeight: '1.4', color: 'var(--mu-ink-2)' });
  host.append(title, body);
  for (const r of readouts) {
    const row = document.createElement('div');
    row.textContent = `${r.label}: ${r.value}`;
    Object.assign(row.style, { fontSize: '13px', marginTop: '4px', color: 'var(--mu-ink-3)' });
    host.append(row);
  }
}

async function start() {
  const narrow = innerWidth < 600;
  dress(narrow);
  const lesson = await (await fetch('../examples/slices/s1-thylakoid.lesson.json')).json();
  const pattern = patternOf(lesson);
  const compiled = pattern.compile(lesson);
  const stage = await createStage(canvas, { safeRect: null });
  const safe = () => (narrow
    ? { x: 8, y: 150, w: innerWidth - 16, h: innerHeight - 150 - 190 }
    : { x: 24, y: 24, w: innerWidth - 24 - 340, h: innerHeight - 48 });
  stage.setSafeRect(safe(), { fit: query.get('fit') === 'bottom' || narrow ? 'bottom' : 'centre' });
  await stage.load(compiled.stageSpec);
  const compact = query.get('compact') === '1' || narrow;
  const figures = { bars: mountFigure(el('bars'), 'bar-ledger', { compact }), trace: mountFigure(el('trace'), 'trace', { compact }) };

  const walked = walk(lesson, pattern, compiled);
  let state = walked.state;
  const graph = lesson.reason;
  let run = walked.run;
  // The run before a committed prediction, so the scenario bends a trace that was already going.
  const advance = (seconds) => { for (let i = 0; i < Math.round(Math.min(MAX_RUN_S, Math.max(0, seconds)) / STEP_S); i += 1) run = pattern.tick(lesson, compiled, run, STEP_S); };
  const current = () => stateAt(lesson, state.questions[state.active], { lang });
  run = pattern.begin(lesson, compiled, current(), run);
  advance(Number(query.get('run')) || 0);
  if (query.has('pick')) {
    const [node, pick] = query.get('pick').split(':');
    state = answer(graph, state, node, pick);
    const key = pattern.items(lesson).find((item) => item.node === node)?.key;
    state = commit(graph, state, node, { correct: pick === key });
    run = pattern.begin(lesson, compiled, current(), run);
    advance(Number(query.get('after')) || 20);
  }
  const view = {};
  if (query.has('lift') && Number.isFinite(Number(query.get('lift')))) view.lift = Number(query.get('lift'));
  if (query.get('pose') === 'diagram' || query.get('pose') === 'object') view.pose = query.get('pose');
  if (Object.keys(view).length) state = setView(state, view);

  const s = current();
  const f = pattern.frame(lesson, compiled, s, { lang, run });
  stage.show(f.ids);
  for (const [id, params] of Object.entries(f.sets)) stage.set(id, params);
  for (const [id, params] of Object.entries(f.tokens)) stage.set(id, { ...params, instant: true });
  stage.pose(f.pose);
  for (const lift of f.lifts) stage.lift(lift.id, lift.u);
  stage.focus(query.get('whole') === '1' ? [] : f.focus);
  figures.bars.update(f.figure);
  figures.trace.update(f.figure);
  figures.bars.onHover((mark) => stage.focus(mark ? [] : f.focus));
  showCard(s.card, f.readouts);
  document.title = `${s.card.node ?? s.card.question}: ${f.ids.length} ids`;
  stage.onError((error) => { document.title = `error: ${error.message}`; });
  window.__demoState = () => ({ looking: stage.orientation().looking, framing: stage.framing?.(), ids: f.ids, focus: f.focus, lift: f.lift, pose: f.pose, bars: f.figure.bars.map((b) => `${b.id}=${b.value}`), trace: f.figure.trace.points.length, faultAt: f.figure.trace.faultAt, card: s.card.title });
  return stage;
}

const ready = start();
window.__demo = {
  ready,
  async measure(frames, dpr) {
    const stage = await ready;
    const times = [];
    for (let i = 0; i < frames; i += 1) times.push(stage.measure(dpr));
    times.sort((a, b) => a - b);
    return { mean: times.reduce((a, b) => a + b, 0) / times.length, p95: times[Math.floor(times.length * 0.95)], max: times[times.length - 1], ...stage.info() };
  },
};
ready.catch((error) => { document.title = `error: ${error.message}`; });
