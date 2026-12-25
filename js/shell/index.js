// The lesson room's shell: it owns where the learner is, draws the card, the question bar, the strip
// and the drawer, and tells the stage what exists. It never decides what exists: that is stateAt.
import { renderCard, setSheet } from './card.js';
import { next, back, forward, jump, restore } from './reveal.js';
import { attachKeys } from './keys.js';
import { measureSafeRect, sheetBand, sheetReach } from './layout.js';
import { renderQuestions, questionState, markMore } from './questionbar.js';
import { renderBeats, renderActions } from './strip.js';
import { createDrawer } from './drawer.js';
import { markMoreY } from './scroll.js';
import { strings, localise } from './strings.js';

const STORE_VERSION = 1;
const SHEET_QUERY = '(max-width: 899px)';   // the same width at which css/shell.css turns the card into a sheet

/**
 * @param {Document} doc
 * @param {{ lesson: object, stateAt: Function, stage: object, store: { load: Function, save: Function },
 *           lang?: string, fallback?: boolean, onStageError?: (e: unknown) => void }} deps
 * @returns {{ advance: () => boolean, back: () => boolean, forward: () => boolean, snapshot: () => object, dispose: () => void }}
 */
export function createShell(doc, deps) {
  const { lesson, stateAt, stage, store, lang = 'en' } = deps;
  const t = strings(lang);
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let disposed = false;
  let sheetOpen = true;
  let announced = '';
  let lastSafe = null;
  const total = lesson.beats.length;
  const qid = lesson.question.id;
  const view = doc.defaultView;
  const $ = (sel) => {
    const n = doc.querySelector(sel);
    if (!n) throw new Error(`shell: the page has no ${sel}`);
    return n;
  };
  const els = {
    stage: $('[data-region="stage"]'), card: $('.card'), tools: $('.stage__tools'), lift: $('.lift'), note: $('.stage__note'),
    track: $('.qbar__track'), beats: $('[data-nav="beats"]'), back: $('[data-act="back"]'), forward: $('[data-act="forward"]'),
    go: $('[data-primary]'), count: [...doc.querySelectorAll('[data-count]')], title: $('.top__title'), sources: $('[data-open="sources"]'),
    drawer: $('.drawer'), top: $('[data-region="top"]'), strip: $('[data-region="strip"]'), live: $('[data-live]'),
  };
  const words = { title: localise(lesson, lang).title, label: localise(lesson.question, lang).label };
  sayStaticWords();

  const room = load();
  const q = () => room.questions[room.active];
  const told = { ...lesson, sources: (lesson.sources ?? []).map((s) => localise(s, lang)), contract: localise(lesson.contract, lang) };
  const drawer = createDrawer(els.drawer, told, [els.top, els.stage, els.card, els.strip], signal, t);

  /** Everything the page itself says, in the room's language; the markup holds English as a fallback. */
  function sayStaticWords() {
    els.title.textContent = words.title;
    doc.title = t('doc.title', { title: words.title });
    els.sources.textContent = t('sources.open');
    els.back.textContent = t('back');
    els.back.setAttribute('aria-label', t('back.label'));
    els.forward.textContent = t('forward');
    els.forward.setAttribute('aria-label', t('forward.label'));
    els.lift.setAttribute('aria-label', t('lift.label'));
    els.beats.setAttribute('aria-label', t('nav.beats'));
    const say = (sel, key, attr) => { const n = doc.querySelector(sel); if (!n) return; if (attr) n.setAttribute(attr, t(key)); else n.textContent = t(key); };
    say('[data-lift-from]', 'lift.from');
    say('[data-lift-to]', 'lift.to');
    say('[data-nav="questions"]', 'nav.questions', 'aria-label');
    say('.stage__canvas', 'canvas.label', 'aria-label');
    say('.top__count', 'count.label', 'aria-label');
  }

  function load() {
    const raw = store.load(lesson.id);
    const saved = raw && raw.v === STORE_VERSION && raw.questions?.[qid] ? raw.questions[qid] : null;
    const choiceIds = new Map(lesson.beats.filter((b) => b.predict).map((b) => [b.id, new Set(b.predict.choices.map((c) => c.id))]));
    const clean = (obj) => Object.fromEntries(Object.entries(obj && typeof obj === 'object' ? obj : {}).filter(([k, v]) => choiceIds.get(k)?.has(v)));
    return {
      active: qid,
      questions: { [qid]: { reveal: restore(saved?.reveal, total), answers: clean(saved?.answers), picked: clean(saved?.picked), u: null } },
    };
  }

  function save() {
    const { reveal, answers, picked } = q();
    store.save(lesson.id, { v: STORE_VERSION, active: room.active, questions: { [room.active]: { reveal, answers, picked } } });
  }

  const current = () => stateAt(lesson, q().reveal.pos, { answers: q().answers, lang });

  function mode(st) {
    if (st.predict && st.predict.committed == null) return q().picked[st.predict.beat] ? 'commit' : 'pick';
    return q().reveal.pos >= total ? 'done' : 'next';
  }

  function reportStageError(e) {
    els.note.hidden = false;
    els.note.textContent = t('stage.error');
    deps.onStageError?.(e);
  }

  const isSheet = () => Boolean(view?.matchMedia?.(SHEET_QUERY).matches);

  /** What covers the stage. As a sheet the card counts at its tallest, so the figure does not move as the text changes. */
  function covers() {
    if (!isSheet()) return [els.card, els.tools];
    const s = els.stage.getBoundingClientRect();
    return [sheetBand({ x: s.left, y: s.top, w: s.width, h: s.height }, sheetReach(s.height, view.innerHeight || s.height)), els.tools];
  }

  function drawStage(st) {
    if (disposed) return;
    try {
      stage.show(st.ids);
      const defaults = new Map([...lesson.spec.parts, ...(lesson.spec.tokens ?? [])].map((p) => [p.id, p.params ?? {}]));
      for (const id of st.ids) stage.set(id, { ...defaults.get(id), ...(st.sets[id] ?? {}) });
      const u = st.liftOffered && q().u != null ? q().u : st.pose.u;
      stage.pose(u >= 0.5 ? 'object' : 'diagram', u);
      lastSafe = measureSafeRect(els.stage, covers(), isSheet() ? 12 : 24);
      stage.setSafeRect(lastSafe);
      stage.render();
      if (stage.kind === 'stub') {
        els.note.hidden = false;
        els.note.textContent = t(deps.fallback ? 'stage.fallback' : 'stage.stub');
      } else {
        els.note.hidden = true;
      }
    } catch (e) {
      reportStageError(e);
    }
  }

  /** The text region of the card scrolls only when it must; then it can be reached and shows a fade. */
  function markCardScroll() {
    const more = els.card.querySelector?.('.card__more');
    if (!more) return;
    markMoreY(more);
    if (more.dataset.more === 'none') more.removeAttribute('tabindex'); else more.tabIndex = 0;
  }

  /** One polite sentence per reveal: the new title and body, never the whole card again. */
  function announce(st) {
    const key = `${q().reveal.pos}:${st.predict?.committed ?? ''}`;
    if (key === announced) return;
    announced = key;
    els.live.textContent = [st.card.title, st.card.body, st.card.verdict].filter(Boolean).join('. ');
  }

  function toggleSheet() {
    if (disposed) return;
    sheetOpen = !sheetOpen;
    setSheet(els.card, sheetOpen, t);
    markCardScroll();
    els.card.children?.[0]?.focus?.();
  }

  function update() {
    if (disposed) return;
    const st = current();
    const { reveal } = q();
    const m = mode(st);
    if (m === 'pick' || m === 'commit') sheetOpen = true;   // a prediction cannot be answered from a closed sheet
    const picked = st.predict ? q().picked[st.predict.beat] ?? null : null;
    renderCard(els.card, { ...st.card, picked }, {
      onPick: (id) => { q().picked = { ...q().picked, [st.predict.beat]: id }; save(); update(); focusChoice(id); },
      onToggle: toggleSheet,
    }, { t, open: sheetOpen });
    announce(st);
    els.tools.hidden = !st.liftOffered;
    els.lift.value = String(Math.round((q().u ?? st.pose.u) * 100));
    const done = reveal.revealed >= total && lesson.beats.every((b) => !b.predict || q().answers[b.id] != null);
    renderQuestions(els.track, [{ id: qid, label: words.label, state: questionState({ revealed: reveal.revealed, total, done }, true), current: true }], () => {}, t);
    renderBeats(els.beats, { total, revealed: reveal.revealed, pos: reveal.pos }, (i) => move(jump(reveal, i)), t);
    renderActions({ back: els.back, forward: els.forward, go: els.go, count: els.count }, { total, revealed: reveal.revealed, pos: reveal.pos, mode: m }, t);
    markMore(els.beats);
    markCardScroll();
    drawStage(st);
  }

  function focusChoice(id) {
    els.card.querySelector(`[data-choice="${CSS.escape(id)}"]`)?.focus();
  }

  function move(nextReveal) {
    if (nextReveal === q().reveal) return;
    q().reveal = nextReveal;
    q().u = null;       // a view setting belongs to the beat it was made on
    save();
    update();
  }

  /** @returns {boolean} false when nothing was done because the room is shut (the key then keeps its default) */
  const live = () => !disposed && !drawer.isOpen();

  function advance() {
    if (!live()) return false;
    const st = current();
    const m = mode(st);
    if (m === 'commit') {
      q().answers = { ...q().answers, [st.predict.beat]: q().picked[st.predict.beat] };
      save();
      update();
      return true;
    }
    if (m === 'next') move(next(q().reveal, total));
    return true;
  }

  const api = {
    advance,
    back: () => { if (!live()) return false; move(back(q().reveal)); return true; },
    forward: () => { if (!live()) return false; move(forward(q().reveal)); return true; },
    snapshot: () => ({ pos: q().reveal.pos, revealed: q().reveal.revealed, total, log: q().reveal.log.length, ids: current().ids, stage: stage.kind ?? 'stage2', mode: mode(current()), answers: { ...q().answers }, lang, sheet: sheetOpen, safe: lastSafe ? { ...lastSafe } : null }),
    dispose,
  };

  els.go.addEventListener('click', () => advance(), { signal });
  els.back.addEventListener('click', () => api.back(), { signal });
  els.forward.addEventListener('click', () => api.forward(), { signal });
  els.sources.addEventListener('click', () => { if (!disposed) drawer.open(els.sources); }, { signal });
  els.lift.addEventListener('input', () => { if (disposed) return; q().u = Number(els.lift.value) / 100; drawStage(current()); }, { signal });
  els.track.addEventListener('scroll', () => markMore(els.track), { passive: true, signal });
  els.beats.addEventListener('scroll', () => markMore(els.beats), { passive: true, signal });
  attachKeys(doc, (action) => api[action === 'next' ? 'advance' : action](), signal);
  const resize = new view.ResizeObserver(() => { if (disposed) return; markMore(els.track); markMore(els.beats); markCardScroll(); drawStage(current()); });
  resize.observe(els.stage);
  resize.observe(els.card);
  stage.onError?.(reportStageError);

  function dispose() {
    if (disposed) return;
    drawer.close();
    disposed = true;
    lifetime.abort();       // every listener the shell added goes with this signal
    resize.disconnect();
    stage.dispose();
  }

  update();
  return api;
}
