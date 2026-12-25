/**
 * The five map tasks, played on the map and in the card (plan 3.4: "the map is practised, not only read").
 * One task at a time. The task object, with its key, stays in this module's memory: the page is given the
 * question and never the answer. A scored task appends its events to the ledger.
 */
import { TASK_TYPES, indexAtlas, makeTask, scoreTask } from '../core/atlas/index.js';
import { shortSentence } from './sentence.js';
import { typeWord } from './words.js';
import { maker } from './dom.js';

/**
 * @param {{ doc: Document, atlas: object, lang: string, t: (key: string) => string, card: { custom: Function },
 *   fog: () => object, record: (events: object[]) => Promise<void>, show: (zoom: string, overlay: object, frame: string[]) => void,
 *   rest: () => void, focused: () => string|null, say: (text: string) => void, seed: () => string }} cx
 */
export function createTasks(cx) {
  const { doc, atlas, lang, t } = cx;
  const h = maker(doc);
  const ix = indexAtlas(atlas);
  const said = (obj) => obj?.[lang] ?? obj?.en ?? '';
  const title = (id) => said(ix.node(id)?.title);
  let current = null;      // { task, onNode?, onSlot? } while a task is being answered
  let count = 0;

  const radios = (name, legend, options) => h('fieldset', {}, [h('legend', { text: legend }),
    ...options.map((o, i) => h('label', {}, [h('input', { type: 'radio', name, value: o.value, checked: i === -1 }), o.text]))]);
  const picked = (form, name) => form.querySelector(`input[name="${name}"]:checked`)?.value;
  const button = (key, act, on, cls = 'tool') => h('button', { class: cls, type: 'button', text: t(key), data: { task: act }, on: { click: on } });

  function finish(type, result, extra = []) {
    current = null;
    cx.rest();
    cx.record(result.events);
    const verdict = t(`task.${result.outcome}`);
    cx.say(verdict);
    cx.card.custom(t(`task.${type}`), verdict, [
      ...extra,
      h('div', { class: 'acard__row' }, [button('task.next', 'next', () => start(type)), button('task.done', 'done', () => { cx.rest(true); })]),
    ]);
  }

  function form(type, ask, fields, answer, after = () => []) {
    const body = h('form', { class: 'atask', on: { submit: (ev) => { ev.preventDefault(); const a = answer(body); if (a !== null) finish(type, scoreTask(current.task, a), after()); } } }, [
      h('p', { class: 'card__body', text: ask }), ...fields,
      h('div', { class: 'acard__row' }, [h('button', { class: 'tool', type: 'submit', text: t('task.check'), data: { task: 'check' } }), button('task.cancel', 'cancel', () => { current = null; cx.rest(true); })]),
    ]);
    cx.card.custom(t('tool.tasks'), t(`task.${type}`), [body]);
    return body;
  }

  const builders = {
    'rebuild-edge'(task) {
      const [a, b] = task.ends;
      cx.show(task.zoom, { hiddenEdges: new Set([task.edge]), marks: new Map([[a, 'end'], [b, 'end']]) }, task.ends);
      const before = cx.fog().edges.get(task.edge)?.state;
      form(task.type, t('task.edge.ask'), [
        task.directed ? radios('dir', t('task.edge.dir'), [{ value: a, text: `${title(a)} → ${title(b)}` }, { value: b, text: `${title(b)} → ${title(a)}` }]) : null,
        radios('type', t('task.edge.type'), task.typeOptions.map((type) => ({ value: type, text: typeWord(type, lang) }))),
        task.phraseOptions ? radios('phrase', t('task.edge.phrase'), task.phraseOptions.map((p, i) => ({ value: String(i), text: said(p) }))) : null,
      ], (f) => {
        const from = task.directed ? picked(f, 'dir') : a;
        return { from, to: from === a ? b : a, type: picked(f, 'type'), phrase: Number(picked(f, 'phrase') ?? -1) };
      }, () => [h('p', { class: 'card__body', text: shortSentence(atlas, task.edge, lang) }),
        h('p', { class: 'acard__note', text: before === 'met' ? t('task.edge.counted') : t('task.edge.notyet') })]);
    },
    'place-node'(task) {
      let chosen = null;
      const slots = () => task.slots.map((s, i) => ({ ...s, mark: String(i + 1), label: `${t('task.place.slot')} ${i + 1}`, chosen: s.id === chosen }));
      const draw = (ids = null) => cx.show(task.zoom, { hiddenNodes: new Set(task.lifted), slots: slots() }, ids);
      draw(task.lifted);   // the gaps are where the lifted nodes stood: the map is brought to them
      const f = form(task.type, t('task.place.ask'), [
        h('p', { class: 'atask__prompt', text: said(task.title) }),
        radios('slot', t('task.place.slot'), task.slots.map((s, i) => ({ value: s.id, text: `${t('task.place.slot')} ${i + 1}` }))),
      ], (el) => ({ slot: picked(el, 'slot') }));
      f.addEventListener('change', () => { chosen = picked(f, 'slot') ?? null; draw(); });
      current.onSlot = (id) => { const r = f.querySelector(`input[name="slot"][value="${id}"]`); if (r) { r.checked = true; chosen = id; draw(); r.focus(); } };
    },
    'complete-skeleton'(task) {
      const kids = ix.children(task.question).map((n) => n.id);
      const hidden = new Set(atlas.edges.filter((e) => kids.includes(e.from) && kids.includes(e.to) && !task.shown.includes(e.id)).map((e) => e.id));
      const slots = task.slots.map((s, i) => ({ ...s, mark: String(i + 1), label: `${t('task.place.slot')} ${i + 1}` }));
      cx.show('lesson', { hiddenNodes: new Set(task.parked), hiddenEdges: hidden, slots, marks: new Map(task.kept.map((id) => [id, 'kept'])) }, kids);
      const links = [];
      const list = h('ol', { class: 'atask__path' });
      const option = (value, text) => h('option', { value, text });
      const nodeSelect = (name, label) => h('label', { class: 'atask__pair' }, [label, h('select', { name }, kids.map((id) => option(id, said(task.titles[id]))))]);
      const redraw = () => list.replaceChildren(...links.map(([from, to], i) => h('li', {}, [`${said(task.titles[from])} → ${said(task.titles[to])} `,
        h('button', { class: 'tool tool--small', type: 'button', text: t('task.skeleton.remove'), on: { click: () => { links.splice(i, 1); redraw(); } } })])));
      const f = form(task.type, t('task.skeleton.ask'), [
        h('fieldset', {}, [h('legend', { text: t('task.skeleton.places') }), ...task.parked.map((id) => h('label', { class: 'atask__pair' }, [said(task.titles[id]),
          h('select', { name: `place.${id}`, data: { place: id } }, [option('', t('task.skeleton.nowhere')), ...slots.map((s) => option(s.id, s.label))])]))]),
        h('fieldset', {}, [h('legend', { text: t('task.skeleton.links') }), nodeSelect('from', t('task.skeleton.from')), nodeSelect('to', t('task.skeleton.to')),
          h('button', { class: 'tool', type: 'button', text: t('task.skeleton.add'), data: { task: 'add-link' }, on: { click: () => {
            const from = f.querySelector('select[name="from"]').value; const to = f.querySelector('select[name="to"]').value;
            if (from !== to && !links.some(([a, b]) => a === from && b === to)) { links.push([from, to]); redraw(); }
          } } }), list]),
      ], (el) => ({ places: Object.fromEntries([...el.querySelectorAll('select[data-place]')].filter((s) => s.value !== '').map((s) => [s.dataset.place, s.value])), links: links.map((l) => [...l]) }));
    },
    find(task) {
      cx.show(task.zoom, { unnamed: new Set(task.candidates), hiddenEdges: new Set(atlas.edges.filter((e) => task.candidates.includes(e.from)).map((e) => e.id)) }, task.candidates);
      form(task.type, t('task.find.ask'), [h('p', { class: 'atask__prompt', text: said(task.prompt) })], () => ({ id: cx.focused() }));
      current.onNode = (id) => finish(task.type, scoreTask(task, { id }));
    },
    'trace-path'(task) {
      const path = [];
      const hidden = new Set(task.valid.map((v) => v.edge));
      const list = h('ol', { class: 'atask__path' });
      const draw = () => {
        cx.show(task.zoom, { hiddenEdges: hidden, marks: new Map([...path.map((id) => [id, 'picked']), [task.from, 'end'], [task.to, 'end']]) }, null);
        list.replaceChildren(...path.map((id) => h('li', { text: title(id) })));
      };
      const add = (id) => { if (id && ix.node(id)?.zoom === task.zoom && path[path.length - 1] !== id) { path.push(id); draw(); cx.say(title(id)); } };
      form(task.type, t('task.path.ask'), [
        h('p', { class: 'atask__prompt', text: `${t('task.path.from')} «${title(task.from)}» ${t('task.path.to')} «${title(task.to)}»` }),
        h('h3', { class: 'acard__h', text: t('task.path.sofar') }), list,
        h('div', { class: 'acard__row' }, [button('task.path.add', 'add', () => add(cx.focused())), button('task.path.undo', 'undo', () => { path.pop(); draw(); })]),
      ], () => ({ path: [...path] }));
      current.onNode = add;
      cx.show(task.zoom, { hiddenEdges: hidden, marks: new Map([[task.from, 'end'], [task.to, 'end']]) }, [task.from, task.to]);
    },
  };

  function start(type) {
    count += 1;
    const task = makeTask(type, atlas, cx.fog(), `${cx.seed()}:${count}`);
    if (task === null) {
      current = null;
      cx.card.custom(t('tool.tasks'), t(`task.${type}`), [h('p', { class: 'card__body', text: t('task.none') }), h('div', { class: 'acard__row' }, [button('task.done', 'done', () => cx.rest(true))])]);
      return;
    }
    current = { task };
    builders[type](task);
  }

  return Object.freeze({
    menu() {
      current = null;
      cx.rest();
      cx.card.custom(t('tool.tasks'), t('task.pick'), [h('ul', { class: 'acard__list' }, TASK_TYPES.map((type) => h('li', {}, [
        h('button', { type: 'button', text: t(`task.${type}`), data: { task: type }, on: { click: () => start(type) } })]))),
      h('div', { class: 'acard__row' }, [button('task.done', 'done', () => cx.rest(true))])]);
    },
    active: () => current !== null,
    /** A node was chosen on the map while a task runs: true when the task took it. */
    onNode(id) { if (!current?.onNode) return false; current.onNode(id); return true; },
    onSlot(id) { if (!current?.onSlot) return false; current.onSlot(id); return true; },
    cancel() { if (current) { current = null; cx.rest(true); } },
  });
}
