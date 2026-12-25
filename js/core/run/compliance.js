// The master prompt's section 9 as a table (note 32 section 1, the rows of 9.x), each row with the named
// checks that decide it. tools/shots-run.mjs runs the checks and writes the table; a row is yes only when
// every one of its checks held, and a check that was not run is not a yes.

export const COMPLIANCE = Object.freeze([
  { id: '9.1a', text: 'a branching map of meaningful encounter types', checks: ['map.branches', 'map.kinds'] },
  { id: '9.1b', text: 'each node a real learning action that writes evidence', checks: ['play.every-node-writes'] },
  { id: '9.1c', text: 'route choices cannot bypass a prerequisite', checks: ['map.prerequisites'] },
  { id: '9.1d', text: 'important gates have two legitimate ways through', checks: ['gate.two-doors', 'play.gate-doors'] },
  { id: '9.1e', text: 'return to earlier areas with new understanding', checks: ['tools.sealed-needs-tool', 'play.sealed-refused'] },
  { id: '9.2a', text: 'run loop: objective, route, encounter, capability, synthesis, camp', checks: ['play.loop'] },
  { id: '9.2b', text: 'the number and order of encounters come from the knowledge structure', checks: ['map.stages-from-graph'] },
  { id: '9.3a', text: 'variation touches presentation and parameters, never facts or keys', checks: ['map.facts-fixed'] },
  { id: '9.3b', text: 'failure never erases; nine-field consequence ledger', checks: ['play.conseq-nine', 'play.nothing-lost'] },
  { id: '9.3c', text: 'failure names its principle and offers a recovery route', checks: ['play.repair-card', 'play.repair-closes-later'] },
  { id: '9.4a', text: 'unlocks are investigative tools on stated evidence', checks: ['tools.evidence-only'] },
  { id: '9.4b', text: 'no tool makes an item easier; no grinding', checks: ['play.items-as-made'] },
  { id: '9.5a', text: 'run state, discoveries and campaign kept apart', checks: ['records.apart'] },
  { id: '9.5b', text: 'resume at the exact place; failed runs keep progress', checks: ['play.resume-exact'] },
  { id: '9.6a', text: 'rewards are discoveries, repairs and explanations, not points', checks: ['play.journal-entries', 'dom.no-points'] },
  { id: '9.6b', text: 'no cliffhangers: each branch closes', checks: ['play.boss-honest', 'play.end-screen'] },
  { id: '9.6c', text: 'no time pressure in practice; no streaks or loss framing', checks: ['dom.no-timer', 'dom.no-points'] },
].map((r) => Object.freeze({ ...r, checks: Object.freeze(r.checks) })));

/** The table with each row's verdict from the checks that ran: `{ [check]: boolean }`. */
export const complianceOf = (facts) => COMPLIANCE.map((r) => ({ id: r.id, text: r.text, checks: r.checks, yes: r.checks.every((c) => facts[c] === true) }));
