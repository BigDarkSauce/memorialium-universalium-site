/**
 * The margin of a lesson room, folded by default: three marginal notes that unfold into panels.
 *
 *   What this shows  the epistemic card: the author's honesty fields, then what the engine reads
 *                    off the model itself (entities, variables with units, ranges and value
 *                    sources) and the checker's facts
 *   Sources          three lanes that never mix: the document (exact page or slide, the quoted
 *                    passage, re-verified), outside records (kind badge, retrieved date), and the
 *                    lesson author's own synthesis, marked as such
 *   Ledger           predictions with calibration, reveals, skipped gates, branches
 */
import { h, button, fill, messageOf } from './dom.js';
import { epistemicCard, epistemicGist, sourceLanes, sourcesGist, ledgerView, ledgerGist } from './model/card.js';

/**
 * Clauses of a gist joined by a semicolon without the stop the first one ends with (platform r5, H: "...per cycle.; cannot show:
 * ..." in the margin; js/app/model/card.js epistemicGist joins a sentence and a clause with "; ").
 * @param {string} text @returns {string}
 */
export function joinClauses(text) {
  return String(text ?? '').replace(/\s*[.;:!?…]*;\s*/gu, '; ');
}
import { variableNamer } from './model/gate.js';
import { stringsFor } from './model/strings.js';
import { check } from '../core/check/index.js';

const PANELS = Object.freeze([['epistemic', 'What this shows'], ['sources', 'Sources'], ['ledger', 'Ledger']]);
const pct = (rate) => (rate === null ? '–' : `${Math.round(rate * 100)}%`);
const reports = new WeakMap();

function reportOf(instrument) {
  if (!reports.has(instrument)) { let r = null; try { r = check(instrument); } catch { r = null; } reports.set(instrument, r); }
  return reports.get(instrument);
}

function table(heads, rows, numeric = []) {
  return h('table.mu-table.mu-panel__table', null,
    h('thead', null, h('tr', null, heads.map((head, i) => h('th', { class: numeric.includes(i) ? 'mu-num' : undefined }, head)))),
    h('tbody', null, rows.map((cells) => h('tr', null, cells.map((cell, i) => h('td', { class: numeric.includes(i) ? 'mu-num' : undefined }, cell))))));
}

function selfCheck(ask) {
  if (!ask) return null;
  const out = h('p.mu-caption', { 'aria-live': 'polite' });
  const list = h('div.mu-options', null, ask.options.map((option, i) => {
    const row = h('label.mu-option', null, h('input', { type: 'radio', name: 'mu-selfcheck', value: i }), h('span.mu-option__text', null, option.text));
    row.addEventListener('change', () => {
      list.querySelectorAll('.mu-option').forEach((el, k) => { el.dataset.result = k === ask.answer ? 'correct' : k === i ? 'wrong' : ''; });
      out.textContent = `${i === ask.answer ? 'Yes. ' : 'No. '}${option.why}`;
    });
    return row;
  }));
  return h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } }, h('h4', null, 'Check that you read the figure rightly'), h('p', null, ask.prompt), list, out);
}

/** One fact of the checker: verdict, the claim in words, the formal property when the claim is the author's sentence, and the way there as events. */
function factItem(f) {
  return h('li', { dataset: { verdict: f.verdict, fact: f.id, authored: f.authored ? '1' : '0' } }, h('span.mu-facts__verdict', null, f.verdictWords), ' ', h('span', null, f.claim),
    f.formal ? h('span.mu-value.mu-facts__formal', null, f.formal) : null,
    f.detail ? h('span.mu-caption', null, ` ${f.detail}`) : null,
    f.trace.length ? h('span.mu-facts__trace', null, h('span.mu-label', null, 'By way of: '), f.trace.join(' → ')) : null);
}

function epistemicPanel(instrument) {
  const card = epistemicCard(instrument, reportOf(instrument));
  return [
    h('h3', null, card.title),
    h('p.mu-label', null, `${card.kind} · ${card.behaviour}${card.depth ? ` · depth means: ${card.depth}` : ''}`),
    h('section.mu-card.mu-card--lane', { dataset: { lane: 'author' } }, h('h4', null, 'Stated by the lesson author'),
      h('dl', null, card.author.filter((row) => row.items.length).map((row) => [h('dt', null, row.name), h('dd', null, row.items.length === 1 ? row.items[0] : h('ul.mu-panel__list', null, row.items.map((x) => h('li', null, x))))]))),
    h('section.mu-card.mu-card--lane', { dataset: { lane: 'engine' } }, h('h4', null, 'Read off the model by the engine'),
      h('p.mu-caption', null, `${card.entities.length} entit${card.entities.length === 1 ? 'y' : 'ies'}, ${card.relations} relation${card.relations === 1 ? '' : 's'}, ${card.variables.length} variable${card.variables.length === 1 ? '' : 's'}.`),
      card.entities.length ? table(['Entity', 'Kind', 'Group'], card.entities.map((e) => [e.label, e.kind, e.group || '–'])) : null,
      card.variables.length ? table(['Variable', 'Range', 'Unit', 'Starts at', 'Value comes'], card.variables.map((v) => [h('span', { title: v.name, dataset: { var: v.name } }, v.label), v.range, v.unit || '–', v.init, h('span.mu-prov', { dataset: { basis: v.sourceKey === 'document' ? 'document' : v.sourceKey === 'outside' ? 'outside' : 'author' } }, v.source)])) : null),
    h('section.mu-card.mu-card--lane', { dataset: { lane: 'checker' } }, h('h4', null, 'Computed by the checker'),
      card.facts.length
        ? h('ul.mu-facts', null, card.facts.map(factItem))
        : h('p.mu-caption', null, card.routine.length ? 'Only the routine checks apply to this instrument; they are below.' : 'The checker has no separate facts for this instrument.'),
      card.routine.length || card.stats.length ? h('details.mu-facts__more', { dataset: { role: 'routine' } },
        h('summary', null, [card.routine.length ? `${card.routine.length} routine check${card.routine.length === 1 ? '' : 's'}, all holding` : '', card.stats.length ? 'the checker’s working figures' : ''].filter(Boolean).join(', and ')),
        card.routine.length ? h('ul.mu-facts', null, card.routine.map(factItem)) : null,
        card.stats.length ? h('p.mu-label', null, card.stats.map((st) => `${st.name}: ${st.value}`).join(' · ')) : null) : null,
      card.faults.map((f) => h('p.mu-notice', { dataset: { kind: 'fault' } }, f))),
    selfCheck(card.check),
  ];
}

function recordItem(r) {
  return h('li.mu-record', { dataset: { known: r.known ? '1' : '0', record: r.id, verified: r.unverified ? '0' : '1' } },
    h('span.mu-chip', { dataset: { tone: 'd', role: 'kind' } }, r.kind), ' ',
    r.unverified ? [h('span.mu-chip.mu-record__unverified', { dataset: { tone: 'accent', role: 'unverified' }, title: 'This record came inside a course file. It was not fetched from its catalogue or checked on this device.' }, 'unverified'), ' '] : null,
    r.retracted ? [h('span.mu-chip', { dataset: { tone: 'accent' } }, 'retracted'), ' '] : null,
    r.url ? h('a', { href: r.url, rel: 'noopener noreferrer', target: '_blank' }, r.title) : h('span', null, r.title),
    r.by || r.year ? h('span.mu-caption', null, ` ${[r.by, r.year].filter(Boolean).join(', ')}`) : null,
    h('span.mu-label.mu-record__date', null, r.known ? ` ${r.via ? `via ${r.via}, ` : ''}${r.retrieved ? `retrieved ${r.retrieved}` : 'retrieval date not recorded'}` : ' record missing from this course'),
    r.unverified ? h('p.mu-record__warn', { dataset: { role: 'unverified-note' } }, 'Not verified: this record was imported with a course file, not fetched here. Its title, authors and date are what that file says. “Look these up” below fetches records afresh from the catalogues.') : null,
    r.excerpt ? h('p.mu-caption', null, r.excerpt) : null);
}

/** The learner's own switch for looking outside: it says what will be sent before anything is. */
function lookupControl(lookup) {
  if (!lookup || lookup.intents.length === 0) return null;
  return h('div.mu-stack.mu-lookup', { style: { '--mu-gap': 'var(--mu-space-2)' } },
    h('h4', null, 'Look outside the document'),
    h('p.mu-caption', null, `Pressing the button sends ${lookup.intents.length === 1 ? 'this search phrase' : `these ${lookup.intents.length} search phrases`} from your browser to public catalogues, and nothing else:`),
    h('ul.mu-panel__list', null, lookup.intents.map((i) => h('li', null, h('span.mu-chip', { dataset: { tone: 'd' } }, i.kind), ' ', h('span.mu-quote', null, i.query)))),
    h('div', null, button(lookup.busy ? 'Looking…' : 'Look these up', { icon: 'source', onClick: lookup.run, attrs: { disabled: lookup.busy, dataset: { act: 'lookup' } } })),
    lookup.note ? h('p.mu-caption', { role: 'status', dataset: { role: 'lookup-note' } }, lookup.note) : null);
}

function sourcesPanel(found, links, claims, on, lookup) {
  const first = (list) => [...list].sort((a, b) => Number(b.here) - Number(a.here));   // what this step states comes first in each lane
  const lanes = { ...found, document: first(found.document), outside: first(found.outside), author: first(found.author) };
  const here = (c) => (c.here ? h('span.mu-chip', { dataset: { tone: 'accent' } }, 'this step') : null);
  return [
    h('section.mu-lane', { dataset: { lane: 'document' } },
      h('h4', null, 'From the document'), h('p.mu-caption', null, lanes.name),
      lanes.document.length ? h('ul.mu-lane__list', null, lanes.document.map((c) => h('li', { dataset: { claim: c.id, verified: c.verified ? '1' : '0' } },
        h('p', null, h('span.mu-prov', { dataset: { basis: 'document' } }, `${lanes.unitWord} ${c.loc ?? '?'}`), ' ', here(c), ' ', c.text),
        h('blockquote', null, c.quote),
        h('p.mu-label', null, c.verified ? `Quote found word for word in block ${c.block} (${c.blockKind}).` : `Not verified: the quote was not found in block ${c.block}.`))))
        : h('p.mu-caption', null, 'No claim of this lesson is anchored in the document.')),
    h('section.mu-lane.mu-lane--outside', { dataset: { lane: 'outside' } },
      h('h4', null, 'From outside the document'), h('p.mu-caption', null, 'Records fetched by an adapter. They are not part of the document you gave.'),
      lanes.outside.length ? h('ul.mu-lane__list', null, lanes.outside.map((c) => h('li', { dataset: { claim: c.id } },
        h('p', null, h('span.mu-prov', { dataset: { basis: 'outside' } }, 'outside'), ' ', here(c), ' ', c.text),
        h('ul.mu-records', null, c.records.map(recordItem)))))
        : h('p.mu-caption', null, 'Nothing in this lesson rests on an outside record.'),
      lanes.lookedUp.length ? [h('h4', null, 'Looked up for this lesson'), h('p.mu-caption', null, 'Found by the lesson’s search phrases. No claim of the lesson cites them; read them as further reading, not as support.'),
        h('ul.mu-records', null, lanes.lookedUp.map(recordItem))] : null,
      lookupControl(lookup)),
    h('section.mu-lane.mu-lane--author', { dataset: { lane: 'author' } },
      h('h4', null, 'The lesson author’s own synthesis'), h('p.mu-caption', null, 'Said by the lesson, not by the document and not by an outside record.'),
      lanes.author.length ? h('ul.mu-lane__list', null, lanes.author.map((c) => h('li', { dataset: { claim: c.id } }, h('p', null, h('span.mu-prov', { dataset: { basis: 'author' } }, 'synthesis'), ' ', here(c), ' ', c.text))))
        : h('p.mu-caption', null, 'Every claim of this lesson has a source.')),
    links.length ? h('section.mu-lane', { dataset: { lane: 'links' } }, h('h4', null, 'Your links'),
      h('ul.mu-lane__list', null, links.filter((l) => l.target.claim).map((l) => h('li', null,
        h('button.mu-btn--quiet', { type: 'button', on: { click: () => on.select(l.object.id) } }, l.object.id), ' → ', claims.get(l.target.claim)?.text ?? l.target.claim, l.note ? h('span.mu-caption', null, ` (${l.note})`) : null)))) : null,
  ];
}

/** How a branch's variables are named to the reader: by the label of the instrument the branch was saved on. */
function namerOf(lesson, instrumentId) {
  return variableNamer((lesson?.instruments ?? []).find((i) => i.id === instrumentId) ?? null);
}

function ledgerPanel(view, cost, reauthor, lesson) {
  return [
    h('p', null, h('span.mu-state-mark', { dataset: { state: view.state } }), ' ', h('span.mu-label', null, `This unit: ${view.state.replace('-', ' ')}`)),
    h('h4', null, 'Predictions'),
    view.predictions.length ? table(['Step', 'You said', 'How sure', 'Outcome'], view.predictions.map((p) => [p.title, p.choice, p.confidence, p.outcome])) : h('p.mu-caption', null, 'No prediction committed in this unit yet.'),
    h('h4', null, 'Calibration, across the whole course'),
    table(['When you were', 'Predictions', 'Right', 'Rate'], view.calibration.map((r) => [r.confidence, String(r.predictions), String(r.hits), pct(r.rate)]), [1, 2, 3]),
    h('p.mu-caption', { dataset: { role: 'calibration-note' } }, view.calibrationNote),
    h('h4', null, 'Reveals seen'),
    view.reveals.length ? h('ul.mu-panel__list', null, view.reveals.map((r) => h('li', null, h('span.mu-chip', { dataset: { tone: r.kind === 'boundary' ? 'c' : r.kind === 'surprise' ? 'a' : 'b' } }, r.kind), ' ', r.title))) : h('p.mu-caption', null, 'None yet.'),
    h('h4', null, 'Gates skipped'),
    view.skipped.length ? h('ul.mu-panel__list', null, view.skipped.map((sk) => h('li', null, `${sk.title} (${sk.gate})`))) : h('p.mu-caption', null, 'None.'),
    view.checks.length ? [h('h4', null, 'Questions answered'), h('ul.mu-panel__list', null, view.checks.map((c) => h('li', null, `${c.title}: ${c.ask}, ${c.result}`)))] : null,
    h('p.mu-label', null, `Transfer on the first try: ${view.transfer.questions ? `${view.transfer.firstTryCorrect} of ${view.transfer.questions}` : 'no transfer question met yet'}`),
    h('h4', null, 'Branches'),
    view.branches.length ? h('ul.mu-panel__list', null, view.branches.map((b) => h('li', null, h('b', null, b.name), ' ', h('span.mu-value', null, Object.entries(b.values).map(([k, v]) => `${namerOf(lesson, b.instrument)(k)}: ${v}`).join(', '))))) : h('p.mu-caption', null, 'No branch named in this unit.'),
    cost || reauthor ? h('h4', null, 'How this lesson was made') : null,
    cost ? h('p.mu-caption', { dataset: { role: 'cost' } }, cost) : null,
    reauthor ? h('div.mu-stack', { style: { '--mu-gap': 'var(--mu-space-2)' } },
      h('p.mu-caption', null, 'A new version replaces this one. Your ledger is kept, but entries that name a step which no longer exists will stop counting.'),
      h('div', null, button(reauthor.label, { onClick: reauthor.run, attrs: { dataset: { act: 'reauthor' } } }))) : null,
  ];
}

/**
 * Create the margin.
 * @param {HTMLElement} host the .mu-room__margin element
 * @param {HTMLElement} room the .mu-room element (carries data-margin)
 * @param {{ onToggle: (panel: string|null) => void, onSelect: (id: string) => void, onLookup?: () => Promise<string> }} on
 *   onLookup fetches outside records for the lesson and resolves with a sentence saying what came back
 * @returns {{ update: (d: object) => void, open: (panel: string|null) => void, readonly panel: string|null }}
 */
export function createMargin(host, room, on, t = stringsFor('en')) {
  let open = null;
  let data = null;
  const notes = new Map();
  const panels = new Map();
  const closeBtn = button(t('margin.fold'), { kind: 'quiet', icon: 'fold', onClick: () => on.onToggle(null), attrs: { dataset: { act: 'fold-margin' }, hidden: true } });
  const noteRow = h('div.mu-margin__notes');
  host.append(noteRow, closeBtn);
  for (const [key] of PANELS) {
    const name = t(`margin.${key}`);   // the notes' names follow the lesson's language; what the panels hold is English for now
    const gist = h('span.mu-margin-note__gist');
    const note = h('button.mu-margin-note', { type: 'button', 'aria-expanded': 'false', 'aria-controls': `mu-panel-${key}`, dataset: { panel: key }, on: { click: () => on.onToggle(open === key ? null : key) } }, h('span.mu-margin-note__name', null, name), gist);
    const panel = h('section.mu-panel', { id: `mu-panel-${key}`, 'aria-label': name, dataset: { panel: key }, hidden: true });
    notes.set(key, { note, gist });
    panels.set(key, panel);
    noteRow.append(note);
    host.append(panel);
  }

  let looking = false;
  let lookNote = null;
  const runLookup = async () => {
    if (looking || typeof on.onLookup !== 'function') return;
    looking = true;
    lookNote = null;
    draw();
    try { lookNote = await on.onLookup(); } catch (err) { lookNote = `Nothing was fetched: ${messageOf(err)}`; }
    looking = false;
    draw();
  };
  const draw = () => {
    if (!data) return;
    const lanes = sourceLanes(data.lesson, { source: data.source, ext: data.ext, stepClaims: data.stepClaims, lookups: data.lookups });
    const lookup = { intents: data.intents ?? [], busy: looking, note: lookNote, run: runLookup };
    const ledger = ledgerView(data.ledger, data.unit, data.lesson);
    notes.get('epistemic').gist.textContent = joinClauses(epistemicGist(data.instrument, t));
    notes.get('sources').gist.textContent = sourcesGist(lanes, t);
    notes.get('ledger').gist.textContent = ledgerGist(ledger, t);
    if (open === 'epistemic') fill(panels.get('epistemic'), epistemicPanel(data.instrument));
    if (open === 'sources') fill(panels.get('sources'), sourcesPanel(lanes, ledger.links, new Map(data.lesson.claims.map((c) => [c.id, c])), { select: on.onSelect }, lookup));
    if (open === 'ledger') fill(panels.get('ledger'), ledgerPanel(ledger, data.cost, data.reauthor ?? null, data.lesson));
  };

  return {
    get panel() { return open; },
    update(next) { data = next; draw(); },
    open(key) {
      const valid = panels.has(key) ? key : null;
      if (valid === open) return;
      open = valid;
      room.dataset.margin = open ? 'open' : 'folded';
      for (const [k, panel] of panels) { panel.hidden = k !== open; notes.get(k).note.setAttribute('aria-expanded', String(k === open)); if (k !== open) fill(panel); }
      closeBtn.hidden = !open;
      draw();
    },
  };
}
