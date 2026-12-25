/**
 * Opening a scroll, and putting it back.
 *
 * Opening: the roll leaves its cradle (rise, slide out clear of the case, rise to the eye, turn to
 * face), its sheet unrolls under it on a weighted rod and shows the chart of the course, the view
 * holds a moment, and then the sheet grows until it is the page: the chart drawn on it is handed
 * to the veil (place.js `carry`), which sets it down where the course room draws the same chart.
 * So the content of the scroll becomes the room. Escape puts the scroll back while it is still
 * coming out or unrolling; a second press of Enter or a click skips to the room.
 *
 * Putting back is the same film run the other way: the chart of the room left is carried into the
 * hall, the page shrinks to the sheet around it, the sheet rolls up and the roll flies to its cradle.
 *
 * Every part is a Web Animation of transform or opacity. Under reduced motion there is no film:
 * the paper comes up and the room is entered.
 */
import { h } from '../dom.js';
import { OPENING, CLOSING } from '../model/places.js';
import { emblemSvg } from '../art.js';
import { stateWords } from '../model/library.js';

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const SMOOTH = 'cubic-bezier(0.37, 0, 0.63, 1)';
const IN = 'cubic-bezier(0.5, 0, 0.75, 0)';
const OUT = 'cubic-bezier(0.25, 1, 0.5, 1)';
const HEAD = 104;      // pixels of the sheet above its chart: the shelf, the title, the facts
const PAD = 26;
const ROLL_WIDE = 1.06;   // the roll is this much wider than its sheet

/** The film's set: the roll lifted out of the room, and the sheet with its rod under where the roll will hang. */
function stage({ hall, scroll, volume, shelf, chart, w = null }) {
  const view = hall.getBoundingClientRect();
  const roll = scroll.querySelector('.mu-scroll__roll');
  const box = roll.getBoundingClientRect();
  const f = volume.facts;
  const box0 = chart?.viewBox?.baseVal;
  const aspect = box0 && box0.height > 0 ? box0.width / box0.height : 1.6;
  // the roll hangs under the top edge of the window and the sheet hangs from the roll: both are sized to fit under it
  const rollRatio = box.height / Math.max(1, box.width);
  let width = Math.min(820, view.width * 0.6);
  let artW = width - 2 * PAD;
  let artH = chart ? artW / aspect : 190;
  // turned to face, the roll is seen a little from above: it grows less in height than in width
  const tall = () => Math.min(width * ROLL_WIDE * rollRatio, view.height * 0.15);
  const fit = () => view.height - 30 - (14 + tall() * 0.86) - HEAD - PAD;
  if (artH > fit()) { artH = Math.max(120, fit()); if (chart) { artW = artH * aspect; width = Math.max(400, artW + 2 * PAD); } }
  const sheetH = HEAD + artH + PAD;
  const rollH = tall();
  const rollY = 14 + rollH / 2;              // the middle of the roll
  const top = rollY + rollH * 0.36;          // the sheet leaves the roll under its belly
  const art = h('div.mu-opening__art', null, chart ?? emblemSvg(volume.id, { label: '' }));
  art.style.width = `${artW}px`;
  art.style.height = `${artH}px`;
  const words = h('div.mu-opening__words', null,
    h('p.mu-caps', null, shelf),
    h('h2.mu-opening__title', null, volume.title || w?.untitled || 'Untitled'),
    h('p.mu-caption', null, w ? w.facts(f.units, f.revealed, w.states[f.state] ?? w.states.untouched) : `${f.units} unit${f.units === 1 ? '' : 's'} · ${f.revealed} revealed · ${stateWords(f.state)}`));
  const sheet = h('div.mu-opening__sheet', null, words, art);
  sheet.style.height = `${sheetH}px`;
  const rod = h('div.mu-opening__rod', { 'aria-hidden': 'true' });
  const clip = h('div.mu-opening__clip', null, sheet, rod);
  clip.style.width = `${width}px`;
  clip.style.height = `${sheetH + 16}px`;
  clip.style.left = `${view.width / 2 - width / 2}px`;
  clip.style.top = `${top}px`;
  // the flyer is the scroll's own roll, lifted out of the room so the room's transform no longer carries it
  const flyer = h('div.mu-opening__flyer', { 'aria-hidden': 'true', dataset: { tone: scroll.closest('.mu-case')?.dataset.tone } }, roll.cloneNode(true));
  flyer.style.left = `${box.left - view.left}px`;
  flyer.style.top = `${box.top - view.top}px`;
  flyer.style.width = `${box.width}px`;
  flyer.style.height = `${box.height}px`;
  const esc = h('p.mu-label.mu-opening__esc', null, w?.opening ?? 'Esc puts it back · Enter opens it');
  const layer = h('div.mu-opening', { role: 'status', 'aria-label': `${volume.title}` }, clip, flyer, esc);
  const scale = (width * ROLL_WIDE) / Math.max(1, box.width);
  const flat = rollH / Math.max(1, box.height * scale);   // 1 = as fat as it lay
  const dx = view.left + view.width / 2 - (box.left + box.width / 2);
  const dy = view.top + rollY - (box.top + box.height / 2);
  // four legs: rise, slide out clear of the case, rise to the eye, turn to face
  const legs = [
    { transform: 'translate(0px, 0px) scale(1, 1)', offset: 0, easing: SMOOTH },
    { transform: `translate(0px, ${-0.2 * box.height - 4}px) scale(1.06, 1.06)`, offset: 0.16, easing: SMOOTH },
    { transform: `translate(${dx * 0.08}px, ${-0.5 * box.height - 8}px) scale(${1 + (scale - 1) * 0.3}, ${1 + (scale - 1) * 0.3})`, offset: 0.44, easing: SMOOTH },
    { transform: `translate(${dx * 0.62}px, ${dy * 0.82}px) scale(${1 + (scale - 1) * 0.74}, ${(1 + (scale - 1) * 0.74) * (1 + (flat - 1) * 0.5)})`, offset: 0.78, easing: SMOOTH },
    { transform: `translate(${dx}px, ${dy}px) scale(${scale}, ${scale * flat})`, offset: 1 },
  ];
  return { view, layer, clip, sheet, rod, art, words, flyer, esc, legs, sheetH, aspect };
}

/** The part of a box a picture of this aspect fills when it is fitted inside and centred. */
export function contain(box, aspect) {
  const a = Math.max(0.2, aspect);
  const width = Math.min(box.width, box.height * a);
  const height = width / a;
  const left = box.left + (box.width - width) / 2;
  const top = box.top + (box.height - height) / 2;
  return { left, top, width, height };
}

/**
 * The move of the whole sheet that carries the chart drawn on it from `from` to `to` (both window
 * boxes): the sheet scales about its own top left corner (`clip` is where that corner stands), so the
 * chart lands exactly where the course room draws it and the sheet's margin grows only as much as the
 * chart does. No frame shows a bare sheet larger than the window.
 * @param {DOMRectInit} clip the sheet's top left corner (left, top)
 * @param {DOMRectInit} from the chart's box now
 * @param {DOMRectInit} to where the course room draws it
 * @returns {{ k: number, x: number, y: number, transform: string }}
 */
export function carrySheet(clip, from, to) {
  const k = to.width / Math.max(1, from.width);
  const x = to.left - clip.left - k * (from.left - clip.left);
  const y = to.top - clip.top - k * (from.top - clip.top);
  return { k, x, y, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${k.toFixed(4)})` };
}

/** The page column and the plate's frame of the course room (base.css .mu-page, controls.css .mu-plate), in pixels. */
const PAGE = Object.freeze({ max: 1088, gutter: 24, inset: 6.5, top: 252 });

/**
 * Where the course room will draw its chart: where it stood last in a window of this size, else where
 * the page column puts a chart of this aspect.
 * @returns {DOMRectInit} left, top, width and height in window pixels
 */
export function chartTarget(view, aspect, known = null) {
  if (known) return known;
  const page = Math.min(PAGE.max, view.width - 2 * PAGE.gutter);
  const width = page - 2 * PAGE.inset;
  const left = view.left + (view.width - page) / 2 + PAGE.inset;
  const top = view.top + PAGE.top;
  const height = width / Math.max(0.2, aspect);
  return { left, top, width, height };
}

/**
 * @param {{ hall: HTMLElement, scroll: HTMLElement, volume: object, shelf: string, places: object, calm: boolean, chart?: SVGElement|null }} o
 *   `chart` is the course's chart as the course room draws it (map.js `chartOf`), or null when it could not be drawn
 * @returns {{ done: Promise<'opened'|'put-back'>, cancel: () => void, skip: () => void }}
 */
export function openScroll({ hall, scroll, volume, shelf, places, calm, chart = null, words = null }) {
  let settle;
  const done = new Promise((resolve) => { settle = resolve; });
  const paper = places.paper;
  if (calm || typeof scroll.animate !== 'function') {
    const fade = paper.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' });
    (fade ? fade.finished : Promise.resolve()).then(() => { paper.style.opacity = '1'; fade?.cancel(); settle('opened'); });
    return { done, cancel() {}, skip() {} };
  }
  const set = stage({ hall, scroll, volume, shelf, chart, w: words });
  hall.append(set.layer);
  hall.dataset.cine = '1';
  scroll.dataset.out = '1';
  const t0 = OPENING.takeOut;
  const total = t0 + OPENING.unroll + OPENING.hold;
  const first = [
    set.flyer.animate(set.legs, { duration: t0, fill: 'both' }),
    set.sheet.animate([{ transform: 'translateY(-101%)' }, { transform: 'translateY(0)' }], { duration: OPENING.unroll, delay: t0, fill: 'both', easing: EASE }),
    set.rod.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${set.sheetH}px)` }], { duration: OPENING.unroll, delay: t0, fill: 'both', easing: EASE }),
    set.rod.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: t0, fill: 'both' }),
    set.esc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: t0 * 0.5, fill: 'both' }),
    // a silent clock: the hold at the end of the first act
    set.layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: total, fill: 'both' }),
  ];
  let second = [];
  let act = 1;          // 1 coming out and unrolling, 2 growing into the page, 0 over
  let backwards = false;
  const clear = () => {
    for (const a of [...first, ...second]) a.cancel();
    set.layer.remove();
    delete hall.dataset.cine;
    delete scroll.dataset.out;
  };
  const end = (how) => {
    if (act === 0) return;
    act = 0;
    clearInterval(watch);
    if (how === 'opened') { paper.style.opacity = '1'; for (const a of [...first, ...second]) a.cancel(); set.layer.remove(); } else { places.drop(); clear(); }
    settle(how);
  };
  function become() {
    // the second act: the chart is handed to the veil where it stands, and the sheet grows into the page behind it
    act = 2;
    const from = contain(set.art.getBoundingClientRect(), set.aspect);
    const to = chartTarget(set.view, set.aspect, places.chartAt);
    // the sheet travels with its chart: the chart lands where the course room draws it and the sheet's
    // margin becomes the map's page as the paper comes up round it; the sheet never outgrows its chart
    const move = carrySheet(set.clip.getBoundingClientRect(), from, to);
    set.clip.style.transformOrigin = '0 0';
    if (chart) {
      // a copy on the veil's tray stays over the paper, so the room arrives round the same picture
      places.carry(chart.cloneNode(true), from);
      set.art.style.opacity = '0';
      places.settle(to, OPENING.dive, SMOOTH);
    }
    second = [
      set.clip.animate([{ transform: 'translate(0px, 0px) scale(1)' }, { transform: move.transform }], { duration: OPENING.dive, fill: 'both', easing: SMOOTH }),
      // the title stays on the sheet until the paper is up: the map's page carries the same title, so the sheet is never bare
      set.words.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: OPENING.dive, fill: 'both' }),
      set.rod.animate([{ opacity: 1 }, { opacity: 0 }], { duration: OPENING.dive * 0.3, fill: 'both' }),
      set.esc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'both' }),
      set.flyer.animate([{ transform: set.legs[4].transform }, { transform: `${set.legs[4].transform} translateY(-${Math.round(set.view.height * 0.5)}px)` }], { duration: OPENING.dive, fill: 'both', easing: IN }),
      // the paper of the map's page comes up round the travelling sheet, so the sheet's margin turns into the page
      paper.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OPENING.dive * 0.7, delay: OPENING.dive * 0.3, fill: 'both', easing: 'ease-in' }),
    ];
    second[second.length - 1].finished.then(() => end('opened'), () => undefined);
  }
  const watch = setInterval(() => {
    if (act !== 1) return;
    const t = first[first.length - 1].currentTime ?? 0;
    if (!backwards && t >= total) become();
    if (backwards && t <= 0) end('put-back');
  }, 40);
  return {
    done,
    cancel() { if (act !== 1 || backwards) return; backwards = true; for (const a of first) { a.playbackRate = -1.6; a.play(); } },
    skip() { if (act === 0 || backwards) return; places.drop(); end('opened'); },
  };
}

/**
 * The way back: what the veil carries (the chart of the room just left) is set down on the sheet,
 * the page shrinks to the sheet, the sheet rolls up and the roll flies to its cradle.
 * @param {{ hall: HTMLElement, scroll: HTMLElement, volume: object, shelf: string, places: object }} o
 * @returns {Promise<void>} resolves when the scroll lies in its cradle
 */
export async function closeScroll({ hall, scroll, volume, shelf, places, words = null }) {
  const carried = places.carried;
  // the sheet shows the same chart the tray carries: a clean copy, without the tray's own place and size
  let copy = null;
  if (carried) { copy = carried.node.cloneNode(true); copy.classList.remove('mu-veil__carried'); copy.removeAttribute('style'); }
  const set = stage({ hall, scroll, volume, shelf, chart: copy, w: words });
  const paper = places.paper;
  const last = set.legs[4].transform;
  set.flyer.style.transform = last;
  set.rod.style.transform = `translateY(${set.sheetH}px)`;
  set.esc.remove();
  if (carried) set.art.style.opacity = '0';
  hall.append(set.layer);
  hall.dataset.cine = '1';
  scroll.dataset.out = '1';
  // the page gathers back to the sheet the way it grew: the sheet starts where its chart stands in the room and travels with it
  const home = contain(set.art.getBoundingClientRect(), set.aspect);
  const away = carrySheet(set.clip.getBoundingClientRect(), home, carried ? carried.at : chartTarget(set.view, set.aspect, places.chartAt));
  set.clip.style.transformOrigin = '0 0';
  const run = (node, frames, o) => node.animate(frames, { fill: 'both', ...o }).finished.catch(() => undefined);
  try {
    // the page shrinks to the sheet while the chart finds its place on it
    await Promise.all([
      carried ? places.settle(home, CLOSING.gather, OUT) : null,
      run(set.clip, [{ transform: away.transform }, { transform: 'translate(0px, 0px) scale(1)' }], { duration: CLOSING.gather, easing: OUT }),
      run(set.words, [{ opacity: 0 }, { opacity: 1 }], { duration: CLOSING.gather, easing: 'ease-in' }),
      run(set.flyer, [{ transform: `${last} translateY(-${Math.round(set.view.height * 0.5)}px)` }, { transform: last }], { duration: CLOSING.gather, easing: OUT }),
      run(paper, [{ opacity: 1 }, { opacity: 0 }], { duration: CLOSING.gather * 0.6, easing: 'ease-out' }),
    ]);
    paper.style.opacity = '0';
    set.art.style.opacity = '1';
    places.drop();
    // the sheet rolls up into the roll
    await Promise.all([
      run(set.sheet, [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], { duration: CLOSING.rollUp, easing: EASE }),
      run(set.rod, [{ transform: `translateY(${set.sheetH}px)` }, { transform: 'translateY(0px)' }], { duration: CLOSING.rollUp, easing: EASE }),
    ]);
    set.rod.style.opacity = '0';
    // and the roll goes back the way it came
    await run(set.flyer, [...set.legs].reverse().map((leg, i, all) => ({ transform: leg.transform, offset: 1 - leg.offset, easing: i < all.length - 1 ? SMOOTH : undefined })), { duration: CLOSING.putBack });
  } finally {
    paper.style.opacity = '0';
    places.drop();
    set.layer.remove();
    delete hall.dataset.cine;
    delete scroll.dataset.out;
  }
}
