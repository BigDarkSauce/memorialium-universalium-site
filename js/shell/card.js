// The caption card: one title, one body, optionally one set of choices. The budgets are checked both
// on the lesson (checkCard) and on what is drawn (tools/shots-s0.mjs reads the same numbers).

import { markMoreY } from './scroll.js';

/** Word and character limits per language (docs/research/29, rule R9). */
export const BUDGET = Object.freeze({
  en: Object.freeze({ titleWords: 5, titleChars: 34, bodyWords: 28, bodyChars: 180 }),
  ru: Object.freeze({ titleWords: 5, titleChars: 38, bodyWords: 28, bodyChars: 200 }),
});

/**
 * @param {string} text
 * @returns {number} words, split on whitespace
 */
export function countWords(text) {
  const t = String(text ?? '').trim();
  return t ? t.split(/\s+/u).length : 0;
}

const chars = (text) => [...String(text ?? '').trim()].length;

/**
 * @param {{ title?: string, body?: string }} card
 * @param {string} [lang]
 * @returns {string[]} what is over budget or missing; empty when the card is fine
 */
export function checkCard(card, lang = 'en') {
  const b = BUDGET[lang];
  if (!b) throw new Error(`card: no budget for language "${lang}"`);
  const out = [];
  if (!countWords(card?.title)) out.push('title is missing');
  if (countWords(card?.title) > b.titleWords) out.push(`title has ${countWords(card.title)} words, limit ${b.titleWords}`);
  if (chars(card?.title) > b.titleChars) out.push(`title has ${chars(card.title)} characters, limit ${b.titleChars}`);
  if (countWords(card?.body) > b.bodyWords) out.push(`body has ${countWords(card.body)} words, limit ${b.bodyWords}`);
  if (chars(card?.body) > b.bodyChars) out.push(`body has ${chars(card.body)} characters, limit ${b.bodyChars}`);
  return out;
}

const make = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/**
 * Draws the card: a handle (shown only where the card is a bottom sheet), the eyebrow and title, and
 * a region with the body, the verdict and the choices. Choices are a radio group; picking one calls
 * onPick and commits nothing.
 * @param {HTMLElement} host the .card element
 * @param {{ eyebrow?: string, title: string, body?: string, choices?: {id:string,label:string}[], picked?: string|null,
 *           committed?: string|null, correct?: string|null, verdict?: string|null }} card
 * @param {{ onPick?: (id: string) => void, onToggle?: () => void }} [handlers]
 * @param {{ t?: (key: string) => string, open?: boolean }} [opts] the shell's words and whether the sheet is open
 */
export function renderCard(host, card, handlers = {}, opts = {}) {
  const doc = host.ownerDocument;
  const t = opts.t ?? ((key) => key);
  const handle = make(doc, 'button', 'card__handle');
  handle.type = 'button';
  handle.setAttribute('aria-controls', 'card-more');
  handle.addEventListener('click', () => handlers.onToggle?.());
  const kids = [handle];
  if (card.eyebrow) kids.push(make(doc, 'p', 'card__eyebrow', card.eyebrow));
  const title = make(doc, 'h2', 'card__title', card.title);
  title.id = 'card-title';
  kids.push(title);
  const more = make(doc, 'div', 'card__more');
  more.id = 'card-more';
  more.dataset.scroller = '';
  more.dataset.more = 'none';
  more.setAttribute('aria-label', t('sheet.scroll'));
  more.addEventListener('scroll', () => markMoreY(more), { passive: true });
  if (card.body) more.append(make(doc, 'p', 'card__body', card.body));
  if (card.verdict) more.append(make(doc, 'p', 'card__verdict', card.verdict));
  if (card.choices?.length) more.append(choiceGroup(doc, card, handlers, t));
  kids.push(more);
  // When the card holds more than fits, a fade alone reads as text that was cut. A plain control under the
  // text says there is more and brings it up; the style sheet shows it only while more lies below.
  const down = make(doc, 'button', 'card__down', t('sheet.down'));
  down.type = 'button';
  down.dataset.down = '';
  // On a sheet the first press raises the sheet over the figure (the learner asked to read on); later
  // presses scroll. The sheet falls back to its usual reach with the next card.
  down.addEventListener('click', () => {
    const win = doc.defaultView;
    if ((host.dataset.sheet === 'open' || host.dataset.sheet === 'roomy') && win?.matchMedia?.('(max-width: 899px)').matches) {
      host.dataset.sheet = 'tall';
      win.requestAnimationFrame?.(() => markMoreY(more));
      return;
    }
    more.scrollTop += Math.max(48, Math.round(more.clientHeight * 0.8));
    markMoreY(more);
  });
  kids.push(down);
  host.replaceChildren(...kids);
  setSheet(host, opts.open !== false, t);
  roomyIfSqueezed(host);
  host.classList.remove('is-in');
  // Reading a layout value between the two class changes restarts the entry transition.
  void host.offsetWidth;
  host.classList.add('is-in');
}

/**
 * Opens or closes the bottom sheet without redrawing the card. Where the card is not a sheet the
 * handle is not displayed and the attribute changes nothing.
 * @param {HTMLElement} host
 * @param {boolean} open
 * @param {(key: string) => string} t
 */
export function setSheet(host, open, t) {
  host.dataset.sheet = open ? 'open' : 'closed';
  const handle = host.children?.[0];
  if (!handle) return;
  handle.setAttribute('aria-expanded', String(open));
  handle.setAttribute('aria-label', t(open ? 'sheet.less' : 'sheet.more'));
  handle.textContent = t(open ? 'sheet.less' : 'sheet.more');
}

/**
 * A sheet keeps half the screen for the figure while its card fits. Where the card's own text would be
 * squeezed under a readable band, the sheet takes the older reach (38svh left to the figure) instead.
 */
const MIN_TEXT_BAND = 72;   // px of the card's scrolling text that must stay in view on a sheet
/**
 * Lets an open sheet take the older reach when its text would be squeezed (synchronous: a host that fills
 * the card after renderCard, such as the room, calls it once the card is complete). Returns whether it did.
 * @param {HTMLElement} host the .card @returns {boolean}
 */
export function fitSheet(host) {
  const more = host.querySelector?.('.card__more');
  const win = host.ownerDocument?.defaultView;
  if (!more || host.dataset.sheet !== 'open' || !win?.matchMedia?.('(max-width: 899px)').matches) return false;
  if (!(more.clientHeight < MIN_TEXT_BAND && more.scrollHeight > more.clientHeight + 1)) return false;
  host.dataset.sheet = 'roomy';
  // Measured again at the new height: the fade, the "more below" control and the focus stop follow.
  markMoreY(more); markMoreY(more);
  if (more.dataset.more === 'none') more.removeAttribute('tabindex'); else more.tabIndex = 0;
  return true;
}
function roomyIfSqueezed(host) {
  host.ownerDocument.defaultView?.requestAnimationFrame?.(() => { if (host.isConnected) fitSheet(host); });
}

function choiceGroup(doc, card, handlers, t) {
  const group = make(doc, 'div', 'card__choices');
  const locked = card.committed != null;
  if (locked) {
    // Once committed the choices are a record, not controls: only the learner's pick and the right one stay.
    group.setAttribute('role', 'list');
    card.choices.forEach((c, index) => {
      const mine = c.id === card.committed;
      const right = c.id === card.correct;
      if (!mine && !right) return;
      const row = make(doc, 'div', 'choice choice--record');
      row.setAttribute('role', 'listitem');
      row.dataset.choice = c.id;
      if (mine) row.dataset.mine = '';
      const tag = t(mine && right ? 'choice.mineRight' : right ? 'choice.right' : 'choice.mine');
      row.append(make(doc, 'span', 'choice__mark', String.fromCharCode(65 + index)), make(doc, 'span', 'choice__label', c.label), make(doc, 'span', 'choice__tag', tag));
      group.append(row);
    });
    return group;
  }
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-labelledby', 'card-title');
  card.choices.forEach((c, index) => {
    const b = make(doc, 'button', 'choice');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(card.picked === c.id));
    b.dataset.choice = c.id;
    b.append(make(doc, 'span', 'choice__mark', String.fromCharCode(65 + index)), make(doc, 'span', 'choice__label', c.label));
    b.addEventListener('click', () => handlers.onPick?.(c.id));
    group.append(b);
  });
  return group;
}