/**
 * The library as a list (the List view of the hall: the plain path, for a screen reader or a small window).
 * A table of volumes. What is stored is plain data (the shelves the learner named,
 * and each volume's shelf and order); the arrangement on screen is computed from it every time.
 * A volume shows its emblem, three facts from the ledger (units, revealed, transfer), and can be
 * opened, exported as a course file, moved to a shelf, or removed with an undo. Its words are the
 * hall's (hall/words.js): the browser's language, like the hall and the headings from model/strings.js.
 */
import { titleRoute, settingsRoute, courseRoute, stepRoute } from './route.js';
import { h, button, linkButton, fill, icon, notice, toast, download, messageOf } from './dom.js';
import { emblemSvg } from './art.js';
import { mountImporter, isDraft, DRAFT_FLAG } from './importer.js';
import { arrange, addShelf, renameShelf, removeShelf, placeOnShelf, volumeFacts, TABLE_ID } from './model/library.js';
import { indexOfStep } from './model/gate.js';
import { uiStrings } from './model/strings.js';
import { hallWords } from './hall/words.js';
export const slug = (text) => String(text ?? 'course').toLowerCase().replace(/[^a-z0-9Ѐ-ӿ]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'course';

export async function gather(app) {
  const courses = await app.courses();
  const volumes = [];
  for (const course of courses) {
    const held = await app.open(course.id);
    const ledger = held ? held.book.ledger : null;
    volumes.push({ ...course, unitTitles: (held?.outline?.chapters ?? []).flatMap((ch) => (ch.units ?? []).map((u) => u.title)), count: course.count ?? held?.source.count, unit: course.unit ?? held?.source.unit, facts: volumeFacts(course, held?.outline ?? null, ledger, held ? [...held.lessons] : []), broken: !held });
  }
  return { volumes, library: await app.library() };
}

export async function continueHref(app, volume) {
  const last = volume.facts.last;
  if (!last) return null;
  const lesson = await app.getLesson(volume.id, last.unit).catch(() => null);
  return lesson ? app.href(stepRoute(volume.id, last.unit, Math.max(0, indexOfStep(lesson, last.step)))) : null;
}

function factCell(label, value) {
  return h('div.mu-volume__fact', null, h('dt', null, label), h('dd.mu-value', null, value));
}

function shelfSelect(volume, shelves, onMove, w) {
  const select = h('select.mu-select.mu-volume__shelf', { 'aria-label': w.list.shelfFor(volume.title), dataset: { act: 'shelf' } },
    shelves.map((s) => h('option', { value: s.id, selected: (volume.collection ?? TABLE_ID) === s.id || (s.id === TABLE_ID && !shelves.some((x) => x.id === volume.collection)) }, s.name)));
  select.addEventListener('change', () => onMove(select.value));
  return select;
}

function volumeCard(app, volume, shelves, acts, resume, w) {
  const f = volume.facts;
  const t = w.list;
  const title = volume.title || w.untitled;
  const source = [volume.kind, volume.count ? t.count(volume.count, volume.unit) : null, volume.example ? t.example : null].filter(Boolean).join(' · ');
  return h('li.mu-volume', { dataset: { course: volume.id, state: f.state } },
    h('a.mu-volume__cover', { href: app.href(courseRoute(volume.id)), dataset: { act: 'open' }, 'aria-label': t.openMap(title) },
      emblemSvg(volume.id, { label: '' }),
      h('h3.mu-volume__title', null, title),
      h('p.mu-caption', null, source)),
    volume.blurb ? h('p.mu-volume__blurb', null, volume.blurb) : null,
    h('dl.mu-volume__facts', null,
      factCell(t.facts.units, String(f.units)),
      factCell(t.facts.revealed, `${f.revealed}`),
      factCell(t.facts.transfer, f.transferRate === null ? '–' : f.transferRate.toFixed(2))),
    h('div.mu-meter', { style: { '--mu-progress': f.share }, role: 'progressbar', 'aria-label': t.meter, 'aria-valuemin': 0, 'aria-valuemax': f.units, 'aria-valuenow': f.revealed }),
    h('p.mu-label.mu-volume__state', null, h('span.mu-state-mark', { dataset: { state: f.state } }), ' ', w.states[f.state] ?? w.states.untouched,
      f.authored < f.units ? t.authored(f.authored, f.units) : ''),
    volume.broken ? notice('fault', t.broken, t.brokenBody) : null,
    h('div.mu-volume__acts', null,
      volume.broken ? null : linkButton(resume ? t.continue : t.open, resume ?? app.href(courseRoute(volume.id)), { kind: 'ink', attrs: { dataset: { act: resume ? 'continue' : 'begin' } } }),
      shelfSelect(volume, shelves, (shelf) => acts.move(volume, shelf), w),
      button(t.exportAs(title), { icon: 'export', iconOnly: true, onClick: () => acts.exportOne(volume), attrs: { dataset: { act: 'export' } } }),
      button(t.remove(title), { icon: 'trash', iconOnly: true, onClick: () => acts.remove(volume), attrs: { dataset: { act: 'delete' } } })));
}

function shelfHead(shelf, acts, w) {
  const name = h('h2.mu-shelf__name', null, shelf.name);
  const head = h('header.mu-shelf__head', null, name, h('span.mu-label', null, w.list.volumes(shelf.volumes.length)));
  if (!shelf.removable) return head;
  const rename = () => {
    const input = h('input.mu-input', { value: shelf.name, 'aria-label': w.list.shelfName, maxlength: 60 });
    const done = (save) => { if (save && input.value.trim() && input.value.trim() !== shelf.name) acts.renameShelf(shelf, input.value); else name.replaceChildren(shelf.name); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); });
    input.addEventListener('blur', () => done(true));
    name.replaceChildren(input);
    input.focus();
    input.select();
  };
  head.append(button(w.list.rename, { kind: 'quiet', onClick: rename, attrs: { dataset: { act: 'rename-shelf' } } }),
    button(w.list.removeShelf, { kind: 'quiet', onClick: () => acts.removeShelf(shelf), attrs: { dataset: { act: 'remove-shelf' } } }));
  return head;
}

function shelfSection(app, shelf, shelves, acts, resumes, w) {
  return h('section.mu-shelf', { dataset: { shelf: shelf.id || 'table' }, 'aria-label': shelf.name },
    shelfHead(shelf, acts, w),
    shelf.volumes.length
      ? h('ul.mu-shelf__row', null, shelf.volumes.map((v) => volumeCard(app, v, shelves, acts, resumes.get(v.id), w)))
      : h('p.mu-caption.mu-shelf__empty', null, shelf.removable ? w.list.shelfEmpty : w.list.tableEmpty),
    h('div.mu-shelf__board', { 'aria-hidden': 'true' }));
}

function newShelfForm(onAdd, w) {
  const input = h('input.mu-input', { id: 'mu-new-shelf', placeholder: w.list.newShelfHint, maxlength: 60 });
  const submit = (e) => { e.preventDefault(); if (input.value.trim()) { onAdd(input.value); input.value = ''; } };
  return h('form.mu-newshelf', { on: { submit } },
    h('div.mu-field.mu-grow', null, h('label', { for: 'mu-new-shelf' }, w.list.newShelf), input),
    h('button.mu-btn', { type: 'submit', dataset: { act: 'add-shelf' } }, w.list.addShelf));
}

/**
 * Show the library.
 * @param {object} app the app context
 * @param {object} route
 * @param {HTMLElement} host
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host, o = {}) {
  const t = uiStrings();   // the library has no document: its headings follow the browser's language
  const w = hallWords();   // and so does everything else it says
  const f = w.list.fault;
  const lede = h('p.mu-lede');
  const board = h('div.mu-stack.mu-library');
  const importSlot = h('div');
  const flash = h('div', { 'aria-live': 'polite' });
  let importer = null;
  let library = { collections: [] };
  let volumes = [];

  const fail = (what) => (err) => fill(flash, notice('fault', what, messageOf(err)));
  const closeImporter = () => { importer?.destroy(); importer = null; app.state = { ...app.state, importer: null }; };
  const openImporter = (file, draft) => {
    if (importer) { if (file) importer.take(file); return; }
    importer = mountImporter(app, importSlot, {
      file, draft,
      onCancel: closeImporter,
      onDone: async ({ id, note }) => { closeImporter(); await render(); fill(flash, notice('note', note)); board.querySelector(`[data-course="${CSS.escape(id)}"] a`)?.focus(); },
    });
    importSlot.scrollIntoView({ block: 'nearest' });
  };

  const acts = {
    move: (volume, shelf) => app.patchCourse(volume.id, placeOnShelf(volumes, volume.id, shelf)).then(render, fail(f.move)),
    exportOne: (volume) => app.exportCourseJson(volume.id).then((text) => download(`${slug(volume.title)}.course.json`, text), fail(f.exportCourse)),
    async remove(volume) {
      try {
        const bundle = await app.exportCourse(volume.id).catch(() => null);
        const notes = await app.notesOf(volume.id);
        await app.deleteCourse(volume.id);
        await render();
        if (!bundle) { toast(w.toast.removed(volume.title), { dismiss: w.dismiss }); return; }
        toast(w.toast.removed(volume.title), { ms: 12000, dismiss: w.dismiss, action: { label: w.undo, run: async () => {
          await app.importCourse(bundle, { onConflict: 'replace' });
          if (Object.keys(notes).length) await app.saveNotes(volume.id, notes);
          await render();
        } } });
      } catch (err) { fail(f.remove)(err); }
    },
    renameShelf: (shelf, name) => Promise.resolve().then(() => app.saveLibrary(renameShelf(library, shelf.id, name))).then(render, (err) => { fail(f.rename)(err); return render(); }),
    removeShelf: (shelf) => app.saveLibrary(removeShelf(library, shelf.id)).then(render, fail(f.removeShelf)),
    addShelf: (name) => Promise.resolve().then(() => app.saveLibrary(addShelf(library, name).library)).then(render, fail(f.addShelf)),
  };

  async function render() {
    ({ volumes, library } = await gather(app));
    const shelves = arrange(volumes, library).map((sh) => (sh.id === TABLE_ID ? { ...sh, name: w.table } : sh));
    const resumes = new Map(await Promise.all(volumes.map(async (v) => [v.id, await continueHref(app, v)])));
    const units = volumes.reduce((n, v) => n + v.facts.units, 0);
    const revealed = volumes.reduce((n, v) => n + v.facts.revealed, 0);
    fill(lede, volumes.length ? w.list.lede(volumes.length, units, revealed) : w.list.empty);
    fill(board, shelves.filter((s) => s.volumes.length || s.removable || volumes.length === 0).map((s) => shelfSection(app, s, shelves, acts, resumes, w)), newShelfForm(acts.addShelf, w));
    app.state = { ...app.state, view: 'hub', loading: false, volumes: volumes.length, shelves: shelves.length, ids: volumes.map((v) => v.id), examples: volumes.filter((v) => v.example).map((v) => v.id) };
  }

  const page = h('div.mu-page.mu-hub', null,
    h('header.mu-page__head', null,
      h('div.mu-split', null, h('p.mu-caps', null, h('a', { href: app.href(titleRoute()) }, 'Memorialium Universalium'), ` · ${t('hub.kicker')}`),
        h('span.mu-cluster', null,
          o.onHall ? h('button.mu-btn--quiet.mu-label', { type: 'button', dataset: { act: 'hall-view' }, title: w.list.hallViewTitle, on: { click: () => o.onHall() } }, w.list.hallView) : null,
          h('a.mu-label', { href: app.href(settingsRoute()) }, t('settings.title')))),
      h('h1', null, t('hub.title')), lede,
      h('div.mu-cluster', { style: { '--mu-gap': 'var(--mu-space-3)' } },
        button(w.list.add, { kind: 'ink', icon: 'import', onClick: () => openImporter(), attrs: { dataset: { act: 'add' } } }),
        h('span.mu-caption', null, w.list.addHow))),
    flash, importSlot, board);
  host.append(page);

  const onDrop = (event) => { const file = event.dataTransfer?.files?.[0]; if (file && !importer) { event.preventDefault(); openImporter(file); } };
  const onOver = (event) => { if (event.dataTransfer?.types?.includes('Files')) event.preventDefault(); };
  page.addEventListener('dragover', onOver);
  page.addEventListener('drop', onDrop);

  app.state = { view: 'hub', loading: true };
  await render();
  if (app.seeded?.missing && volumes.length === 0) fill(flash, notice('note', w.list.seedMissing, w.list.seedMissingBody));
  // an outline that was being confirmed when the page was left is still there (importer.js keeps it as a draft)
  const draft = await app.getFlag(DRAFT_FLAG).catch(() => null);
  if (isDraft(draft)) { app.intent = null; openImporter(undefined, draft); }
  if (app.intent === 'import') { app.intent = null; openImporter(); }
  const onKey = (event) => {
    if (event.key.toLowerCase() !== 'l' || event.ctrlKey || event.metaKey || event.altKey || !o.onHall) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
    o.onHall();
  };
  document.addEventListener('keydown', onKey);
  app.state = { ...app.state, place: 'list' };
  return { destroy() { importer?.destroy(); document.removeEventListener('keydown', onKey); } };
}
