// The lesson room (plan 3.3, 3.9, 3.10): it holds the learner's state in the reasoning graph, asks the
// core what exists (stateAt), asks the pattern how to show it (frame), and draws the card, the question
// bar, the graph strip and the drawer. It never decides what exists and it never executes lesson text.
// The stage, the running model, the figures and the graph each have a module of their own beside this one.
import { stateAt, choose, switchQuestion, answer, commit, note, setView, back, forward, initState } from '../core/reason/index.js';
import { renderCard, setSheet } from '../shell/card.js';
import { renderQuestions, markMore } from '../shell/questionbar.js';
import { modeOf, advance, questionChips, jumpTo, claimOf, claimTagged, lockOf, waitsFor } from './logic.js';
import { snapshotOf, bodyNotesOf } from './snapshot.js';
import { pack, unpack, freshExtra, freeAt, withFree, dropFree, hintsAt, withHints, paramsFor } from './store.js';
import { renderExtras, updateReadouts, showOwed, markCardMore } from './card-extra.js';
import { createRoomPanel } from './room-panel.js';
import { wireRoom } from './room-wire.js';
import { paintFoot, markBody } from './room-foot.js';
import { unitWord } from './units.js';
import { roomStrings, maybe } from './words.js';
import { createStageView } from './stage-view.js';
import { createFigureView } from './figure-view.js';
import { modelKind, arrivalOf } from './model-kind.js';
import { createModelRun } from './model-run.js';
import { createFigures } from './figures.js';
import { createGraphPane } from './graph-pane.js';
import { figuresHere } from './run-logic.js';
import { readAct } from './acts.js';
import { cardModelOf, branchAt } from './card-model.js';
import { checkAct as coreCheckAct } from '../core/lesson2/act.js';
import { ExprError } from '../core/util/expr.js';
import { nameOf } from './names.js';
import { sayStaticWords } from './static-words.js';
import { createLearn } from './learn-hook.js';
import { createStructurePanel } from './structure-panel.js';

const SHEET_QUERY = '(max-width: 899px)';
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {Document} doc
 * @param {{ lesson: object, pattern: object, compiled: object, stage: object, store: object, lang?: string,
 *           standIn?: boolean, mountFigure?: Function|null }} deps
 */
export function createRoom(doc, deps) {
  const { lesson, pattern, compiled, stage, store, lang = 'en' } = deps;
  const t = roomStrings(lang);
  const view = doc.defaultView;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const key = `${lesson.id}.room`;
  const kind = modelKind(lesson, pattern, compiled, lang);
  const baseJudge = kind.judgePrediction;
  const $ = (sel) => { const n = doc.querySelector(sel); if (!n) throw new Error(`room: the page has no ${sel}`); return n; };
  const els = {
    stage: $('[data-region="stage"]'), card: $('.card'), tools: $('.stage__tools'), run: $('.stage__run'), orient: $('.stage__orient'), note: $('.stage__note'),
    figs: $('.stage__figs'), desc: $('#stage-desc'), track: $('.qbar__track'), gscroll: $('.gstrip__scroll'), gsvg: $('.gstrip__svg'), outline: $('.gstrip__outline'),
    gopen: $('[data-open="graph"]'), gfull: $('.gfull'), gfsvg: $('.gfull__svg'), legend: $('.gfull__legend'), back: $('[data-act="back"]'), forward: $('[data-act="forward"]'),
    go: $('[data-primary]'), count: [...doc.querySelectorAll('[data-count]')], title: $('.top__title'), info: $('[data-open="info"]'),
    drawer: $('.drawer'), top: $('[data-region="top"]'), strip: $('[data-region="strip"]'), live: $('[data-live]'),
  };
  let { state, extra } = unpack(lesson, store.load(key));
  let disposed = false;
  let announced = '';
  const ui = { quoteOpen: false, noteOpen: false, sheetOpen: true, lift: {}, figPage: null, sameAnswer: null };
  const nodes = new Map(list(lesson.reason.nodes).map((n) => [n.id, n]));

  function stringOf(k, fallback = '') {
    const own = lesson.strings?.[lang] ?? {};
    const en = lesson.strings?.en ?? {};
    return Object.hasOwn(own, k) ? own[k] : Object.hasOwn(en, k) ? en[k] : fallback;
  }
  /** A unit's name in the page's language: the lesson's own word for it, else the room's, else the unit as written. */
  const unitName = (u) => stringOf(`unit.${u}`, maybe(t, `unit.${u}`, String(u)));
  const quoteLang = typeof lesson.source?.lang === 'string' ? lesson.source.lang : 'en';
  const qs = () => state.questions[state.active];
  const core = (question = qs()) => stateAt(lesson, question, { lang });
  const save = () => store.save(key, pack(state, extra));
  const nodeNow = () => core().card.node ?? null;
  const OWN_WORK = ['rebuild', 'transfer', 'derive'];
  const ownWork = (nodeId) => OWN_WORK.includes(nodes.get(nodeId)?.act?.type ?? nodes.get(nodeId)?.act?.kind);
  /**
   * A prediction is judged by the lesson's own mechanism. The learner's own work (rebuild, transfer,
   * derive) is judged by the pattern's pure check, which tells the key only with a right answer or when
   * asked to `reveal` it; the room holds no key.
   */
  const judge = (nodeId, pick, reveal = false) => {
    if (!ownWork(nodeId)) return baseJudge(nodeId, pick);
    // A pattern with no check of its own is judged by the core's: either way the key is computed from the
    // mechanism, never read from the lesson's text.
    const given = typeof pattern.checkAct === 'function' ? pattern.checkAct(lesson, compiled, nodeId, pick, { lang, reveal }) : coreCheckAct(lesson, nodeId, pick, { lang, reveal });
    return given === true || given === false ? { correct: given } : given;
  };
  /** What the pattern tells about a closed act: its key, so the card can show where each part belongs. */
  const toldOf = (sv) => {
    const a = sv.card.act;
    return a?.committed && ownWork(sv.card.node) ? judge(sv.card.node, a.picked ?? a.pick, true) : null;
  };

  /** The act as the card draws it: units in the page's language, and no prompt that only repeats the card. */
  function actFor(fv, sv, node) {
    const a = readAct(fv, sv, nodes.get(node), toldOf(sv));
    if (!a) return null;
    // A unit's word follows the number it stands beside: a step's own figure, or what the learner has typed so far.
    const typed = (v) => (v === null || v === undefined || v === '' ? null : Number(String(v).replace(',', '.')));
    const unit = (u, value) => (u ? unitWord((k) => { const own = stringOf(k, null); return own === null ? maybe(t, k, undefined) : own; }, lang, u, value) : '');
    if (a.kind === 'derive') return { ...a, steps: a.steps.map((s) => ({ ...s, unit: unit(s.unit, s.figure), ask: s.ask ? { ...s.ask, unit: unit(s.ask.unit, typed(s.value)) } : null })) };
    if (a.kind === 'transfer' && a.prompt === sv.card.body) return { ...a, prompt: '' };
    return a;
  }

  // What a card rests on is judged once, on the run the room shows, at the moment its node is revealed
  // (or its act committed): the same tools the lesson checker uses, so the two cannot disagree.
  const judged = new Map();
  function judgeTruth(sv) {
    const node = sv.card.node ?? null;
    const q = qs();
    const k = `${state.active}:${node}:${Boolean(sv.card.act?.committed)}`;
    if (!node || judged.has(k) || q.cursor !== q.revealed.length - 1) return;
    try {
      judged.set(k, kind.truth(model.run(), nodes.get(node)?.expect, Boolean(sv.card.act?.committed)));
    } catch (e) {
      judged.set(k, [`the expectations of ${node} could not be judged: ${String(e?.message ?? e).slice(0, 120)}`]);
    }
  }

  const bodyNotes = (fv) => bodyNotesOf(lesson, lang, stringOf, fv);

  let arrival = 'jump';             // how the state on show was reached: 'reveal', 'jump', or null once it has been drawn
  const cx = {
    doc, view, lesson, pattern, compiled, stage, lang, t, els, signal, ui, stringOf, bodyNotes, kind,
    standIn: Boolean(deps.standIn), mountFigure: deps.mountFigure ?? null, mountStageFigure: deps.mountStageFigure ?? null, formulaUrl: deps.formulaUrl ?? null,
    arrival: () => arrival, pictureUrl: kind.figure ? (id) => stageView.pictureUrl(id) : null, viewBusy: () => Boolean(stageView?.busy?.()), resume: () => model.resume(), onFree: (name, value) => setFree(name, value),
    reduced: Boolean(view.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    isSheet: () => Boolean(view.matchMedia?.(SHEET_QUERY).matches),
    disposed: () => disposed, qs, core, node: nodeNow, active: () => state.active,
    hintsAt: (id) => hintsAt(extra, id), onHint: (id, used) => { extra = withHints(extra, id, used); save(); },
    nodeDef: (id) => nodes.get(id) ?? null, params: () => paramsFor(extra, nodeNow(), kind.selfHeld), quietAt: (id) => ownWork(id),
    owes: () => ['pick', 'commit', 'choose'].includes(modeOf(lesson, state)),
    frame: () => model.frameOf(core()), going: () => model.going(), update: () => update(),
    jump: (id) => act(jumpTo(state, id)), markCard: () => markCard(),
    onLift: (u) => { state = setView(state, { lift: u }); save(); },
    onGraphClosed: (zoom) => { state = setView(state, { graphOpen: false, ...zoom }); save(); },
  };
  /** The model's numbers with their names and units in the page's language. */
  // One decimal is what a readout can honestly show, and it is shown even when it is a zero: 2.04 reads "2.0",
  // as the figure and the card write it, never "2" (which would say the value is a whole number).
  // Rounded half up (Math.round), then written with the page's decimal mark: a comma in Russian, as the cards have it.
  const tidy = (v) => (typeof v === 'number' && Number.isFinite(v) && !Number.isInteger(v) ? (Math.round(v * 10) / 10).toFixed(1).replace('.', lang === 'ru' ? ',' : '.') : v);
  const unitOf = (u) => (!u || u === 'count' || u === '1' ? 'count' : unitName(u));
  const readoutsOf = (fv) => list(fv.readouts).map((r) => ({ ...r, value: tidy(r.value), label: nameOf(lesson.strings, lang, 'obs', r.id, r.label), unit: unitOf(r.unit) }));
  const tickDraw = (fv) => { updateReadouts(els.card, readoutsOf(fv)); figures.update(fv); stageView.draw(fv, { withRect: false, node: nodeNow(), tags: false }); };
  const model = createModelRun(cx, { onError: (e) => { if (!disposed) { modelFailed(e); save(); update(); } }, onTick: tickDraw, onFrame: (fv) => stageView.draw(fv, { withRect: false, node: nodeNow(), tags: false }) });
  const stageView = (kind.figure ? createFigureView : createStageView)(cx);
  /** The learner moved a free input on the figure: the run takes the value; one the model cannot show is put back and said. */
  function setFree(name, value) {
    const node = nodeNow();
    if (disposed || !node || !kind.frees(node).includes(name)) return;
    const before = extra;
    extra = withFree(extra, node, { ...freeAt(extra, node), [name]: value });
    try { model.reparam(); tickDraw(model.frameOf(core())); save(); } catch (e) {
      if (!(e instanceof RangeError)) throw e;
      extra = before; model.reparam(); els.live.textContent = t('free.error'); update();
    }
  }
  const figures = createFigures(cx);
  const graph = createGraphPane(cx);
  const structure = createStructurePanel(cx);
  const learn = createLearn(cx, { ledger: deps.ledger ?? null, start: state, showAnswer: (id) => showAnswer(id) });

  // ---- the card -----------------------------------------------------------------------------------
  const cardModel = (sv, actNow) => cardModelOf({ t, judge, sheet: cx.isSheet(), sameAnswer: ui.sameAnswer }, sv, actNow);
  const branchOf = (sv) => branchAt(sv, qs().revealed, nodes);
  /** Write an act's answer into the core (an order goes as a list). A refusal is kept on the page for whoever looks. */
  function answerAct(node, pick) {
    try { return answer(lesson.reason, state, node, pick); } catch (e) {
      doc.documentElement.dataset.answerError = String(e?.message ?? e).slice(0, 200);
      return state;
    }
  }
  function announce(sv) {
    const k = `${state.active}:${sv.card.node ?? ''}:${sv.card.act?.committed ?? ''}`;
    if (k === announced) return;
    announced = k;
    els.live.textContent = [sv.card.title, sv.card.body].filter(Boolean).join('. ');
  }

  /**
   * The run and its frame for a state. A learner's setting that the model cannot run with (a rate law that
   * divides by zero there, say) does not kill the room: the settings go back to the lesson's own, the
   * learner is told in plain words, and the frame is asked for again.
   */
  function frameFor(sv, tries = 2) {
    try {
      model.sync(sv);
      return model.frameOf(sv);
    } catch (e) {
      if (tries <= 0 || (!(e instanceof ExprError) && !(e instanceof RangeError) && e?.name !== 'MechError' && e?.name !== 'PatternError')) throw e;
      modelFailed(e);
      return frameFor(sv, tries - 1);
    }
  }
  /** What goes back to the lesson's own is as little as explains the failure: first the value set at this node, then the settings. */
  function modelFailed(e) {
    doc.documentElement.dataset.modelError = String(e?.message ?? e).slice(0, 200);
    const node = nodeNow();
    extra = node && Object.keys(freeAt(extra, node)).length ? dropFree(extra, node) : { ...extra, params: {} };
    model.reset();
    els.note.hidden = false;
    els.note.textContent = t('model.error');
    ui.modelError = true;
  }

  function update() {
    if (disposed) return;
    const sv = core();
    const fv = frameFor(sv);
    judgeTruth(sv);
    const mode = modeOf(lesson, state);
    const node = sv.card.node ?? null;
    const actNow = actFor(fv, sv, node);
    const owes = mode === 'pick' || mode === 'commit' || mode === 'choose';
    if (owes) { ui.sheetOpen = true; ui.figPage = null; }
    markBody(doc, actNow, owes);
    renderCard(els.card, cardModel(sv, actNow), {
      onPick: (id) => { act(answer(lesson.reason, state, node, id), true); els.card.querySelector(`[data-choice="${CSS.escape(id)}"]`)?.focus(); },
      onToggle: () => { ui.sheetOpen = !ui.sheetOpen; setSheet(els.card, ui.sheetOpen, t); els.card.children?.[0]?.focus?.(); },
    }, { t, open: ui.sheetOpen });
    // At a node that is the learner's own work (an order to rebuild, a case to carry over, a derivation) the
    // card is theirs: no readouts, no figures and no run controls compete with the task for its room.
    const readouts = ownWork(node) ? [] : readoutsOf(fv);
    const runs = model.shownAt(sv, fv);
    const placed = figures.place(fv, figuresHere(compiled, nodes.get(node), runs), ui.figPage);
    const sheet = cx.isSheet();
    renderExtras(els.card, {
      node, branch: branchOf(sv), act: actNow, actPaged: sheet, actPage: ui.derivePage?.node === node ? ui.derivePage.index : null, why: node ? extra.why?.[node] ?? '' : '', claim: node ? claimOf(lesson, node) : null, claimTagged: node ? claimTagged(lesson, node) : true,
      start: mode === 'wait' ? t('wait.for', { names: waitsFor(lesson, state).map((id) => stringOf(`${id}.label`, id)).join(', ') })
        : qs().cursor <= 0 && typeof fv.start?.text === 'string' ? fv.start.text : '', quoteLang,
      quoteOpen: ui.quoteOpen, noteOpen: ui.noteOpen, note: node ? qs().notes[node] ?? '' : '', readouts, figure: placed.sheetNode,
      figureTabs: sheet && !owes ? placed.kinds.map((kind) => ({ kind, label: figures.labelOf(kind), on: ui.figPage === kind })) : [],
    }, {
      onChoose: (id) => { act(choose(lesson.reason, state, id), true); els.go.focus(); },
      onToggle: (k) => { ui[`${k}Open`] = !ui[`${k}Open`]; update(); els.card.querySelector(`[data-toggle="${k}"]`)?.focus(); },
      onFigure: (kind) => { ui.figPage = ui.figPage === kind ? null : kind; update(); els.card.querySelector(`[data-figpage="${CSS.escape(kind)}"]`)?.focus(); },
      onNote: (id, text) => { state = note(state, id, text); save(); },
      onWhy: (id, text) => { extra = { ...extra, why: { ...extra.why, [id]: String(text).slice(0, 600) } }; save(); },
      onOrder: (order, id, dir) => { act(answerAct(node, order), true); els.card.querySelector(`[data-item="${CSS.escape(id)}"] [data-move="${dir}"]`)?.focus(); },
      onValue: (value) => { act(answerAct(node, value), true); els.go.focus(); },
      onShow: () => showAnswer(node),
      onPage: (index, dir) => { ui.derivePage = { node, index }; update(); (els.card.querySelector(`[data-derivepage="${dir}"]:not([disabled])`) ?? els.card.querySelector('[data-derivepage]:not([disabled])'))?.focus(); },
    }, t);
    learn.render(els.card, node, mode);
    structure.paint(node);
    const more = els.card.querySelector('.card__more');
    // First the "more below" control takes its place (it changes how much of the card shows); then what is
    // owed is brought into sight within what is left.
    markCard();
    if (more && owes) showOwed(els.card);
    // On a figure's page of the sheet the title is still said, and gives its place on screen to the figure.
    if (placed.sheetNode) for (const n of els.card.querySelectorAll('.card__eyebrow, .card__title')) { n.classList.add('sr-only'); n.dataset.sr = ''; }
    markCard();
    announce(sv);
    renderQuestions(els.track, questionChips(lesson, state, lang), (id) => { if (id !== state.active && !lockOf(lesson, state, id)) act(switchQuestion(lesson.reason, state, id)); }, t);
    if (Number.isFinite(extra.scroll.bar)) els.track.scrollLeft = extra.scroll.bar;
    markMore(els.track);
    graph.paintStrip(node);
    const total = list(lesson.reason.nodes).filter((n) => n.question === state.active).length;
    paintFoot({ els, t, doc }, { mode, act: actNow, cursor: qs().cursor, revealed: qs().revealed.length, total });
    stageView.paintLifts(sv, fv);
    model.paint(sv, fv);
    stageView.draw(fv, { node, arrival });
    arrival = null;
    stageView.describe(sv, fv);
    panel.refresh();
  }

  /** Take a new state. @returns false when it is the same one. */
  function act(next, keepToggles = false) {
    if (disposed || next === state) return false;
    const before = nodeNow();
    arrival = arrivalOf(state, next);
    learn.moved(state, next);
    state = next;
    ui.sameAnswer = null;
    if (ui.derivePage && ui.derivePage.node !== nodeNow()) ui.derivePage = null;
    if (before !== nodeNow()) ui.modelError = false;
    if (before !== nodeNow() && !keepToggles) { ui.quoteOpen = false; ui.noteOpen = false; ui.lift = {}; ui.figPage = null; }
    save();
    update();
    return true;
  }

  /**
   * The way on. Nothing is owed until the learner has given an answer of their own: an order left as the
   * lesson showed it is not one. The core records a wrong try at their own work, lets a changed answer be
   * tried again (never the same one twice), and itself counts a right rebuild or transfer.
   */
  function goOn() {
    const mode = modeOf(lesson, state);
    if (mode === 'pick' || mode === 'choose' || mode === 'wait' || mode === 'done') return;
    const node = nodeNow();
    if (act(advance(lesson, state, { judge }), ownWork(node)) || mode !== 'commit' || !ownWork(node)) return;
    // Nothing changed: the answer is the one already judged wrong. Say it once, on the card and aloud.
    if (ui.sameAnswer === node) return;
    ui.sameAnswer = node;
    update();
    els.live.textContent = t('act.same');
  }

  /** After two wrong tries the learner may ask for the answer: it is written in, closed, and earns nothing. */
  function showAnswer(node) {
    const a = core().card.act;
    if (!node || !ownWork(node) || !a || a.committed || ((a.attempts ?? 0) < 2 && !learn.spent(node))) return;
    const told = judge(node, a.picked ?? a.pick ?? '', true);
    const answerNow = told.key ?? told.correctId ?? told.value;
    if (answerNow === undefined) return;
    const written = answerAct(node, typeof answerNow === 'number' ? Math.round(answerNow * 1000) / 1000 : answerNow);
    act(commit(lesson.reason, written, node, { correct: true, shown: true }), true);
    els.go.focus();
  }

  const panel = createRoomPanel(cx, {
    state: () => state, extra: () => extra, setExtra: (next) => { extra = next; }, nodes, frame: () => model.frameOf(core()), unitName, quoteLang,
    save, reparam: () => model.reparam(), update, take: (s) => act(s),
    // Starting over starts the model over too: its run, its clock and the learner's settings all go.
    reset: () => { store.clear(key); extra = freshExtra(); graph.forget(); model.reset(); judged.clear(); if (!act(initState(lesson.reason))) { arrival = 'jump'; update(); } },
  });

  // While the drawer or the full graph is open, the room behind them takes no keys.
  const live = () => !disposed && !panel.isOpen() && !graph.isOpen();
  const api = {
    advance: () => { if (!live()) return false; goOn(); return true; },
    back: () => { if (!live()) return false; act(back(state)); return true; },
    forward: () => { if (!live()) return false; act(forward(state)); return true; },
    snapshot: () => {
      const sv = core();
      const fv = model.frameOf(sv);
      return snapshotOf({ lesson, lang, pattern, stage, state, extra, els, ui, nodes, sv, fv, run: model.run(), runFacts: model.facts(fv), judged, act: actFor(fv, sv, sv.card.node ?? null), stageFacts: stageView.facts(), graph });
    },
    /** What the picture is doing, whichever kind it is: for the page handle the tools read. */
    view: Object.freeze({
      busy: () => (stageView.busy ? stageView.busy() : typeof stage.busy === 'function' ? stage.busy() : false),
      framing: () => (stageView.framing ? stageView.framing() : typeof stage.framing === 'function' ? { ...stage.framing(), focused: stage.focused?.().length ?? 0 } : null),
      info: () => (stageView.info ? stageView.info() : typeof stage.info === 'function' ? stage.info() : null),
    }),
    dispose, learn,
  };

  const markCard = () => markCardMore(els.card);
  const wired = wireRoom({ doc, view, els, signal, stage, t, disposed: () => disposed }, {
    api, save, openInfo: () => panel.open(undefined, els.info), runAct: (what) => model.act(what),
    onBarScroll: (left) => { extra = { ...extra, scroll: { ...extra.scroll, bar: left } }; },
    onResize: () => { markCard(); graph.paintStrip(nodeNow()); stageView.draw(model.frameOf(core()), { node: nodeNow() }); },
  });
  const resize = { disconnect: () => wired.release() };

  function dispose() {
    if (disposed) return;
    save();
    panel.close();
    model.stop();
    disposed = true;
    lifetime.abort();
    resize.disconnect();
    figures.dispose();
    stageView.dispose?.();
    stage.dispose();
  }

  // A room that cannot be drawn at all leaves nothing behind: every listener, observer and clock it set up
  // is released before the failure is handed on (the caller disposes the stage it gave us).
  try {
    sayStaticWords(doc, els, t, stringOf('title', lesson.id));
    update();
  } catch (e) {
    model.stop();
    disposed = true;
    lifetime.abort();
    resize.disconnect();
    figures.dispose(); stageView.dispose?.();
    throw e;
  }
  // Widths change when the fonts arrive: the scrollers are measured again then.
  doc.fonts?.ready?.then(() => { if (!disposed) { markMore(els.track); graph.paintStrip(nodeNow()); } });
  return api;
}
