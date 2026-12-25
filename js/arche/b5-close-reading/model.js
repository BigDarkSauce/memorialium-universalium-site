/**
 * Pattern B5: the mu-read/1 model of a close reading, and its checker. Pure. Read FORM.md first.
 *
 *   model = { format: 'mu-read/1',
 *             passage: { claim, title?, author?, stanzas: [[line, ...], ...] },     the passage verbatim, in its lines
 *             devices: [{ id, label: { en, ru } }],     the closed list of devices a learner may name
 *             frames:  [{ id, label: { en, ru } }],     the frames the document reads in (formal, thematic, historical ...)
 *             annotations: [{ id, line, text, nth?, device | null, note?, sound?, claim }],
 *             readings: [{ id, claim, frame, by: 'document' | 'ours', spans: [annotation id], evaluative, computed? }] }
 *
 * A span is the `nth` occurrence (default the only one) of `text` in line `line`: an exact character range of the
 * passage, computed, never stored as offsets that could drift. A rhyme mark (device 'rhyme') stands on its line's
 * last word and carries the sound it shares; a stanza's scheme is counted from those marks, so a stated scheme
 * that disagrees with the count is refused.
 *
 *   linesOf(model)            -> [{ n, stanza, text }]   numbered through the stanzas from 1
 *   spanOf(model, annotation) -> { line, from, to } | null
 *   schemeOf(model, stanza)   -> 'abab..' ('?' for a line with no rhyme mark)
 *   checkRead(model, { claims }) -> faults
 */
export const FORMAT = 'mu-read/1';
export const BY = Object.freeze(['document', 'ours']);
/** A lemma (the span quoted in the margin) and a note must stand beside a line, on a phone as well. */
export const LEMMA_CHARS = 34;
export const NOTE_CHARS = 24;
const LANGS = Object.freeze(['en', 'ru']);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });

export function linesOf(model) {
  const out = [];
  list(model?.passage?.stanzas).forEach((stanza, s) => list(stanza).forEach((text) => out.push({ n: out.length + 1, stanza: s + 1, text: String(text) })));
  return out;
}

/** Every start of `text` in `line`. */
function startsOf(line, text) {
  const out = [];
  if (!text) return out;
  for (let at = line.indexOf(text); at >= 0; at = line.indexOf(text, at + 1)) out.push(at);
  return out;
}

export function spanOf(model, a) {
  const line = linesOf(model)[Number(a?.line) - 1];
  if (!line || typeof a.text !== 'string') return null;
  const starts = startsOf(line.text, a.text);
  const nth = a.nth === undefined ? (starts.length === 1 ? 1 : null) : a.nth;
  if (!Number.isInteger(nth) || nth < 1 || nth > starts.length) return null;
  const from = starts[nth - 1];
  return { line: line.n, from, to: from + a.text.length };
}

const lastWord = (text) => (String(text).match(/[\p{L}’'-]+(?=[^\p{L}]*$)/u) ?? [''])[0];

export function schemeOf(model, stanza) {
  const lines = linesOf(model).filter((l) => l.stanza === stanza);
  const marks = new Map(list(model.annotations).filter((a) => a.device === 'rhyme').map((a) => [Number(a.line), a.sound]));
  const letters = new Map();
  return lines.map((l) => {
    const sound = marks.get(l.n);
    if (typeof sound !== 'string' || sound === '') return '?';
    if (!letters.has(sound)) letters.set(sound, String.fromCharCode(97 + letters.size));
    return letters.get(sound);
  }).join('');
}

function annotationFaults(model, claims) {
  const out = [];
  const devices = new Set(list(model.devices).map((d) => d.id));
  const lines = linesOf(model);
  for (const a of list(model.annotations)) {
    if (!spanOf(model, a)) out.push(fault('b5-span', a.id, `"${a.id}": "${String(a.text)}" is not exactly once (or at the given place) in line ${String(a.line)}`));
    if (a.device !== null && !devices.has(a.device)) out.push(fault('b5-device', a.id, `"${a.id}" names "${String(a.device)}", which is not in the list of devices`));
    if (a.device === null && !LANGS.every((l) => typeof a.note?.[l] === 'string' && a.note[l].trim() !== '')) out.push(fault('b5-note', a.id, `"${a.id}" marks a span with no device, so it needs a note in English and Russian`));
    if (!claims.has(a.claim)) out.push(fault('b5-claim', a.id, `"${a.id}" rests on "${String(a.claim)}", which is not a claim of the lesson`));
    if (String(a.text ?? '').length > LEMMA_CHARS) out.push(fault('b5-gloss-length', a.id, `"${a.id}": a lemma of more than ${LEMMA_CHARS} characters does not fit the margin`));
    for (const l of LANGS) if (String(a.note?.[l] ?? '').length > NOTE_CHARS) out.push(fault('b5-gloss-length', a.id, `"${a.id}": its ${l} note is over ${NOTE_CHARS} characters`));
    if (a.device === 'rhyme') {
      const line = lines[Number(a.line) - 1];
      if (!line || lastWord(line.text) !== a.text) out.push(fault('b5-rhyme-end', a.id, `"${a.id}": a rhyme mark stands on the last word of its line`));
      if (typeof a.sound !== 'string' || a.sound === '') out.push(fault('b5-rhyme-end', a.id, `"${a.id}": a rhyme mark names the sound it shares`));
    }
  }
  return out;
}

function readingFaults(model, claims) {
  const out = [];
  const anns = new Map(list(model.annotations).map((a) => [a.id, a]));
  const frames = new Set(list(model.frames).map((f) => f.id));
  const used = new Set();
  for (const r of list(model.readings)) {
    const spans = list(r.spans);
    if (spans.length === 0 || spans.some((id) => !anns.has(id))) out.push(fault('b5-reading-span', r.id, `"${r.id}" must rest on one or more spans of the passage`));
    const claim = claims.get(r.claim);
    if (!claim) out.push(fault('b5-claim', r.id, `"${r.id}" rests on "${String(r.claim)}", which is not a claim of the lesson`));
    const want = r.by === 'document' ? 'SOURCE' : r.by === 'ours' ? 'INFERENCE' : null;
    if (!want || (claim && claim.provenance !== want)) out.push(fault('b5-reading-by', r.id, `"${r.id}": a reading by the document is quoted from it (SOURCE); ours is an INFERENCE`));
    if (r.evaluative === true && r.by !== 'document' && spans.length < 2) out.push(fault('b5-evaluative', r.id, `"${r.id}" judges the passage on its own authority, so it rests on two spans or more`));
    if (!frames.has(r.frame)) out.push(fault('b5-frame', r.id, `"${r.id}" names "${String(r.frame)}", which is not a frame of the list`));
    used.add(r.frame);
    if (isObj(r.computed) && typeof r.computed.scheme === 'string') {
      const stanzas = [...new Set(spans.map((id) => linesOf(model)[Number(anns.get(id)?.line) - 1]?.stanza).filter(Boolean))];
      if (stanzas.length !== 1 || schemeOf(model, stanzas[0]) !== r.computed.scheme) out.push(fault('b5-computed', r.id, `"${r.id}" states the scheme "${r.computed.scheme}"; counted from its rhyme marks it is "${stanzas.length === 1 ? schemeOf(model, stanzas[0]) : '?'}"`));
    }
  }
  for (const f of list(model.frames)) if (!used.has(f.id)) out.push(fault('b5-frame', f.id, `the frame "${f.id}" is in the list and no reading uses it`));
  return out;
}

/**
 * @param {object} model mu-read/1
 * @param {{ claims: Map<string, object> }} opts the lesson's claims by id
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function checkRead(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || linesOf(model).length === 0) return [fault('b5-passage', '', `not a ${FORMAT} model with a passage in stanzas`)];
  const out = [];
  if (!claims.has(model.passage.claim)) out.push(fault('b5-claim', 'passage', 'the passage names no claim of the lesson that quotes it'));
  out.push(...annotationFaults(model, claims), ...readingFaults(model, claims));
  return out;
}
