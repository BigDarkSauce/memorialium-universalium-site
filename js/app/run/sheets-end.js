// The run's cards after an encounter: what happened (the principle behind the missed item, the repair card,
// a tool earned at that moment), the closed-book test's report (honest about the day it was taken), the end
// of the expedition (what the learner can now do, old answers struck through beside the right ones, one
// question chosen to come back to, the repair's next chance) and the journal.
import { openRepairs, toolsHeld } from '../../core/run/index.js';
import { sayKnown } from '../../core/learn/catalog.js';

const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const heading = (doc, text, eyebrow) => [...(eyebrow ? [el(doc, 'p', 'sitting__eyebrow', eyebrow)] : []), Object.assign(el(doc, 'h2', 'sitting__title', text), { id: 'sitting-title' })];
const pct = (x) => Math.round(x * 100);

export function createEndSheets(cx) {
  const { doc, s, t, lang } = cx;
  const claimWords = (id) => sayKnown(s.lesson.lesson, id, lang) || id;
  const entryName = (entryId) => { const e = cx.byEntry.get(entryId); return e ? cx.nameOf(e) : entryId; };
  const mine = () => s.journal.entries.filter((j) => (j.entry ? cx.byEntry.has(j.entry) : j.report?.lesson === s.lesson.id));

  function journalBlock() {
    const wrap = el(doc, 'section', 'run-journal');
    wrap.dataset.journal = '';
    wrap.append(el(doc, 'h3', 'sitting__sub', t('journal.tools')));
    const held = toolsHeld(s.campaign);
    wrap.append(el(doc, 'p', 'sitting__note', held.length ? held.map((id) => t(`tool.${id}`)).join(', ') : t('journal.notools')));
    const open = openRepairs(s.campaign).filter((c) => cx.byEntry.has(c.entry));
    if (open.length) {
      wrap.append(el(doc, 'h3', 'sitting__sub', t('journal.repairs')));
      const ul = el(doc, 'ul', 'sitting__list');
      for (const c of open) ul.append(el(doc, 'li', 'sitting__note', `${entryName(c.entry)} · ${cx.when(c.closesAfter)}`));
      wrap.append(ul);
    }
    wrap.append(el(doc, 'h3', 'sitting__sub', t('journal.title')));
    const entries = mine().slice(-6).reverse();
    if (!entries.length) wrap.append(el(doc, 'p', 'sitting__note', t('journal.empty')));
    const ul = el(doc, 'ul', 'sitting__list');
    for (const j of entries) {
      const li = el(doc, 'li', 'sitting__note');
      if (j.kind === 'repaired') li.append(`${t('journal.repaired', { name: entryName(j.entry) })}: `, el(doc, 's', '', j.struck), ` → ${j.right}`);
      else if (j.kind === 'boss') li.textContent = t('journal.boss', { k: j.report.k, n: j.report.n });
      else li.textContent = t(`journal.${j.kind}`, { name: entryName(j.entry), wrong: j.wrong ?? '' });
      ul.append(li);
    }
    wrap.append(ul);
    return wrap;
  }

  function reportBlock(r) {
    const out = [el(doc, 'h3', 'sitting__sub', t('boss.report')), el(doc, 'p', 'sitting__body', t('boss.k', { k: r.k, n: r.n }))];
    const p = r.delayed ? el(doc, 'p', 'sitting__body', t('boss.interval', { low: pct(r.low), high: pct(r.high), cover: pct(r.coverage) })) : el(doc, 'p', 'sitting__body', t('boss.today'));
    p.dataset.report = r.delayed ? 'interval' : 'today';
    out.push(p);
    if (r.sure?.n) out.push(el(doc, 'p', 'sitting__note', t('boss.sure', { right: r.sure.right, n: r.sure.n })));
    if (r.reasked) out.push(el(doc, 'p', 'sitting__note', t('boss.reasked', { n: r.reasked })));
    return out;
  }

  function resolved() {
    const r = s.resolved;
    const kids = heading(doc, t(`resolved.${r.outcome}`), t(`kind.${s.node.kind}`));
    kids[kids.length - 1].dataset.resolved = r.outcome;
    if (r.n) kids.push(el(doc, 'p', 'sitting__body', t('resolved.items', { right: r.right, n: r.n })));
    if (r.principle) kids.push(el(doc, 'p', 'sitting__note', t('resolved.principle', { name: entryName(r.principle.entry), claim: claimWords(r.principle.claim) })));
    if (r.card) { const p = el(doc, 'p', 'sitting__hint', t('resolved.repair', { wrong: r.card.wrong, when: cx.when(r.card.closesAfter) })); p.dataset.repair = r.card.id; kids.push(p); }
    for (const tool of r.tools) { const p = el(doc, 'p', 'sitting__hint', t('resolved.tool', { tool: t(`tool.${tool.id}`), use: t(`tool.use.${tool.id}`) })); p.dataset.tool = tool.id; kids.push(p); }
    if (r.outcome !== 'S') kids.push(el(doc, 'p', 'sitting__note', t('resolved.kept')));
    cx.els.sheet.replaceChildren(...kids);
  }

  /** What this run's log shows the learner produced right: the produced items answered right, by name. */
  function canNow() {
    const log = s.record.log;
    const names = new Set();
    for (const a of log) {
      if (a.type !== 'answer' || a.outcome !== 'right') continue;
      const node = cx.play.nodeById(a.node) ?? null;
      const k = log.filter((x) => x.type === 'answer' && x.node === a.node && log.indexOf(x) <= log.indexOf(a)).length - 1;
      const it = node?.items?.[k];
      if (it && ['cloze', 'edge', 'order', 'transfer', 'label'].includes(it.itemType)) names.add(entryName(it.entry));
    }
    return [...names].slice(0, 6);
  }

  function end() {
    const r = s.resolved;
    const kids = heading(doc, t('end.title'), t('kind.boss'));
    kids[kids.length - 1].dataset.resolved = r.outcome;
    kids.push(...reportBlock(r.report));
    const now = canNow();
    kids.push(el(doc, 'h3', 'sitting__sub', t('end.can')));
    const ul = el(doc, 'ul', 'sitting__list');
    ul.dataset.can = '';
    for (const n of now) ul.append(el(doc, 'li', 'sitting__note', n));
    if (!now.length) ul.append(el(doc, 'li', 'sitting__note', t('end.can.none')));
    kids.push(ul);
    const fixed = mine().filter((j) => j.kind === 'repaired').slice(-3);
    if (fixed.length) {
      kids.push(el(doc, 'h3', 'sitting__sub', t('end.fixed')));
      const fl = el(doc, 'ul', 'sitting__list');
      for (const j of fixed) { const li = el(doc, 'li', 'sitting__note'); li.append(el(doc, 's', '', j.struck), ` → ${j.right}`); fl.append(li); }
      kids.push(fl);
    }
    // One question to come back to, chosen by the learner among the items this test did not get right.
    const missed = s.node.items.filter((_, i) => r.results[i]?.outcome !== 'right').map((it) => it.entry).filter((e, i, a) => a.indexOf(e) === i).slice(0, 4);
    if (missed.length) {
      kids.push(el(doc, 'h3', 'sitting__sub', t('end.question')));
      const nav = el(doc, 'div', 'sitting__links');
      for (const e of missed) {
        const b = el(doc, 'button', 'tool', entryName(e));
        b.type = 'button'; b.dataset.question = e; b.setAttribute('aria-pressed', String(s.chosen === e));
        b.addEventListener('click', () => cx.play.chooseQuestion(e));
        nav.append(b);
      }
      kids.push(nav);
    }
    const open = openRepairs(s.campaign).filter((c) => cx.byEntry.has(c.entry));
    if (open.length) kids.push(el(doc, 'p', 'sitting__hint', t('end.repair', { name: entryName(open[0].entry), when: cx.when(open[0].closesAfter) })));
    kids.push(el(doc, 'p', 'sitting__note', t('boss.again')));
    const end = el(doc, 'section', 'run-end');
    end.dataset.end = '';
    end.append(...kids.splice(0));
    cx.els.sheet.replaceChildren(end);
  }

  return Object.freeze({ journalBlock, resolved, end });
}
