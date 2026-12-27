/**
 * Episode 4, deep dive 3: "Records against players" (plan s1.dv22, docs/rebuild/geb-study/coverage/s1.json; the
 * Contracrostipunctus, parts A and B, in our words). It branches from the goblet. A groove is cut from a phonograph's own
 * blueprint: the faithful player shakes apart on it, the crude one plays it muffled, and a grander player with a money-back
 * promise gets a record of its own. Record Player Omega scans and recasts its glass before each record, and survives
 * twenty; the record read off its fixed recipe card breaks the furnace that does the recasting (our extrapolation, which the
 * book confirms in Chapter XV). Last, a sledgehammer breaks every glass and means nothing; a note breaks only its own glass.
 * Every note, swing and count is computed (js/core/geb/consistency-cinema.js).
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { PLAYERS, SOUNDS, verdictOf, recordFor, play, OMEGA_RECORDS, playOmega, recipeRecord, RECIPE, swing, breaks, LIMIT } from '../../core/geb/consistency-cinema.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at } from './ep01-parts.js';
import { phonograph, goblet, table, ripples, shards, SEAT } from './ep04-parts.js';

const up = (l, a, b) => span(l, a, b);

// ---- computed ---------------------------------------------------------------------------------------------------------
const HIFI = PLAYERS[1]; const LOFI = PLAYERS[0];
const TALLY = PLAYERS.map(verdictOf);
const BROKEN = TALLY.filter((v) => v.own === 'broken').length; const MISSING = TALLY.filter((v) => v.own !== 'broken' && v.missed > 0).length;
const PERFECT = TALLY.filter((v) => v.perfect).length;
const RUNS = OMEGA_RECORDS.map((r) => playOmega(r)); const LAST = playOmega(recipeRecord());
const BELLS = Object.freeze([420, 510, 600, 690]); const SWEEP = Object.freeze(Array.from({ length: 20 }, (_, k) => 420 + 15 * k));
const killers = (f0) => SWEEP.filter((f) => breaks(f, f0));

// ---- scene 1: the blueprint ------------------------------------------------------------------------------------------
const TOP = -0.7;
// the blueprint stands on two thin iron rods behind it, down to the table top; its chalk lines lie on its face
const blueprint = (x, text, o, id) => [
  { id: `${id}-sheet`, kind: 'slab', material: 'iron', channel: 1, tint: '#22406e', pos: [x, 0.85, -0.75], size: [1.7, 1.05, 0.06], g: 160, ...o },
  { kind: 'text', text, font: 'serif', height: 0.24, material: 'chalk', channel: 3, pos: [x, 1.08, -0.57], g: 260, ...o },
  { id: `${id}-lines`, kind: 'tubes', material: 'chalk', channel: 3, paths: [[[x - 0.6, 0.75, -0.708], [x + 0.6, 0.75, -0.708]], [[x - 0.6, 0.55, -0.708], [x + 0.3, 0.55, -0.708]], [[x - 0.45, 0.92, -0.708], [x - 0.45, 0.42, -0.708]]], thick: 0.012, g: 120, ...o },
  ...[-1, 1].map((k) => ({ id: `${id}-rod${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [x + k * 0.6, 0.62, -0.802], b: [x + k * 0.6, TOP, -0.802], thick: 0.02, g: 18, ...o })),
];

// ---- scene 2: Omega -----------------------------------------------------------------------------------------------------
const BASE_Y = -1.25;
const runAt = (l) => Math.min(19, Math.max(0, Math.floor((l - 11.6) / 0.27)));

export const PLAY = Object.freeze({
  id: 'ep04d3',
  title: 'Records against players',
  scenes: [
    {
      id: 'blueprint', dur: 39, title: 'A groove cut from a blueprint',
      beats: [
        { at: 0.4, say: 'The Crab\'s salesman promised every sound: a Perfect phonograph.' },
        { at: 5.6, say: 'The Tortoise wrote for its blueprint and cut a groove from it.' },
        { at: 11.0, say: 'The title says: cannot be played on Record Player 1.' },
        { at: 16.4, say: 'Played faithfully, the player\'s own note shakes it apart.' },
        { at: 22.0, say: 'A crude player stays whole, but muffles sounds and leaves gaps.' },
        { at: 27.4, say: 'Player 2 comes with a money-back promise, and its own blueprint.' },
        { at: 33.0, say: 'The same method, the same end. The fault is the expectation.' },
      ],
      camera: phonedAt([at(3, [0, 1.4, 9.4], [0, 0.0, 0], 7.0), at(12, [0.4, 1.0, 6.8], [0.1, 0.1, 0], 5.2), at(22, [0.6, 1.4, 9.2], [0.2, 0.0, 0], 7.0), at(39, [-0.4, 1.5, 9.6], [-0.2, 0.1, 0], 7.2)], [[0, [0, 0.3, 0], 6.4], [6.0, [0.2, 0.3, 0], 4.2], [11.4, [0.2, 0.0, 0.3], 4.2], [16.8, [-0.9, 0.5, 0], 4.6], [22.4, [0.6, 0.3, 0], 5.2], [28.0, [-0.5, 0.3, 0.3], 4.8], [33.4, [0, 0.4, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 16.9, dur: 1.0, lift: 0.4 }, { at: 27.6, dur: 2.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'omega', dur: 34, title: 'Record Player Omega',
      beats: [
        { at: 0.4, say: 'Omega: a lens scans every record before it plays.' },
        { at: 5.6, say: 'A small computer predicts the shaking; a furnace recasts the glass.' },
        { at: 11.2, say: 'Twenty records come; twenty times the glass is recast and survives.' },
        { at: 17.0, say: 'But the furnace and its recipe card are never recast.' },
        { at: 22.6, say: 'Read the card, and aim a note at the furnace itself.' },
        { at: 28.2, say: 'Omega accepts the record and fails. Our ending, not the dialogue\'s.' },
      ],
      camera: phonedAt([at(3, [0, 0.6, 7.6], [0, -0.6, 0], 5.4), at(14, [1.4, 0.4, 6.6], [0, -0.7, 0], 5.0), at(24, [-0.6, -0.2, 6.4], [0, -1.0, 0.2], 4.8), at(34, [0, 0.6, 7.8], [0, -0.7, 0], 5.6)], [[0, [0, -0.6, 0.2], 4.4], [23.0, [-0.6, -0.7, 0.2], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 11.4, dur: 1.4, lift: 0.4 }, { at: 23.4, dur: 1.2, lift: 0.4 }],
    },
    {
      id: 'sound', dur: 28, title: 'A hammer, or a note',
      beats: [
        { at: 0.4, say: 'Music to break phonographs by: Achilles pictures a sledgehammer.' },
        { at: 5.8, say: 'A hammer breaks every glass and says nothing about any of them.' },
        { at: 11.4, say: 'The Tortoise means the music itself: a note matched to one structure.' },
        { at: 17.0, say: 'Sweep twenty notes: a glass breaks only at its own note.' },
        { at: 22.6, say: 'Sound is data that also acts; a proof string never pushes.' },
      ],
      camera: phonedAt([at(3, [0, 0.8, 9.0], [0, -0.4, 0], 6.6), at(14, [-0.6, 0.4, 8.4], [0, -0.5, 0], 6.2), at(28, [0.6, 0.6, 8.0], [0.4, -0.5, 0], 6.0)], [[0, [0, -0.3, 0], 6.4], [11.8, [0, -0.2, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 7.4, dur: 0.8, lift: 0.4 }, { at: 11.6, dur: 2.0, stagger: 0.4, lift: 0.6 }, { at: 19.6, dur: 0.8, lift: 0.4 }],
    },
  ],
});

const SETS = {
  blueprint: set('bp', (l) => {
    const shake = 0.06 * Math.sin(l * 47) * up(l, 14.2, 16.6); const cut = up(l, 5.8, 10.4);
    const tip = [0.25 + 0.25 * Math.cos(cut * 9), TOP + 0.08, 0.55 + 0.12 * Math.sin(cut * 9)];
    return [
      ...table(TOP),
      ...phonograph([-1.75, TOP, -0.05], { s: 1, shake, to: 1, id: 'bp-player1' }),
      ...phonograph([1.85, TOP, 0.0], { s: 0.72, tint: '#7a6440', horn: true, id: 'bp-crude' }),
      ...phonograph([-1.75, TOP, -0.05], { s: 1.18, tint: '#c9a24a', from: 2, id: 'bp-player2' }),
      shards([-1.75, TOP, 0.1], { mat: 'brass', g: 600, spread: 1.1, from: 1, k: 1.5 }),
      ...blueprint(0.15, 'PLAYER 1', { to: 2 }, 'bp-print1'),
      ...blueprint(0.6, 'PLAYER 2', { from: 2 }, 'bp-print2'),
      { kind: 'disc', material: 'wax', channel: 2, tint: '#3a2c26', pos: [0.25, TOP + 0.03, 0.55], radius: 0.4, thick: 0.03, rot: [-Math.PI / 2, 0, 0], g: 90 },
      { kind: 'disc', material: 'gold', channel: 2, pos: [0.25, TOP + 0.05, 0.55], radius: 0.12, thick: 0.02, rot: [-Math.PI / 2, 0, 0], g: 30 },
      { kind: 'bar', material: 'brass', channel: 2, a: [0.15, 0.35, -0.7], b: tip, thick: 0.02, g: 40 },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#2c2a2a', pos: [0.55, TOP + 0.3, 0.95], size: [1.2, 0.46, 0.08], from: 2, g: 80 },
      { kind: 'text', text: 'EVERY SOUND', font: 'serif', height: 0.17, material: 'gold', channel: 3, pos: [0.55, TOP + 0.3, 1.11], from: 2, g: 200 },
      { kind: 'bar', material: 'rust', channel: 3, a: [0.15, TOP + 0.5, 1.012], b: [0.95, TOP + 0.1, 1.012], thick: 0.02, alpha: up(l, 34.0, 35.0), from: 2, g: 30 },
      ripples([1.85, TOP + 1.0, 0.2], { gaps: 4, rings: 3, g: 260, from: 1, dir: Math.PI / 2 }),
    ];
  }, (l, end) => [
    lab('title', 'title: cannot be played on Record Player 1', [0.2, TOP - 0.35, 0.8], { tone: 'gold', size: 'xs', alpha: up(l, 11.4, 12.0) * (1 - up(l, 16.2, 16.8)) }),
    lab('own', `faithful: own note ${HIFI.note} Hz → ${play(HIFI, recordFor(HIFI))}`, [-1.75, 1.9, 0], { tone: 'ember', size: 'xs', alpha: up(l, 17.6, 18.2) * (1 - up(l, 27.0, 27.6)) }),
    lab('crude', `crude: misses ${verdictOf(LOFI).missed} of ${SOUNDS.length} sounds`, [1.85, 1.3, 0], { tone: 'light', size: 'xs', alpha: up(l, 22.4, 23.0) * (1 - up(l, 27.0, 27.6)) }),
    lab('money', 'every sound, or double the money back', [0.55, TOP - 0.3, 1.0], { tone: 'light', size: 'xs', alpha: up(l, 28.4, 29.0) * (1 - up(l, 33.0, 33.6)) }),
    lab('tally', `${PLAYERS.length} players: ${BROKEN} break, ${MISSING} miss sounds, ${PERFECT} perfect`, [0, 2.1, 0], { tone: 'gold', size: 'xs', alpha: up(l, 33.6, 34.2) * end(0) }),
  ]),
  omega: set('om', (l) => {
    const recast = (k) => (k === 0 ? { wide: 1.0, tall: 0.9 } : { wide: 0.82, tall: 1.2 });
    const glow = 1 - up(l, 23.6, 24.6); const lensTurn = 0.4 * Math.sin(l * 0.9);
    return [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [0, -1.95, 0], size: [5.2, 0.1, 2.0], g: 160 },
      { id: 'om-furnace-body', kind: 'slab', material: 'brass', channel: 1, pos: [0, BASE_Y - 0.3, 0], size: [1.7, 0.6, 1.0], g: 200 },
      { id: 'om-furnace-door', kind: 'slab', material: 'stone', channel: 1, tint: '#120c0a', pos: [0, BASE_Y - 0.32, 0.47], size: [0.7, 0.36, 0.08], g: 60 },
      ...goblet([0, BASE_Y + SEAT, 0], { s: 1.1, ...recast(0), to: 1, id: 'om-glass0' }),
      ...goblet([0, BASE_Y + SEAT, 0], { s: 1.1, ...recast(1), from: 1, id: 'om-glass1' }),
      { kind: 'cloud', material: 'fire', body: false, g: 360, k: 1.2 * Math.max(0.2, glow), to: 2, points: (j) => { const u = (j * 0.618) % 1; const a = (j * 0.7548) % 1; return [-0.28 + 0.56 * a, BASE_Y - 0.48 + 0.3 * u * (1 - Math.abs(a - 0.5)), 0.56]; } },
      { kind: 'cloud', material: 'ash', body: false, g: 260, k: 0.6, from: 2, points: (j) => { const u = (j * 0.618) % 1; const a = (j * 0.7548) % 1; return [-0.3 + 0.6 * a, BASE_Y - 0.5 + 0.08 * u, 0.58]; } },
      { id: 'om-furnace-crack', kind: 'bar', material: 'rust', channel: 3, a: [-0.5, BASE_Y - 0.05, 0.52], b: [0.1, BASE_Y - 0.58, 0.52], thick: 0.02, from: 2, g: 40 },
      { id: 'om-scan-arm', kind: 'bar', material: 'brass', channel: 2, a: [0.7, BASE_Y, 0.2], b: [0.95, BASE_Y + 0.55, 0.3], thick: 0.03, g: 30 },
      { id: 'om-scan-lens', kind: 'lens', material: 'glass', channel: 2, pos: [0.95, BASE_Y + 0.62, 0.35], radius: 0.16, thick: 0.08, rot: [0, -0.5 + lensTurn, 0], g: 60 },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#1c1816', pos: [0, -1.72, 0.75], size: [1.1, 0.3, 0.04], g: 60 },
      { kind: 'text', text: `${RECIPE.furnace} Hz`, font: 'mono', height: 0.17, material: 'gold', channel: 3, pos: [0, -1.72, 0.9], g: 160 },
      ripples([-2.4, BASE_Y + 0.8, 0], { rings: 4, g: 300, dir: 0, arc: Math.PI * 0.5, to: 2 }),
      ripples([-2.2, BASE_Y - 0.4, 0.4], { rings: 3, g: 260, dir: -0.1, arc: Math.PI * 0.4, mat: 'ember', from: 2 }),
    ];
  }, (l, end) => {
    const i = runAt(l); const r = RUNS[i];
    return [
      lab('parts', 'lens · computer · furnace', [0, 0.9, 0], { tone: 'light', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 11.0, 11.6)) }),
      lab('run', `record ${i + 1}: glass recast to ${r.glass} Hz · ${r.survives ? 'survives' : 'breaks'}`, [0, 0.9, 0], { tone: 'gold', size: 'xs', alpha: up(l, 11.6, 12.2) * (1 - up(l, 17.0, 17.6)) }),
      lab('card', `recipe card: furnace ${RECIPE.furnace} Hz, never recast`, [0, -1.55, 1.0], { tone: 'gold', size: 'xs', alpha: up(l, 17.4, 18.0) * (1 - up(l, 22.4, 23.0)) }),
      lab('last', `record 21: ${recipeRecord().join(' Hz, ')} Hz · ${LAST.accepted ? 'accepted' : 'refused'} · furnace ${LAST.survives ? 'holds' : 'breaks'}`, [0, 0.9, 0], { tone: 'ember', size: 'xs', alpha: up(l, 23.8, 24.4) * end(0) }),
    ];
  }),
  sound: set('sn', (l) => {
    const sweep = up(l, 5.6, 7.3); const hx = -3.0 + 6.0 * sweep; const hy = -0.2 - 0.15 * Math.sin(sweep * Math.PI);
    // the hammer is swung by a hand the scene leaves out; through the glasses it blurs into grains (a fast swing)
    const blur = 1 - 0.6 * up(l, 5.5, 5.9) * (1 - up(l, 7.0, 7.4));
    const swung = 'a sledgehammer swung by a hand the scene leaves out';
    const out = [
      ...table(-1.0, { w: 5.6, tint: '#5a5048' }),
      { id: 'sn-hammer-head', kind: 'slab', material: 'iron', channel: 2, pos: [hx, hy, 0.2], size: [0.5, 0.36, 0.36], to: 2, alpha: blur, float: swung, g: 120 },
      { id: 'sn-hammer-haft', kind: 'bar', material: 'iron', channel: 2, a: [hx, hy + 0.18, 0.2], b: [hx - 0.4, hy + 1.6, 0.2], thick: 0.05, to: 2, alpha: blur, float: swung, g: 50 },
      shards([0, -0.98, 0.1], { g: 360, spread: 2.4, from: 1, to: 2 }),
      shards([0.6, -0.98, 0.1], { g: 220, spread: 0.6, from: 3 }),
      ripples([-2.7, 0.1, 0.1], { rings: 4, g: 300, dir: 0, arc: Math.PI * 0.45, from: 2 }),
    ];
    BELLS.forEach((f, i) => {
      const x = -1.8 + i * 1.2; const s = 1.15 - i * 0.12;
      out.push(...goblet([x, -1.0 + SEAT, 0], { s, to: 1, id: `sn-glass${i}` }));
      out.push(...goblet([x, -1.0 + SEAT, 0], { s, from: 2, ...(i === 2 ? { to: 3 } : {}), id: `sn-tuned${i}` }));
    });
    return out;
  }, (l, end) => {
    const k = Math.min(19, Math.max(0, Math.floor((l - 17.2) / 0.12))); const f = SWEEP[k];
    const out = [
      lab('hammer', 'every glass broken · nothing said', [0, 1.1, 0], { tone: 'ember', size: 'xs', alpha: up(l, 8.2, 8.8) * (1 - up(l, 11.2, 11.8)) }),
      lab('note', `note ${f} Hz`, [-2.4, 0.9, 0], { tone: 'light', size: 'xs', alpha: up(l, 17.2, 17.8) * (1 - up(l, 22.4, 23.0)) }),
    ];
    BELLS.forEach((f0, i) => out.push(lab(`b${i}`, `${f0} Hz: only ${killers(f0).join(', ')}`, [-1.8 + i * 1.2, 0.55 + (i % 2) * 0.32, 0], { tone: i === 2 ? 'gold' : 'light', size: 'xs', alpha: up(l, 12.4 + i * 0.3, 13.0 + i * 0.3) * end(0) })));
    out.push(lab('limit', `600 Hz glass: swing ${swing(600, 600).toFixed(0)} against a limit of ${LIMIT}`, [0.6, 1.5, 0], { tone: 'gold', size: 'xs', alpha: up(l, 20.2, 20.8) * end(0) }));
    return out;
  }),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Resonance; Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Gödel%27s_incompleteness_theorems',
  note: 'A deep dive of episode 4, told in our own words. The players, their notes and Omega\'s recipe are a model of our own; every swing is a computed damped oscillator. The dialogue stops before Omega\'s fate: the furnace ending is our extrapolation, supported by Chapter XV.',
});

export const PROOFS = Object.freeze({
  'records.dilemma': P('for each of 24 players the record cut at its own note either breaks it (it is faithful) or comes out muffled (it misses sounds): none of the 24 is perfect, and no single record breaks every player', () => {
    let cases = 0;
    for (const p of PLAYERS) {
      cases += 1; const v = verdictOf(p);
      if (v.perfect || !(v.own === 'broken' || v.missed > 0)) return fail(cases, `player ${p.id}`);
      if (v.own === 'broken' && v.missed !== 0) return fail(cases, `player ${p.id} faithful yet misses`);
    }
    if (PLAYERS.some((p) => PLAYERS.every((q) => play(q, recordFor(p)) === 'broken'))) return fail(cases, 'one record breaks all');
    return { ok: true, cases };
  }),
  'records.omega': P('Omega recasts its glass away from every sound of 20 records and survives each; the record read off its recipe card is accepted by the glass check and breaks the fixed furnace', () => {
    let cases = 0;
    for (const r of RUNS) { cases += 1; if (!r.survives || !r.accepted) return fail(cases, JSON.stringify(r)); }
    cases += 1; if (!LAST.accepted || LAST.survives) return fail(cases, 'record 21');
    return { ok: true, cases };
  }),
  'records.note': P('swept through 20 notes from 420 to 705 Hz, each of four glasses (420, 510, 600, 690 Hz) passes its breaking limit only at its own note', () => {
    let cases = 0;
    for (const f0 of BELLS) for (const f of SWEEP) { cases += 1; if (breaks(f, f0) !== (f === f0)) return fail(cases, `${f0} at ${f}`); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Parlour and workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'phonograph', shares: 'reproduces whatever sound its record holds, faithfully or not' }),
  Object.freeze({ noun: 'furnace', shares: 'recasts glass into a new shape but is never itself recast' }),
  Object.freeze({ noun: 'hammer', shares: 'breaks whatever it hits without regard to what it is' }),
  Object.freeze({ noun: 'goblet', shares: 'thin glass that rings at one note of its own' }),
]) });

export const CAST = Object.freeze([
  part('a formal system and its blueprint', 'phonograph', 'brass', 'blueprint', 'a system strong enough to express its own Gödel string, which it then cannot prove', 'a faithful phonograph that plays the record cut from its own blueprint and shakes apart', 'records.dilemma',
    'a formal system is not shattered by its Gödel sentence: the breaking stands for one horn of a dilemma'),
  part('the fixed rule of a self-extending system', 'furnace', 'brass', 'omega', 'the rule that adds axioms is itself fixed and described, so a sentence can be aimed at it', 'a furnace that recasts the glass before each record, built to an unchanging recipe card', 'records.omega',
    'the dialogue never tells this ending; it is our extrapolation, which Chapter XV supports'),
  part('a reading at the wrong level', 'hammer', 'iron', 'sound', 'taking music for breaking phonographs as a scene, not as a property of the sound', 'a sledgehammer that breaks every glass and says nothing about any', 'records.note',
    'nobody proposes a hammer as a theory; it marks the literal reading Achilles makes'),
  part('a statement tuned to its system', 'goblet', 'glass', 'sound', 'a string whose meaning matches the structure of the system that must handle it', 'a note that breaks only the glass whose own note it is', 'records.note',
    'sound is data that also acts; a proof string does not physically push the system it is about'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  blueprint: "our model: the players and their notes",
  omega: { text: "our model; Omega's end is our extrapolation", up: 0.84 },
  sound: "our model: a computed damped oscillator",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
