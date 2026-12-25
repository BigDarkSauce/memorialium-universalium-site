/**
 * What the margin panels say, derived as plain data. Pure: no DOM.
 *
 *   epistemicCard  the author's honesty fields plus what the engine reads off the model itself:
 *                  entities, variables with units, ranges and value sources, the checker's facts
 *   sourceLanes    every claim sorted into three lanes that never mix: the document (exact page or
 *                  slide and the quoted passage, re-verified against the block), outside records
 *                  (kind and retrieved date), and the lesson author's own synthesis
 *   ledgerView     the learner's predictions with calibration, reveals, skipped gates, branches
 */
import { quoteIn } from '../../core/ir/anchor.js';
import { calibration, branchesOf, linksOf, unitSummaries, transferAccuracy } from '../../core/store/ledger-views.js';
import { parse, evaluate } from '../../core/util/expr.js';
import { variablesOf, variableNamer } from './gate.js';
import { stringsFor } from './strings.js';

/** The three gists are said in the room's language (the document's); English where no table is given. */
const EN = stringsFor('en');

const list = (v) => (Array.isArray(v) ? v : []);
const VERDICT_WORDS = Object.freeze({ holds: 'holds', violated: 'violated', bounded: 'holds within the bound tried', vacuous: 'vacuous (nothing to test it on)' });
const SOURCE_WORDS = Object.freeze({ document: 'from the document', outside: 'from outside the document', illustrative: 'illustrative, chosen for the picture' });

function rangeText(v) {
  if (v.type === 'enum') return list(v.values).map(String).join(' | ');
  if (typeof v.min === 'number' && typeof v.max === 'number') return `${v.min} – ${v.max}${v.type === 'int' ? ' (whole)' : ''}`;
  return '';
}

function entitiesOf(inst) {
  const groups = new Map(list(inst.groups).map((g) => [g.id, g]));
  const fromNodes = list(inst.nodes).map((n) => ({ id: n.id, label: n.label, kind: n.kind ?? (inst.kind === 'analogy' ? `side ${n.side}` : ''), group: groups.get(n.group)?.title ?? '', tone: groups.get(n.group)?.tone ?? null }));
  const fromParts = list(inst.parts).map((p) => ({ id: p.id, label: p.name, kind: p.role, group: '', tone: null }));
  const fromFns = list(inst.fns).map((f) => ({ id: f.id, label: f.label, kind: 'function', group: '', tone: null }));
  return [...fromNodes, ...fromParts, ...fromFns];
}

/** Checks that hold in every sound model of the kind and say nothing about this lesson; shown folded when they hold. */
const ROUTINE = /^(reach|fires|fed):/;
const PLOT_SAMPLES = 97;

/** The words a learner reads for one id of a counterexample: the event of a transition, or the two ends of a relation. */
function traceWords(inst) {
  const labels = new Map(list(inst.nodes).map((n) => [n.id, n.label]));
  const edges = new Map(list(inst.edges).map((e) => [e.id, e]));
  return (id) => {
    const e = edges.get(id);
    if (!e) return labels.get(id) ?? String(id);
    return e.label || `${labels.get(e.from) ?? e.from} → ${labels.get(e.to) ?? e.to}`;
  };
}

/** Replace quoted ids in a checker sentence by the labels the learner sees on the plate. */
function withLabels(text, inst) {
  const labels = new Map(list(inst.nodes).filter((n) => typeof n.label === 'string' && n.label).map((n) => [n.id, n.label]));
  if (labels.size === 0) return String(text ?? '');
  return String(text ?? '').replace(/"([^"]+)"/g, (whole, id) => (labels.has(id) ? `“${labels.get(id)}”` : whole));
}

/**
 * The lowest and highest value of each function of a plot over the x range, at the starting
 * parameters and with each parameter at each end of its declared range (the settings the checker
 * samples). Null where an expression cannot be evaluated: the checker reports that itself.
 * @param {object} inst a plot
 * @returns {Record<string, [number, number]|null>}
 */
export function plotSpans(inst) {
  const out = {};
  const axis = inst?.x;
  if (!axis || typeof axis.min !== 'number' || typeof axis.max !== 'number') return out;
  const defs = variablesOf(inst);
  const init = Object.fromEntries(defs.map((v) => [v.name, v.init]));
  const settings = [init];
  for (const v of defs) for (const val of v.type === 'enum' ? list(v.values) : [v.min, v.max]) if (val !== undefined && val !== v.init) settings.push({ ...init, [v.name]: val });
  for (const f of list(inst.fns)) {
    let lo = Infinity;
    let hi = -Infinity;
    try {
      const ast = parse(f.expr);
      for (const env of settings) {
        for (let s = 0; s < PLOT_SAMPLES; s += 1) {
          const y = evaluate(ast, { ...env, [axis.var]: s === PLOT_SAMPLES - 1 ? axis.max : axis.min + ((axis.max - axis.min) * s) / (PLOT_SAMPLES - 1) });
          if (typeof y !== 'number' || !Number.isFinite(y)) throw new RangeError('not finite');
          if (y < lo) lo = y;
          if (y > hi) hi = y;
        }
      }
      out[f.id] = [lo, hi];
    } catch { out[f.id] = null; }
  }
  return out;
}

const tidy = (n) => String(Number(n.toPrecision(4)));

/**
 * The checker's facts as the card shows them: the lesson's own properties first and in the
 * author's words, the structural checks after them, and the routine ones (every state can be
 * reached, every transition can fire) counted apart so they do not bury the rest.
 */
function factsOf(inst, report) {
  const word = traceWords(inst);
  const spans = inst.kind === 'plot' ? plotSpans(inst) : {};
  const view = (f) => {
    let detail = withLabels(f.detail ?? '', inst);
    // the checker states the span at the starting values only; the card declares whole parameter ranges, so say both
    const span = f.id?.startsWith('finite:') ? spans[f.id.slice(7)] : null;
    const at = /values run from (\S+) to (\S+)$/.exec(detail);
    if (span && at && (tidy(span[0]) !== at[1] || tidy(span[1]) !== at[2])) {
      detail = `${detail.slice(0, at.index)}values run from ${tidy(span[0])} to ${tidy(span[1])} across the declared parameter ranges (from ${at[1]} to ${at[2]} at the starting values)`;
    }
    const says = typeof f.says === 'string' && f.says.trim() ? f.says.trim() : '';
    return {
      id: f.id, claim: says || withLabels(f.claim, inst), formal: says ? String(f.claim ?? '') : '', authored: Boolean(says), verdict: f.verdict,
      verdictWords: VERDICT_WORDS[f.verdict] ?? f.verdict, detail, trace: list(f.trace).map(word),
    };
  };
  const all = list(report?.facts).map(view);
  const routine = all.filter((f) => ROUTINE.test(f.id) && f.verdict === 'holds');
  const shown = all.filter((f) => !routine.includes(f));
  return { facts: [...shown.filter((f) => f.authored), ...shown.filter((f) => !f.authored)], routine };
}

/**
 * @param {object} instrument
 * @param {{ ok: boolean, facts: object[], stats: object, faults: object[] }|null} report from check()
 * @returns {{ title: string, kind: string, author: Array<{ name: string, items: string[] }>, behaviour: string,
 *   entities: Array<{ id: string, label: string, kind: string, group: string, tone: string|null }>,
 *   relations: number, variables: Array<{ name: string, range: string, unit: string, init: string, source: string, sourceKey: string, claim: string|null }>,
 *   facts: Array<{ id: string, claim: string, formal: string, authored: boolean, verdict: string, verdictWords: string, detail: string, trace: string[] }>,
 *   routine: Array<object> (facts of the same shape that hold in every sound model: shown folded),
 *   stats: Array<{ name: string, value: string }>, faults: string[], check: object|null, depth: string|null }}
 */
export function epistemicCard(instrument, report) {
  const e = instrument?.epistemic ?? {};
  const variables = variablesOf(instrument).map((v) => ({
    name: v.name, label: v.label, range: rangeText(v), unit: v.unit, init: String(v.init),
    sourceKey: v.source ?? 'illustrative', source: SOURCE_WORDS[v.source] ?? 'not stated; treat as illustrative', claim: v.claim,
  }));
  if (instrument?.kind === 'plot' && instrument.x) variables.unshift({ name: instrument.x.var, label: typeof instrument.x.label === 'string' && instrument.x.label.trim() ? instrument.x.label.trim() : variableNamer(instrument)(instrument.x.var), range: `${instrument.x.min} – ${instrument.x.max}`, unit: instrument.x.unit ?? '', init: String(instrument.x.min), sourceKey: 'axis', source: 'the horizontal axis', claim: null });
  const stats = Object.entries(report?.stats ?? {}).filter(([, v]) => ['number', 'boolean', 'string'].includes(typeof v)).map(([name, value]) => ({ name: name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase(), value: String(value) }));
  return {
    title: instrument?.title ?? '', kind: instrument?.kind ?? '',
    author: [
      { name: 'Represents', items: [e.represents].filter(Boolean) },
      { name: 'Answers', items: [e.question].filter(Boolean) },
      { name: 'Assumes', items: list(e.assumptions) },
      { name: 'Leaves out', items: list(e.simplifications) },
      { name: 'Can show', items: list(e.establishes) },
      { name: 'Cannot show', items: list(e.cannot) },
    ],
    behaviour: e.behaviour ?? '',
    entities: entitiesOf(instrument ?? {}),
    relations: list(instrument?.edges).length + list(instrument?.ops).length,
    variables,
    ...factsOf(instrument ?? {}, report),
    stats,
    faults: list(report?.faults).map((f) => f.message),
    check: e.check ?? null,
    depth: instrument?.depth?.meaning ?? null,
  };
}

/** A one-line gist of the card for the folded margin. */
export function epistemicGist(instrument, t = EN) {
  const e = instrument?.epistemic ?? {};
  return [list(e.simplifications)[0], list(e.cannot)[0] ? t('gist.cannot', list(e.cannot)[0]) : ''].filter(Boolean).join('; ');
}

function recordView(id, rec) {
  const r = rec && typeof rec === 'object' ? rec : {};
  const url = typeof r.url === 'string' && /^https?:\/\//i.test(r.url) ? r.url : null;
  const retrieved = r.retrieved ?? r.retrievedAt ?? r.fetched ?? r.fetchedAt ?? r.accessed ?? null;
  return {
    id, known: rec !== undefined && rec !== null,
    kind: String(r.kind ?? r.type ?? r.adapter ?? 'record'),
    title: String(r.title ?? r.label ?? r.name ?? id),
    by: [r.authors, r.author, r.publisher, r.venue].flat().filter((x) => typeof x === 'string' && x).slice(0, 3).join(', '),
    via: typeof r.source === 'string' ? r.source : '',
    // a record that came inside a course file was never fetched or checked on this device: what it says of itself is a claim
    unverified: r.imported === true,
    retracted: r.checks?.retracted === true,
    year: r.year ?? r.date ?? null,
    retrieved: typeof retrieved === 'number' ? new Date(retrieved).toISOString().slice(0, 10) : typeof retrieved === 'string' ? retrieved.slice(0, 10) : null,
    excerpt: typeof r.excerpt === 'string' ? r.excerpt : typeof r.summary === 'string' ? r.summary : typeof r.snippet === 'string' ? r.snippet : '',
    url,
    agreement: typeof r.agreement === 'string' ? r.agreement : typeof r.status === 'string' ? r.status : '',
  };
}

/**
 * Sort the lesson's claims into the three lanes.
 * @param {object} lesson
 * @param {{ source?: { blocks: object[], unit?: string, name?: string }, ext?: Record<string, object>, stepClaims?: string[], lookups?: string[] }} [ctx]
 *   lookups: ids of ext records fetched for this lesson on the learner's request
 * @returns {{ unitWord: string, name: string, lookedUp: ReturnType<typeof recordView>[],
 *   document: Array<{ id: string, text: string, loc: number|null, block: number, quote: string, verified: boolean, blockKind: string, here: boolean }>,
 *   outside: Array<{ id: string, text: string, here: boolean, records: ReturnType<typeof recordView>[] }>,
 *   author: Array<{ id: string, text: string, here: boolean }> }}
 */
export function sourceLanes(lesson, ctx = {}) {
  const here = new Set(ctx.stepClaims ?? []);
  const blocks = list(ctx.source?.blocks);
  const cited = new Set(list(lesson?.claims).flatMap((c) => list(c.ext)));
  const lanes = {
    unitWord: ctx.source?.unit === 'slide' ? 'slide' : 'page', name: ctx.source?.name ?? 'the document', document: [], outside: [], author: [],
    // records looked up for this lesson that no claim cites: shown in the outside lane, under their own heading
    lookedUp: list(ctx.lookups).filter((id) => !cited.has(id) && ctx.ext?.[id]).map((id) => recordView(id, ctx.ext[id])),
  };
  for (const claim of list(lesson?.claims)) {
    if (claim.basis === 'document') {
      const block = blocks[claim.anchor?.block];
      const loc = Number.isFinite(claim.anchor?.loc) ? claim.anchor.loc : block?.loc ?? null;
      lanes.document.push({
        id: claim.id, text: claim.text, loc, block: claim.anchor?.block ?? -1, quote: claim.anchor?.quote ?? '',
        verified: Boolean(block) && quoteIn(block.text, claim.anchor?.quote ?? ''), blockKind: block?.kind ?? '', here: here.has(claim.id),
      });
    } else if (claim.basis === 'outside') {
      lanes.outside.push({ id: claim.id, text: claim.text, here: here.has(claim.id), records: list(claim.ext).map((id) => recordView(id, ctx.ext?.[id])) });
    } else {
      lanes.author.push({ id: claim.id, text: claim.text, here: here.has(claim.id) });
    }
  }
  return lanes;
}

/** A one-line gist of the sources for the folded margin. */
export function sourcesGist(lanes, t = EN) {
  const first = lanes.document.find((c) => c.here) ?? lanes.document[0];
  if (first) return `${lanes.unitWord === 'slide' ? t('unit.sl') : t('unit.p')} ${first.loc ?? '?'}: ${first.quote}`;
  if (lanes.outside.length) return t('gist.outside', lanes.outside.length);
  if (lanes.lookedUp?.length) return t('gist.lookedUp', lanes.lookedUp.length);
  return lanes.author.length ? t('gist.author') : t('gist.noClaims');
}

const CONFIDENCE_WORDS = Object.freeze({ guess: 'a guess', 'fairly-sure': 'fairly sure', certain: 'certain' });

/**
 * The ledger of one unit, ready to print.
 * @param {{ events: object[] }} ledger the whole course ledger
 * @param {string} unit
 * @param {object} lesson
 * @returns {{ state: string, predictions: Array<{ n: number, step: string, title: string, choice: string, confidence: string, outcome: string }>,
 *   calibration: Array<{ confidence: string, predictions: number, hits: number, rate: number|null }>, calibrationNote: string,
 *   reveals: Array<{ n: number, step: string, title: string, kind: string }>, skipped: Array<{ n: number, title: string, gate: string }>,
 *   checks: Array<{ n: number, title: string, ask: string, result: string }>, branches: ReturnType<typeof branchesOf>,
 *   links: ReturnType<typeof linksOf>, transfer: ReturnType<typeof transferAccuracy>, confidentMisses: number, events: number }}
 */
export function ledgerView(ledger, unit, lesson) {
  const book = ledger ?? { events: [] };
  const steps = new Map(list(lesson?.steps).map((s) => [s.id, s]));
  const title = (id) => steps.get(id)?.title ?? id;
  const mine = book.events.filter((e) => e.unit === unit);
  const summary = unitSummaries({ events: mine }, [unit]).get(unit);
  const rows = calibration(book);
  const predictions = mine.filter((e) => e.kind === 'prediction').map((e) => ({
    n: e.n, step: e.step, title: title(e.step), choice: steps.get(e.step)?.ask?.options?.[e.choice]?.text ?? `option ${e.choice + 1}`,
    confidence: CONFIDENCE_WORDS[e.confidence] ?? e.confidence, outcome: e.outcome === 'hit' ? 'right' : e.outcome === 'miss' ? 'wrong' : 'not yet revealed',
  }));
  return {
    state: summary.state, predictions,
    calibration: rows.map((r) => ({ confidence: CONFIDENCE_WORDS[r.confidence] ?? r.confidence, predictions: r.predictions, hits: r.hits, rate: r.rate })),
    calibrationNote: calibrationNote(rows),
    reveals: mine.filter((e) => e.kind === 'reveal').map((e) => ({ n: e.n, step: e.step, title: title(e.step), kind: e.reveal })),
    skipped: mine.filter((e) => e.kind === 'skip').map((e) => ({ n: e.n, title: title(e.step), gate: e.gate })),
    checks: mine.filter((e) => e.kind === 'check').map((e) => ({ n: e.n, title: title(e.step), ask: e.ask, result: e.ask === 'explain' ? 'written' : e.correct ? 'right' : 'wrong' })),
    branches: branchesOf(book, { unit }), links: linksOf(book, { unit }), transfer: transferAccuracy({ events: mine }),
    confidentMisses: summary.confidentMisses, events: mine.length,
  };
}

/** What the calibration table says in a sentence. Honest about small numbers. */
export function calibrationNote(rows) {
  const total = rows.reduce((n, r) => n + r.predictions, 0);
  if (total === 0) return 'No prediction has been revealed yet, so there is nothing to calibrate.';
  if (total < 5) return `Only ${total} prediction${total === 1 ? ' has' : 's have'} been revealed across this course: too few to say how well your confidence tracks the truth.`;
  const certain = rows.find((r) => r.confidence === 'certain');
  const guess = rows.find((r) => r.confidence === 'guess');
  if (certain && certain.predictions >= 3 && certain.rate < 0.7) return `When certain you were right ${Math.round(certain.rate * 100)}% of the time: more sure than the record supports.`;
  if (guess && guess.predictions >= 3 && guess.rate > 0.8) return `Your guesses were right ${Math.round(guess.rate * 100)}% of the time: you know more than you claim.`;
  return 'Your confidence and your record roughly agree.';
}

/** A one-line gist of the ledger for the folded margin. */
export function ledgerGist(view, t = EN) {
  if (view.events === 0) return t('gist.nothing');
  const parts = [t('gist.predictions', view.predictions.length)];
  if (view.confidentMisses) parts.push(t('gist.certainWrong', view.confidentMisses));
  if (view.skipped.length) parts.push(t('gist.skipped', view.skipped.length));
  if (view.branches.length) parts.push(t('gist.branches', view.branches.length));
  return parts.join(', ');
}
