/**
 * The atlas drawer: the outline twin of the map (a tree a screen reader and a keyboard can walk), and the
 * learner's record (what is stored, taking it out as a file, putting one back, clearing it, and the
 * demonstration data). One drawer, one of the two at a time.
 */
import { outlineOf, FOG_STATES } from '../core/atlas/index.js';
import { maker, scrollerOf, stateSwatch } from './dom.js';
import { markMoreY } from '../shell/scroll.js';

/**
 * @param {{ doc: Document, host: HTMLElement, atlas: object, lang: string, t: (key: string) => string,
 *   go: (zoom: string, id: string) => void, onClose: () => void }} cx
 */
export function createDrawer(cx) {
  const { doc, host, atlas, lang, t } = cx;
  const h = maker(doc);
  let which = null;
  /** While the drawer is open what lies behind it cannot be pressed or read: it is a dialog. */
  const behind = () => [...doc.body.children].filter((el) => el !== host && !el.matches('script, noscript'));

  function shell(title, closeWord, body) {
    host.replaceChildren(
      h('div', { class: 'drawer__head' }, [h('h2', { class: 'drawer__title', text: title, id: 'drawer-title' }),
        h('button', { class: 'tool', type: 'button', text: closeWord, data: { close: 'drawer' }, on: { click: () => close() } })]),
      ...scrollerOf(doc, h('div', { class: 'drawer__body' }, body), t('card.below'), 'drawer__down', markMoreY),
    );
    host.setAttribute('aria-modal', 'true');
    for (const el of behind()) el.inert = true;
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-labelledby', 'drawer-title');
    host.hidden = false;
    host.querySelector('[data-close]').focus();
  }

  function close() {
    if (which === null) return;
    which = null;
    host.hidden = true;
    host.replaceChildren();
    for (const el of behind()) el.inert = false;
    cx.onClose();
  }

  // ---- the outline tree -------------------------------------------------------------------------------
  function treeItem(item, level) {
    const kids = [...item.children.map((c) => treeItem(c, level + 1)),
      ...item.edges.map((s) => h('li', { role: 'treeitem', tabindex: -1, 'aria-level': level + 1, class: 'atree__edge' }, [h('span', { class: 'atree__row', text: s })]))];
    const li = h('li', { role: 'treeitem', tabindex: -1, 'aria-level': level, 'aria-expanded': kids.length ? 'false' : undefined, data: { id: item.id, zoom: item.zoom } }, [
      h('span', { class: 'atree__row' }, [h('span', { class: 'atree__twist', 'aria-hidden': 'true', text: kids.length ? '▸' : '' }), item.label]),
      kids.length ? h('ul', { role: 'group' }, kids) : null,
    ]);
    return li;
  }

  function wireTree(tree) {
    const visible = () => [...tree.querySelectorAll('[role="treeitem"]')].filter((el) => !el.parentElement.closest('[aria-expanded="false"]'));
    const focus = (el) => { if (!el) return; for (const o of tree.querySelectorAll('[tabindex="0"]')) o.tabIndex = -1; el.tabIndex = 0; el.focus(); };
    const toggle = (el, open) => {
      if (!el.hasAttribute('aria-expanded')) return;
      el.setAttribute('aria-expanded', String(open));
      el.querySelector('.atree__twist').textContent = open ? '▾' : '▸';
    };
    const act = (el) => { if (el.dataset.id) { cx.go(el.dataset.zoom, el.dataset.id); close(); } };
    tree.addEventListener('keydown', (ev) => {
      const el = ev.target.closest('[role="treeitem"]');
      if (!el) return;
      const items = visible();
      const i = items.indexOf(el);
      const open = el.getAttribute('aria-expanded');
      const keys = {
        ArrowDown: () => focus(items[i + 1]), ArrowUp: () => focus(items[i - 1]), Home: () => focus(items[0]), End: () => focus(items[items.length - 1]),
        ArrowRight: () => (open === 'false' ? toggle(el, true) : open === 'true' ? focus(items[i + 1]) : null),
        ArrowLeft: () => (open === 'true' ? toggle(el, false) : focus(el.parentElement.closest('[role="treeitem"]'))),
        Enter: () => act(el), ' ': () => (open === null ? act(el) : toggle(el, open === 'false')),
      };
      if (!Object.hasOwn(keys, ev.key)) return;
      ev.preventDefault();
      ev.stopPropagation();
      keys[ev.key]();
    });
    tree.addEventListener('click', (ev) => {
      const el = ev.target.closest('[role="treeitem"]');
      if (!el) return;
      focus(el);
      if (ev.target.closest('.atree__twist') || !el.dataset.id) toggle(el, el.getAttribute('aria-expanded') === 'false');
      else act(el);
    });
    const first = tree.querySelector('[role="treeitem"]');
    if (first) { first.tabIndex = 0; toggle(first, true); }
  }

  // ---- the record ---------------------------------------------------------------------------------------
  function recordBody(r) {
    const counts = Object.fromEntries(FOG_STATES.map((s) => [s, 0]));
    for (const s of r.fog.nodes.values()) counts[s.state] += 1;
    const msg = h('p', { class: 'arecord__msg', role: 'status', text: r.message ?? '' });
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, 'aria-label': t('record.import'),
      on: { change: async () => { const f = file.files?.[0]; if (f) r.onImport(await f.text()); file.value = ''; } } });
    let armed = false;
    const clear = h('button', { class: 'tool', type: 'button', text: t('record.clear'), data: { record: 'clear' },
      on: { click: () => { if (!armed) { armed = true; clear.textContent = t('record.clear.sure'); } else r.onClear(); } } });
    return [h('div', { class: 'arecord' }, [
      r.demo ? h('p', { class: 'arecord__msg', text: t('demo.banner') }) : null,
      h('p', { text: r.events === 0 ? t('record.empty') : `${r.events} ${t('record.count')}` }),
      h('p', { class: 'acard__note', text: r.storage === 'memory' ? t('record.memory') : t('record.kept') }),
      h('h3', { class: 'acard__h', text: t('record.states') }),
      h('ul', { class: 'arecord__states' }, FOG_STATES.map((s) => h('li', { class: 'acard__state', data: { count: s } }, [stateSwatch(doc, s), `${t(`state.${s}`)}: ${counts[s]}`]))),
      h('div', { class: 'acard__row' }, [
        h('button', { class: 'tool', type: 'button', text: r.demo ? t('demo.hide') : t('demo.show'), data: { record: 'demo' }, on: { click: r.onDemo } }),
        r.demo ? null : h('button', { class: 'tool', type: 'button', text: t('record.export'), data: { record: 'export' }, on: { click: r.onExport } }),
        r.demo ? null : h('button', { class: 'tool', type: 'button', text: t('record.import'), data: { record: 'import' }, on: { click: () => file.click() } }),
        r.demo ? null : clear,
      ]),
      file, msg,
    ])];
  }

  return Object.freeze({
    which: () => which,
    close,
    outline() {
      which = 'outline';
      const tree = h('ul', { class: 'atree', role: 'tree', 'aria-label': t('outline.title') }, outlineOf(atlas, lang).map((item) => treeItem(item, 1)));
      shell(t('outline.title'), t('outline.close'), [tree]);
      wireTree(tree);
    },
    /** @param {{ demo: boolean, events: number, storage: string, fog: object, message?: string, onDemo: Function, onExport: Function, onImport: Function, onClear: Function }} r */
    record(r) {
      which = 'record';
      shell(t('record.title'), t('card.close'), recordBody(r));
    },
  });
}
