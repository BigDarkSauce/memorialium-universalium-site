/**
 * The title page: a frontispiece. On the left the title and a table of contents with leaders
 * (Continue, Library, Add a document, Libraries, How it works, Settings); on the right an engraved plate
 * that, once there are volumes, shows each of the reader's own in turn (11 s a volume; still under
 * reduced motion).
 */
import { hubRoute, settingsRoute, stepRoute, courseRoute } from './route.js';
import { h, button } from './dom.js';
import { armillary, emblemSvg } from './art.js';
import { timeAgo } from './model/hall.js';
import { savesDialog } from './hall/dialogs.js';
import { volumeFacts, continueTarget } from './model/library.js';
import { indexOfStep } from './model/gate.js';

const SHOWCASE_MS = 11000;

const HOW = Object.freeze([
  ['It reads the document as it is.', 'A PDF or a .pptx is read in this browser. Running heads, page numbers and slide furniture are set aside; nothing is uploaded.'],
  ['It finds the argument, not the pages.', 'Chapters and units are cut where the subject turns: headings, numbering, the printed contents, and where the vocabulary changes. A unit is never a page or a slide. You confirm the outline, and can merge or split it.'],
  ['Each unit becomes a small typed model.', 'A statechart, a causal map, an argument, a proof, a bench of parts. The lesson is data: no code and no coordinates come from a model, and nothing is ever executed.'],
  ['The engine checks the model before you see it.', 'Reachability, where an analogy breaks, which objection decides a dispute, the order of an assembly: these are computed, and a lesson whose claims disagree with them is refused.'],
  ['You predict before each reveal.', 'With a confidence. A ledger keeps what you predicted, what you saw and what you skipped, and the map inks itself in as you go.'],
  ['Every statement shows where it comes from.', 'A quoted passage with its page or slide, a record fetched from outside the document, or plainly marked as the lesson author’s own synthesis.'],
]);

async function findContinue(app, courses) {
  const volumes = await Promise.all(courses.map(async (course) => {
    const [held, ledger] = [await app.open(course.id), await app.ledgerOf(course.id).catch(() => null)];
    return { id: course.id, title: course.title, facts: volumeFacts(course, held?.outline ?? null, ledger, held ? [...held.lessons] : []) };
  }));
  const target = continueTarget(volumes);
  if (!target) return null;
  const volume = volumes.find((v) => v.id === target.id);
  const lesson = await app.getLesson(target.id, target.unit).catch(() => null);
  const ago = timeAgo(volume.facts.last?.at ?? null, Date.now());
  if (!lesson) return { route: courseRoute(target.id), detail: [volume.title, ago].filter(Boolean).join(' · ') };
  const index = Math.max(0, indexOfStep(lesson, target.step));
  return { route: stepRoute(target.id, target.unit, index), detail: `${volume.title}: ${lesson.title}, step ${index + 1}${ago ? ` · ${ago}` : ''}` };
}

function howDialog() {
  const dialog = h('dialog.mu-dialog', { 'aria-labelledby': 'mu-how-title' },
    h('div.mu-stack', null,
      h('p.mu-caps', null, 'How it works'),
      h('h2', { id: 'mu-how-title' }, 'From a document to a room you can question'),
      h('ol.mu-how', null, HOW.map(([head, body], i) => h('li', null, h('span.mu-how__n', { 'aria-hidden': 'true' }, String(i + 1)), h('div', null, h('h3', null, head), h('p', null, body))))),
      h('div.mu-cluster', null, button('Close', { kind: 'ink', onClick: () => dialog.close() }))));
  dialog.addEventListener('close', () => dialog.remove());
  return dialog;
}

function entry({ numeral, label, detail, href, onClick, disabled, act }) {
  const inner = [h('span.mu-toc__n', { 'aria-hidden': 'true' }, numeral), h('span.mu-toc__label', null, label), h('span.mu-toc__lead', { 'aria-hidden': 'true' }), h('span.mu-toc__detail', null, detail)];
  if (disabled) return h('li', null, h('span.mu-toc__row', { 'aria-disabled': 'true', dataset: { act } }, inner));
  if (href) return h('li', null, h('a.mu-toc__row', { href, dataset: { act } }, inner));
  return h('li', null, h('button.mu-toc__row', { type: 'button', dataset: { act }, on: { click: onClick } }, inner));
}

/**
 * Show the title page.
 * @param {object} app the app context
 * @param {object} route
 * @param {HTMLElement} host
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host) {
  const courses = await app.courses();
  const resume = await findContinue(app, courses).catch(() => null);
  const engine = { none: 'no model: drafts by rule', bridge: 'local free bridge', byok: 'your own key', paste: 'copy and paste' }[app.settings.engine];

  const armillaryCaption = () => [h('b', null, 'Sphaera armillaris'), 'one model of the sky, turned by hand until it is understood'];
  const plateBody = h('div.mu-plate__body', { dataset: { role: 'showcase' } }, armillary());
  const plateCaption = h('figcaption.mu-plate__caption', null, armillaryCaption());
  const page = h('div.mu-frontispiece.mu-front', null,
    h('div.mu-front__text', null,
      h('p.mu-caps', null, 'A compiler of documents into lessons'),
      h('h1.mu-title.mu-front__title', null, h('span', null, 'Memorialium'), ' ', h('span.mu-front__title2', null, 'Universalium')),
      h('p.mu-lede', null, 'Give it a PDF or a deck of slides. It finds the argument, cuts it into units, and builds for each one an instrument you can predict, break and question.'),
      h('div.mu-frontispiece__rule', { 'aria-hidden': 'true' }),
      h('nav', { 'aria-label': 'Contents' },
        h('ol.mu-toc', null,
          entry({ numeral: 'i', label: 'Continue', detail: resume ? resume.detail : 'nothing begun yet', href: resume ? app.href(resume.route) : null, disabled: !resume, act: 'continue' }),
          entry({ numeral: 'ii', label: 'Library', detail: `${courses.length} volume${courses.length === 1 ? '' : 's'}`, href: app.href(hubRoute()), act: 'library' }),
          entry({ numeral: 'iii', label: 'Add a document', detail: 'PDF or PPTX', onClick: () => { app.intent = 'import'; app.go(hubRoute()); }, act: 'add' }),
          entry({ numeral: 'iv', label: 'Libraries', detail: `${app.saves.current.name} · ${app.saves.list().length === 1 ? 'begin or load another' : `one of ${app.saves.list().length}`}`, onClick: () => savesDialog(app, Date.now()), act: 'saves' }),
          entry({ numeral: 'v', label: 'How it works', detail: 'six sentences', onClick: () => { const d = howDialog(); document.body.append(d); d.showModal(); }, act: 'how' }),
          entry({ numeral: 'vi', label: 'Settings', detail: engine, href: app.href(settingsRoute()), act: 'settings' }))),
      h('p.mu-caption.mu-front__colophon', null, 'A static page. The document stays on this computer; a model is called only if you choose one in Settings.')),
    h('figure.mu-plate.mu-front__plate', null,
      h('span.mu-plate__no', null, 'Tab. I'),
      plateBody,
      plateCaption));
  host.append(page);
  // the showcase: the reader's own volumes, one after another, between returns of the armillary
  let showing = -1;
  const turn = () => {
    showing = showing + 1 >= courses.length ? -1 : showing + 1;
    const course = showing === -1 ? null : courses[showing];
    const swap = () => {
      plateBody.replaceChildren(course ? emblemSvg(course.id, { label: `Emblem of ${course.title}` }) : armillary());
      plateCaption.replaceChildren(...(course ? [h('b', null, course.title || 'Untitled'), 'from your library'] : armillaryCaption()));
    };
    const out = plateBody.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
    if (!out) { swap(); return; }
    out.finished.then(() => { swap(); out.cancel(); plateBody.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 }); }, () => undefined);
  };
  const showcase = courses.length && !app.reducedMotion ? setInterval(turn, SHOWCASE_MS) : 0;
  app.state = { view: 'title', courses: courses.length, canContinue: Boolean(resume) };
  return { destroy() { clearInterval(showcase); document.querySelector('dialog.mu-dialog')?.remove(); } };
}
