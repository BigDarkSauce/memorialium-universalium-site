/**
 * Episode 14, deep dive 10: "Jukeboxes, keys and a record in space" (plan s2.dv14; chapter VI, sections D to F, "The
 * location of meaning"; docs/rebuild/geb-study/phase3/ch06.md). The plan's own station does not exist yet; it branches
 * from episode 14's fold scene, the nearest (DNA as both message and the maker of its decoder):
 *   doorbell  a card player against a doorbell: the player's output follows its card hole by hole (24 cards checked),
 *             the bell plays its stored tune whatever is pressed; four criteria of revelation ticked for record, jukebox
 *             and DNA, which sits in between; a spectrum from smashed record to scrambled call.
 *   key       an iron key with no lock: trigger view and implicit view; a substitution code recovered from its text alone
 *             (all 24 keys tried): long text leaves one reading, short text several; the cell's decoder was made by earlier DNA.
 *   bottle    a bottle with a disc drifts to a shore: shape, spiral, sound, effect; a 20-minute side at 33⅓ rpm holds about
 *             440 m of groove; repeated motifs show autocorrelation peaks, chance signals none (24 signals).
 */
import { withModels } from '../dive-kit.js';
import { playCard, ringBell, autocorr, grooveLength, permutations } from '../../core/geb/replication-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease, lerp3 } from './ep14-parts.js';
import { stood, holdUp, under, pin, rod, span, bounds, zeroLine, phonedPlay, FLOOR } from './ep14-stand-g.js';

export const ANCHORS = Object.freeze({
  domain: 'Players, keys and drift',
  anchors: Object.freeze([
    Object.freeze({ noun: 'music box', shares: 'a card read hole by hole plays its own tune' }),
    Object.freeze({ noun: 'key', shares: 'its cuts imply the lock it was made for' }),
    Object.freeze({ noun: 'bottle', shares: 'carries a message across water to an unknown reader' }),
    Object.freeze({ noun: 'gramophone record', shares: 'a spiral groove that holds sound for a player' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const CARDS = Array.from({ length: 24 }, (_, k) => { let x = 17 + k * 389; return [...Array(8)].map(() => { x = (x * 1103515245 + 12345) % 2147483648; return (x >>> 16) & 1 ? '1' : '0'; }).join(''); });
const flip = (card, i) => card.slice(0, i) + (card[i] === '1' ? '0' : '1') + card.slice(i + 1);
/** Criterion 2 on a device: changing input position i changes output position i, and nothing else. */
const followsPositions = (dev, card) => [...card].every((_, i) => { const a = dev(card); const b = dev(flip(card, i)); return a.every((x, j) => (j === i ? x !== b[j] : x === b[j])); });
export const CRITERIA = Object.freeze(['music not hidden in the player', 'parts match parts', 'other inputs, other outputs', 'message and player separate']);
/** Our reading of the chapter: ✓ met, ✗ not, ½ partly (record, jukebox, DNA). */
export const TICKS = Object.freeze({ record: ['✓', '✓', '✓', '✓'], jukebox: ['✗', '✗', '✓', '✓'], DNA: ['½', '½', '✓', '✗'] });
const BIGRAMS = Object.freeze(['AB', 'BC', 'CA', 'AD', 'DB', 'CD', 'DC']);
const wellFormed = (t) => { for (let i = 0; i + 1 < t.length; i += 1) if (!BIGRAMS.includes(t.slice(i, i + 2))) return false; return true; };
const PLAIN = 'ABCDBCADCA'; const KEY = { A: 'C', B: 'D', C: 'A', D: 'B' };
const CIPHER = [...PLAIN].map((c) => KEY[c]).join('');
const PERMS = permutations([...'ABCD']);
export const readings = (cipher) => PERMS.filter((p) => { const m = Object.fromEntries([...'ABCD'].map((c, i) => [c, p[i]])); return wellFormed([...cipher].map((c) => m[c]).join('')); }).length;
const LONG = readings(CIPHER); const SHORT = readings(CIPHER.slice(0, 3));
const lcg = (seed) => { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return (x >>> 16) & 1 ? 1 : -1; }; };
const SIGNALS = Array.from({ length: 24 }, (_, k) => {
  if (k < 12) { const r = lcg(100 + k); const motif = Array.from({ length: 8 }, r); return { kind: 'motif', sig: Array.from({ length: 64 }, (_, i) => motif[i % 8]) }; }
  const r = lcg(900 + k * 7); return { kind: 'chance', sig: Array.from({ length: 64 }, r) };
});
const peak = (sig) => Math.max(...Array.from({ length: 31 }, (_, l) => Math.abs(autocorr(sig, l + 2))));
const GROOVE = grooveLength(100 / 3, 20, 0.105);

// ---- scene 1: the player and the bell ------------------------------------------------------------------------------------
const CARD = CARDS.find((c) => [...c].filter((h) => h === '1').length >= 3) ?? '10110101';
const doorSet = {
  layout: (local) => {
    const playing = Math.max(0, Math.min(8, Math.floor((local - 4.0) / 0.6)));
    return [
      { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.3, 0], size: [9.4, 0.2, 2.2], g: 300, to: 2 },
      { id: 'rail', kind: 'bar', material: 'brass', channel: 2, a: [2.6, 1.65, 0], b: [4.2, 1.65, 0], thick: 0.05, g: 40, to: 1 },
      { id: 'box', kind: 'slab', material: 'brass', channel: 2, pos: [-2.6, -0.7, 0], size: [2.0, 1.0, 1.0], g: 200, to: 1 },
      { id: 'drum', kind: 'disc', material: 'brass', channel: 2, pos: [-2.6, 0.15, 0.3], radius: 0.35, thick: 1.6, rot: [0, Math.PI / 2, local * 0.5], g: 160, to: 1 },
      { id: 'card', kind: 'slab', material: 'chalk', channel: 2, pos: [-2.6, 0.75, 0.5], size: [2.6, 0.4, 0.03], rot: [-0.3, 0, 0], g: 120, to: 1 },
      { id: 'holes', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, g: 60, to: 1, points: [...CARD].map((h, i) => (h === '1' ? [-3.7 + i * 0.32, 0.78, 0.56] : null)).filter(Boolean), alpha: 1 },
      { id: 'lit', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, g: 30, to: 1, points: (() => { const q = [...CARD].map((h, i) => (h === '1' && i < playing ? [-3.7 + i * 0.32, 1.35, 0.5] : null)).filter(Boolean); return q.length ? q : [[-3.7, 1.35, 0.5]]; })(), alpha: [...CARD].slice(0, playing).includes('1') ? 1 : 0 },
      { id: 'button', kind: 'disc', material: 'brass', channel: 2, pos: [1.8, -0.9, 0.5], radius: 0.3, thick: 0.15, rot: [Math.PI / 2, 0, 0], g: 80, to: 1 },
      ...[0, 1, 2, 3].map((k) => ({ id: `bell${k}`, kind: 'bar', material: 'brass', channel: 2, a: [2.8 + k * 0.4, 1.6, 0], b: [2.8 + k * 0.4, 1.6 - (1.0 + k * 0.3), 0], thick: 0.07, g: 50, to: 1 })),
      ...Object.keys(TICKS).flatMap((dev, c) => TICKS[dev].flatMap((t, r) => plate(`tk${c}${r}`, t, [0.2 + c * 1.5, 1.5 - r * 0.62, 0.6], { height: 0.3, pad: 0.08, slab: 'chalk', ink: 'iron', from: 1, to: 2 }))),
      ...['smashed record', 'record', 'DNA', 'jukebox', 'scrambled call'].flatMap((w, k) => plate(`sp${k}`, w, [-3.8 + k * 1.9, 0.2 + (k % 2) * 0.55, 0], { height: 0.2, pad: 0.1, slab: k === 2 ? 'iron' : 'stone', from: 2 })),
      { id: 'line', kind: 'bar', material: 'brass', channel: 2, a: [-4.6, -0.3, 0], b: [4.6, -0.3, 0], thick: 0.04, g: 80, from: 2 },
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const p = CARDS.filter((c) => followsPositions(playCard, c)).length; const b = CARDS.filter((c) => followsPositions(ringBell, c)).length;
    return [
      { id: 'pc', text: `${p} of 24 cards: the player follows the card hole by hole`, at: [-2.4, 2.2, 0.3], tone: 'gold', alpha: live(5.0, 11.8) },
      { id: 'bc', text: `the bell: ${b} of 24; it plays its stored tune`, at: [3.2, 2.65, 0.3], tone: 'light', alpha: live(7.4, 11.8) },
      ...CRITERIA.map((c, r) => ({ id: `cr${r}`, text: c, at: [-2.6, 1.5 - r * 0.62, 0.6], tone: 'light', alpha: live(12.4 + r * 0.3, 19.8) })),
      ...Object.keys(TICKS).map((d, c) => ({ id: `dv${c}`, text: d, at: [0.2 + c * 1.5, 2.2, 0.6], tone: 'gold', size: 'md', alpha: live(12.2, 19.8) })),
      { id: 'mid', text: 'a third kind: output that builds the next player (DNA), half-ticked', at: [0, -1.9, 0.3], tone: 'ember', alpha: live(15.6, 19.8) },
      { id: 'sp', text: 'how much must the decoder add?', at: [0, 1.6, 0.3], tone: 'light', size: 'md', alpha: end(20.6) },
    ];
  },
};

// ---- scene 2: the key ---------------------------------------------------------------------------------------------------
const CUTS = [0.3, 0.12, 0.42, 0.2, 0.35];
const keySet = {
  layout: (local) => {
    const fit = ease((local - 9.0) / 3.0);
    return [
      { id: 'stone', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.4, 0], size: [5.0, 0.4, 2.0], g: 300, to: 1 },
      { id: 'bow', kind: 'disc', material: 'iron', channel: 2, pos: [-1.6, -0.6, 0.2], radius: 0.45, thick: 0.12, g: 120, to: 1 },
      { id: 'shaft', kind: 'bar', material: 'iron', channel: 2, a: [-1.15, -0.6, 0.2], b: [1.4, -0.6, 0.2], thick: 0.08, g: 100, to: 1 },
      ...CUTS.map((h, k) => ({ id: `ward${k}`, kind: 'slab', material: 'iron', channel: 2, pos: [0.0 + k * 0.32, -0.6 - h / 2 - 0.085, 0.2], size: [0.2, h, 0.08], g: 24, to: 1 })),
      ...CUTS.map((h, k) => ({ id: `pin${k}`, kind: 'bar', material: 'brass', channel: 3, a: [0.0 + k * 0.32, 0.9 - (1 - fit) * 0.6, 0.2], b: [0.0 + k * 0.32, 0.9 + 0.5 - h, 0.2], thick: 0.06, g: 30, to: 1, alpha: fit })),
      { id: 'callA', kind: 'bar', material: 'brass', channel: 3, a: [0.64 - 0.2, 0.3, 0.6], b: [0.64 - 0.2, -1.2, 0.6], thick: 0.03, g: 40, to: 1 },
      { id: 'callB', kind: 'bar', material: 'brass', channel: 3, a: [0.64 + 0.2, 0.3, 0.6], b: [0.64 + 0.2, -1.2, 0.6], thick: 0.03, g: 40, to: 1 },
      { id: 'figure', kind: 'cloud', material: 'light', body: false, g: 400, to: 1, points: (j, count) => { const u = j / count; const a = u * 61; return u < 0.25 ? [-3.6 + 0.25 * Math.cos(a), 1.0 + 0.25 * Math.sin(a), 0] : [-3.6 + 0.35 * Math.sin(a * 0.3), -1.2 + 2.0 * (u - 0.25) / 0.75, 0.1 * Math.cos(a)]; } },
      { id: 'ground', kind: 'cloud', material: 'shadow', body: false, g: 400, to: 1, points: (j, count) => { const u = j / count; const a = u * 61; return u < 0.25 ? [3.6 + 0.25 * Math.cos(a), 1.0 + 0.25 * Math.sin(a), 0] : [3.6 + 0.35 * Math.sin(a * 0.3), -1.2 + 2.0 * (u - 0.25) / 0.75, 0.1 * Math.cos(a)]; } },
      ...plate('ct', `ciphertext  ${CIPHER}`, [0, 1.6, 0], { height: 0.3, pad: 0.15, from: 1 }),
      ...plate('lg', `all ${PERMS.length} keys tried: well-formed readings ${LONG}`, [0, 0.6, 0], { height: 0.26, pad: 0.15, from: 1 }),
      ...plate('sh', `first 3 letters only: ${SHORT} readings`, [0, -0.4, 0], { height: 0.26, pad: 0.15, slab: 'stone', from: 1 }),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    return [
      { id: 'f', text: 'Figure: no lock, no meaning (trigger view)', at: [-3.4, 2.0, 0.3], tone: 'light', alpha: live(1.0, 8.6) },
      { id: 'g', text: 'Ground: its cuts imply the lock (implicit view)', at: [3.4, 2.0, 0.3], tone: 'gold', alpha: live(3.6, 8.6) },
      { id: 'lock', text: 'the lock, rebuilt from the key\'s own wards', at: [0.6, 1.95, 0.3], tone: 'gold', size: 'md', alpha: live(10.0, 15.6) },
      { id: 'dec', text: 'the cell\'s machinery was itself made by earlier DNA: message frozen from the last generation', at: [0, -2.1, 0.3], tone: 'light', alpha: live(12.0, 15.6) },
      { id: 'lang', text: 'well-formed: only the pairs AB, BC, CA, AD, DB, CD, DC may follow each other', at: [0, 2.4, 0.3], tone: 'dim', alpha: end(16.6) },
      { id: 'brk', text: 'a key was made for a lock; DNA was made for no one. Whether inner logic suffices stays open.', at: [0, -1.55, 0.3], tone: 'dim', alpha: end(22.0) },
    ];
  },
};

// ---- scene 3: the bottle -------------------------------------------------------------------------------------------------
const spiral = Array.from({ length: 160 }, (_, i) => { const a = i * 0.32; const r = 0.12 + i * 0.0045; return [r * Math.cos(a), r * Math.sin(a), 0]; });
const BX = (k) => -4.0 + k * 0.125;
const bottleSet = {
  layout: (local) => {
    const drift = ease((local - 0.5) / 9.0); const bx = -3.4 + 3.0 * drift; const bob = 0.06 * Math.sin(local * 1.6);
    const at = (p, c) => [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
    const disc = [bx, -0.4 + bob, 0.2];
    return [
      { id: 'sea', kind: 'water', material: 'water', channel: 1, pos: [0, -0.9, 0], radius: 5.5, ripples: 2, g: 400, to: 1 },
      { id: 'shore', kind: 'spheres', material: 'stone', channel: 3, radius: 0.35, g: 160, to: 1, points: [[2.8, -0.9, 0.4], [3.4, -0.8, -0.2], [3.9, -0.85, 0.5], [4.3, -0.7, -0.4], [3.1, -0.75, -0.9]] },
      { id: 'bottle', kind: 'spheres', material: 'glass', channel: 2, radius: 0.85, g: 300, to: 1, points: [[bx, -0.4 + bob, 0]] },
      { id: 'neck', kind: 'bar', material: 'glass', channel: 2, a: [bx + 0.75, -0.2 + bob, 0], b: [bx + 1.4, 0.05 + bob, 0], thick: 0.18, g: 80, to: 1 },
      { id: 'disc', kind: 'disc', material: 'stone', channel: 2, pos: disc, radius: 0.62, thick: 0.03, g: 160, to: 1 },
      { id: 'groove', kind: 'tubes', material: 'iron', channel: 3, paths: [spiral.map((p) => at(p, [disc[0], disc[1], disc[2] + 0.03]))], thick: 0.006, g: 160, to: 1 },
      { id: 'sound', kind: 'cloud', material: 'light', body: false, g: 200, to: 1, points: (j) => [0.8 + ((j * 0.37) % 1 - 0.5) * 0.8, 0.2 + ((j * 0.53) % 1) * 1.6, ((j * 0.21) % 1 - 0.5) * 0.4] },
      ...SIGNALS[0].sig.slice(0, 64).map((v, k) => ({ id: `m${k}`, kind: 'bar', material: 'gold', channel: 3, a: [BX(k), 1.0, 0], b: [BX(k), 1.0 + 0.4 * v, 0], thick: 0.03, g: 8, from: 1 })),
      ...SIGNALS[12].sig.slice(0, 64).map((v, k) => ({ id: `r${k}`, kind: 'bar', material: 'stone', channel: 3, a: [BX(k), -0.8, 0], b: [BX(k), -0.8 + 0.4 * v, 0], thick: 0.03, g: 8, from: 1 })),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const motifPeaks = SIGNALS.filter((s) => s.kind === 'motif').map((s) => peak(s.sig)); const chancePeaks = SIGNALS.filter((s) => s.kind === 'chance').map((s) => peak(s.sig));
    return [
      { id: 'ord', text: 'shape → spiral → sound → effect', at: [0, 2.4, 0.3], tone: 'gold', size: 'md', alpha: live(3.0, 15.0) },
      { id: 'len', text: `a 20-minute side at 33⅓ rpm, mean radius 10.5 cm: about ${Math.round(GROOVE)} m of groove`, at: [0, 1.95, 0.3], tone: 'light', alpha: live(6.0, 15.0) },
      { id: 'frame', text: 'the hardest step: seeing that it is a message at all (the frame)', at: [0, -2.1, 0.3], tone: 'light', alpha: live(9.0, 15.0) },
      { id: 'mt', text: `Bach-like: a motif repeats; autocorrelation ${Math.min(...motifPeaks).toFixed(2)} at its period, in all 12`, at: [0, 1.9, 0.3], tone: 'gold', alpha: end(15.6) },
      { id: 'ch', text: `chance music: peaks at most ${Math.max(...chancePeaks).toFixed(2)} in all 12; few chunks to hold`, at: [0, -1.6, 0.3], tone: 'light', alpha: end(16.4) },
      { id: 'emo', text: 'decoding sound is not decoding meaning: whether aliens share emotions is unknown', at: [0, 2.5, 0.3], tone: 'dim', alpha: end(21.0) },
    ];
  },
};

const SETS = { doorbell: doorSet, key: keySet, bottle: bottleSet };

// What holds it all up (ep14-stand-g.js): legs under the table and the stone, posts at the rail's ends, a stem under the
// button and the key's bow, rods between the stacked tick tiles, the spectrum's plates on posts along its line, the
// ciphertext plates on rods, and a thin zero line behind each plotted signal; on the channel and timing of what they hold.
const TABLE_TOP = -1.2;
const TICK_ROWS = 4;
const tickRules = Object.fromEntries(Object.keys(TICKS).flatMap((_, c) => Array.from({ length: TICK_ROWS }, (_, r) => [`tk${c}${r}-plate`, (p) => {
  const { lo, c: mid } = bounds(p); const below = r + 1 < TICK_ROWS ? bounds(tickPlate(c, r + 1)).hi[1] : TABLE_TOP;
  const foot = r + 1 < TICK_ROWS ? [] : [{ ...rod(`door-tick${c}-foot`, [mid[0] - 0.2, TABLE_TOP + 0.022, mid[2]], p), b: [mid[0] + 0.2, TABLE_TOP + 0.022, mid[2]] }];
  return [span(`door-tick${c}${r}-rod`, mid[0], mid[2], lo[1], below, p), ...foot];
}])));
function tickPlate(c, r) { return plate(`tk${c}${r}`, TICKS[Object.keys(TICKS)[c]][r], [0.2 + c * 1.5, 1.5 - r * 0.62, 0.6], { height: 0.3, pad: 0.08, slab: 'chalk', ink: 'iron', from: 1, to: 2 })[0]; }
const LINE_TOP = -0.3 + 0.04;
const spRules = Object.fromEntries([0, 1, 2, 3, 4].map((k) => [`sp${k}-plate`, (p) => { const { lo, c } = bounds(p); return [span(`door-spectrum${k}-post`, c[0], c[2], lo[1], LINE_TOP, p)]; }]));
const STACK = [['ct', 'lg', 1.8], ['lg', 'sh', 2.5], ['sh', null, 2.5]];
const keyRules = Object.fromEntries(STACK.map(([a, b, x]) => [`${a}-plate`, (p) => {
  const bottom = b ? bounds({ ...p, ...BYID.key[`${b}-plate`] }).hi[1] : FLOOR;
  return [-x, x].map((dx, k) => span(`key-${a}-rod${k}`, dx, p.pos[2], bounds(p).lo[1], bottom, p));
}]));
const BYID = { key: Object.fromEntries(keySet.layout(20).filter((q) => /-plate$/.test(q.id)).map((q) => [q.id, q])) };
const SHORE = 'stones of the shore standing in the shallows: their bed lies under the water';
const DRIFT = 'drifts on the sea: the scene is its drift to the shore';
const STOOD = {
  doorbell: stood(SETS.doorbell, (ps) => holdUp(ps, {
    table: (p) => under('door-table', p, { spread: 0.44 }),
    rail: (p) => [2.65, 4.15].map((x, k) => rod(`door-rail-post${k}`, [x, 1.6, 0], p, { floorY: TABLE_TOP })),
    button: (p) => pin('door-button', p, { floorY: TABLE_TOP }),
    card: (p) => [-3.75, -1.45].map((x, k) => rod(`door-card-post${k}`, [x, 0.56, 0.56], p, { floorY: TABLE_TOP })),
    lit: () => 'the notes sounding: a lit bead rises over each hole as the player reads it',
    line: (p) => [-4.5, 4.5].map((x, k) => rod(`door-line-post${k}`, [x, -0.34, 0], p)),
    ...tickRules, ...spRules,
  })),
  key: stood(SETS.key, (ps) => holdUp(ps, {
    stone: (p) => under('key-stone', p, { spread: 0.4 }),
    bow: (p) => pin('key-bow', p, { floorY: TABLE_TOP }),
    ...Object.fromEntries(CUTS.map((_, k) => [`pin${k}`, () => 'the lock rebuilt from the wards: a drawing of its pins, with no body of its own'])),
    ...keyRules,
  })),
  bottle: stood(SETS.bottle, (ps) => {
    const out = holdUp(ps, { shore: () => SHORE, bottle: () => DRIFT, neck: () => DRIFT, disc: () => DRIFT, groove: () => DRIFT });
    const m0 = ps.find((q) => q.id === 'm0'); if (!m0) return out;
    return [...out, ...zeroLine('bottle-motif-zero', -4.2, 4.1, 1.0, -0.05, m0), ...zeroLine('bottle-chance-zero', -4.1, 4.0, -0.8, -0.05, ps.find((q) => q.id === 'r0'))];
  }),
};
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay). The
// spectrum is wider than a legible phone frame: its left half with the first caption, its right half with the next.
const PHONE = Object.freeze({
  doorbell: [[0, [0.03, 1.58, -0.14], 9.6], [6.4, [0.06, -0.07, 0.01], 9.6], [21.0, [-2.3, 0.35, 0], 6.2], [26.0, [2.3, 0.35, 0], 6.2]],
  key: [[0, [0.05, 1.17, -0.07], 9], [6.4, [0.05, -0.82, 0.09], 9.05], [11.6, [0.01, -0.32, 0.03], 9.16]],
  bottle: [[0, [0.02, 0.99, -0.23], 9.6], [6.4, [0.04, -0.89, 0.09], 9.6], [16.4, [-0.04, 0.08, 0.04], 9.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep14d10',
  title: 'Jukeboxes, keys and a record in space',
  scenes: [
    {
      id: 'doorbell', dur: 30, title: 'Player or jukebox',
      beats: [
        { at: 0.4, say: 'A card player plays what the card holds; a doorbell plays what it stores.' },
        { at: 5.6, say: 'Change one hole and one note changes. Press any button: the same chime.' },
        { at: 12.0, say: 'Four signs that a player reveals the music: the record passes all four.' },
        { at: 17.4, say: 'DNA sits between: its output builds the next player.' },
        { at: 21.0, say: 'From smashed record to scrambled call: how much must the decoder add?' },
        { at: 26.0, say: 'Monod called the pulling-out of an organism a revelation.' },
      ],
      camera: [VIEW(0, [0, 1.2, 10.2], [0, 0.3, 0], 9.6), VIEW(30, [0.4, 1.0, 10.4], [0, 0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.8, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 20.6, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'key', dur: 28, title: 'A key without its lock',
      beats: [
        { at: 0.4, say: 'A key on bare stone. Is its meaning in the key, or the lock?' },
        { at: 5.6, say: 'Trigger view: no lock, no meaning. Implicit view: the cuts imply the lock.' },
        { at: 10.8, say: 'Measure the wards and the lock can be rebuilt: inner logic.' },
        { at: 16.2, say: 'A code cracked from its text: long text leaves one reading, short text several.' },
        { at: 22.2, say: 'Inside a cell both views agree; outside it they part.' },
      ],
      camera: [VIEW(3, [0, 0.8, 9.6], [0, 0.0, 0], 9.0), VIEW(28, [0.4, 0.8, 10.0], [0, 0.4, 0], 9.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 16.0, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'bottle', dur: 28, title: 'A record in space',
      beats: [
        { at: 0.4, say: 'A disc in a bottle drifts to a strange shore.' },
        { at: 5.6, say: 'Its shape says made thing; its spiral, information; then sound, then feeling.' },
        { at: 10.6, say: 'The deepest problem is seeing the frame: that this is a message.' },
        { at: 15.6, say: 'Bach repeats and develops motifs; a decoder seizes on the patterns.' },
        { at: 21.0, say: 'Chance music offers almost none. Would aliens hear what we hear?' },
      ],
      camera: [VIEW(3, [0, 1.6, 10.2], [0, -0.2, 0], 9.6), VIEW(14, [0, 0.8, 10.2], [0, 0.2, 0], 9.6), VIEW(28, [0.4, 0.8, 10.4], [0, 0.3, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 15.4, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('revelation and triggering', 'music box', 'brass', 'doorbell', 'a player whose output follows its input versus a bell that plays what it stores', 'a card player beside a doorbell and its chime', 'replication.jukebox',
    'a third kind of device, whose output builds another device, is DNA, and it only half fits either'),
  part('the implicit view', 'key', 'iron', 'key', 'a message whose structure implies its decoder', 'a key from whose wards the lock can be rebuilt', 'replication.cipher',
    'a key was made for a lock; DNA was made for no one, and the question is left open'),
  part('the frame of a message', 'bottle', 'glass', 'bottle', 'what announces that something is a message at all', 'a bottle with a disc drifting to a shore', 'replication.signals',
    'decoding sound is not decoding meaning: whether aliens share our emotions is unknown'),
  part('a message in a groove', 'gramophone record', 'stone', 'bottle', 'information stored along a spiral for a player', 'a disc with a spiral groove', 'replication.groove',
    'the groove holds sound for a player; it does not say how to build one'),
]);

export const PROOFS = Object.freeze({
  'replication.jukebox': P('on all 24 cards the player\'s output follows the card hole by hole (one hole changed, one note changed), while the bell plays the same stored tune for every card', () => {
    let cases = 0;
    for (const c of CARDS) { cases += 1; if (!followsPositions(playCard, c) || followsPositions(ringBell, c) || ringBell(c).join() !== ringBell(CARDS[0]).join()) return fail(cases, c); }
    return { ok: true, cases };
  }),
  'replication.cipher': P('trying all 24 substitution keys on the ciphertext: the long text has exactly one well-formed reading (the true key), the first three letters several', () => {
    let cases = 0;
    for (const p of PERMS) { cases += 1; const m = Object.fromEntries([...'ABCD'].map((c, i) => [c, p[i]])); const read = [...CIPHER].map((c) => m[c]).join(''); if (wellFormed(read) !== (read === PLAIN)) return fail(cases, p.join('')); }
    return LONG === 1 && SHORT > 1 ? { ok: true, cases } : fail(cases, `${LONG} ${SHORT}`);
  }, { cases: 24, domain: 'every substitution key on four letters' }),
  'replication.signals': P('the 12 repeated-motif signals have an autocorrelation peak of 1 at their period, and the 12 chance signals stay below 0.6 at every lag from 2 to 32', () => {
    let cases = 0;
    for (const s of SIGNALS) { cases += 1; const pk = peak(s.sig); if (s.kind === 'motif' ? Math.abs(autocorr(s.sig, 8) - 1) > 1e-9 : pk >= 0.6) return fail(cases, `${s.kind} ${pk}`); }
    return { ok: true, cases };
  }),
  'replication.groove': P('the groove of a side at 33⅓ rpm and a mean radius of 10.5 cm grows in proportion to its minutes (checked for 1 to 20 minutes), and 20 minutes give about 440 m', () => {
    let cases = 0;
    for (let m = 1; m <= 20; m += 1) { cases += 1; if (Math.abs(grooveLength(100 / 3, m, 0.105) - m * grooveLength(100 / 3, 1, 0.105)) > 1e-9) return fail(cases, `${m}`); }
    return Math.round(GROOVE) === 440 ? { ok: true, cases } : fail(cases, `${GROOVE}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Jukebox, Substitution cipher and Phonograph record, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Phonograph_record',
  note: 'A deep dive placed in episode 14 until the station "the location of meaning" has its own episode. Captions are original; the devices, the cipher and its language, the signals and the groove are computed; the ticks are our reading of the chapter.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  doorbell: "our toy devices",
  key: "our toy cipher and its language",
  bottle: "our toy signals and groove",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
