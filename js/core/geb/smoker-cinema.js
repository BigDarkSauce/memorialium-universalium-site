/**
 * Pictures that leave their frames, computed for the deep dive "Pictures that leave their frames"
 * (js/cinema/episodes/ep16-d7.js; docs/rebuild/geb-study/coverage/s5.json, s5.dv5). Pure.
 *
 *   crossings(moves) -> the level tag of an object after each move in or out of a painting ('painted' | 'real')
 *   titleShape(title) -> the shape of a title: name counts, a colon, an article and three words
 *   RHYME (a small table of sound endings) · rhymeKey(word) · scheme(lines) -> e.g. 'AABBA' or 'AABBX'
 *   LIMERICKS: twenty original limericks (last words only) · CLAY: the pipe-to-mortal pairs of the poem, in our words
 *   hiddenAfter(k) -> the parts a picture of the set hides after k mirrors are added (never empty)
 *   ceci(referent) -> the truth of "this is not a pipe" when "this" points at a referent
 */
export function crossings(moves, start = 'painted') {
  const out = []; let level = start;
  for (const m of moves) { if (m === 'out' && level === 'painted') level = 'real'; else if (m === 'in' && level === 'real') level = 'painted'; out.push(level); }
  return out;
}
export function titleShape(title) {
  const [head, tail] = title.split(':'); if (tail === undefined) return null;
  const names = head.split(',').map((s) => s.trim()).filter(Boolean);
  const words = tail.trim().split(/\s+/);
  return { names: names.length, oneWordEach: names.every((n) => !/\s/.test(n)), article: /^an?$/i.test(words[0]), words: words.length - 1 };
}

/** Sound endings, spelled roughly as heard: words rhyme when their keys agree. */
export const RHYME = Object.freeze({
  sea: 'ee', free: 'ee', me: 'ee', see: 'ee', tea: 'ee', key: 'ee', three: 'ee', be: 'ee',
  played: 'ade', fade: 'ade', made: 'ade', shade: 'ade', laid: 'ade', paid: 'ade',
  pipe: 'ipe', ripe: 'ipe', stripe: 'ipe', type: 'ipe',
  frame: 'ame', name: 'ame', same: 'ame', flame: 'ame', claim: 'ame', game: 'ame',
  smoke: 'oke', spoke: 'oke', joke: 'oke', broke: 'oke', woke: 'oke',
  wall: 'all', all: 'all', fall: 'all', small: 'all', hall: 'all',
  notice: 'otice', reason: 'eason', season: 'eason', order: 'order', tune: 'une', moon: 'une', soon: 'une', spoon: 'une',
  ash: 'ash', flash: 'ash', dash: 'ash', clay: 'ay', day: 'ay', gray: 'ay', away: 'ay', say: 'ay',
});
export const rhymeKey = (w) => RHYME[w.toLowerCase()] ?? null;
export function scheme(ends) {
  const letters = []; const keys = [];
  return ends.map((w) => {
    const k = rhymeKey(w); const i = keys.indexOf(k);
    if (k && i >= 0) return letters[i];
    if (keys.length >= 2 && ends.length === 5 && letters.length === 2) return 'X';
    keys.push(k); const l = 'AB'[letters.length] ?? 'X'; letters.push(l); return l;
  }).join('');
}
const L = (a, b, c, d, e) => Object.freeze([a, b, c, d, e]);
export const LIMERICKS = Object.freeze([
  L('sea', 'free', 'played', 'fade', 'notice'), // the crab's song: the last line refuses its rhyme
  L('sea', 'tea', 'smoke', 'joke', 'me'), L('pipe', 'ripe', 'frame', 'name', 'type'), L('wall', 'hall', 'ash', 'flash', 'small'),
  L('clay', 'day', 'smoke', 'broke', 'gray'), L('frame', 'same', 'tune', 'moon', 'game'), L('key', 'three', 'shade', 'made', 'be'),
  L('pipe', 'stripe', 'wall', 'fall', 'type'), L('day', 'say', 'smoke', 'woke', 'away'), L('flame', 'claim', 'ash', 'dash', 'name'),
  L('sea', 'be', 'tune', 'soon', 'see'), L('frame', 'name', 'laid', 'paid', 'claim'), L('wall', 'small', 'spoke', 'joke', 'all'),
  L('clay', 'gray', 'moon', 'spoon', 'reason'), L('pipe', 'type', 'shade', 'fade', 'season'), L('key', 'me', 'ash', 'flash', 'order'),
  L('smoke', 'spoke', 'day', 'say', 'woke'), L('game', 'same', 'fall', 'hall', 'flame'), L('tea', 'three', 'made', 'played', 'free'),
  L('fade', 'shade', 'pipe', 'ripe', 'laid'),
]);
/** The pipe and the smoker, pair by pair (the poem's comparison, in our words). */
export const CLAY = Object.freeze([
  ['made of clay', 'made of earth'], ['white when new', 'fresh when young'], ['burns down', 'life is spent'],
  ['leaves ash', 'returns to dust'], ['snaps when dropped', 'dies, suddenly'], ['burns a careless finger', 'pain comes with it'],
].map(([pipe, mortal]) => Object.freeze({ pipe, mortal })));

/** The set (a screen and a camera) and k mirrors: each mirror shows one hidden back and has a back of its own. */
export function hiddenAfter(k) {
  let hidden = ['back of the set', 'the cord', 'inside the set'];
  for (let i = 1; i <= k; i += 1) hidden = [...hidden.slice(1), `back of mirror ${i}`];
  return hidden;
}
/** "This is not a pipe", with "this" pointing at a referent. */
export const REFERENTS = Object.freeze([
  Object.freeze({ id: 'drawing', name: 'the painted pipe', isPipe: false, holdsSentence: false }),
  Object.freeze({ id: 'painting', name: 'the whole painting', isPipe: false, holdsSentence: true }),
  Object.freeze({ id: 'real', name: 'the real pipe set above it', isPipe: true, holdsSentence: false }),
]);
export const ceci = (r) => !r.isPipe;
