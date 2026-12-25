/**
 * The arranging tools under the hall: add a bookcase, the picked bookcase's own tools (rename, kind,
 * fit, symbol, add a document there, remove) and the size of the hall. It draws from plain data and
 * hands every act back to hall/index.js, which stores and redraws. Every word is the hall's (hall/words.js).
 */
import { h, button, fill } from '../dom.js';
import { DIMS } from '../model/hall.js';
import { CASE_KINDS } from '../model/slots.js';

const kindRows = (t, kind) => (kind === 'vertical' ? t.pigeonholes : t.rows)(CASE_KINDS[kind].tiers, CASE_KINDS[kind].slots);

/**
 * @param {HTMLElement} host the tools' box
 * @param {{ dims: { w: number, d: number, h: number }, picked: object|null, fit: boolean, words: object,
 *   on: { add: (kind: string, name: string) => void, rename: (id: string, name: string) => void, kind: (id: string, kind: string|null) => void,
 *     symbol: (id: string) => void, addHere: (id: string) => void, remove: (id: string) => void,
 *     preview: (dims: object) => void, size: (key: string, value: number) => void, fitHall: () => void } }} o
 */
export function drawTools(host, o) {
  const t = o.words.tools;
  const { dims, picked, on } = o;
  const size = (key) => {
    const input = h('input', { type: 'range', min: DIMS[key][0], max: DIMS[key][1], step: key === 'h' ? 0.1 : 1, value: dims[key], 'aria-label': t.sizeLabel(t.sizes[key]), dataset: { act: `size-${key}` } });
    const read = h('span.mu-value', null, `${dims[key]} m`);
    input.addEventListener('input', () => { read.textContent = `${input.value} m`; on.preview({ ...dims, ...Object.fromEntries(['w', 'd', 'h'].map((k) => [k, Number(host.querySelector(`[data-act="size-${k}"]`).value)])) }); });
    input.addEventListener('change', () => on.size(key, Number(input.value)));
    return h('label.mu-hall__size', null, h('span.mu-label', null, t.sizes[key]), input, read);
  };
  const name = h('input.mu-input', { placeholder: t.newName, maxlength: 60, 'aria-label': t.newName, dataset: { act: 'case-name' } });
  let pickedTools = h('p.mu-caption', null, t.pick);
  if (picked) {
    const rename = h('input.mu-input', { value: picked.name, maxlength: 60, 'aria-label': t.name, disabled: !picked.removable, dataset: { act: 'case-rename' } });
    rename.addEventListener('change', () => on.rename(picked.id, rename.value));
    const other = picked.kind === 'horizontal' ? 'vertical' : 'horizontal';
    pickedTools = h('div.mu-cluster', { dataset: { role: 'picked' } }, rename,
      button(t.makeIt(other), { onClick: () => on.kind(picked.id, other), attrs: { dataset: { act: 'case-kind' }, title: t.reflow(kindRows(t, other)) } }),
      picked.fitted ? null : button(t.fit, { onClick: () => on.kind(picked.id, null), attrs: { dataset: { act: 'case-fit' } } }),
      button(t.symbol, { onClick: () => on.symbol(picked.id), attrs: { dataset: { act: 'case-symbol' } } }),
      button(t.addHere, { icon: 'import', onClick: () => on.addHere(picked.id), attrs: { dataset: { act: 'case-add' } } }),
      picked.removable ? button(t.remove, { icon: 'trash', onClick: () => on.remove(picked.id), attrs: { dataset: { act: 'case-remove' } } }) : h('span.mu-caption', null, t.tableStays));
  }
  fill(host,
    h('div.mu-cluster', null, name,
      button(t.addHorizontal, { onClick: () => on.add('horizontal', name.value), attrs: { dataset: { act: 'add-horizontal' }, title: kindRows(t, 'horizontal') } }),
      button(t.addVertical, { onClick: () => on.add('vertical', name.value), attrs: { dataset: { act: 'add-vertical' }, title: kindRows(t, 'vertical') } })),
    pickedTools,
    h('div.mu-cluster.mu-hall__sizes', null, size('w'), size('d'), size('h'),
      o.fit ? h('span.mu-caption', null, t.grows) : button(t.fitHall, { onClick: () => on.fitHall(), attrs: { dataset: { act: 'size-fit' } } })));
}
