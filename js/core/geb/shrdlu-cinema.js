/**
 * The computed core of the SHRDLU deep dive hosted on episode 9 (plan s5.dv21, docs/rebuild/geb-study/coverage/s5.json).
 * Our own blocks world and our own sentences: no line of Winograd's published transcript is reproduced; the mechanisms
 * (reference by recency and contrast, a goal tree read upward for why and downward for how, an event record that rebuilds
 * past scenes, rules of ownership, an existence question answered by search, one definition used to test and to build,
 * root analysis of words, a closed vocabulary) are modelled in a few pages. Pure: no DOM, no clock, no Math.random.
 */

// ---- names -----------------------------------------------------------------------------------------------------------------
export const letters = (s) => [...s.toUpperCase().replace(/[^A-Z]/g, '')].sort().join('');
/** A commonly cited order of English letters by frequency (Wikipedia, "Letter frequency"); the Linotype's first columns follow it roughly. */
export const FREQ_ORDER = 'ETAOINSHRDLCUMWFGYPBVKJXQZ';
export const LINOTYPE = 'ETAOINSHRDLU';
export const topOverlap = (n) => [...LINOTYPE.slice(0, n)].filter((c) => FREQ_ORDER.slice(0, n).includes(c)).length;

// ---- the world ---------------------------------------------------------------------------------------------------------------
const O = (id, shape, colour, size, on) => Object.freeze({ id, shape, colour, size, on });
/** Sizes in table units: [width, height]. `on` is what the object rests on (or is inside, for the box). */
export const WORLD = Object.freeze([
  O('R1', 'block', 'red', [2, 2], 'table'), O('R2', 'block', 'red', [1, 1], 'table'),
  O('G1', 'block', 'green', [2, 2], 'table'), O('G2', 'block', 'green', [1, 1], 'R1'),
  O('B1', 'block', 'blue', [1, 2], 'box'), O('Y1', 'block', 'gold', [1, 3], 'table'),
  O('P1', 'pyramid', 'green', [1, 1], 'G2'), O('P2', 'pyramid', 'blue', [1, 1], 'box'), O('P3', 'pyramid', 'red', [1, 2], 'G1'),
  O('BOX', 'box', 'brass', [3, 2], 'table'),
]);
export const byId = (w, id) => w.find((o) => o.id === id);
/** What directly rests on x (or lies in it, for the box). */
export const supported = (w, id) => w.filter((o) => o.on === id).map((o) => o.id);
export const area = (o) => o.size[0] * o.size[1];

// ---- reference ------------------------------------------------------------------------------------------------------------
/** A phrase: { det: 'the' | 'a', shape, colour?, size?: 'big' | 'small' | 'tall', one?: true (contrast with the last size) }.
 *  Returns { pick, candidates, said }: said is 'picked', 'assumed' (chosen by focus or contrast and said aloud) or 'which?'. */
export function resolve(w, phrase, focus = []) {
  let c = w.filter((o) => (!phrase.shape || o.shape === phrase.shape) && (!phrase.colour || o.colour === phrase.colour));
  if (phrase.size === 'big') { const m = Math.max(...c.map(area)); c = c.filter((o) => area(o) === m); }
  if (phrase.size === 'small') { const m = Math.min(...c.map(area)); c = c.filter((o) => area(o) === m); }
  if (phrase.size === 'tall') { const m = Math.max(...c.map((o) => o.size[1])); c = c.filter((o) => o.size[1] === m); }
  const candidates = c.map((o) => o.id);
  if (candidates.length === 1) return { pick: candidates[0], candidates, said: 'picked' };
  if (phrase.det === 'a' && candidates.length) return { pick: candidates[0], candidates, said: 'picked' };
  const recent = focus.filter((id) => candidates.includes(id));
  if (recent.length) return { pick: recent.at(-1), candidates, said: 'assumed' };
  return { pick: null, candidates, said: 'which?' };
}
const F = (text, phrase, focus, want, wrong = false) => Object.freeze({ text, phrase: Object.freeze(phrase), focus: Object.freeze(focus), want, wrong });
/** Twenty phrases of our own: what the resolver should do with each. One is a wrong guess by recency, said aloud. */
export const PHRASES = Object.freeze([
  F('the tall block', { det: 'the', shape: 'block', size: 'tall' }, [], 'Y1'),
  F('the pyramid', { det: 'the', shape: 'pyramid' }, [], null),
  F('the pyramid (just named: the blue one)', { det: 'the', shape: 'pyramid' }, ['P2'], 'P2'),
  F('the red pyramid', { det: 'the', shape: 'pyramid', colour: 'red' }, [], 'P3'),
  F('the big red block', { det: 'the', shape: 'block', colour: 'red', size: 'big' }, [], 'R1'),
  F('a small one (after "big red block")', { det: 'the', shape: 'block', colour: 'red', size: 'small' }, ['R1'], 'R2'),
  F('the green block', { det: 'the', shape: 'block', colour: 'green' }, [], null),
  F('the green block (the one just moved)', { det: 'the', shape: 'block', colour: 'green' }, ['G2'], 'G2'),
  F('the blue block', { det: 'the', shape: 'block', colour: 'blue' }, [], 'B1'),
  F('the box', { det: 'the', shape: 'box' }, [], 'BOX'),
  F('a pyramid', { det: 'a', shape: 'pyramid' }, [], 'P1'),
  F('a green block', { det: 'a', shape: 'block', colour: 'green' }, [], 'G1'),
  F('the small green block', { det: 'the', shape: 'block', colour: 'green', size: 'small' }, [], 'G2'),
  F('the big green block', { det: 'the', shape: 'block', colour: 'green', size: 'big' }, [], 'G1'),
  F('the gold block', { det: 'the', shape: 'block', colour: 'gold' }, [], 'Y1'),
  F('the green pyramid', { det: 'the', shape: 'pyramid', colour: 'green' }, [], 'P1'),
  F('the blue pyramid', { det: 'the', shape: 'pyramid', colour: 'blue' }, [], 'P2'),
  F('the red block (meant the small one)', { det: 'the', shape: 'block', colour: 'red' }, ['R1'], 'R2', true),
  F('the block', { det: 'the', shape: 'block' }, [], null),
  F('the block (just named: the gold one)', { det: 'the', shape: 'block' }, ['Y1'], 'Y1'),
]);

// ---- the goal tree and the event record ----------------------------------------------------------------------------------
/** Build a stack (bottom first) on the table, clearing as needed; returns { tree, events }. */
export function stackPlan(w0, ids) {
  let w = w0.map((o) => ({ ...o })); const nodes = []; const events = []; let t = 0;
  const node = (say, parent) => { const n = { id: nodes.length, say, parent, kids: [] }; nodes.push(n); if (parent !== null) nodes[parent].kids.push(n.id); return n.id; };
  const move = (x, to, parent) => { const g = node(`put ${x} on ${to}`, parent); events.push({ t: t += 1, x, from: w.find((o) => o.id === x).on, to, goal: g }); w = w.map((o) => (o.id === x ? { ...o, on: to } : o)); return g; };
  const clear = (y, parent) => { const above = w.filter((o) => o.on === y).map((o) => o.id); if (!above.length) return; const g = node(`clear ${y}`, parent); for (const a of above) { clear(a, g); move(a, 'table', g); } };
  const root = node(`stack ${ids.join(', ')}`, null);
  ids.forEach((x, i) => { const to = i ? ids[i - 1] : 'table'; const g = node(`get ${x} onto ${to}`, root); clear(x, g); if (to !== 'table') clear(to, g); move(x, to, g); });
  return { tree: nodes, events, world: w };
}
export const why = (tree, id) => (tree[id].parent === null ? 'because you asked' : tree[tree[id].parent].say);
export const how = (tree, id) => tree[id].kids.map((k) => tree[k].say);
/** Undo events back to time t: the scene as it was then. */
export function sceneAt(wEnd, events, t) {
  let w = wEnd.map((o) => ({ ...o }));
  for (const e of [...events].reverse()) { if (e.t <= t) break; w = w.map((o) => (o.id === e.x ? { ...o, on: e.from } : o)); }
  return w;
}

// ---- knowledge and deduction ---------------------------------------------------------------------------------------------------
/** Told: "the blue pyramid is mine"; "I own every block that is not red, but nothing that supports a pyramid". */
export function owns(w, id) {
  const o = byId(w, id); if (id === 'P2') return true;
  const supportsPyramid = supported(w, id).some((s) => byId(w, s).shape === 'pyramid');
  return o.shape === 'block' && o.colour !== 'red' && !supportsPyramid;
}
/** "Can an X support a Y?" answered by searching the scene: 'yes' with an example, else "I don't know" (never 'no'). */
export function canSupport(w, below, above) {
  const ex = w.find((o) => o.shape === below && supported(w, o.id).some((s) => byId(w, s).shape === above));
  return ex ? { answer: 'yes', example: ex.id } : { answer: "I don't know" };
}
/** What the hand's code forbids (the deduction routines cannot see it): nothing can rest on a pyramid's point. */
export const handAllows = (w, x, to) => to === 'table' || to === 'box' || byId(w, to).shape !== 'pyramid';
export const ANIMATE = Object.freeze(new Set(['you', 'I']));
export const canPickUp = (agent) => ANIMATE.has(agent);

// ---- a word defined, a name given ----------------------------------------------------------------------------------------------
/** A steeple: a stack of two green blocks and a pyramid, bottom to top. */
export function isSteeple(w, ids) {
  if (ids.length !== 3) return false; const [a, b, c] = ids.map((i) => byId(w, i));
  return a.shape === 'block' && a.colour === 'green' && b.shape === 'block' && b.colour === 'green' && c.shape === 'pyramid' && b.on === a.id && c.on === b.id;
}
/** Every stack of three standing in a world (bottom to top). */
export function stacksOf3(w) { const out = []; for (const a of w) if (a.on === 'table') for (const b of supported(w, a.id)) for (const c of supported(w, b)) out.push([a.id, b, c]); return out; }
export const biggest = (w, shape = 'block') => w.filter((o) => o.shape === shape).reduce((m, o) => (area(o) > area(m) ? o : m)).id;
const ROOTS = Object.freeze(['little', 'big', 'tall', 'small', 'wide', 'narrow', 'large', 'short', 'green', 'red', 'pick', 'stack', 'put', 'touch', 'drop', 'own', 'support', 'block', 'pyramid', 'box']);
/** Root analysis: strip one ending (est, er, s, ed, ing), undoing a doubled consonant or a dropped e. null when no root fits. */
export function rootOf(word) {
  if (ROOTS.includes(word)) return { root: word, ending: '' };
  for (const end of ['est', 'er', 'ing', 'ed', 's']) {
    if (!word.endsWith(end)) continue; const stem = word.slice(0, -end.length);
    for (const r of [stem, stem + 'e', stem.slice(0, -1), stem.replace(/i$/, 'y')]) if (ROOTS.includes(r)) return { root: r, ending: end };
  }
  return null;
}
export const WORDS = Object.freeze(['littlest', 'biggest', 'taller', 'smallest', 'wider', 'narrowest', 'larger', 'shortest', 'picked', 'stacking', 'touched', 'dropped', 'owns', 'supports', 'blocks', 'pyramids', 'boxes', 'worst', 'better', 'kicked']);
/** A polite question is a command in disguise. */
export const asCommand = (s) => { const m = /^(?:will|would|could|can) you (?:please |kindly )?(.+?)\??$/i.exec(s.trim()); return m ? m[1] : null; };

// ---- the bottle -------------------------------------------------------------------------------------------------------------------
export const VOCAB = Object.freeze(new Set(['pick', 'up', 'put', 'on', 'in', 'the', 'a', 'block', 'pyramid', 'box', 'red', 'green', 'blue', 'gold', 'big', 'small', 'tall', 'stack', 'how', 'many', 'why', 'did', 'you', 'is', 'there', 'what', 'supports', 'own', 'i', 'clear', 'it', 'blocks', 'pyramids', 'touch', 'when', 'call', 'steeple', 'thank']));
export const takes = (request) => request.toLowerCase().replace(/[?.!,]/g, '').split(/\s+/).every((w) => VOCAB.has(w));
export const REQUESTS = Object.freeze(['pick up the red block', 'put the blue pyramid in the box', 'how many blocks are there', 'why did you clear it', 'is there a steeple', 'what supports the green pyramid',
  'stack the green blocks', 'when did you touch the gold block', 'call it a steeple', 'do you own the box', 'fetch a cup of tea', 'change the light bulb', 'are you tired', 'why do you dislike the red block',
  'put the block on the moon', 'what is a dog', 'sing a song', 'how many pyramids are in the box', 'is the box red', 'paint the box green']);
