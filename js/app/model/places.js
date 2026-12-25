/**
 * Which transition joins two places, and how long each part of it lasts. Pure.
 *
 *   door     title -> hall: two door leaves swing shut over the title page, the hall is built behind
 *            them, they swing open and the eye walks in from the hall's own door to where it stood
 *   dive     hall -> course room, after a scroll was taken out and unrolled (hall/open.js): the
 *            sheet grows into the page and the chart drawn on it is set down as the room's chart
 *   shelve   course room -> hall: the same film backwards. The room's chart is carried into the
 *            hall, the page shrinks to the sheet, the sheet rolls up, the roll flies to its cradle
 *   gallery  lesson -> hall: a run down a gallery of arches into white, then the hall
 *   sheet    course room -> lesson: the map is dived into at the lesson's station and the lesson
 *            room grows out of that point while its parchment rail unrolls
 *   roll     lesson -> course room: the rail rolls up and the map draws back from the station
 *   fade     everything else
 *
 * Every part animates transform or opacity only. Under reduced motion every kind is one short fade.
 */
export const KINDS = Object.freeze(['boot', 'door', 'dive', 'shelve', 'gallery', 'sheet', 'roll', 'fade']);

/** Milliseconds. The predecessor's timings, shortened where it kept the reader waiting (gallery). */
export const TIMING = Object.freeze({
  fadeOut: 200, fadeIn: 330, calm: 150, note: 700,
  irisShut: 900, leaves: 1100, settle: 1800,
  galleryRun: 1100, galleryEmerge: 700,
  sheetUnroll: 900, rollUp: 300, fold: 450,
  stationDive: 380, setDown: 620,
});

/** Parts of the scroll opening, in milliseconds from its start (the predecessor's legs at 1.3 x pace). */
export const OPENING = Object.freeze({ flight: 600, takeOut: 1150, unroll: 1150, hold: 230, dive: 810 });
/** Parts of putting a scroll back: the page gathers to the sheet, the sheet rolls up, the roll flies home. */
export const CLOSING = Object.freeze({ gather: 560, rollUp: 520, putBack: 820, stepBack: 700 });

/**
 * @param {string|null} from name of the route being left (null at boot)
 * @param {string} to name of the route being entered
 * @param {string|null} [hint] 'dive' when the hall has already played the opening of a scroll
 * @returns {typeof KINDS[number]}
 */
export function transitionKind(from, to, hint = null) {
  if (from === null || from === undefined) return 'boot';
  if (from === 'title' && to === 'hub') return 'door';
  if (from === 'hub' && to === 'course') return hint === 'dive' ? 'dive' : 'fade';
  if (from === 'course' && to === 'hub') return 'shelve';
  if (from === 'step' && to === 'hub') return 'gallery';
  if (from === 'course' && to === 'step') return 'sheet';
  if (from === 'step' && to === 'course') return 'roll';
  return 'fade';
}

/**
 * How long the leaving and the arriving half of a transition take.
 * @param {typeof KINDS[number]} kind
 * @param {boolean} calm reduced motion
 * @returns {{ leave: number, arrive: number }}
 */
export function transitionTime(kind, calm) {
  if (calm) return { leave: kind === 'boot' || kind === 'dive' ? 0 : TIMING.calm, arrive: TIMING.calm };
  switch (kind) {
    case 'boot': return { leave: 0, arrive: TIMING.fadeIn };
    case 'door': return { leave: TIMING.irisShut, arrive: TIMING.settle };
    case 'dive': return { leave: 0, arrive: TIMING.setDown };
    case 'shelve': return { leave: TIMING.fadeOut, arrive: CLOSING.gather + CLOSING.rollUp + CLOSING.putBack };
    case 'gallery': return { leave: TIMING.fadeOut + TIMING.galleryRun, arrive: TIMING.galleryEmerge };
    case 'sheet': return { leave: TIMING.stationDive, arrive: TIMING.sheetUnroll };
    case 'roll': return { leave: TIMING.rollUp, arrive: TIMING.fadeIn };
    default: return { leave: TIMING.fadeOut, arrive: TIMING.fadeIn };
  }
}
