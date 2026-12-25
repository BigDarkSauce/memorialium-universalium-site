// The "Look" control over the stage (docs/research/44): one slider per part that has two looks, from the
// author's diagram to the real shape, and one for all. A button states the look; the sliders open from it.
// What the picture is, in words, stays in sight: "Schematic: not to scale" while any diagram shows, and the
// source of every real shape that shows at half or more. A part with no real source has no slider (it is
// absent, not disabled). The state is the room's (cx.ui.look), so a lift or a new step keeps it.
import { stateOf, markerNeeded, snapRealism, clampRealism } from '../core/look/realism.js';

const SOURCE_SHOWN_FROM = 0.5;

const list = (v) => (Array.isArray(v) ? v : []);

function el(doc, tag, className, text) {
  const n = doc.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** An identifier or a database's own words, kept as written: marked as no language (code[lang=zxx]). */
function ident(doc, text) {
  const c = el(doc, 'code', 'look__id', text);
  c.lang = 'zxx';
  return c;
}

/**
 * @param {object} cx the room's context
 * @param {(id: string) => string} nameFor a part's name in the page's language
 * @returns {{ paint: (fv: object) => void, apply: (fv: object) => boolean, root: HTMLElement, covers: () => HTMLElement[], repaint: () => void }}
 */
export function createLookPanel(cx, nameFor) {
  const { doc, els, stage, t, signal } = cx;
  const root = el(doc, 'section', 'stage__look');
  root.hidden = true;
  root.setAttribute('aria-label', t('look.panel'));
  const toggle = el(doc, 'button', 'tool tool--small look__toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'look-pop');
  const pop = el(doc, 'div', 'look__pop');
  pop.id = 'look-pop';
  pop.hidden = true;
  const marker = el(doc, 'p', 'look__marker');
  const source = el(doc, 'p', 'look__source');
  root.append(pop, toggle, marker, source);
  els.stage.append(root);
  const close = () => { pop.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    pop.hidden = !pop.hidden;
    toggle.setAttribute('aria-expanded', String(!pop.hidden));
    paint(cx.frame());
  }, { signal });
  doc.addEventListener('pointerdown', (e) => { if (!pop.hidden && !root.contains(e.target)) close(); }, { signal });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || pop.hidden) return;
    close();
    toggle.focus();
    e.stopPropagation();
  }, { signal });

  const wanted = (id) => clampRealism(cx.ui.look?.[id] ?? 0);
  /** The diagram mode the learner chose for every part that has modes: 'textbook' (default) or 'fold'. */
  const wantedMode = () => (cx.ui.look?.mode === 'fold' ? 'fold' : 'textbook');
  /** Parts that have both looks and are drawn now. */
  const parts = (fv) => list(stage.looks?.()).filter((i) => i.real && i.diagram && list(fv.ids).includes(i.id));
  const textOf = (r) => { const s = stateOf(r); return s.kind === 'blend' ? t('look.blend', { n: s.percent }) : t(`look.${s.kind}`); };
  const setAll = (ids, value) => { cx.ui.look = { ...cx.ui.look, ...Object.fromEntries(ids.map((id) => [id, value])) }; };

  let built = '';
  const rows = new Map();
  function row(id, label, onInput) {
    const wrap = el(doc, 'label', 'look__row');
    const text = el(doc, 'span', 'look__name', label);
    const input = el(doc, 'input', 'look__slider');
    input.type = 'range'; input.min = '0'; input.max = '100'; input.step = '1';
    input.dataset.look = id;
    input.setAttribute('aria-label', id === 'all' ? t('look.all') : t('look.slider', { name: label }));
    const out = el(doc, 'output', 'look__out');
    wrap.append(text, input, out);
    input.addEventListener('input', () => onInput(Number(input.value) / 100), { signal });
    rows.set(id, { input, out });
    return wrap;
  }

  /** Two buttons, Textbook and Fold: the diagram's mode for every part that has both. */
  function modeRow() {
    const wrap = el(doc, 'div', 'look__modes');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', t('look.mode'));
    wrap.append(el(doc, 'span', 'look__name', t('look.mode')));
    for (const m of ['textbook', 'fold']) {
      const b = el(doc, 'button', 'tool tool--small look__mode', t(`look.${m}`));
      b.type = 'button';
      b.dataset.mode = m;
      b.addEventListener('click', () => { cx.ui.look = { ...cx.ui.look, mode: m }; change(); }, { signal });
      wrap.append(b);
    }
    return wrap;
  }

  function build(infos) {
    const ids = infos.map((i) => i.id);
    rows.clear();
    const all = row('all', t('look.all'), (v) => { setAll(ids, v); change(); });
    const each = infos.map((i) => row(i.id, nameFor(i.id), (v) => { setAll([i.id], v); change(); }));
    const note = el(doc, 'p', 'look__note', `${t('look.diagramNote')} ${t('look.blendNote')}`);
    const modes = infos.some((i) => Array.isArray(i.modes)) ? modeRow() : null;
    pop.replaceChildren(el(doc, 'p', 'look__ends', t('look.ends')), ...(modes ? [modes] : []), all, ...each, note);
  }

  /** Make the stage draw what the room says; true when anything was set. */
  function apply(fv) {
    let any = false;
    for (const i of parts(fv)) {
      if (Math.abs(i.realism - wanted(i.id)) > 1e-9) { stage.look(i.id, wanted(i.id)); any = true; }
      if (Array.isArray(i.modes) && i.mode !== wantedMode() && typeof stage.lookMode === 'function') { stage.lookMode(i.id, wantedMode()); any = true; }
    }
    return any;
  }

  /** The words a real shape that shows at half or more carries, read from the part's own sheet. */
  function paintSource(infos) {
    const showing = infos.filter((i) => i.effective >= SOURCE_SHOWN_FROM);
    const cut = infos.some((i) => i.effective !== snapRealism(wanted(i.id)));
    const nodes = [];
    const structures = showing.filter((i) => i.basis === 'structure' && i.source);
    if (structures.length) {
      nodes.push(doc.createTextNode(`${t('look.sourceLead')} `));
      // The entry is read from the part's sheet (parts-src/<part>/source.json), never typed here.
      structures.forEach((i, k) => nodes.push(doc.createTextNode(`${k ? '; ' : ''}${nameFor(i.id)} `), ident(doc, `${i.source.database === 'RCSB Protein Data Bank' ? 'PDB' : i.source.database} ${i.source.entry}`)));
      const licences = [...new Set(structures.map((i) => i.source.licence).filter(Boolean))];
      // A part drawn from its atoms (compiled/fold-part.js) says so; a part drawn from fitted shells says that.
      nodes.push(doc.createTextNode(`; ${t(structures.every((i) => i.atoms) ? 'look.atoms' : 'look.fitted')}`));
      if (licences.length) nodes.push(doc.createTextNode(`; ${t('look.licence')} `), ...licences.flatMap((l, k) => [doc.createTextNode(k ? ', ' : ''), ident(doc, l)]));
      nodes.push(doc.createTextNode('.'));
    }
    for (const i of showing.filter((x) => x.basis === 'model')) {
      const lead = nodes.length ? ' ' : `${t('look.sourceLead')} `;
      nodes.push(doc.createTextNode(`${lead}${nameFor(i.id)}: ${t('look.modelled', { nm: Number(i.source?.thicknessNm ?? 0).toFixed(1) })}.`));
    }
    if (cut) nodes.push(doc.createTextNode(` ${t('look.cut')}`));
    source.replaceChildren(...nodes);
    source.hidden = nodes.length === 0;
  }

  function paint(fv) {
    const infos = parts(fv);
    root.hidden = infos.length === 0;
    if (!infos.length) { built = ''; return; }
    const key = `${infos.map((i) => i.id).join(',')}|${cx.lang}`;
    if (key !== built) { built = key; build(infos); }
    for (const i of infos) {
      const r = rows.get(i.id);
      const v = snapRealism(wanted(i.id));
      const label = textOf(v);
      r.input.value = String(Math.round(v * 100));
      r.input.setAttribute('aria-valuetext', label);
      r.out.textContent = label;
    }
    const values = infos.map((i) => wanted(i.id));
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const same = values.every((v) => Math.abs(v - values[0]) < 1e-9);
    const all = rows.get('all');
    all.input.value = String(Math.round(snapRealism(mean) * 100));
    all.out.textContent = same ? textOf(mean) : t('look.mixed');
    all.input.setAttribute('aria-valuetext', all.out.textContent);
    toggle.textContent = `${t('look.title')}: ${all.out.textContent}`;
    for (const b of pop.querySelectorAll('.look__mode')) b.setAttribute('aria-pressed', String(b.dataset.mode === wantedMode()));
    const folded = wantedMode() === 'fold' && infos.every((i) => Array.isArray(i.modes));
    marker.textContent = markerNeeded(infos.map((i) => i.effective)) ? t(folded ? 'look.foldMarker' : 'look.marker') : '';
    marker.hidden = !marker.textContent;
    paintSource(infos);
  }

  function change() {
    const fv = cx.frame();
    apply(fv);
    paint(fv);
    cx.markCard?.();
  }

  return { paint, apply, root, covers: () => [root], repaint: change };
}
