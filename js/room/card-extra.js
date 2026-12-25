// What the lesson room adds to the shell's card, inside its scrolling region: the branch choices of a
// node that offers them, an act that is not a prediction (js/room/act-ui.js), the provenance tags of the
// node's claim with its quote one tap away, a note field, the live readouts of the model and, where the
// card is a sheet, the figure the learner has turned to. The card itself is drawn by js/shell/card.js.
import { maybe } from './words.js';
import { anchorText } from './panel.js';
import { renderAct } from './act-ui.js';
import { markMoreY } from '../shell/scroll.js';
import { fitSheet } from '../shell/card.js';

/** The newest option or choice must be in sight where the card is a sheet. @param {HTMLElement} card */
export function showOwed(card) {
  const more = card.querySelector('.card__more');
  const last = [...card.querySelectorAll('[data-option], [data-choice], .rebuild__row, [data-derive]')].pop();
  if (!more || !last) return;
  const over = last.getBoundingClientRect().bottom - more.getBoundingClientRect().bottom;
  if (over > 0) more.scrollTop += over + 8;
}

/** The card's scrolling part says whether more lies below; asked again whenever sizes change. @param {HTMLElement} card */
export function markCardMore(card) {
  const more = card.querySelector('.card__more');
  if (!more) return;
  fitSheet(card);    // a sheet whose text would be squeezed takes the older reach, before anything is measured
  markMoreY(more);
  markMoreY(more);   // the "more below" control takes a row of its own when it appears: measured again with it in place
  if (more.dataset.more === 'none') more.removeAttribute('tabindex'); else more.tabIndex = 0;
}

const el = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Every provenance label of a claim: one, or a combination such as External and Disputed. */
export function provenanceOf(claim) {
  const raw = claim?.provenance;
  const labels = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' ? raw.split(/[+·,|/\s]+/).filter(Boolean) : [];
  const status = [claim?.status, claim?.epistemic].filter((s) => typeof s === 'string');
  if (claim?.disputed) status.push('DISPUTED');
  return [...new Set([...labels, ...status].map((s) => s.toUpperCase()))];
}

/** The competing figures of a disputed claim, each with where it comes from. */
export function figuresOfClaim(claim) {
  const rows = [claim?.figures, claim?.values, claim?.alternatives, claim?.disputed].find((v) => Array.isArray(v) && v.length) ?? [];
  return rows.filter(isObj).map((r) => ({
    text: String(r.text ?? r.label ?? [r.value, r.unit].filter((x) => x !== undefined && x !== '').join(' ')),
    source: String(r.source ?? r.by ?? r.cite ?? ''), quote: typeof r.quote === 'string' ? r.quote : '', anchor: r.anchor ?? null,
  })).filter((r) => r.text);
}

function branchGroup(doc, branch, handlers, t) {
  const group = el(doc, 'div', 'card__choices card__branch');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', t('branch.pick'));
  branch.options.forEach((o, i) => {
    const b = el(doc, 'button', 'choice');
    b.type = 'button';
    b.dataset.option = o.id;
    b.setAttribute('aria-pressed', String(branch.chosen === o.id));
    b.append(el(doc, 'span', 'choice__mark', String(i + 1)), el(doc, 'span', 'choice__label', o.label));
    if (branch.walked?.includes(o.id)) b.append(el(doc, 'span', 'choice__tag', t('branch.taken')));
    b.addEventListener('click', () => handlers.onChoose?.(o.id));
    group.append(b);
  });
  return group;
}

/** The provenance of a claim as tags that read as words, not buttons: placed before the sentence they license. */
function provTags(doc, claim, t) {
  return provenanceOf(claim).map((p) => { const tag = el(doc, 'span', 'card__prov', maybe(t, `prov.${p}`, p)); tag.dataset.prov = p; return tag; });
}

function metaRow(doc, x, handlers, t) {
  const row = el(doc, 'div', 'card__meta');
  const claim = x.claim;
  const toggle = (key, open, label, text) => {
    const b = el(doc, 'button', 'tool tool--small', text ?? t(`${key}.open`));
    b.type = 'button';
    b.dataset.toggle = key;
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => handlers.onToggle?.(key));
    return b;
  };
  // On a figure's page of the sheet the row holds only what turns the pages: the figure needs the room.
  // Where the card has no body sentence to stand before, the provenance stays in this row.
  if (claim && !x.figure && x.provInRow) for (const tag of provTags(doc, claim, t)) row.append(tag);
  if (claim && !x.figure) row.append(toggle('quote', x.quoteOpen, t('quote.label')));
  if (x.node && !x.figure) row.append(toggle('note', x.noteOpen, t('note.label')));
  for (const f of list(x.figureTabs)) {
    const b = el(doc, 'button', 'tool tool--small', f.label);
    b.type = 'button';
    b.dataset.figpage = f.kind;
    b.setAttribute('aria-pressed', String(f.on));
    b.setAttribute('aria-label', t('fig.turn', { name: f.label }));
    b.addEventListener('click', () => handlers.onFigure?.(f.kind));
    row.append(b);
  }
  return row;
}

function quoteBox(doc, claim, t, quoteLang) {
  const box = el(doc, 'div', 'card__quote');
  // A verbatim quote stays in the language of its source, and is marked as such.
  const quoted = (text) => { const q = el(doc, 'blockquote', 'panel__quote', text); if (quoteLang) q.lang = quoteLang; return q; };
  if (claim.quote) box.append(quoted(claim.quote), el(doc, 'p', 'panel__anchor', anchorText(claim.anchor, t)));
  else box.append(el(doc, 'p', 'panel__note', t('quote.none', { label: provenanceOf(claim).map((p) => maybe(t, `prov.${p}`, p)).join(' · ') })));
  const figures = figuresOfClaim(claim);
  if (figures.length) {
    const ul = el(doc, 'ul', 'card__disputed');
    ul.setAttribute('aria-label', t('quote.figures'));
    for (const f of figures) {
      const li = el(doc, 'li', '', f.source ? `${f.text} (${f.source})` : f.text);
      li.dataset.figureOfClaim = '';
      if (f.quote) li.append(quoted(f.quote));
      const where = anchorText(f.anchor, t);
      if (where) li.append(el(doc, 'span', 'panel__anchor', ` ${where}`));
      ul.append(li);
    }
    box.append(el(doc, 'p', 'card__hint', t('quote.figures')), ul);
  }
  if (claim.note) box.append(el(doc, 'p', 'panel__note', claim.note));
  return box;
}

function noteBox(doc, x, handlers, t) {
  const area = el(doc, 'textarea', 'card__note');
  area.rows = 3;
  area.maxLength = 4000;
  area.value = x.note ?? '';
  area.placeholder = t('note.placeholder');
  area.setAttribute('aria-label', t('note.label'));
  area.dataset.note = x.node;
  area.addEventListener('change', () => handlers.onNote?.(x.node, area.value));
  return area;
}

const shownValue = (r) => `${r.value}${r.unit && r.unit !== 'count' ? ` ${r.unit}` : ''}`;

function readoutList(doc, readouts) {
  const dl = el(doc, 'dl', 'card__readouts');
  for (const r of readouts) {
    const dd = el(doc, 'dd', '', shownValue(r));
    dd.dataset.readout = r.id;
    dl.append(el(doc, 'dt', '', r.label), dd);
  }
  return dl;
}

/**
 * @param {HTMLElement} host the .card element, already drawn by renderCard
 * @param {{ node: string|null, branch: object|null, act: object|null, why?: string, claim: object|null, quoteOpen: boolean, noteOpen: boolean,
 *           note: string, readouts: { id: string, label: string, value: number, unit: string }[], figure: HTMLElement|null,
 *           figureTabs?: { kind: string, label: string, on: boolean }[] }} x
 * @param {{ onChoose?: Function, onToggle?: Function, onNote?: Function, onFigure?: Function, onOrder?: Function, onWhy?: Function, onValue?: Function }} handlers
 * @param {Function} t
 */
export function renderExtras(host, x, handlers, t) {
  const more = host.querySelector('.card__more');
  if (!more) return;
  const doc = host.ownerDocument;
  const kids = [];
  // The provenance stands inline before the card's sentence, which is the claim it licenses.
  const body = host.querySelector('.card__body');
  const inline = x.claimTagged !== false;
  if (x.claim && !x.figure && body && inline && !body.querySelector('.card__prov')) body.prepend(...provTags(doc, x.claim, t), doc.createTextNode(' '));
  x = { ...x, provInRow: !body || !inline };
  // What the learner must act on comes first; the figure, which is tall, comes last and has the page to itself.
  // The condition a question starts from is said before anything is asked of the learner.
  if (x.start) { const p = el(doc, 'p', 'card__start', x.start); p.dataset.start = ''; kids.push(p); }
  if (x.branch) kids.push(branchGroup(doc, x.branch, handlers, t));
  const actBox = x.act ? renderAct(doc, x.act, { node: x.node, why: x.why, paged: x.actPaged, page: x.actPage }, handlers, t) : null;
  if (actBox) kids.push(actBox);
  if (x.claim || x.node || list(x.figureTabs).length) kids.push(metaRow(doc, x, handlers, t));
  if (x.claim && x.quoteOpen) kids.push(quoteBox(doc, x.claim, t, x.quoteLang));
  if (x.node && x.noteOpen) kids.push(noteBox(doc, x, handlers, t));
  if (x.readouts.length) kids.push(readoutList(doc, x.readouts));
  if (x.figure) { more.dataset.page = 'figure'; kids.push(x.figure); } else delete more.dataset.page;
  more.append(...kids);
}

/** Refreshes only the numbers, so a running model does not redraw the card. */
export function updateReadouts(host, readouts) {
  for (const r of readouts) {
    const dd = host.querySelector(`[data-readout="${CSS.escape(r.id)}"]`);
    if (dd) dd.textContent = shownValue(r);
  }
}
