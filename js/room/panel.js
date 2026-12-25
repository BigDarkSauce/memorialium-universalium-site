// The room's one drawer, with three tabs: Sources (claims of what is revealed, with quotes), Model
// (the epistemic contract of master prompt 7.2, generated from the lesson) and Progress (seven kinds
// kept apart, saved paths, reset). While it is open the room behind is inert and Escape closes it.
import { markMoreY } from '../shell/scroll.js';
import { maybe } from './words.js';

const TABS = ['sources', 'model', 'progress'];

const el = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const section = (doc, heading, kids) => { const s = el(doc, 'section'); s.append(el(doc, 'h3', '', heading), ...kids); return s; };
/** A list. An item is a text, or { text, formula }: the formula is set as code, in the model's own names. */
const bullets = (doc, items, t) => {
  if (!items.length) return el(doc, 'p', 'panel__none', t('model.none'));
  const ul = el(doc, 'ul');
  ul.append(...items.map((x) => {
    if (typeof x === 'string') return el(doc, 'li', '', x);
    const li = el(doc, 'li', '', x.text);
    if (x.cite) {
      // A work's title stays in the work's own language, and is marked with it (a reader's voice changes for it).
      const cite = el(doc, 'cite', '', x.cite.text);
      cite.lang = x.cite.lang;
      li.append(' ', cite, x.tail ?? '');
      return li;
    }
    const code = el(doc, 'code', 'panel__formula', x.formula);
    code.lang = 'zxx';   // not words of any language: names of the model's own quantities
    li.append(code);
    return li;
  }));
  return ul;
};
/** A verbatim quote stays in the language of its source, and says so. */
const quote = (doc, text, lang) => { const q = el(doc, 'blockquote', 'panel__quote', text); if (lang) q.lang = lang; return q; };

export function anchorText(anchor, t) {
  if (!anchor || typeof anchor !== 'object') return '';
  for (const key of ['page', 'slide', 'figure']) if (anchor[key] != null) return t(`anchor.${key}`, { n: anchor[key] });
  return '';
}

function sourcesTab(doc, data, t) {
  // The attribution the source's licence asks for stands first, whatever has been revealed.
  const credit = data.attribution ? [el(doc, 'p', 'panel__credit', data.attribution)] : [];
  // What the labels before each sentence on the card mean, said once here.
  const legend = el(doc, 'p', 'panel__note', t('prov.legend'));
  legend.dataset.provLegend = '';
  if (!data.sources.length) return [...credit, legend, el(doc, 'p', 'panel__none', t('sources.none'))];
  return [...credit, legend, ...data.sources.map((s) => {
    const box = el(doc, 'section', 'panel__claim');
    box.append(el(doc, 'span', 'drawer__tag', maybe(t, `prov.${s.provenance}`, s.provenance)), el(doc, 'p', 'panel__text', s.text));
    if (s.quote) box.append(quote(doc, s.quote, data.quoteLang), el(doc, 'p', 'panel__anchor', anchorText(s.anchor, t)));
    if (s.note) box.append(el(doc, 'p', 'panel__note', s.note));
    return box;
  })];
}

function paramRow(doc, p, data, t) {
  const row = el(doc, 'div', 'panel__param');
  const value = data.paramValues[p.id] ?? p.value;
  const name = data.nameOf?.('param', p.id, p.name ?? p.id) ?? p.id;
  const label = el(doc, 'label', '', `${name} = `);
  const unit = p.unit === '1' || !p.unit ? '' : data.unitOf?.(p.unit) ?? p.unit;
  // A setting that is on or off is said in the page's words, not as the model's "true" or "false".
  const shown = typeof value === 'boolean' ? t(value ? 'model.on' : 'model.off') : value;
  const out = el(doc, 'output', '', `${shown} ${unit}`.trim());
  label.append(out);
  row.append(label);
  if (p.range) {
    const input = el(doc, 'input', 'panel__range');
    input.type = 'range';
    input.min = String(p.range[0]);
    input.max = String(p.range[1]);
    input.step = String((p.range[1] - p.range[0]) / 20);
    input.value = String(value);
    input.dataset.param = p.id;
    input.setAttribute('aria-label', t('model.set', { name }));
    input.addEventListener('input', () => { out.textContent = `${Number(input.value)} ${unit}`.trim(); });
    input.addEventListener('change', () => data.onParam(p.id, Number(input.value)));
    row.append(input);
  }
  row.append(el(doc, 'span', 'drawer__tag', maybe(t, `prov.${p.provenance}`, p.provenance ?? '')));
  if (p.note) row.append(el(doc, 'p', 'panel__note', p.note));
  return row;
}

function modelTab(doc, data, t) {
  const c = data.contract;
  if (!c) return [el(doc, 'p', 'panel__none', t('model.none'))];
  // (A contract line that ends in the model's "= true" or "= false" says it in the page's words.)
  const plain = (text) => String(text).replace(/= (true|false)$/, (m, v) => `= ${t(v === 'true' ? 'model.on' : 'model.off')}`);
  const claims = (rows) => bullets(doc, rows.map((r) => (r.note ? `${plain(r.text)} (${r.note})` : plain(r.text))), t);
  // Names come in the page's language from the lesson's own words where it has them.
  const named = (kind, x, own) => data.nameOf?.(kind, x.id, own ?? x.id) ?? own ?? x.id;
  return [
    section(doc, t('model.represents'), [el(doc, 'p', '', c.represents || t('model.none'))]),
    section(doc, t('model.questions'), [bullets(doc, c.questions ?? [], t)]),
    ...((data.pictureNotes ?? []).length ? [section(doc, t('model.picture'), [bullets(doc, data.pictureNotes.map((n) => `${n.name}: ${n.text}`), t)])] : []),
    section(doc, t('model.entities'), [bullets(doc, (c.entities ?? []).map((e) => `${named('ent', e, e.name)} (${maybe(t, `etype.${e.type}`, e.type)})`), t)]),
    section(doc, t('model.relations'), [bullets(doc, (c.relations ?? []).map((r) => (r.rate ? { text: `${named('proc', r, r.name)}; ${t('model.rate', { expr: '' })}`, formula: r.rate } : named('proc', r, r.name))), t)]),
    section(doc, t('model.parameters'), (c.parameters ?? []).length ? c.parameters.map((p) => paramRow(doc, p, data, t)) : [el(doc, 'p', 'panel__none', t('model.none'))]),
    section(doc, t('model.observables'), [bullets(doc, (c.observables ?? []).map((o) => `${named('obs', o, o.label)} (${data.unitOf?.(o.unit) ?? maybe(t, `unit.${o.unit}`, o.unit)})`), t)]),
    section(doc, t('model.assumptions'), [claims(c.assumptions ?? [])]),
    section(doc, t('model.simplifications'), [claims(c.simplifications ?? [])]),
    section(doc, t('model.illustrations'), [claims(c.illustrations ?? [])]),
    section(doc, t('model.hypothetical'), [claims(c.hypothetical ?? [])]),
    section(doc, t('model.uncertain'), [claims(c.uncertain ?? [])]),
    // Statements from outside the document, each with the record it points at and whether that was read.
    ...((c.external ?? []).length ? [section(doc, t('model.external'), [bullets(doc, c.external.map((e) => {
      if (!(e.fetched && e.record?.title)) return `${e.text}. ${t('model.record.none')}`;
      const when = e.record.year ? `, ${e.record.year}` : '';
      return { text: `${e.text}.`, cite: { text: `${e.record.title}${when} (${e.record.id})`, lang: e.record.lang || 'en' }, tail: `. ${t(e.read ? 'model.record.read' : 'model.record.unread')}` };
    }), t)])] : []),
    section(doc, t('model.omitted'), [bullets(doc, c.omitted ?? [], t)]),
    section(doc, t('model.behaviour'), [el(doc, 'p', '', t(c.deterministic ? 'model.deterministic' : 'model.stochastic')), el(doc, 'p', '', c.behaviour ?? ''), el(doc, 'p', 'panel__note', t('model.resetNote'))]),
    section(doc, t('model.validation'), [el(doc, 'p', '', c.validation || t('model.none'))]),
    section(doc, t('model.limits'), [bullets(doc, c.limits ?? [], t)]),
  ];
}

function progressTab(doc, data, t, rerender) {
  const out = [el(doc, 'p', 'panel__note', t('progress.note'))];
  for (const q of data.progress) {
    const dl = el(doc, 'dl', 'panel__progress');
    for (const row of q.rows) {
      const state = row.offered === false ? t('progress.notAsked') : row.of != null ? t('progress.of', { n: row.count, of: row.of }) : t(row.done ? 'progress.yes' : 'progress.no');
      const dd = el(doc, 'dd', '', state);
      dd.dataset.kind = row.kind;
      dd.dataset.offered = String(row.offered !== false);
      dd.dataset.done = String(row.done);
      dl.append(el(doc, 'dt', '', t(`progress.${row.kind}`)), dd);
    }
    out.push(section(doc, q.label, [dl]));
  }
  const name = el(doc, 'input', 'panel__name');
  name.type = 'text';
  name.maxLength = 40;
  name.setAttribute('aria-label', t('branches.name'));
  name.placeholder = t('branches.name');
  const save = el(doc, 'button', 'tool', t('branches.save'));
  save.type = 'button';
  save.dataset.act = 'save-branch';
  save.addEventListener('click', () => { if (name.value.trim()) { data.onSaveBranch(name.value); rerender(); } });
  const saved = data.branches.length ? data.branches.map((b) => {
    const row = el(doc, 'div', 'panel__branch');
    const open = el(doc, 'button', 'tool', t('branches.open'));
    open.type = 'button';
    open.dataset.branch = b.name;
    open.setAttribute('aria-label', `${t('branches.open')}: ${b.name}`);
    open.addEventListener('click', () => data.onOpenBranch(b.name));
    row.append(el(doc, 'span', '', b.name), open);
    return row;
  }) : [el(doc, 'p', 'panel__none', t('branches.none'))];
  const form = el(doc, 'div', 'panel__save');
  form.append(name, save);
  out.push(section(doc, t('branches.title'), [form, ...saved]));
  const ask = el(doc, 'button', 'tool', t('reset.ask'));
  ask.type = 'button';
  ask.dataset.act = 'reset-ask';
  const sure = el(doc, 'div', 'panel__sure');
  sure.hidden = true;
  const yes = el(doc, 'button', 'tool tool--danger', t('reset.confirm'));
  yes.type = 'button';
  yes.dataset.act = 'reset-confirm';
  const no = el(doc, 'button', 'tool', t('reset.cancel'));
  no.type = 'button';
  sure.append(el(doc, 'p', 'panel__note', t('reset.warn')), yes, no);
  ask.addEventListener('click', () => { sure.hidden = false; ask.hidden = true; yes.focus(); });
  no.addEventListener('click', () => { sure.hidden = true; ask.hidden = false; ask.focus(); });
  yes.addEventListener('click', () => data.onReset());
  out.push(section(doc, t('reset.ask'), [ask, sure]));
  return out;
}

/**
 * @param {HTMLElement} host the aside.drawer
 * @param {HTMLElement[]} behind regions made inert while it is open
 * @param {AbortSignal} signal
 * @param {Function} t the room's words
 * @param {() => object} read gives the data to show: { sources, contract, paramValues, progress, branches, onParam, onSaveBranch, onOpenBranch, onReset }
 * @returns {{ open: (tab?: string, opener?: HTMLElement) => void, close: () => void, isOpen: () => boolean, refresh: () => void }}
 */
export function createPanel(host, behind, signal, t, read) {
  const doc = host.ownerDocument;
  let tab = 'sources';
  let opener = null;
  const head = el(doc, 'div', 'drawer__head');
  const title = el(doc, 'h2', 'drawer__title', t('panel.title'));
  title.id = 'panel-title';
  const close = el(doc, 'button', 'tool', t('panel.close'));
  close.type = 'button';
  head.append(title, close);
  const tabs = el(doc, 'div', 'panel__tabs');
  tabs.setAttribute('role', 'tablist');
  const buttons = TABS.map((name) => {
    const b = el(doc, 'button', 'panel__tab', t(`tab.${name}`));
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.dataset.tab = name;
    b.addEventListener('click', () => { tab = name; refresh(); b.focus(); }, { signal });
    return b;
  });
  tabs.append(...buttons);
  const body = el(doc, 'div', 'drawer__body');
  body.dataset.scroller = '';
  body.dataset.more = 'none';
  body.tabIndex = 0;
  body.setAttribute('role', 'tabpanel');
  body.setAttribute('aria-label', t('panel.scroll'));
  body.addEventListener('scroll', () => markMoreY(body), { passive: true, signal });
  // More below is said by a control, not by the fade alone; the style sheet shows it only while there is more.
  const down = el(doc, 'button', 'drawer__down', t('sheet.down'));
  down.type = 'button';
  down.dataset.down = '';
  down.addEventListener('click', () => { body.scrollTop += Math.max(48, Math.round(body.clientHeight * 0.8)); markMoreY(body); }, { signal });
  host.replaceChildren(head, tabs, body, down);
  host.setAttribute('role', 'dialog');
  host.setAttribute('aria-modal', 'true');
  host.setAttribute('aria-labelledby', 'panel-title');
  host.classList.add('drawer--panel');

  function refresh() {
    if (host.hidden) return;
    for (const b of buttons) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    const data = read();
    const kids = tab === 'sources' ? sourcesTab(doc, data, t) : tab === 'model' ? modelTab(doc, data, t) : progressTab(doc, data, t, refresh);
    // The list is drawn afresh. A keyboard user on a parameter's slider keeps their place: the new slider
    // of the same parameter takes the focus, and the list stays scrolled where it was.
    const held = doc.activeElement && body.contains(doc.activeElement) ? doc.activeElement.dataset?.param : undefined;
    const top = body.scrollTop;
    body.replaceChildren(...kids);
    body.dataset.tab = tab;
    body.scrollTop = top;
    if (held !== undefined) [...body.querySelectorAll('[data-param]')].find((n) => n.dataset.param === held)?.focus();
    markMoreY(body);
  }
  const onKey = (e) => { if (e.key === 'Escape' && !e.isComposing) api.close(); };
  const api = {
    isOpen: () => !host.hidden,
    refresh,
    open(name, from) {
      if (TABS.includes(name)) tab = name;
      if (host.hidden) {
        opener = from ?? doc.activeElement;
        host.hidden = false;
        for (const b of behind) b.inert = true;
        doc.addEventListener('keydown', onKey);
      }
      refresh();
      close.focus();
    },
    close() {
      if (host.hidden) return;
      host.hidden = true;
      doc.removeEventListener('keydown', onKey);
      for (const b of behind) b.inert = false;
      if (opener && typeof opener.focus === 'function') opener.focus();
      opener = null;
    },
  };
  close.addEventListener('click', api.close, { signal });
  signal.addEventListener('abort', () => api.close(), { once: true });
  return api;
}
