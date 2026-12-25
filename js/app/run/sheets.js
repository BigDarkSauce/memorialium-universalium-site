// What the run page draws on its card for each phase: the chapter and the whole route's shape (map), the brief
// (goal, constraint, items, effort, time: all before entry), the gate's two doors, an item and its verdict
// (sheets-item.js), the resolution and the end of the expedition (sheets-end.js). It reads the page's state and
// decides nothing. Text goes in as text.
import { ENCOUNTERS, nextNodes } from '../../core/run/index.js';
import { sayKnown } from '../../core/learn/catalog.js';
import { minutes, routeOf, effortOf } from './logic.js';
import { createItemSheets } from './sheets-item.js';
import { createEndSheets } from './sheets-end.js';

const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const button = (doc, cls, text, onClick) => { const b = el(doc, 'button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const heading = (doc, text, eyebrow) => [...(eyebrow ? [el(doc, 'p', 'sitting__eyebrow', eyebrow)] : []), Object.assign(el(doc, 'h2', 'sitting__title', text), { id: 'sitting-title' })];

export function createSheets(cx) {
  const { doc, s, t, lang } = cx;
  const items = createItemSheets(cx);
  const ends = createEndSheets(cx);
  const claimWords = (id) => sayKnown(s.lesson.lesson, id, lang) || id;
  const effortWords = (node) => { const e = effortOf(node); return e.n ? t(`effort.${e.kind}`, { n: e.n }) : t('brief.none'); };

  function map() {
    const title = s.lesson.lesson.strings?.[lang]?.title ?? s.lesson.lesson.strings?.en?.title ?? s.lesson.id;
    const kids = heading(doc, title, t('run.chapter'));
    const shape = routeOf(s.record.run);
    const p = el(doc, 'p', 'sitting__body', t('map.shape', { stops: shape.stops, min: minutes(shape.ms) }));
    p.dataset.shape = '';
    kids.push(p);
    const done = s.record.log.some((a) => a.type === 'resolve' && a.node === s.record.run.rows.at(-1)[0].id);
    // "Choose" only when there is a choice: one open node is said by name.
    const open = done ? [] : nextNodes(s.record);
    const only = open.length === 1 ? cx.play.nodeById(open[0]) : null;
    kids.push(el(doc, 'p', 'sitting__note', done ? t('run.done') : only ? t('map.only', { kind: t(`kind.${only.kind}`) }) : t('map.next')));
    kids.push(ends.journalBlock());
    cx.els.sheet.replaceChildren(...kids);
  }

  function brief() {
    const n = s.node;
    const kids = heading(doc, t(`kind.${n.kind}`), n.stage !== null && n.stage !== undefined ? t('brief.stage', { k: n.stage + 1, n: s.record.run.stages.length }) : '');
    kids[kids.length - 1].dataset.brief = n.kind;
    kids.push(el(doc, 'p', 'sitting__body', t(`goal.${n.kind}`)));
    const dl = el(doc, 'dl', 'sitting__givens run-brief');
    dl.dataset.brief = 'facts';
    const row = (k, v) => dl.append(el(doc, 'dt', '', k), el(doc, 'dd', '', v));
    row(t('constraint.label'), t(`constraint.${n.kind}`));
    row(t('items.label'), effortWords(n));
    row(t('time.label'), t('brief.time', { n: minutes(n.estMs || n.items.length * 45000) }));
    kids.push(dl);
    if (n.kind === 'boss' && n.items.some((it) => it.reasked)) kids.push(el(doc, 'p', 'sitting__note', t('boss.reasked', { n: n.items.filter((it) => it.reasked).length })));
    if (n.kind === 'camp' && s.campMore) kids.push(el(doc, 'p', 'sitting__note', t('camp.more')));
    if (n.kind === 'camp' && !n.items.length) kids.push(el(doc, 'p', 'sitting__note', t('camp.none')));
    if (n.kind === 'camp') kids.push(ends.journalBlock());
    cx.els.sheet.replaceChildren(...kids);
  }

  function gate() {
    const g = s.gate;
    const stage = s.record.run.stages[g.gate.stage];
    const kids = heading(doc, t('gate.title', { k: (stage?.index ?? 0) + 1 }), t(`kind.${s.node.kind}`));
    kids.push(el(doc, 'p', 'sitting__body', t('gate.body', { claim: claimWords(g.gate.claim) })));
    kids.push(el(doc, 'p', 'sitting__note', g.failedProve ? t('gate.failed') : t('gate.why')));
    // The first door is the page's primary action (the strip); the other stands here. After a missed
    // prove-out only the detour is left, and it is the primary action.
    if (!g.failedProve) {
      const nav = el(doc, 'div', 'sitting__links');
      const d = button(doc, 'tool', t('gate.detour'), () => cx.play.door('detour'));
      d.dataset.door = 'detour';
      nav.append(d);
      kids.push(nav);
    }
    cx.els.sheet.replaceChildren(...kids);
  }

  const LABELS = { brief: 'enter', item: 'check', feedback: 'next.item', resolved: 'to.map', end: 'run.new' };

  /** The card for the present phase, and the strip's buttons. */
  function draw() {
    // The session's item drawing marks the sheet while it asks how sure (the rest of the sheet steps back);
    // every other card is drawn on an unmarked sheet, or its body would stay faded.
    cx.els.sheet.dataset.asking = 'false';
    if (!['item', 'feedback'].includes(s.phase)) cx.live.mount(null);
    ({ map, brief, gate, item: items.item, feedback: items.feedback, resolved: ends.resolved, end: ends.end })[s.phase]();
    const els = cx.els;
    const closed = s.node ? ENCOUNTERS[s.node.kind]?.closedBook : false;
    els.go.hidden = false;
    const ahead = s.phase === 'map' ? cx.play.suggestedNext() : null;
    els.go.dataset.door = s.phase === 'gate' ? (s.gate.failedProve ? 'detour' : 'prove') : '';
    // The closed-book test promises no verdict: its button hands the answer in.
    const label = s.phase === 'item' && closed ? 'answer' : LABELS[s.phase] ?? 'enter';
    els.go.textContent = s.phase === 'map'
      ? (ahead ? t('map.go', { kind: t(`kind.${cx.play.nodeById(ahead)?.kind ?? 'inspect'}`) }) : t('run.new'))
      : s.phase === 'gate' ? t(s.gate.failedProve ? 'gate.detour' : 'gate.prove') : t(label);
    els.go.setAttribute('aria-disabled', String(s.phase === 'item' && s.asking));
    els.leave.hidden = !['brief', 'item', 'feedback', 'gate'].includes(s.phase);
    els.hint.hidden = s.phase !== 'item' || s.asking || closed;
    els.hint.textContent = t('hint.next', { k: s.used + 1, n: 5 });
  }
  return Object.freeze({ draw });
}
