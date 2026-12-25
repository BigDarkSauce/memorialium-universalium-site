// Tools: intellectual equipment (master prompt 9.4, note 32 4.4). Each unlocks on stated evidence in the
// campaign record (resolved encounters with their outcome) and opens sealed nodes of its kind; none makes an
// item easier, adds time or shows a key. Time spent and clicks unlock nothing. Pure.

/** The tool that opens a sealed node of an approach. */
export const TOOL_OF_OP = Object.freeze({
  inspect: 'inspector', predict: 'counterfactual', trace: 'tracer', build: 'scale', transfer: 'boundary',
});

/** The encounters that score answers: orient, camp and a node with no item are never evidence. */
export const SCORED_KINDS = Object.freeze(['inspect', 'predict', 'trace', 'build', 'transfer', 'repair']);
const evidence = (x) => SCORED_KINDS.includes(x.kind) && (x.items ?? 0) >= 1;
const won = (resolved, kind) => resolved.filter((r) => r.kind === kind && r.outcome === 'S' && evidence(r));

// Unlock predicates (note 32 4.4, adapted to the encounters this run has: there is no weigh-evidence or
// boundary-test encounter yet, so the comparator and the boundary tester rest on what is honestly nearest).
export const TOOLS = Object.freeze([
  { id: 'inspector', unlock: (r) => won(r, 'inspect').length >= 1, evidence: 'an inspect answered right' },
  { id: 'tracer', unlock: (r) => new Set(won(r, 'trace').map((x) => x.node)).size >= 2, evidence: 'two traced stages, both S' },
  { id: 'counterfactual', unlock: (r) => won(r, 'predict').length >= 1 && won(r, 'repair').length >= 1, evidence: 'an S prediction and an S repair' },
  { id: 'boundary', unlock: (r) => won(r, 'transfer').length >= 1, evidence: 'an S transfer to values not seen' },
  { id: 'scale', unlock: (r) => won(r, 'build').length >= 1, evidence: 'an S build of the stage\'s order' },
  { id: 'comparator', unlock: (r) => new Set(r.filter((x) => x.outcome === 'S' && evidence(x)).map((x) => x.lesson)).size >= 2, evidence: 'S encounters in two chapters' },
].map((t) => Object.freeze(t)));

/** The tools a campaign record holds. */
export const toolsHeld = (campaign) => TOOLS.filter((t) => t.unlock(campaign.resolved)).map((t) => t.id);

/** The map's sealed nodes, each open when its tool is held. The map and its items are not touched. */
export const sealedOf = (run, held) => run.sealed.map((n) => Object.freeze({ ...n, open: held.includes(n.tool) }));
