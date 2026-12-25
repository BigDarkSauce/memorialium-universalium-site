/**
 * The course map: the primary way to move. A hand-drawn chart on which chapters are regions,
 * units are stations along one route (the canonical chain) and the capstone is the last station.
 * Progress is shown in the chart's own materials, read from the ledger: an untouched station is
 * a broken hairline, a predicted one is inked, a revealed one is washed, a boundary seen adds
 * hatching, a transfer passed is solid; a region takes its wash when the learner first reveals
 * something in it. Every station is a link to an addressable step.
 */
import { hubRoute, stepRoute } from './route.js';
import { h, s, linkButton, notice } from './dom.js';
import { compass } from './art.js';
import { chart, travelled, roman, bodyOutline } from './model/chart.js';
import { indexOfStep } from './model/gate.js';
import { unitSummaries } from '../core/store/ledger-views.js';
import { stringsFor, uiStrings } from './model/strings.js';

const STATES = Object.freeze(['untouched', 'predicted', 'revealed', 'boundary-seen', 'transfer-passed']);

function graticule(width, height) {
  let d = '';
  for (let x = 100; x < width; x += 100) d += `M${x} 14V${height - 14}`;
  for (let y = 100; y < height; y += 100) d += `M14 ${y}H${width - 14}`;
  let ticks = '';
  for (let x = 20; x < width; x += 20) ticks += `M${x} 6v${x % 100 === 0 ? 10 : 5}M${x} ${height - 6}v${x % 100 === 0 ? -10 : -5}`;
  for (let y = 20; y < height; y += 20) ticks += `M6 ${y}h${y % 100 === 0 ? 10 : 5}M${width - 6} ${y}h${y % 100 === 0 ? -10 : -5}`;
  return [s('path', { d, class: 'mu-chart__grid' }), s('path', { d: ticks, class: 'mu-chart__ticks' }),
    s('rect', { x: 6, y: 6, width: width - 12, height: height - 12, class: 'mu-chart__frame' })];
}

function regionProgress(region, outline, states) {
  const ids = outline.chapters.find((c) => c.id === region.id)?.units.map((u) => u.id) ?? [];
  const washed = ids.filter((id) => ['revealed', 'boundary-seen', 'transfer-passed'].includes(states[id])).length;
  return washed === 0 ? 'none' : washed === ids.length ? 'all' : 'some';
}

function regionLayer(region, progress) {
  return s('g', { class: 'mu-chart__region', dataset: { tone: region.tone, progress, chapter: region.id } },
    s('path', { d: region.d, class: 'mu-chart__shoal' }),
    s('path', { d: region.d, class: 'mu-chart__erase' }),
    s('path', { d: region.d, class: 'mu-chart__coast' }),
    s('path', { d: region.d, class: 'mu-chart__land' }),
    s('path', { d: region.d, class: 'mu-chart__hachure' }),
    s('path', { d: region.d, class: 'mu-chart__cover' }),
    s('path', { d: region.d, class: 'mu-chart__land2' }));
}

function regionLabel(region) {
  // a name the lane does not hold on one line stands on two (model/chart.js fitName); the numeral leads the first
  const rows = region.label.rows;
  return s('text', { x: region.label.x, y: rows[0].y, class: 'mu-chart__chapter', 'text-anchor': region.label.anchor, dataset: { tone: region.tone, lines: String(rows.length) } },
    s('title', null, `${region.numeral}. ${region.title}`),
    s('tspan', { class: 'mu-chart__numeral' }, `${region.numeral}.${region.label.text ? ' ' : ''}`),
    rows.map((row, i) => (i === 0 ? s('tspan', null, row.text) : s('tspan', { x: region.label.x, y: row.y }, row.text))));
}

function stationMark(st, state, hatchId) {
  if (st.kind === 'capstone') {
    const star = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 9 : 21; const a = (i / 16) * Math.PI * 2 - Math.PI / 2; return `${(st.x + r * Math.cos(a)).toFixed(1)} ${(st.y + r * Math.sin(a)).toFixed(1)}`; }).join('L');
    return [s('circle', { cx: st.x, cy: st.y, r: 27, class: 'mu-chart__disc' }), s('circle', { cx: st.x, cy: st.y, r: 23, class: 'mu-chart__ring' }), s('path', { d: `M${star}Z`, class: 'mu-chart__star' })];
  }
  return [
    s('circle', { cx: st.x, cy: st.y, r: 17, class: 'mu-chart__disc' }),
    state === 'boundary-seen' ? s('circle', { cx: st.x, cy: st.y, r: 17, fill: `url(#${hatchId})`, class: 'mu-chart__hatch' }) : null,
    state === 'predicted' ? s('circle', { cx: st.x, cy: st.y, r: 21.5, class: 'mu-chart__ring' }) : null,
    s('text', { x: st.x, y: st.y + 4.5, class: 'mu-chart__no', 'text-anchor': 'middle' }, String(st.n)),
  ];
}

function stationNode(app, courseId, st, state, authored, stepIndex, hatchId, untaught, t) {
  const what = st.kind === 'capstone' ? t('map.capstone') : t('map.unitN', st.n);
  const said = t(`state.${STATES.includes(state) ? state : 'untouched'}`);
  // a unit the author refused as front or back matter keeps its place on the route, struck through, and says so
  const status = untaught ? t('untaught.short') : `${said}${authored ? '' : t('map.notAuthored')}`;
  return s('a', { href: app.href(stepRoute(courseId, st.id, stepIndex)), class: 'mu-chart__station', dataset: { state, unit: st.id, kind: st.kind, authored: authored ? '1' : '0', teachable: untaught ? '0' : '1' }, 'aria-label': untaught ? `${what}: ${st.title}. ${t('untaught.head')}` : `${what}: ${st.title}. ${said}${authored ? '' : t('map.draftedWhenOpened')}` },
    s('title', null, `${what}: ${st.title} (${status})`),
    // the keyboard's ring (css/app.css): drawn round the station only while it has the focus
    s('circle', { cx: st.x, cy: st.y, r: st.kind === 'capstone' ? 33 : 25, class: 'mu-chart__focus' }),
    stationMark(st, state, hatchId),
    untaught ? s('path', { d: `M${st.x - 12} ${st.y + 12}L${st.x + 12} ${st.y - 12}`, class: 'mu-chart__strike' }) : null,
    // each line has its own seat on the region's clear land (model/chart.js seatLabel)
    s('text', { x: st.lineX[0], y: st.lineY[0], class: 'mu-chart__label', 'text-anchor': 'middle' }, st.lines.map((line, i) => s('tspan', { x: st.lineX[i], y: st.lineY[i] }, line))));
}

function chartSvg(app, held, outline, geo, states, stepOf, untaught, t) {
  const hatchId = 'mu-chart-hatch';
  const reached = travelled(geo.stations, states);
  return s('svg', { viewBox: `0 0 ${geo.width} ${geo.height}`, class: 'mu-chart', role: 'group', 'aria-label': t('map.aria', held.course.title, geo.stations.length) },
    s('defs', null, s('pattern', { id: hatchId, width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(0)' }, s('line', { x1: 0, y1: 0, x2: 4, y2: 0, class: 'mu-ink-hatch mu-ink-hatch--ink' }))),
    graticule(geo.width, geo.height),
    geo.regions.map((r) => regionLayer(r, regionProgress(r, outline, states))),
    s('path', { d: geo.route, class: 'mu-chart__casing' }),
    geo.legs.map((leg, i) => s('path', { d: leg.d, class: 'mu-chart__leg', dataset: { travelled: i < reached ? '1' : '0' } })),
    geo.regions.map(regionLabel),
    geo.compass ? compass(geo.compass.x, geo.compass.y, 30) : null,
    geo.stations.map((st) => stationNode(app, held.course.id, st, states[st.id] ?? 'untouched', held.lessons.has(st.id), stepOf.get(st.id) ?? 0, hatchId, Object.hasOwn(untaught, st.id) && !held.lessons.has(st.id), t)));
}

function legend(t) {
  return h('figcaption.mu-plate__caption.mu-map__legend', null, h('b', null, t('map.key')),
    STATES.map((state) => h('span.mu-label', null, h('span.mu-state-mark', { dataset: { state } }), ` ${t(`state.${state}`)}`)),
    h('span.mu-label', null, h('span.mu-map__routekey', { 'aria-hidden': 'true' }), ` ${t('map.route')}`));
}

function contents(app, held, outline, summaries, stepOf, untaught, t) {
  const word = held.source.unit === 'slide' ? t('unit.sl') : t('unit.p');
  const row = (unit, n) => {
    const sum = summaries.get(unit.id);
    const locs = !unit.locs ? '' : unit.locs[0] === unit.locs[1] ? `${word} ${unit.locs[0]}` : `${word} ${unit.locs[0]}–${unit.locs[1]}`;
    const refused = Object.hasOwn(untaught, unit.id) && !held.lessons.has(unit.id);
    if (refused) {
      return h('tr', { dataset: { unit: unit.id, teachable: '0' }, title: untaught[unit.id] || t('untaught.body') },
        h('td.mu-num', null, String(n)), h('td', null, h('s', null, unit.title)),
        h('td', { colspan: 2 }, h('span.mu-label', { dataset: { role: 'not-taught' } }, t('untaught.short'))), h('td.mu-num', null, locs));
    }
    return h('tr', { dataset: { unit: unit.id } },
      h('td.mu-num', null, String(n)),
      h('td', null, h('a', { href: app.href(stepRoute(held.course.id, unit.id, stepOf.get(unit.id) ?? 0)) }, unit.title)),
      h('td', null, h('span.mu-state-mark', { dataset: { state: sum.state } }), ' ', h('span.mu-label', null, t(`state.${sum.state}`))),
      h('td', null, h('span.mu-label', null, held.lessons.has(unit.id) ? t('map.lessonReady') : t('map.drafted'))),
      h('td.mu-num', null, locs));
  };
  // front and back matter is not a station, but the contents say where it went: in its place, struck through, with the reason
  const apart = (unit) => {
    const locs = !unit.locs ? '' : unit.locs[0] === unit.locs[1] ? `${word} ${unit.locs[0]}` : `${word} ${unit.locs[0]}–${unit.locs[1]}`;
    return h('tr', { dataset: { unit: unit.id, teachable: '0' }, title: t('untaught.body') },
      h('td.mu-num', null, '–'), h('td', null, h('s', null, unit.title)),
      h('td', { colspan: 2 }, h('span.mu-label', { dataset: { role: 'not-taught' } }, t('untaught.short'))), h('td.mu-num', null, locs));
  };
  const body = new Map(outline.chapters.map((ch, c) => [ch.id, { numeral: roman(c + 1), ids: new Set(ch.units.map((u) => u.id)) }]));
  let n = 0;
  return h('table.mu-table.mu-map__contents', null,
    h('thead', null, h('tr', null, h('th.mu-num', null, t('map.no')), h('th', null, t('map.unit')), h('th', null, t('map.state')), h('th', null, t('map.lesson')), h('th.mu-num', null, t('map.inDocument')))),
    held.outline.chapters.map((ch) => {
      const own = body.get(ch.id);
      return h('tbody', null,
        h('tr.mu-map__chapter', { dataset: { teachable: own ? undefined : '0' } }, h('th', { colspan: 5, scope: 'rowgroup' }, own ? `${own.numeral}. ${ch.title}` : ch.title)),
        (ch.units ?? []).map((unit) => (own?.ids.has(unit.id) ? row(unit, (n += 1)) : apart(unit))));
    }),
    h('tbody', null, h('tr.mu-map__chapter', null, h('th', { colspan: 5, scope: 'rowgroup' }, t('map.capstone'))),
      row({ id: 'capstone', title: t('map.capstoneTitle'), locs: null }, n + 1)));
}

async function resumeSteps(app, held, summaries) {
  const out = new Map();
  for (const [unit, sum] of summaries) {
    if (!sum.lastStep || !held.lessons.has(unit)) continue;
    const lesson = await app.getLesson(held.course.id, unit).catch(() => null);
    const index = lesson ? indexOfStep(lesson, sum.lastStep) : -1;
    if (index > 0) out.set(unit, index);
  }
  return out;
}

/**
 * Everything the map of a course is drawn from: its outline without front and back matter, the
 * state of every unit from the ledger, where each lesson was left, and the chart's geometry.
 */
async function survey(app, held) {
  // the map's headings follow the language of the course's document, as its rooms do (model/strings.js)
  const t = stringsFor(held.source?.lang);
  // front and back matter (a unit the segmenter marked role: "front" | "back") is not on the map
  const outline = bodyOutline(held.outline);
  const units = outline.chapters.flatMap((c) => c.units);
  const ids = [...units.map((u) => u.id), 'capstone'];
  const summaries = unitSummaries(held.book.ledger, ids);
  const states = Object.fromEntries([...summaries].map(([id, sum]) => [id, sum.state]));
  const stepOf = await resumeSteps(app, held, summaries);
  const capstone = held.lessons.has('capstone') ? await app.getLesson(held.course.id, 'capstone').catch(() => null) : null;
  const geo = chart(outline, { capstoneTitle: capstone?.title ?? t('map.capstoneFallback'), courseId: held.course.id });
  const revealed = units.filter((u) => summaries.get(u.id).revealed).length;
  const untaught = await app.unteachableOf(held.course.id).catch(() => ({}));
  const taught = units.filter((u) => !Object.hasOwn(untaught, u.id) || held.lessons.has(u.id));
  const next = taught.find((u) => !summaries.get(u.id).transferPassed) ?? taught[0] ?? units[0];
  const aside = held.outline.chapters.reduce((sum, ch) => sum + (ch.units ?? []).length, 0) - taught.length;
  return { t, outline, units, summaries, states, stepOf, geo, revealed, untaught, taught, next, aside };
}

/**
 * The chart of a course exactly as its room draws it, for a place that shows it elsewhere (the
 * sheet of its scroll in the hall, hall/open.js).
 * @param {object} app the app context
 * @param {string} courseId
 * @returns {Promise<SVGElement|null>} null when the course is not stored
 */
export async function chartOf(app, courseId) {
  const held = await app.open(courseId);
  if (!held) return null;
  const v = await survey(app, held);
  return chartSvg(app, held, v.outline, v.geo, v.states, v.stepOf, v.untaught, v.t);
}

/**
 * Show the map of a course.
 * @param {object} app the app context
 * @param {{ course: string }} route
 * @param {HTMLElement} host
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host) {
  const held = await app.open(route.course);
  if (!held) {
    host.append(h('div.mu-page.mu-page--narrow', null, h('header.mu-page__head', null, h('p.mu-caps', null, uiStrings()('map.kicker')), h('h1', null, uiStrings()('map.missing'))),
      notice('fault', `No course with the id “${route.course}” is stored in this browser.`, 'It may have been removed, or the link comes from another computer. Course files can be imported in the library.'),
      h('p', { style: { 'margin-top': 'var(--mu-space-5)' } }, linkButton('To the library', app.href(hubRoute())))));
    app.state = { view: 'map', loading: false, missing: true };
    return { destroy() {} };
  }
  const { t, outline, units, summaries, states, stepOf, geo, revealed, untaught, taught, next, aside } = await survey(app, held);

  host.append(h('div.mu-page.mu-map', null,
    h('header.mu-page__head', null,
      h('p.mu-caps', null, h('a', { href: app.href(hubRoute()) }, t('map.library')), ` · ${t('map.kicker')}`),
      h('h1', null, held.course.title),
      h('p.mu-lede', null, t('map.lede', units.length, outline.chapters.length, held.source.count, held.source.unit === 'slide', revealed, aside)),
      next ? h('div.mu-cluster', null, linkButton(revealed || states[next.id] !== 'untouched' ? t('map.continue', next.title) : t('map.begin', next.title), app.href(stepRoute(held.course.id, next.id, stepOf.get(next.id) ?? 0)), { kind: 'ink', attrs: { dataset: { act: 'begin' } } })) : null),
    h('figure.mu-plate.mu-map__plate', null,
      h('span.mu-plate__no', null, t('map.plate')),
      h('div.mu-plate__body', { style: { 'aspect-ratio': `${geo.width} / ${geo.height}` } }, chartSvg(app, held, outline, geo, states, stepOf, untaught, t)),
      legend(t)),
    h('section.mu-stack', { style: { 'margin-top': 'var(--mu-space-6)' } }, h('h4', null, t('map.contents')), contents(app, held, outline, summaries, stepOf, untaught, t))));
  app.state = { view: 'map', loading: false, course: held.course.id, units: units.length, stations: geo.stations.length, states, untaught: units.filter((u) => !taught.includes(u)).map((u) => u.id) };
  return { destroy() {} };
}
