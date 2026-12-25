// The end of an encounter on the run page: the core says S, P or F; each failed item writes its consequence
// (nine fields) in the run record; the first opens a repair card; a right prediction is a discovery; the
// closed-book test writes its report (honest about the day it was taken); a gate's door is judged; tools
// earned by this encounter are said. Then onwards: through a passed door, back to a missed gate, or the map.
import {
  campaignAfter, journalAfter, toolsHeld, TOOLS, repairOf, consequenceOf, readinessReport, stepGate, isProductionItem,
} from '../../core/run/index.js';
import { askOf, principleOf } from './logic.js';

export function createResolve(cx, base) {
  const { s, store, clock } = cx;
  const { log, save, write, presented } = base;

  function consequences(node, results) {
    results.forEach((r, i) => {
      if (r.outcome === 'right' || node.kind === 'orient') return;
      const entry = cx.byEntry.get(node.items[i].entry);
      const c = consequenceOf({ node, index: i, result: r, right: cx.answerWordsOf(node.items[i]), claim: principleOf(s.lesson.lesson, entry), stageOf: s.record.run.stages[node.stage ?? 0]?.question ?? '' });
      log({ type: 'conseq', node: node.id, conseq: c });
      if (!s.resolved.principle) s.resolved.principle = { claim: c.fields.principle, entry: entry.id };
    });
  }

  function bossReport(node, results, at) {
    const targets = node.items.map((it) => { const e = cx.byEntry.get(it.entry); return { ...e.target, lesson: e.lesson }; });
    const sure = results.filter((r) => r.confidence === 3);
    const report = {
      lesson: s.lesson.id, run: s.record.run.id, at, ...readinessReport({ results, targets, events: store.events(), at }),
      sure: { n: sure.length, right: sure.filter((r) => r.outcome === 'right').length }, reasked: node.items.filter((it) => it.reasked).length,
    };
    s.campaign = campaignAfter(s.campaign, { type: 'boss', report });
    s.journal = journalAfter(s.journal, { type: 'boss', report, at });
    s.resolved.report = report;
    write(results.flatMap((r, i) => presented(askOf(node.items[i], cx.byEntry))));
  }

  function resolve() {
    const node = s.node;
    const { outcome, results } = s.enc;
    const at = clock.now();
    log({ type: 'resolve', node: node.id, outcome });
    const heldBefore = toolsHeld(s.campaign);
    s.resolved = { outcome, right: results.filter((r) => r.outcome === 'right').length, n: results.length, card: null, principle: null, tools: [], report: null, results };
    if (!node.door) s.campaign = campaignAfter(s.campaign, { type: 'resolved', kind: node.kind, outcome, lesson: s.lesson.id, node: node.id, at, items: results.length });
    consequences(node, results);
    const card = node.kind === 'boss' || node.kind === 'orient' ? null : repairOf(node, outcome, results);
    if (card) { s.campaign = campaignAfter(s.campaign, { type: 'repair', card, at }); s.journal = journalAfter(s.journal, { type: 'repair', card, at }); s.resolved.card = card; }
    if (node.kind === 'predict') results.forEach((r, i) => { if (r.outcome === 'right' && !s.journal.entries.some((j) => j.kind === 'discovery' && j.entry === node.items[i].entry)) s.journal = journalAfter(s.journal, { type: 'discovery', entry: node.items[i].entry, at }); });
    if (node.kind === 'boss') bossReport(node, results, at);
    s.resolved.tools = toolsHeld(s.campaign).filter((id) => !heldBefore.includes(id)).map((id) => TOOLS.find((x) => x.id === id));
    if (node.door) {
      const judged = results.map((r, i) => ({ outcome: r.outcome, production: isProductionItem(node.items[i].itemType) }));
      s.gate = stepGate(s.gate, node.door === 'prove' ? { type: 'proved', results: judged } : { type: 'detoured' });
      if (s.gate.open) log({ type: 'gate-open', node: s.host.id });
    }
    save();
    s.phase = node.kind === 'boss' ? 'end' : 'resolved';
    cx.draw();
    cx.focusGo();
  }

  /** After a resolved encounter: a door passed leads into its node; a failed prove-out back to the gate; else the map. */
  function onwards() {
    if (s.node.door) {
      const host = s.host;
      if (s.gate.open) { s.node = host.kind === 'camp' ? cx.play.campDef(host) : host; s.phase = 'brief'; } else { s.node = host; s.phase = 'gate'; }
      cx.draw();
      return;
    }
    s.node = null; s.enc = null; s.phase = 'map';
    cx.draw();
    cx.focusOn('[data-status="next"]');
  }

  return Object.freeze({ resolve, onwards });
}
