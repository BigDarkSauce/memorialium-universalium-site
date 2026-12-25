// The words of a scene's own controls (caption keys, pins, the notes in the caption's chip).
// Pure: no DOM. A host hands over the same keys in the reader's language (js/app/model/strings.js
// `sceneWords`); a key that is left out, or is of the wrong type, stays English.
//
//   sceneWords(given) -> words    an entry is a string, or a function of the values it is built from

export const SCENE_WORDS = Object.freeze({
  scene: 'Scene',
  steps: 'Steps',
  stepN: (i) => `Step ${i}`,
  back: 'Back', backTitle: 'Back to the hold before (Shift + .)',
  run: 'Run', pause: 'Pause', runTitle: 'Run or pause (Space)',
  step: 'Step', stepTitle: 'Advance to the next event, then hold (.)',
  tick: 'Tick', tickTitle: 'Advance one fixed time step (,)',
  see: 'see',
  seeFrom: (name) => `See from here: ${name}`,
  seenFrom: (name) => `Seen from: ${name}`,
  seeingAs: (name) => `Seeing as ${name} · drag to look · Esc to leave`,
  yourTurn: (names) => `Your turn: change ${names}`,
  noEvent: (seconds) => `No further event within ${seconds} s`,
  povRefused: (name, why) => `Cannot see as ${name}: ${why}`,
  povNotUp: 'it has not risen from the page yet', povCrowd: 'it is a crowd, with no one eye', povWire: 'it is wiring, with no eye',
  // the camera's reason for a view it did not take (js/scene/camera/pov.js REFUSE, English), in the reader's language (round 6:
  // "none of it is drawn now" stood English inside the Russian chip; js/app/model/strings.js RU_POV)
  povReason: (why) => String(why ?? ''),
  // the state a kernel's event names ("balanced", "tips"), as the caption's tag shows it, in the reader's language (platform r5, E:
  // "BALANCED" stood English in the Russian lesson; js/app/model/strings.js RU_EVENTS)
  event: (name) => String(name ?? '').replace(/[-_]+/g, ' '),
});

/**
 * @param {Record<string, string | Function> | null | undefined} given
 * @returns {typeof SCENE_WORDS}
 */
export function sceneWords(given) {
  const out = { ...SCENE_WORDS };
  for (const [key, value] of Object.entries(given ?? {})) {
    if (Object.hasOwn(SCENE_WORDS, key) && typeof value === typeof SCENE_WORDS[key]) out[key] = value;
  }
  return Object.freeze(out);
}

/** The most lines the caption's sentence or its note may take. */
export const CAPTION_LINES = 2;

/**
 * The size grade a caption text is set in so that it stays within CAPTION_LINES lines: 0 as
 * designed, 1 and 2 smaller. Decided from what was measured at grade 0.
 * @param {number} lines the lines the text takes at grade 0 @param {number} [most]
 * @returns {0 | 1 | 2}
 */
export function captionGrade(lines, most = CAPTION_LINES) {
  if (!(lines > most)) return 0;
  return lines <= most * 1.5 ? 1 : 2;
}
