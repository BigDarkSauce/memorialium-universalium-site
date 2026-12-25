/**
 * The stage of a lesson room: the framed plate that holds the step's instrument. It mounts the
 * instrument through whichever renderer exists (js/plate for 2D, js/stage for the bench and the
 * pop-out), keeps one timeline driven while it plays, and degrades in the open: when a renderer is
 * missing or throws, a plain schematic takes its place and a notice says exactly what is missing.
 *
 * 3D is a layer over the same plate, never another place: the lesson's scene (lesson.scene, mu-scene/1)
 * is laid over the figure by js/stage/popout.js, and one slider runs from the plate (0) to the scene (1).
 * The scene belongs to the lesson, not to one instrument: it stays while the steps change the plate under it.
 */
import { check } from '../core/check/index.js';
import { drive } from '../core/time/driver.js';
import { h, fill, notice, messageOf } from './dom.js';
import { mount as mountSchematic } from './fallback-plate.js';
import { roman } from './model/chart.js';
import { pairLayout } from './model/pair.js';
import { stringsFor, plateWords, sceneWords } from './model/strings.js';

/**
 * @typedef {{ setView: Function, timeline?: object, select?: Function, getState?: Function, setState?: Function, resize?: Function, destroy?: Function }} Mounted
 */


/**
 * Whether a view is written on. A plate just mounted builds its first view from bare paper in reading order (js/plate setView),
 * so entering a lesson draws the figure rather than showing it finished (critic r4, 12); after that a step animates when the
 * room asks. Reduced motion: never.
 * @param {{ asked?: boolean, rebuilt: boolean, reduced: boolean }} o @returns {boolean}
 */
export function buildAnimates({ asked, rebuilt, reduced }) {
  if (reduced) return false;
  return rebuilt || asked !== false;
}

/** The longest a first build waits for the place transition to clear before it is written on anyway. */
const ARRIVAL_MOST_MS = 4000;

function safely(fn, fallback) {
  try { return fn(); } catch { return fallback; }
}

/**
 * Create the stage.
 * @param {object} app the app context
 * @param {HTMLElement} host the .mu-room__stage element
 * @param {{ lesson: object, sourceUnit?: 'page'|'slide', onSelect: (id: string) => void, onEvent: (e: object) => void, onTimeline: (tl: object|null) => void,
 *   dock?: () => HTMLElement|null, onSceneVar?: (name: string, value: number, vars: Record<string, number>) => void }} o
 *   dock: where the scene's controls stand, outside the picture; onSceneVar: the learner let a scene slider go
 * @returns {Promise<object>} the stage
 */
export async function createStage(app, host, { lesson, sourceUnit, onSelect, onEvent, onTimeline, dock, onSceneVar, t = stringsFor('en') }) {
  const [plateMod, stageMod] = await Promise.all([app.optional('plate'), app.optional('stage')]);
  const webgl = document.documentElement.dataset.webgl !== '0';
  const unitWord = sourceUnit === 'slide' ? t('unit.slide') : t('unit.p');
  const words = plateWords(t.lang);   // the plate's imprint, number and stamp in the document's language (null: the plate's own English)
  const number = h('span.mu-plate__no');
  const bodies = h('div.mu-rstage__bodies');
  const caption = h('figcaption.mu-plate__caption');
  const figure = h('figure.mu-plate.mu-rstage', null, number, bodies, caption);
  const notes = h('div.mu-rstage__notes', { 'aria-live': 'polite' });
  const modes = h('div.mu-tabs.mu-rstage__modes', { role: 'tablist', 'aria-label': t('stage.modes'), hidden: true });
  host.append(modes, figure, notes);

  /**
   * Two plates are shown at once only where the stage keeps both legible; otherwise each is drawn
   * as large as it would be alone and the stage scrolls from one to the other (model/pair.js).
   */
  const flow = () => {
    if (cells.length !== 2) {
      bodies.dataset.flow = 'row';
      bodies.style.removeProperty('--mu-pair-width');
      bodies.style.removeProperty('--mu-pair-height');
      bodies.removeAttribute('tabindex');
      bodies.removeAttribute('aria-label');
      return;
    }
    const pair = pairLayout(bodies.clientWidth, bodies.clientHeight);
    bodies.dataset.flow = pair.flow;
    bodies.style.setProperty('--mu-pair-width', `${pair.width}px`);
    // what one screen of the stacked view holds: a bench has no fixed sheet, so each of its two states is laid out to
    // exactly this height and is whole on screen (a plate keeps its sheet's shape and may run a little under the fold)
    bodies.style.setProperty('--mu-pair-height', `${Math.max(0, Math.floor(bodies.clientHeight))}px`);
    if (pair.flow === 'scroll') { bodies.tabIndex = 0; bodies.setAttribute('aria-label', t('pair.scroll')); } else { bodies.removeAttribute('tabindex'); bodies.removeAttribute('aria-label'); }
  };

  /** @type {Array<{ cell: HTMLElement, body: HTMLElement, mounted: Mounted, renderer: string }>} */
  let cells = [];
  let current = null;         // the instrument on stage
  let layoutKey = '';
  let undrive = null;
  let boundTimeline = null;
  let popValue = 0;
  let popNote = null;
  let scenePop = null;        // the lesson's scene over the figure (js/stage/popout.js), made when first asked for
  let stepId = null;          // the lesson step on stage
  let sceneVars = null;       // the learner's scene sliders, kept until the scene is made
  const said = new Set();

  const say = (key, head, body) => {
    if (said.has(key)) return;
    said.add(key);
    notes.append(notice('note', head, body));
  };

  const ctxFor = (instrument) => ({
    report: safely(() => check(instrument), null), reducedMotion: app.reducedMotion, seed: `${lesson.id}/${instrument.id}`,
    claims: lesson.claims, unit: unitWord, words, plate: { number: lesson.instruments.indexOf(instrument) + 1 },
    scene: lesson.scene ?? null,   // a node tied to an actor shows that actor's object: the picture the scene lifts off the page
    onSelect: (id) => onSelect(id),
    onEvent: (event) => {
      if (event?.type === 'fault') say(`fault-${instrument.id}-${String(event.id)}`, t('stage.fault'), typeof event.value === 'string' ? event.value : event.value?.message ?? '');
      onEvent(event ?? {});
    },
  });
  const expected = (instrument) => (instrument.kind === 'bench' ? (stageMod.mod?.mountBench && webgl ? 'bench' : 'schematic') : plateMod.mod?.mount ? 'plate' : 'schematic');

  function mountOne(body, instrument) {
    const ctx = ctxFor(instrument);
    if (instrument.kind === 'bench') {
      if (stageMod.mod?.mountBench && webgl) {
        try { return { mounted: stageMod.mod.mountBench(body, instrument, ctx), renderer: 'bench' }; } catch (err) { fill(body); say('bench-threw', t('stage.benchThrew'), messageOf(err)); }
      } else if (!webgl) say('bench-webgl', t('stage.benchWebgl'), t('stage.benchWebglBody'));
      else say('bench-missing', t('stage.benchMissing'), `${stageMod.what}: ${stageMod.error ?? 'it exports no mountBench'}`);
    } else if (plateMod.mod?.mount) {
      try { return { mounted: plateMod.mod.mount(body, instrument, ctx), renderer: 'plate' }; } catch (err) { fill(body); say(`plate-threw-${instrument.kind}`, t('stage.plateThrew', instrument.kind), messageOf(err)); }
    } else {
      say('plate-missing', t('stage.plateMissing'), `${plateMod.what}: ${plateMod.error ?? 'it exports no mount'}`);
    }
    return { mounted: mountSchematic(body, instrument, ctx), renderer: 'schematic' };
  }

  function clearCells() {
    for (const c of cells) safely(() => c.mounted?.destroy?.(), null);
    cells = [];
    fill(bodies);
  }

  function bindTimeline() {
    const tl = cells.length === 1 ? cells[0].mounted.timeline ?? null : null;
    if (tl === boundTimeline) return;
    undrive?.();
    undrive = null;
    boundTimeline = tl;
    // plates and the bench drive their own timeline; only the schematic needs a frame loop from here
    if (tl && cells[0].renderer === 'schematic') undrive = safely(() => drive(tl), null);
    onTimeline(tl);
  }

  function build(instrument, labels) {
    clearCells();
    current = instrument;
    bodies.dataset.count = String(labels.length);
    figure.dataset.kind = instrument.kind;
    figure.dataset.renderer = expected(instrument);   // set before mounting: a plate measures its host
    const made = labels.map((label, i) => {
      const body = h('div.mu-plate__body');
      // the note a stacked pair shows after each name ("1 of 2 · scroll down for the other"), in the room's language (css/app.css reads it)
      const cell = h('div.mu-rstage__cell', null, label ? h('p.mu-rstage__side', { dataset: { side: label.key, note: labels.length === 2 ? t(i === 0 ? 'pair.first' : 'pair.second') : undefined } }, label.text) : null, body);
      bodies.append(cell);
      return { cell, body };
    });
    cells = made.map((c) => ({ ...c, mounted: null, renderer: 'none' }));
    flow();   // before mounting: a plate measures its host
    cells = made.map((c) => ({ ...c, ...mountOne(c.body, instrument) }));
    const index = lesson.instruments.indexOf(instrument);
    number.textContent = t('stage.tab', roman(index + 1));
    fill(caption, h('b', null, instrument.title), instrument.epistemic?.represents ?? '');
    figure.dataset.renderer = cells[0].renderer;
  }

  const popWords = () => ({ card: t('scene.card'), pov: t('scene.pov'), director: t('scene.director'), turn: t('scene.turn'), failed: t('pop.threw'), noScene: t('pop.noScene') });

  function applyPop(p) {
    popValue = stage.canPop ? Math.max(0, Math.min(1, p)) : 0;
    if (popValue > 0 && !scenePop) {
      try {
        scenePop = stageMod.mod.popout(figure, current, {
          scene: lesson.scene, steps: lesson.steps.map((st) => st.id), step: stepId, reducedMotion: app.reducedMotion, seed: lesson.id,
          words: popWords(),
          sceneWords: sceneWords(t.lang),
          dock: safely(() => dock?.() ?? null, null) ?? undefined,
          // the registered lift: where the plate shows each node's picture now, and taking those pictures off the page
          // a bench has no nodes but carries the cast strip under it (js/plate/cast.js): its pictures are read the same way
          pictures: () => (cells.length === 1 && ['plate', 'bench'].includes(cells[0].renderer) ? plateMod.mod?.nodePictures?.(cells[0].body, { points: false }) ?? [] : []),
          hide: (ids, hidden) => { if (['plate', 'bench'].includes(cells[0]?.renderer)) plateMod.mod?.hidePictures?.(cells[0].body, ids, hidden); },
          title: (id) => lesson.steps.find((st) => st.id === id)?.title ?? '',
          focus: (id) => { const view = lesson.steps.find((st) => st.id === id)?.show?.view; return [...(Array.isArray(view?.focus) ? view.focus : []), ...(Array.isArray(view?.mark) ? view.mark.map((m) => m?.id) : [])].filter((x) => typeof x === 'string'); },
          onSelect: (id) => { if (id && !id.startsWith('cast:')) onSelect(id); }, // a strip picture is no node of the instrument
          onVar: (name, value, vars) => onSceneVar?.(name, value, vars),
          onEvent: (event) => { if (event?.type === 'fault') say('scene-fault', t('pop.threw'), typeof event.value === 'string' ? event.value : ''); },
        });
        if (scenePop?.ok && sceneVars) scenePop.setVars(sceneVars);
        if (scenePop && scenePop.ok === false) { say('pop-refused', t('pop.refused'), scenePop.reason ?? ''); scenePop = null; popValue = 0; }
      } catch (err) { say('pop-threw', t('pop.threw'), messageOf(err)); scenePop = null; popValue = 0; }
    }
    safely(() => scenePop?.set(popValue), null);
    figure.dataset.pop = popValue > 0 ? '1' : '0';
  }

  const stage = {
    figure,
    /** Whether the current instrument offers a pop-out. */
    get canPop() {
      if (!current || !webgl) return false;
      return Boolean(stageMod.mod?.popout) && safely(() => stageMod.mod.canPop(current, lesson.scene) === true, false);
    },
    /** Why the instrument on stage cannot be raised, in reader words; null when it can. */
    get popRefusal() {
      if (!current || stage.canPop) return null;
      if (!webgl) return t('pop.noWebgl');
      if (!stageMod.mod?.popout) return t('pop.noStage');
      return safely(() => stageMod.mod.popRefusal?.(current, { noScene: t('pop.noScene') }, lesson.scene), null) || t('pop.noScene');
    },
    /**
     * Say why a pop-out that was asked for is not shown, or take the notice away.
     * @param {string|null} reason
     */
    notePop(reason) {
      popNote?.remove();
      popNote = null;
      if (!reason) return;
      const dismiss = h('button.mu-btn--quiet', { type: 'button', dataset: { act: 'pop-refused-dismiss' }, on: { click: () => stage.notePop(null) } }, t('dismiss'));
      popNote = notice('note', t('pop.notOffered'), h('p', null, `${reason.replace(/[.\s]+$/, '')}. `, dismiss));
      popNote.dataset.act = 'pop-refused';
      notes.prepend(popNote);
    },
    get pop() { return popValue; },
    get renderer() { return cells[0]?.renderer ?? 'none'; },
    get timeline() { return boundTimeline; },
    get instrument() { return current; },
    get sides() { return cells.length; },
    /** The scene over the plate as checks read it ({ open, step, shot, pov, ... }), and its handle; null before it is made. */
    get scene() { return scenePop?.state ?? null; },
    get sceneHandle() { return scenePop?.handle ?? null; },
    /** The learner's scene sliders: as they stand (empty before the scene is made), and putting them back from an address. */
    get sceneVars() { return safely(() => scenePop?.vars() ?? {}, {}); },
    setSceneVars(vars) { sceneVars = vars && Object.keys(vars).length > 0 ? { ...vars } : null; if (sceneVars) safely(() => scenePop?.setVars(sceneVars), null); },
    /** The scene's one values object as it stands (variables, rule outputs, quantities); null while no scene is up. */
    get sceneValues() { return safely(() => (scenePop && popValue > 0 ? scenePop.handle.values() : null), null); },
    /**
     * Put an instrument and its view(s) on stage.
     * @param {object} instrument one of lesson.instruments (the same object every time)
     * @param {Array<{ key: string, text: string, view: object }>|{ view: object }} what one view, or two labelled sides for a contrast
     * @param {{ animate?: boolean, ink?: 'line'|'wash', step?: string }} [o] step: the lesson step this is (the scene follows it)
     */
    show(instrument, what, o = {}) {
      const sides = Array.isArray(what) ? what : [{ key: '', text: '', view: what.view }];
      const key = `${lesson.instruments.indexOf(instrument)}:${sides.map((x) => x.key).join('|')}`;
      const rebuilt = key !== layoutKey;
      if (rebuilt) { build(instrument, sides.map((x) => (x.key ? { key: x.key, text: x.text } : null))); layoutKey = key; }
      if (o.step !== undefined) stepId = o.step;
      safely(() => { scenePop?.setInstrument(instrument); scenePop?.setStep(stepId); }, null);
      cells.forEach((cell, i) => {
        try { cell.mounted.setView(sides[i].view ?? {}, { animate: buildAnimates({ asked: o.animate, rebuilt, reduced: app.reducedMotion }) }); } catch (err) { say(`view-threw-${instrument.id}`, t('stage.viewThrew'), messageOf(err)); }
        cell.view = sides[i].view ?? {};
      });
      if (o.ink) figure.dataset.ink = o.ink;
      bindTimeline();
      if (rebuilt && buildAnimates({ asked: o.animate, rebuilt, reduced: app.reducedMotion })) holdForArrival();
      return rebuilt;
    },
    /** While the room is still arriving under the place transition, the first build waits on bare paper (the room does not play it). */
    get holding() { return holdTimer !== 0; },
    setPop: applyPop,
    /**
     * Offer a choice of what the stage shows (a contrast: both states, or one of them).
     * @param {{ options: Array<[string, string]>, current: string, label?: string, hint?: string, onPick: (key: string) => void }|null} choice
     *   null removes the choice; hint: the keyboard shortcut, in words, shown beside the tabs
     */
    setModes(choice) {
      const held = modes.contains(document.activeElement);   // the tabs are redrawn: the focus stays on the row, on the chosen one
      modes.hidden = !choice;
      modes.setAttribute('aria-label', choice?.label ?? t('stage.modes'));
      fill(modes, choice ? [
        choice.options.map(([key, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(key === choice.current), dataset: { mode: key }, on: { click: () => choice.onPick(key) } }, label)),
        choice.hint ? h('span.mu-rstage__key', { dataset: { role: 'compare-key' } }, choice.hint) : null,
      ] : null);
      if (held) modes.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    },
    /** @param {'line'|'wash'} ink line work only (before the prediction), or washed */
    setInk(ink) { figure.dataset.ink = ink; },
    select(id) { for (const c of cells) safely(() => c.mounted.select?.(id ?? null), null); safely(() => scenePop?.select(id ?? null), null); },
    getState() { return cells[0] ? safely(() => cells[0].mounted.getState?.() ?? null, null) : null; },
    setState(state) { if (cells[0]) safely(() => cells[0].mounted.setState?.(state), null); },
    resize() { for (const c of cells) safely(() => c.mounted.resize?.(), null); safely(() => scenePop?.resize(), null); },
    destroy() {
      undrive?.();
      holdWatch?.disconnect();
      clearTimeout(holdTimer);
      holdTimer = 0;
      safely(() => scenePop?.destroy(), null);
      scenePop = null;
      clearCells();
      observer.disconnect();
      clearTimeout(resizeTimer);
      modes.remove();
      figure.remove();
      notes.remove();
    },
  };

  // the first build of a plate is written on in front of the reader: while the place transition still covers the room
  // (<html data-moving>), its timeline waits at the bare sheet and starts when the room is in view (critic r4, 12)
  let holdTimer = 0;
  let holdWatch = null;
  function holdForArrival() {
    const root = document.documentElement;
    const tl = cells.length === 1 ? cells[0].mounted?.timeline : null;
    if (!tl || !root.hasAttribute('data-moving') || typeof tl.pause !== 'function') return;
    tl.pause();
    tl.seek(0);
    const go = () => { holdWatch?.disconnect(); holdWatch = null; clearTimeout(holdTimer); holdTimer = 0; if (boundTimeline === tl && tl.t <= 1e-6 && !tl.playing) tl.play(); };
    holdWatch?.disconnect();
    holdWatch = new MutationObserver(() => { if (!root.hasAttribute('data-moving')) go(); });
    holdWatch.observe(root, { attributes: true, attributeFilter: ['data-moving'] });
    clearTimeout(holdTimer);
    holdTimer = setTimeout(go, ARRIVAL_MOST_MS);
  }

  let resizeTimer = 0;
  const observer = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { flow(); stage.resize(); }, 120); });
  observer.observe(bodies);
  return stage;
}
