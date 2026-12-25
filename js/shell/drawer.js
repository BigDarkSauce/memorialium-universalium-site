// The drawer: sources and the model contract (master prompt 7.2). While it is open the rest of the
// room is inert, focus sits inside it, and Escape or Close returns focus to where it came from.
import { markMoreY } from './scroll.js';

const el = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

function section(doc, heading, children) {
  const s = el(doc, 'section');
  s.append(el(doc, 'h3', '', heading), ...children);
  return s;
}

function list(doc, items) {
  const ul = el(doc, 'ul');
  ul.append(...items.map((t) => el(doc, 'li', '', t)));
  return ul;
}

/**
 * @param {HTMLElement} host the aside.drawer
 * @param {{ sources?: {label: string, provenance: string, text: string}[], contract?: object, note?: string }} lesson
 * @param {HTMLElement[]} behind regions made inert while the drawer is open
 * @param {AbortSignal} [signal] when it fires the drawer closes and its listeners go
 * @param {(key: string) => string} [t] the shell's words
 * @returns {{ open: (opener?: HTMLElement) => void, close: () => void, isOpen: () => boolean }}
 */
export function createDrawer(host, lesson, behind, signal, t = (key) => key) {
  const prov = (p) => { try { return t(`prov.${p}`); } catch { return String(p); } };
  const doc = host.ownerDocument;
  const head = el(doc, 'div', 'drawer__head');
  const title = el(doc, 'h2', 'drawer__title', t('drawer.title'));
  title.id = 'drawer-title';
  const close = el(doc, 'button', 'tool', t('drawer.close'));
  close.type = 'button';
  head.append(title, close);

  const body = el(doc, 'div', 'drawer__body');
  body.dataset.scroller = '';
  body.dataset.more = 'none';
  body.tabIndex = 0;
  body.setAttribute('aria-label', t('drawer.scroll'));
  const parts = [];
  parts.push(section(doc, t('drawer.sources'), (lesson.sources ?? []).flatMap((s) => [el(doc, 'span', 'drawer__tag', prov(s.provenance)), el(doc, 'p', '', s.text)])));
  const c = lesson.contract;
  if (c) {
    parts.push(section(doc, t('drawer.represents'), [el(doc, 'p', '', c.represents)]));
    parts.push(section(doc, t('drawer.assumes'), [list(doc, c.assumes ?? [])]));
    parts.push(section(doc, t('drawer.omits'), [list(doc, c.omits ?? [])]));
    parts.push(section(doc, t('drawer.cannot'), [el(doc, 'p', '', c.cannot)]));
    parts.push(section(doc, t('drawer.status'), [el(doc, 'p', '', t('drawer.statusText'))]));
  }
  body.append(...parts);
  body.addEventListener('scroll', () => markMoreY(body), { passive: true, signal });
  // More below is said by a control, not by the fade alone; the style sheet shows it only while there is more.
  const down = el(doc, 'button', 'drawer__down', t('sheet.down'));
  down.type = 'button';
  down.dataset.down = '';
  down.addEventListener('click', () => { body.scrollTop += Math.max(48, Math.round(body.clientHeight * 0.8)); markMoreY(body); }, { signal });
  host.replaceChildren(head, body, down);
  host.setAttribute('role', 'dialog');
  host.setAttribute('aria-modal', 'true');
  host.setAttribute('aria-labelledby', 'drawer-title');

  let opener = null;
  // Escape works wherever focus is while the drawer is open, not only inside it.
  const onKey = (e) => { if (e.key === 'Escape' && !e.isComposing) api.close(); };
  const api = {
    isOpen: () => !host.hidden,
    open(from) {
      if (!host.hidden) return;
      opener = from ?? doc.activeElement;
      host.hidden = false;
      for (const b of behind) b.inert = true;
      doc.addEventListener('keydown', onKey);
      markMoreY(body);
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
  close.addEventListener('click', api.close, signal ? { signal } : undefined);
  signal?.addEventListener('abort', () => api.close(), { once: true });
  return api;
}
