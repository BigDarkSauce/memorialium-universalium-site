/**
 * The hall's dialogs and menus: the scroll's context menu, the map, Move to, import and export,
 * the ledger of the whole library, save slots, the engine panel, the symbol picker and Get scroll.
 * Each takes data and callbacks; none of them stores anything itself. Every word comes from the hall's
 * words (hall/words.js, words-sheets.js), handed in as `w` or taken in the browser's language.
 */
import { h, button, linkButton, fill, notice, download, messageOf } from '../dom.js';
import { settingsRoute } from '../route.js';
import { caseSpec, need, occ, canPlace, METALS, DROP, HANG_TIER } from '../model/slots.js';
import { SYMBOLS, LIBRARY_FORMAT } from '../model/hall.js';
import { ENGINES, engineReady } from '../model/prefs.js';
import { planSvg } from './draw.js';
import { hallWords } from './words.js';
import { agoIn } from './words-sheets.js';

const wordsOf = (w) => w ?? hallWords();

/** A modal sheet. @returns {HTMLDialogElement} already open */
export function sheet(kicker, title, body, o = {}) {
  const dialog = h('dialog.mu-dialog.mu-hall-dialog', { 'aria-label': title, dataset: { dialog: o.name ?? '', wide: o.wide ? '1' : undefined } },
    h('div.mu-stack', null,
      h('header.mu-split', null, h('div', null, h('p.mu-caps', null, kicker), h('h2', null, title)),
        button(o.closeLabel ?? wordsOf(o.words).close, { kind: 'quiet', onClick: () => dialog.close(), attrs: { dataset: { act: 'close-dialog' } } })),
      body));
  dialog.addEventListener('close', () => { dialog.remove(); o.onClose?.(); });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

/**
 * A menu at a point of the hall.
 * @param {HTMLElement} hall
 * @param {{ x: number, y: number }} at window coordinates
 * @param {{ title: string, sub: string, items: Array<{ label: string, act: string, run?: () => void, danger?: boolean, node?: Node }|null>, onClose?: () => void }} o
 * @returns {{ close: () => void, node: HTMLElement }}
 */
export function openMenu(hall, at, o) {
  const node = h('div.mu-menu', { role: 'menu', 'aria-label': o.title },
    h('p.mu-menu__title', null, o.title), o.sub ? h('p.mu-menu__sub.mu-label', null, o.sub) : null,
    o.items.filter(Boolean).map((item) => item.node ?? h('button.mu-menu__item', { type: 'button', role: 'menuitem', dataset: { act: item.act, danger: item.danger ? '1' : undefined }, on: { click: () => { close(); item.run(); } } }, item.label)));
  const onDown = (event) => { if (!node.contains(event.target)) close(); };
  function close() {
    if (!node.isConnected) return;
    node.remove();
    document.removeEventListener('pointerdown', onDown, true);
    o.onClose?.();
  }
  hall.append(node);
  const box = hall.getBoundingClientRect();
  const size = node.getBoundingClientRect();
  node.style.left = `${Math.max(8, Math.min(at.x - box.left, box.width - size.width - 8))}px`;
  node.style.top = `${Math.max(8, Math.min(at.y - box.top, box.height - size.height - 8))}px`;
  document.addEventListener('pointerdown', onDown, true);
  node.querySelector('button')?.focus({ preventScroll: true });
  node.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...node.querySelectorAll('button, input')];
    const i = items.indexOf(document.activeElement);
    items[(i + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    event.preventDefault();
  });
  return { close, node };
}

/** Chain metal swatches and the chain's length, as rows of a scroll's menu. */
export function hangControls(hang, onChange, words = null) {
  const t = wordsOf(words).dialog.hang;
  const range = h('input.mu-menu__range', { type: 'range', min: DROP.min, max: DROP.max, step: DROP.step, value: hang.drop, 'aria-label': t.drop, dataset: { act: 'drop' } });
  const read = h('span.mu-value', null, `${hang.drop.toFixed(2)} m`);
  range.addEventListener('input', () => { read.textContent = `${Number(range.value).toFixed(2)} m`; });
  range.addEventListener('change', () => onChange({ ...hang, drop: Number(range.value) }));
  return h('div.mu-menu__group', null,
    h('div.mu-menu__swatches', { role: 'group', 'aria-label': t.metal }, METALS.map((metal) => h('button.mu-menu__swatch', { type: 'button', title: t.metals[metal] ?? metal, 'aria-label': t.of(t.metals[metal] ?? metal), 'aria-pressed': String(hang.metal === metal), dataset: { metal, act: 'metal' }, on: { click: () => onChange({ ...hang, metal }) } }))),
    h('label.mu-menu__drop', null, h('span.mu-label', null, t.chains), range, read));
}

/**
 * The map of the hall: the plan with labels and leaders, a legend linked to it by hover, click to fly.
 * @param {{ cases: object[], dims: object, at: number, onFly: (id: string) => void, onSymbol: (id: string) => void }} o
 */
export function mapDialog(o) {
  const w = wordsOf(o.words);
  const t = w.dialog.map;
  const { svg, setEye } = planSvg(o.cases, o.dims, { labels: true, pieces: o.pieces, words: w });
  setEye(o.pose);
  const standing = o.cases.filter((c) => !c.homeless);
  const link = (id, on) => { for (const el of dialog.querySelectorAll(`[data-case="${CSS.escape(id || 'table')}"]`)) el.classList.toggle('is-linked', on); };
  const legend = h('ul.mu-hallmap__legend', null, standing.map((c) => h('li', { dataset: { case: c.id || 'table', tone: c.tone } },
    h('button.mu-hallmap__sym', { type: 'button', title: t.symbolFor(c.name), 'aria-label': t.symbolFor(c.name), dataset: { act: 'symbol' }, on: { click: () => { dialog.close(); o.onSymbol(c.id); } } }, c.icon || '·'),
    h('button.mu-hallmap__row', { type: 'button', dataset: { act: 'fly' }, on: { click: () => { dialog.close(); o.onFly(c.id); }, pointerenter: () => link(c.id, true), pointerleave: () => link(c.id, false), focus: () => link(c.id, true), blur: () => link(c.id, false) } },
      h('b', null, c.name), t.row(c.count, w.walls[c.wall] ?? c.wall)))));
  const homeless = o.cases.filter((c) => c.homeless);
  const dialog = sheet(t.kicker, t.title, h('div.mu-hallmap', null,
    h('figure.mu-hallmap__plan', null, svg),
    h('div.mu-stack', null, h('p.mu-label', null, t.cases(standing.length)), legend,
      homeless.length ? notice('note', t.homeless(homeless.length), t.homelessBody) : null,
      h('p.mu-caption', null, t.how))), { name: 'map', wide: true, closeLabel: t.close, words: w });
  for (const g of svg.querySelectorAll('.mu-plan__case')) {
    const id = g.dataset.case === 'table' ? '' : g.dataset.case;
    const fly = () => { dialog.close(); o.onFly(id); };
    g.addEventListener('click', fly);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fly(); } });
    g.addEventListener('pointerenter', () => link(id, true));
    g.addEventListener('pointerleave', () => link(id, false));
  }
  return dialog;
}

/** Pick one of the stock symbols. */
export function symbolDialog(name, current, onPick, words = null) {
  const w = wordsOf(words);
  const dialog = sheet(w.dialog.symbol.kicker, name, h('div.mu-stack', null,
    h('div.mu-symbols', { role: 'group', 'aria-label': w.dialog.symbol.group },
      h('button.mu-symbols__one', { type: 'button', 'aria-pressed': String(!current), dataset: { symbol: '' }, on: { click: () => { dialog.close(); onPick(''); } } }, '–'),
      SYMBOLS.map((sym) => h('button.mu-symbols__one', { type: 'button', 'aria-pressed': String(sym === current), dataset: { symbol: sym }, on: { click: () => { dialog.close(); onPick(sym); } } }, sym))),
    h('p.mu-caption', null, w.dialog.symbol.note(SYMBOLS.length))), { name: 'symbol', words: w });
  return dialog;
}

/**
 * Move to: every bookcase as a grid of its cradles. Hovering a free one shows the ghost in the hall.
 * A panel, not a modal: the hall stays in sight behind it.
 * @param {{ host: HTMLElement, volume: object, cases: object[], volumes: object[], hang: boolean, onPreview: (target: object|null) => void, onPick: (target: object) => void, onClose: () => void }} o
 */
export function movePanel(o) {
  const w = wordsOf(o.words);
  const t = w.dialog.move;
  const close = () => { o.onPreview(null); node.remove(); o.onClose(); };
  const grid = (c) => {
    const spec = caseSpec(c.kind);
    const taken = occ(o.volumes, c.id, c.kind, o.volume.id);
    const n = need(c.kind, o.hang);
    const cell = (tier, slot) => {
      const free = canPlace(c.kind, taken, tier, slot, o.hang);
      const here = o.volume.shelf === c.id && o.volume.slot === slot && (o.hang || o.volume.tier === tier);
      const target = { shelf: c.id, tier, slot };
      return h('button.mu-move__cell', { type: 'button', disabled: !free, 'aria-pressed': String(here), 'aria-label': `${c.name}, ${o.hang ? t.chains : t.row(tier + 1)}, ${t.place(Math.floor(slot / n) + 1)}${free ? '' : t.taken}`, dataset: { act: 'move-cell', shelf: c.id || 'table', tier, slot },
        on: { pointerenter: () => free && o.onPreview(target), focus: () => free && o.onPreview(target), click: () => { o.onPick(target); close(); } } });
    };
    const slots = [];
    for (let slot = 0; slot + n <= spec.slots; slot += n) slots.push(slot);
    const rows = o.hang ? [HANG_TIER] : Array.from({ length: spec.tiers }, (_, i) => i);
    return h('section.mu-move__case', { dataset: { tone: c.tone } }, h('h3.mu-label', null, c.name),
      h('div.mu-move__grid', { style: { '--mu-cols': slots.length } }, rows.flatMap((tier) => slots.map((slot) => cell(tier === HANG_TIER ? 0 : tier, slot)))));
  };
  const node = h('aside.mu-move', { 'aria-label': t.label(o.volume.title) },
    h('header.mu-split', null, h('div', null, h('p.mu-caps', null, t.kicker), h('h2.mu-move__title', null, o.volume.title)), button(w.close, { kind: 'quiet', onClick: close, attrs: { dataset: { act: 'close-move' } } })),
    h('p.mu-caption', null, o.hang ? t.hangHow : t.lieHow),
    o.cases.filter((c) => !c.homeless).map(grid));
  node.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  o.host.append(node);
  node.querySelector('button:not([disabled]).mu-move__cell')?.focus({ preventScroll: true });
  return { close, node };
}

/**
 * Import and export.
 * @param {{ volumes: object[], onExportLibrary: (onlyVisible: boolean) => Promise<void>, onExportCourse: (id: string) => Promise<void>, onImport: (file: File) => Promise<string>, onPromptPack: () => Promise<string|null>, words?: object }} o
 */
export function portDialog(o) {
  const w = wordsOf(o.words);
  const t = w.dialog.port;
  const flash = h('div', { 'aria-live': 'polite' });
  const say = (kind, head, body) => fill(flash, notice(kind, head, body));
  const guard = (what, run) => async () => { try { const said = await run(); if (said) say('note', said); } catch (err) { say('fault', what, messageOf(err)); } };
  const pick = h('select.mu-select', { 'aria-label': t.course, dataset: { act: 'port-course' } }, o.volumes.map((v) => h('option', { value: v.id }, v.title || w.untitled)));
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, dataset: { act: 'port-file' } });
  file.addEventListener('change', guard(t.importFault, async () => { const f = file.files?.[0]; file.value = ''; return f ? o.onImport(f) : null; }));
  const visible = o.volumes.filter((v) => v.visibility === 'visible').length;
  return sheet(t.kicker, t.title, h('div.mu-stack.mu-port', null,
    h('section.mu-stack', null, h('h3', null, t.export),
      h('div.mu-cluster', null, button(t.whole, { kind: 'ink', icon: 'export', onClick: guard(t.libraryFault, () => o.onExportLibrary(false)), attrs: { dataset: { act: 'export-library' } } }),
        visible ? button(t.visible(visible), { onClick: guard(t.libraryFault, () => o.onExportLibrary(true)), attrs: { dataset: { act: 'export-visible' } } }) : null),
      h('p.mu-caption', null, t.oneFile(LIBRARY_FORMAT)),
      o.volumes.length ? h('div.mu-cluster', null, pick, button(t.thisCourse, { icon: 'export', onClick: guard(t.courseFault, () => o.onExportCourse(pick.value)), attrs: { dataset: { act: 'export-course' } } })) : null),
    h('section.mu-stack', null, h('h3', null, t.import),
      h('div.mu-cluster', null, button(t.choose, { icon: 'import', onClick: () => file.click(), attrs: { dataset: { act: 'import-file' } } }), file),
      h('p.mu-caption', null, t.importHow)),
    h('section.mu-stack', null, h('h3', null, t.pack),
      h('div.mu-cluster', null, button(t.copy, { onClick: guard(t.copyFault, async () => { const text = await o.onPromptPack(); if (!text) return t.noAuthor; await navigator.clipboard.writeText(text); return t.copied; }), attrs: { dataset: { act: 'pack-copy' } } }),
        button(t.download, { onClick: guard(t.packFault, async () => { const text = await o.onPromptPack(); if (!text) return t.noAuthor; download('memorialium-prompt-pack.txt', text, 'text/plain'); return null; }), attrs: { dataset: { act: 'pack-download' } } })),
      h('p.mu-caption', null, t.packHow)),
    flash), { name: 'port', words: w });
}

/** The ledger of the whole library: one row a volume. */
export function ledgerDialog(volumes, hrefOf, now, words = null) {
  const w = wordsOf(words);
  const t = w.dialog.ledger;
  const total = (pick) => volumes.reduce((n, v) => n + pick(v.facts), 0);
  const row = (v) => h('tr', { dataset: { course: v.id } },
    h('th', { scope: 'row' }, h('a', { href: hrefOf(v) }, v.title || w.untitled)),
    h('td.mu-num', null, String(v.facts.units)), h('td.mu-num', null, String(v.facts.authored)), h('td.mu-num', null, String(v.facts.revealed)),
    h('td.mu-num', null, String(v.facts.transferPassed)), h('td.mu-num', null, v.facts.transferRate === null ? '–' : v.facts.transferRate.toFixed(2)),
    h('td', null, w.states[v.facts.state] ?? w.states.untouched), h('td', null, v.facts.last?.at ? agoIn(w, v.facts.last.at, now) : '–'));
  return sheet(t.kicker, t.title, h('div.mu-stack', null,
    volumes.length ? h('div.mu-hall-ledger', null, h('table.mu-table', null,
      h('thead', null, h('tr', null, t.cols.map((col) => h('th', { scope: 'col' }, col)))),
      h('tbody', null, volumes.map(row)),
      h('tfoot', null, h('tr', null, h('th', { scope: 'row' }, t.all), h('td.mu-num', null, String(total((f) => f.units))), h('td.mu-num', null, String(total((f) => f.authored))), h('td.mu-num', null, String(total((f) => f.revealed))), h('td.mu-num', null, String(total((f) => f.transferPassed))), h('td'), h('td'), h('td')))))
      : h('p', null, t.none),
    h('p.mu-caption', null, t.note)), { name: 'ledger', wide: true, words: w });
}

/** Save slots: several private libraries. */
export function savesDialog(app, now, words = null) {
  const w = wordsOf(words);
  const t = w.dialog.saves;
  const body = h('div.mu-stack');
  const flash = h('div', { 'aria-live': 'polite' });
  const reload = () => { globalThis.location.hash = '#/hub'; globalThis.location.reload(); };
  const render = () => {
    const current = app.saves.current.id;
    fill(body, h('ul.mu-saves', null, app.saves.list().map((slot) => {
      const name = h('input.mu-input', { value: w.libraryName(slot.name), maxlength: 40, 'aria-label': t.name });
      name.addEventListener('change', () => { try { app.saves.rename(slot.id, name.value); } catch (err) { fill(flash, notice('fault', t.renameFault, messageOf(err))); } render(); });
      return h('li.mu-saves__row', { dataset: { slot: slot.id, current: slot.id === current ? '1' : undefined } }, name,
        h('span.mu-caption', null, slot.id === current ? t.openNow : slot.played ? t.opened(agoIn(w, slot.played, now)) : t.never),
        slot.id === current ? null : button(t.load, { kind: 'ink', onClick: () => { if (app.saves.use(slot.id)) reload(); else fill(flash, notice('fault', t.noMemory, t.noMemoryBody)); }, attrs: { dataset: { act: 'load-slot' } } }),
        slot.id === current || slot.id === app.saves.main ? null : button(t.remove(w.libraryName(slot.name)), { icon: 'trash', iconOnly: true, onClick: async () => { await app.saves.remove(slot.id); render(); }, attrs: { dataset: { act: 'delete-slot' } } }));
    })));
  };
  const input = h('input.mu-input', { id: 'mu-new-slot', placeholder: t.placeholder, maxlength: 40 });
  const examples = h('input', { type: 'checkbox', checked: true });
  const create = (event) => {
    event.preventDefault();
    try { const id = app.saves.create(input.value, examples.checked); if (app.saves.use(id)) reload(); } catch (err) { fill(flash, notice('fault', t.makeFault, messageOf(err))); }
  };
  render();
  return sheet(t.kicker, t.title, h('div.mu-stack', null, body,
    h('form.mu-newshelf', { on: { submit: create } }, h('div.mu-field.mu-grow', null, h('label', { for: 'mu-new-slot' }, t.begin), input), h('button.mu-btn', { type: 'submit', dataset: { act: 'new-slot' } }, t.go)),
    h('label.mu-check', null, examples, t.examples),
    h('p.mu-caption', null, t.note), flash), { name: 'saves', words: w });
}

/** Who authors the lessons, in brief; the full choices are in Settings. */
export function engineDialog(app, providers, onChange, words = null) {
  const w = wordsOf(words);
  const t = w.dialog.engine;
  const body = h('div.mu-stack');
  const render = () => {
    const s = app.settings;
    const ready = engineReady(s, app.takeKey(), providers?.PRESETS ?? null);
    fill(body, h('div.mu-choices', { role: 'radiogroup', 'aria-label': t.title }, ENGINES.map((value) => {
      const input = h('input', { type: 'radio', name: 'mu-hall-engine', value, checked: value === s.engine });
      input.addEventListener('change', () => app.saveSettings({ engine: value }).then(() => { render(); onChange(); }));
      return h('label.mu-choice', { dataset: { value } }, input, h('span.mu-choice__name', null, t.names[value]?.name ?? value), h('span.mu-choice__gist', null, t.names[value]?.gist ?? ''));
    })), ready.ready ? null : notice('fault', t.notReady, ready.why),
    h('div.mu-cluster', null, linkButton(t.all, app.href(settingsRoute()), { attrs: { dataset: { act: 'all-settings' } } })));
  };
  render();
  return sheet(t.kicker, t.title, body, { name: 'engine', words: w });
}

/** Get a scroll: bring one in from a file, or shelve the examples again. */
export function getScrollDialog(o) {
  const w = wordsOf(o.words);
  const t = w.dialog.get;
  const flash = h('div', { 'aria-live': 'polite' });
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, dataset: { act: 'get-file' } });
  file.addEventListener('change', async () => { const f = file.files?.[0]; file.value = ''; if (!f) return; try { fill(flash, notice('note', await o.onImport(f))); } catch (err) { fill(flash, notice('fault', t.fileFault, messageOf(err))); } });
  return sheet(t.kicker, t.title, h('div.mu-stack', null,
    h('div.mu-cluster', null, button(t.fromFile, { kind: 'ink', icon: 'import', onClick: () => file.click(), attrs: { dataset: { act: 'get-import' } } }), file,
      button(t.again, { onClick: async () => { try { fill(flash, notice('note', await o.onExamples())); } catch (err) { fill(flash, notice('fault', t.examplesFault, messageOf(err))); } }, attrs: { dataset: { act: 'get-examples' } } })),
    notice('note', t.shared, t.sharedBody),
    flash), { name: 'get', words: w });
}
