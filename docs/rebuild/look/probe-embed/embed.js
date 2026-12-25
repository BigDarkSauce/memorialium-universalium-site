// Embed mode of the 3D probes (?embed=1&view=<v>&lang=en|ru&theme=day|night): the page a lesson room shows in its 3D panel.
// No header, no side panel: a compact bar with the realism slider and the view buttons, and the notes ("what is real and what is
// drawn") behind a small Notes toggle. The room changes the view by a message; both sides check the origin and the closed lists
// (js/core/reason/structure.js). Without ?embed=1 nothing here runs and the probe's own page is unchanged.
import { readStructureMessage } from '../../../../js/core/reason/structure.js';

const LANGS = ['en', 'ru'];
const THEMES = ['day', 'night'];
const WORDS = {
  en: { bar: '3D view controls', real: 'Realism', realHint: 'Diagram (0) to every real atom (1)', views: 'View', notes: 'Notes', notesLabel: 'What is real and what is drawn' },
  ru: { bar: 'Управление 3D-видом', real: 'Реализм', realHint: 'Схема (0) — все реальные атомы (1)', views: 'Вид', notes: 'Примечания', notesLabel: 'Что настоящее, а что нарисовано' },
};

/** What the address asks for. @param {URLSearchParams} q @returns {{ on: boolean, lang: 'en'|'ru', theme: string|null, view: string|null }} */
export function embedOf(q) {
  const on = q.get('embed') === '1';
  return {
    on,
    lang: on && LANGS.includes(q.get('lang')) ? q.get('lang') : 'en',
    theme: on && THEMES.includes(q.get('theme')) ? q.get('theme') : null,
    view: on ? q.get('view') : null,
  };
}

/** Before the probe reads its theme: the page's language and theme, the embed class and its stylesheet. */
export function prepareEmbed(E) {
  if (!E.on) return;
  const root = document.documentElement;
  root.lang = E.lang;
  if (E.theme) root.dataset.theme = E.theme;
  document.body.classList.add('embed');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  styled = new Promise((r) => { link.addEventListener('load', r, { once: true }); link.addEventListener('error', r, { once: true }); });
  link.href = new URL('./embed.css', import.meta.url).href;
  document.head.append(link);
}

let styled = Promise.resolve();
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; };

/**
 * After boot: the compact bar, the notes toggle and the room's messages.
 * @param {{ probe: string, E: object, S: object, views: [string, string][], view: () => string, setView: (v: string, dur?: number) => void,
 *   setReal: (v: number) => void, real: () => number, setTheme: (mode: string) => void }} o
 */
export function startEmbed(o) {
  const w = WORDS[o.E.lang];
  const bar = el('div', 'ebar');
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', w.bar);
  document.body.prepend(bar);
  // realism
  const lab = el('label', 'ebar__real', null, bar);
  el('span', 'ebar__lab', w.real, lab);
  const range = el('input', null, null, lab);
  Object.assign(range, { type: 'range', min: '0', max: '1', step: '0.01', value: String(o.real()), title: w.realHint });
  range.setAttribute('aria-label', `${w.real}: ${w.realHint}`);
  range.addEventListener('input', () => o.setReal(Number(range.value)));
  // views
  const seg = el('div', 'ebar__views', null, bar);
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-label', w.views);
  const btns = new Map();
  for (const [v, text] of o.views) {
    const b = el('button', 'ebar__view', text, seg);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.view = v;
    b.addEventListener('click', () => { o.setView(v); mark(); });
    btns.set(v, b);
  }
  const mark = () => { for (const [v, b] of btns) { const on = v === o.view(); b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on); } };
  // notes: the probe's own footer, shown over the picture on request
  const notes = document.querySelector('footer.notes');
  const toggle = el('button', 'ebar__notes', w.notes, bar);
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', w.notesLabel);
  if (notes) {
    notes.id = 'embed-notes';
    toggle.setAttribute('aria-controls', notes.id);
    const summary = notes.querySelector('summary');
    if (summary) summary.textContent = w.notesLabel;
  }
  toggle.addEventListener('click', () => {
    const open = !document.body.classList.contains('notes-on');
    document.body.classList.toggle('notes-on', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  // the room's messages: only from the page that holds this frame, on this origin, and only listed views
  window.addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || ev.source !== window.parent || window.parent === window) return;
    const m = readStructureMessage(ev.data, o.probe);
    if (!m) return;
    if (m.view) { o.setView(m.view); mark(); }
    if (m.theme) o.setTheme(m.theme);
  });
  // Escape inside the 3D view closes the room's panel, as Escape on the panel's own bar does
  window.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || ev.isComposing || window.parent === window) return;
    window.parent.postMessage({ type: 'mu-structure', probe: o.probe, close: true }, location.origin);
  });
  if (o.E.view && btns.has(o.E.view) && o.E.view !== o.view()) o.setView(o.E.view, 0);
  mark();
  // once the embed layout is in force (the frame's own size, the bar in place) the view is framed again for that size
  styled.then(() => requestAnimationFrame(() => { o.setView(o.view(), 0); document.body.dataset.embedReady = '1'; }));
  return { sync: () => { range.value = String(o.real()); mark(); } };
}
