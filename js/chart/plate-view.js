/**
 * The statechart plate in simulate mode (plan 3.13): events fired by the learner, the configuration lit,
 * the move just taken indicated, a trace, Back, a checked path replayed, the checked properties printed and
 * the differences from the document's stated order marked. Every configuration comes from js/core/chart.
 * Inked: a state whose licensing claim the learner met in a lesson (js/chart/met.js), or visited here.
 * Fix round 2: split into panel builders; a replay holds every other input and speaks once at its end;
 * the full condition of every move is in the drawer and said on a press; the chart downloads as SCXML or
 * XState JSON; a phone stacks the regions (js/figure/chart/model.js viewsFor).
 */
import { checkChart, reportLines, diffStated, toSCXML, toXState } from '../core/chart/index.js';
import { mountStageFigure } from '../figure/stage.js';
import { pictureOf, figOf, viewsFor, markOf, scrollToCentre } from '../figure/chart/model.js';
import { eventButton, stateLabel } from '../figure/chart/words.js';
import { createSim, fire, back, activeWords, propertyRows, conditionRows, conditionOf } from './sim.js';
import { el, panel, reducedMotion } from './dom.js';
import { propertySaid, diffSaid } from './words-ru.js';
import { metStates } from './met.js';
import { POPOUT, popoutOf } from './links.js';
import { stateOf } from '../core/learn/index.js';

/** The events panel: the event buttons, the pop-out to the lesson, the trace. */
function eventsPanel(doc, rail, { chart, lesson, lang, t, met, known }) {
  const p = panel(doc, rail, t.events, 'events', t.below);
  const events = el(doc, 'div', { class: 'cap-events', role: 'group', 'aria-label': t.events });
  for (const ev of Object.keys(chart.events)) events.append(el(doc, 'button', { class: 'tool', type: 'button', 'data-event': ev, text: eventButton(chart, ev, lang) }));
  const pop = popoutOf(POPOUT, chart, lesson);
  const popLink = el(doc, 'a', { class: 'tool cap-pop', href: pop.href, 'data-popout': pop.region }, [
    el(doc, 'img', { src: pop.still, alt: t.popoutAlt, width: '72', height: '54' }),
    el(doc, 'span', { text: `${stateLabel(chart, pop.region, lang)}: ${t.popout}` }),
  ]);
  const trace = el(doc, 'ol', { class: 'cap-trace', 'data-trace': true, 'aria-label': t.trace });
  const empty = el(doc, 'p', { class: 'cap-empty', text: t.traceEmpty });
  p.body.append(el(doc, 'p', { class: 'cap-why', 'data-ink-legend': met.size ? 'record' : 'session', text: t.inked(known) }), events, popLink, el(doc, 'h2', { text: t.trace }), empty, trace);
  return { mark: p.mark, events, trace, empty };
}

/**
 * A file the learner can save: a Blob link, no server. `label` is [words, format name, spoken name?]: the
 * format's own name is marked English; a Russian page gives a spoken name in Russian.
 */
function download(doc, win, text, type, name, [words, format, spoken]) {
  const url = win.URL.createObjectURL(new win.Blob([text], { type }));
  return el(doc, 'a', { class: 'tool tool--small', href: url, download: name, 'data-export': type, 'aria-label': spoken ?? null }, [words, el(doc, 'span', { lang: 'en', text: format })]);
}

/** The properties panel: each checked property, its replay, the checker's own lines, every condition in full, the exports. */
function propsPanel(doc, win, rail, { chart, report, rows, lang, t }) {
  const p = panel(doc, rail, t.props, 'props', t.below);
  p.body.append(el(doc, 'p', { class: 'cap-summary', 'data-summary': true, text: t.summary(report) }));
  const list = el(doc, 'ul', { class: 'cap-props' });
  for (const r of rows) {
    const li = el(doc, 'li', { class: 'cap-prop', 'data-prop': r.id, 'data-verdict': r.verdict, 'data-ok': String(r.ok) }, [
      el(doc, 'span', { class: 'cap-prop__verdict', text: r.said }), el(doc, 'span', { text: propertySaid(chart, r, lang) }),
    ]);
    if (r.path.length) {
      li.append(el(doc, 'span', { class: 'cap-prop__path' }, [
        el(doc, 'span', { text: r.path.join(' → ') }),
        el(doc, 'button', { class: 'tool tool--small', type: 'button', 'data-replay': r.id, text: t.replay }),
      ]));
    }
    list.append(li);
  }
  const conditions = el(doc, 'ul', { class: 'cap-conds', 'data-conditions': true }, conditionRows(chart, lang).map((c) => el(doc, 'li', { 'data-move': c.key, text: c.text })));
  p.body.append(list,
    el(doc, 'details', { class: 'cap-raw' }, [el(doc, 'summary', { text: t.conditions }), conditions]),
    el(doc, 'details', { class: 'cap-raw' }, [el(doc, 'summary', { text: t.raw }), el(doc, 'pre', { lang: 'en', 'data-raw': true, 'data-no-notation': true, text: reportLines(report).join('\n') })]),
    el(doc, 'p', { class: 'cap-exports' }, [
      download(doc, win, toSCXML(chart), 'application/scxml+xml', `${chart.id}.scxml`, t.scxml),
      download(doc, win, `${JSON.stringify(toXState(chart), null, 2)}\n`, 'application/json', `${chart.id}.xstate.json`, t.xstate),
    ]));
  return { mark: p.mark, list };
}

/** The differences panel: each place where the document's stated order differs from the chart. */
function diffPanel(doc, rail, { chart, lesson, diff, lang, t }) {
  const p = panel(doc, rail, t.diff, 'diff', t.below);
  const notes = el(doc, 'ol', { class: 'cap-notes' });
  diff.forEach((d, i) => {
    const kind = d.kind === 'folded' ? t.folded : d.kind === 'unstated' ? t.unstated : t.concurrent;
    const s = diffSaid(chart, lesson, d, lang);
    // A quote is the source's own words: it keeps its language, and a Russian page says so.
    const quoteMark = lang === 'ru' && s.quoteLang !== 'ru' ? ` ${t.inOriginal}` : '';
    notes.append(el(doc, 'li', { class: 'cap-note', 'data-diff': i + 1 }, [
      el(doc, 'span', { class: 'cap-note__n', 'aria-hidden': 'true', text: String(i + 1) }),
      el(doc, 'b', { text: kind }),
      s.stated ? el(doc, 'p', {}, [`${t.stated}: ${s.stated}`]) : null,
      el(doc, 'p', { text: `${t.derived}: ${s.derived}` }),
      el(doc, 'p', {}, s.quote ? [`${t.quote}${quoteMark}: `, el(doc, 'q', { lang: s.quoteLang, text: s.quote })] : [`${t.quote}: ${t.noQuote}`]),
    ]));
  });
  p.body.append(notes);
  return { mark: p.mark };
}

/** The row of part tabs: the part shown, named, between a previous and a next button; hidden for one part. */
function partTabs(doc, parts, { views, part, chart, lang, t }) {
  parts.hidden = views.length < 2;
  if (views.length < 2) { parts.replaceChildren(); return; }
  const name = views[part].regions.map((id) => stateLabel(chart, id, lang)).join(', ');
  parts.dataset.count = String(views.length);
  parts.replaceChildren(
    el(doc, 'button', { class: 'tool', type: 'button', 'data-part-step': -1, disabled: part === 0, 'aria-label': t.prevPart, text: '‹' }),
    el(doc, 'p', { class: 'cap-part', 'data-part-now': part, text: `${t.region} ${part + 1} ${t.of} ${views.length}: ${name}` }),
    el(doc, 'button', { class: 'tool', type: 'button', 'data-part-step': 1, disabled: part === views.length - 1, 'aria-label': t.nextPart, text: '›' }),
  );
}

export function createPlate({ doc, win, els, chart, layouts, lesson, lang, t, live, setNow, record = null }) {
  const report = checkChart(chart);
  const met = record?.known ? metStates(chart, lesson, record.events, record.now, stateOf) : new Set();
  const rows = propertyRows(chart, report, lang);
  const diff = diffStated(chart, lesson);
  const figure = mountStageFigure(els.host, { label: t.plateLabel });
  const ev = eventsPanel(doc, els.rail, { chart, lesson, lang, t, met, known: Boolean(record?.known) });
  const props = propsPanel(doc, win, els.rail, { chart, report, rows, lang, t });
  const marks = [ev.mark, props.mark, diffPanel(doc, els.rail, { chart, lesson, diff, lang, t }).mark];
  // Short tab names, so the phone's tab row is one row (js/chart/main.js panelTabs reads data-short).
  for (const [name, short] of Object.entries(t.tabs)) { const p = els.rail.querySelector(`[data-panel="${name}"]`); if (p) p.dataset.short = short; }
  const s = { sim: createSim(chart), views: [], part: 0, shown: null, busy: Promise.resolve(), replaying: false };

  // The stage's inner box; a phone's stage has 8 px gutters (css/chart.css), so it loses 16, not 32, in
  // width, and keeps 24 px in height for its padding and the part row's margin (measured: 12 px left the
  // drawn text at 11.9 px).
  const stageBox = () => {
    const r = els.stage.getBoundingClientRect(); const parts = els.parts.hidden ? 0 : els.parts.getBoundingClientRect().height;
    const phone = win.innerWidth < 768;
    return { w: Math.max(100, r.width - (phone ? 16 : 32)), h: Math.max(100, r.height - parts - (phone ? 24 : 12)), scrolls: phone };
  };
  const data = () => {
    const v = s.views[s.part];
    return {
      chart, layout: v.layout === 'wide' ? layouts.wide : layouts.compact, lang, active: new Set(s.sim.config.active), visited: new Set([...s.sim.visited, ...met]),
      taken: s.sim.taken, diff, regions: v.regions, stack: Boolean(v.stack), summary: s.views.length === 1 && !v.stack ? t.summary(report) : null,
    };
  };

  async function draw(animate) {
    const d = data(); const v = s.views[s.part];
    const fig = animate && s.shown ? figOf(s.shown, d) : pictureOf(d).fig;
    figure.load(fig, {});
    els.host.toggleAttribute('data-stack', Boolean(v.stack));
    if (v.scrolls) els.host.style.height = `${Math.ceil(fig.size.h * v.scale)}px`;
    else els.host.style.removeProperty('height');
    s.shown = d;
    if (animate && !reducedMotion(win)) {
      doc.documentElement.dataset.busy = '';
      try { await figure.play(0); } finally { delete doc.documentElement.dataset.busy; }
    } else figure.show(0);
    if (v.scrolls && !v.stack) centreLit();
  }

  // A part too tall for the stage at 12 px opens on what is lit now, in the middle of its box.
  function centreLit() {
    const node = s.sim.config.active.map((id) => els.host.querySelector(`[data-fig-id="${markOf.state(id)}"]`)).find(Boolean);
    if (!node) return;
    const top = els.host.getBoundingClientRect().top; const r = node.getBoundingClientRect();
    els.view.scrollTop = scrollToCentre({ view: els.view.clientHeight, content: els.host.getBoundingClientRect().height, scale: 1, box: { y: r.top - top, h: r.height } });
  }

  function said() {
    const words = activeWords(chart, s.sim.config, lang);
    setNow(`${t.now}: ${words}`);
    ev.trace.replaceChildren(...s.sim.trace.map((x, i) => el(doc, 'li', { 'aria-current': i === s.sim.trace.length - 1 ? 'step' : null, text: `${eventButton(chart, x.ev, lang)} → ${activeWords(chart, { active: x.active }, lang)}${x.nondet.length || x.conflicts.length ? ' (!)' : ''}` })));
    ev.empty.hidden = s.sim.trace.length > 0;
    for (const m of marks) m();
    return words;
  }

  // A step that fails is said, and the queue goes on: one fault never blocks every later step.
  const queue = (job) => { s.busy = s.busy.then(job).catch((e) => { live(String(e?.message ?? e)); }); return s.busy; };
  const go = (make, animate, speak = true) => queue(async () => { s.sim = make(s.sim); const words = said(); await draw(animate); if (speak) live(t.stepped(words)); });

  // A replay holds every other input until its last step, and speaks once, at its end.
  function hold(on) {
    s.replaying = on;
    // Really disabled, not only marked: a held button takes no click and a screen reader says it is unavailable.
    for (const b of doc.querySelectorAll('[data-event], [data-replay], [data-act="back"], [data-act="reset"], [data-part-step]')) {
      b.toggleAttribute('data-held', on);
      if ('disabled' in b) b.disabled = on; else b.setAttribute('aria-disabled', String(on));
    }
    doc.documentElement.toggleAttribute('data-replaying', on);
  }
  function replayRow(row) {
    hold(true); live(t.replaying);
    go(() => createSim(chart), false, false);
    for (const e of row.events) go((x) => fire(chart, x, e), true, false);
    return queue(() => { hold(false); live(t.stepped(activeWords(chart, s.sim.config, lang))); });
  }

  function layoutViews(force = false) {
    let next = viewsFor(layouts.wide, layouts.compact, stageBox());
    // Parts need the part row, which takes height from the stage: measure again with the row shown.
    if (next.length > 1 && els.parts.hidden) {
      partTabs(doc, els.parts, { views: next, part: 0, chart, lang, t });
      next = viewsFor(layouts.wide, layouts.compact, stageBox());
    }
    const same = JSON.stringify(next.map((v) => [v.layout, v.regions, Boolean(v.stack)])) === JSON.stringify(s.views.map((v) => [v.layout, v.regions, Boolean(v.stack)]));
    s.views = next;
    if (!force && same) return false;
    s.part = Math.min(s.part, s.views.length - 1); s.shown = null;
    partTabs(doc, els.parts, { views: s.views, part: s.part, chart, lang, t });
    return true;
  }

  ev.events.addEventListener('click', (e) => { const id = e.target.closest('[data-event]')?.dataset.event; if (id && !s.replaying) go((x) => fire(chart, x, id), true); });
  props.list.addEventListener('click', (e) => {
    const row = rows.find((r) => r.id === e.target.closest('[data-replay]')?.dataset.replay);
    if (row && !s.replaying) replayRow(row);
  });
  els.parts.addEventListener('click', (e) => {
    const by = Number(e.target.closest('[data-part-step]')?.dataset.partStep);
    if (s.replaying || !by || s.part + by < 0 || s.part + by >= s.views.length) return;
    s.part += by; s.shown = null;
    partTabs(doc, els.parts, { views: s.views, part: s.part, chart, lang, t });
    live(els.parts.querySelector('[data-part-now]').textContent);
    els.parts.querySelector(`[data-part-step="${by}"]:not([disabled])`)?.focus();
    queue(() => draw(false));
  });
  // A press says a state's name, or a move's whole condition (the arrow prints it short).
  figure.onPick(({ stands }) => {
    const id = stands?.[0];
    if (!id) return;
    const move = conditionOf(chart, id, lang);
    if (move) { live(move); return; }
    try { live(stateLabel(chart, id, lang)); } catch { /* a mark of the plate's own (a numbered difference) */ }
  });

  return {
    async start() { layoutViews(true); said(); await draw(false); },
    back: () => (s.replaying ? s.busy : go(back, false)),
    reset: () => (s.replaying ? s.busy : go(() => createSim(chart), false)),
    resize() { layoutViews(); return queue(() => draw(false)); },
    settled: () => s.busy,
    dispose() { figure.dispose(); },
  };
}
