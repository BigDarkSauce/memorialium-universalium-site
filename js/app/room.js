/**
 * The lesson room, on the .mu-room grid: the stage (the instrument, dominant), the rail (one step
 * at a time) and the margin (sources, the epistemic card, the ledger; folded by default).
 *
 * This file is the door: it finds the course and the unit, has the lesson authored if the unit
 * has none yet, validates it (a lesson that does not pass is named and never shown), and hands a
 * valid lesson to the engine in room-core.js. Rooms differ by grammar in their fixtures and their
 * accent (model/gate.js ROOMS), not in the engine.
 */
import { unfold } from './place.js';
import { validateLesson } from '../core/ir/validate.js';
import { hubRoute, courseRoute } from './route.js';
import { h, fill, notice, linkButton } from './dom.js';
import { authorUnit, refusedLesson } from './author.js';
import { buildRoom } from './room-core.js';
import { ENGINE_WORDS } from './model/prefs.js';

function faultPage(host, app, head, detail, back) {
  fill(host, h('div.mu-page.mu-page--narrow', null,
    h('header.mu-page__head', null, h('p.mu-caps', null, 'Lesson room'), h('h1', null, 'This room cannot be opened')),
    notice('fault', head, detail),
    h('p', { style: { 'margin-top': 'var(--mu-space-5)' } }, linkButton(back.label, app.href(back.route)))));
}

function unitTitle(held, unit) {
  if (unit === 'capstone') return 'the capstone';
  for (const chapter of held.outline.chapters) for (const u of chapter.units) if (u.id === unit) return u.title;
  return null;
}

/**
 * Show a step of a lesson.
 * @param {object} app the app context
 * @param {{ course: string, unit: string, step: number, pop: 0|1, t: number|null, panel: string|null, sel: string|null }} route
 * @param {HTMLElement} host
 * @returns {Promise<{ update: (route: object) => boolean, destroy: () => void }>}
 */
export async function show(app, route, host) {
  let latest = route;
  let room = null;
  const held = await app.open(route.course);
  if (!held) {
    faultPage(host, app, `No course with the id “${route.course}” is stored in this browser.`, 'It may have been removed, or the link comes from another computer.', { label: 'To the library', route: hubRoute() });
    app.state = { view: 'room', loading: false, missing: 'course' };
    return { destroy() {} };
  }
  const title = unitTitle(held, route.unit);
  if (title === null) {
    faultPage(host, app, `This course has no unit “${route.unit}”.`, 'The outline may have been edited since the link was made.', { label: 'To the course map', route: courseRoute(route.course) });
    app.state = { view: 'room', loading: false, missing: 'unit' };
    return { destroy() {} };
  }
  const ctx = { source: held.source, outline: held.outline, ext: Object.keys(held.ext ?? {}), capstone: route.unit === 'capstone' };

  async function open(options = {}) {
    room?.destroy();
    room = null;
    let lesson = options.fresh || options.forceDraft ? null : await app.getLesson(route.course, route.unit);
    let made = {};
    if (!lesson) {
      app.state = { view: 'room', loading: true, authoring: 'running', course: route.course, unit: route.unit };
      const result = await authorUnit(app, held, route.unit, host, { ...options, title, retry: (o) => open(o) });
      if (!result) { app.state = { view: 'room', loading: false, authoring: 'failed', course: route.course, unit: route.unit }; return; }
      lesson = result.lesson;
      made = { cost: result.cost, note: result.note };
    }
    const verdict = validateLesson(lesson, ctx);
    if (!verdict.ok) {
      refusedLesson(app, held, route.unit, verdict.faults, host, () => open({ fresh: true }));
      app.state = { view: 'room', loading: false, refused: verdict.faults.length, course: route.course, unit: route.unit };
      return;
    }
    if (!made.cost) made.storedCost = (await app.costsOf(route.course).catch(() => ({})))[route.unit] ?? null;
    const engine = app.settings.engine;
    // only a lesson that was authored here can be authored again; one that came in a course file is left as its author wrote it
    made.reauthor = made.cost || made.storedCost
      ? { label: engine === 'none' ? 'Draft this lesson again by rule' : `Author it again: ${ENGINE_WORDS[engine].name.toLowerCase()}`, run: () => open({ fresh: true }) }
      : null;
    room = await buildRoom(app, held, route.unit, lesson, host, made);
    room.apply(latest);
  }

  await open();
  return {
    update(next) {
      if (next.name !== 'step' || next.course !== route.course || next.unit !== route.unit) return false;
      const turned = next.step !== latest.step;
      latest = next;
      room?.apply(next);
      // the parchment turns to its next fold
      if (turned) unfold(host.querySelector('.mu-rail__step'), app.reducedMotion);
      return true;
    },
    destroy() { room?.destroy(); document.querySelector('dialog.mu-paste')?.close('cancel'); },
  };
}
