// The chapter's argument cut into stages (note 32 4.1 step 3): the reasoning nodes in their order, each
// question cut into one or two contiguous stages, three to five in all. A catalogue entry stands in the stage
// of the first reasoning node that states its claim (a relation: where both its ends have been stated).

const list = (v) => (Array.isArray(v) ? v : []);
export const MIN_STAGES = 3;
export const MAX_STAGES = 5;
const SPLIT_FROM = 6;   // a question with at least this many reasoning nodes is cut in two

/** Where an entry first has a place in the reasoning graph: a node index, or -1. */
export function positionOf(lesson, entry) {
  const nodes = list(lesson.reason?.nodes);
  const ofClaim = (id) => {
    const own = nodes.findIndex((n) => n.claim === id);
    if (own >= 0) return own;
    // A claim no node states may be named by a node's act (a prediction about it): that node is its place.
    return nodes.findIndex((n) => n.act && JSON.stringify(n.act).includes(`"${id}"`));
  };
  const t = entry.target;
  if (t.kind === 'node') return nodes.findIndex((n) => n.id === t.id);
  if (t.kind === 'claim') return ofClaim(t.id);
  const r = list(lesson.know?.relations).find((x) => x.id === t.id);
  if (!r) return -1;
  // An end that no node states (a misconception, a claim named only in the knowledge graph) does not hold
  // the relation back: it stands where its stated end is.
  return Math.max(ofClaim(r.from), ofClaim(r.to));
}

/** The node ranges of the stages: [{ question, from, to }] with `to` exclusive. */
function rangesOf(nodes) {
  const byQuestion = [];
  nodes.forEach((n, i) => {
    const last = byQuestion[byQuestion.length - 1];
    if (last && last.question === n.question) last.to = i + 1;
    else byQuestion.push({ question: n.question, from: i, to: i + 1 });
  });
  let ranges = byQuestion.flatMap((q) => {
    const size = q.to - q.from;
    if (size < SPLIT_FROM) return [q];
    const mid = q.from + Math.ceil(size / 2);
    return [{ ...q, to: mid }, { ...q, from: mid }];
  });
  // Too many stages: the two smallest neighbours of one question are joined until it fits.
  while (ranges.length > MAX_STAGES) {
    let best = -1;
    for (let i = 0; i + 1 < ranges.length; i += 1) {
      if (ranges[i].question !== ranges[i + 1].question) continue;
      if (best < 0 || ranges[i].to - ranges[i].from + ranges[i + 1].to - ranges[i + 1].from < ranges[best].to - ranges[best].from + ranges[best + 1].to - ranges[best + 1].from) best = i;
    }
    if (best < 0) break;
    ranges = [...ranges.slice(0, best), { ...ranges[best], to: ranges[best + 1].to }, ...ranges.slice(best + 2)];
  }
  return ranges;
}

/**
 * @returns {{ stages: { index: number, question: string, from: number, to: number, entries: object[] }[], unplaced: object[] }}
 */
export function stagesOf(lesson, catalog) {
  const nodes = list(lesson.reason?.nodes);
  const ranges = rangesOf(nodes);
  if (ranges.length < MIN_STAGES) throw new RangeError(`a run needs ${MIN_STAGES} stages; ${lesson.id} gives ${ranges.length}`);
  const stages = ranges.map((r, index) => ({ index, question: r.question, from: r.from, to: r.to, entries: [] }));
  const unplaced = [];
  for (const entry of catalog) {
    const at = positionOf(lesson, entry);
    const stage = stages.find((s) => at >= s.from && at < s.to);
    if (stage) stage.entries.push(entry); else unplaced.push(entry);
  }
  return { stages, unplaced };
}
