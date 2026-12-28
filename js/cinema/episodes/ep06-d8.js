/**
 * Episode 6, deep dive 8: "The sloth's canon" (plan s6.dv10; the dialogue Sloth Canon, in our words). It branches from
 * inversion and carries it into words: stones on a bank and their image in a still pool, exact, beside our own sentence
 * pairs that invert by negation, antonym or a change of sense; two tracks of prints on wet sand, a slow voice and a quick
 * one that enters late at twice the pace and overtakes between the sixth and seventh lines; three slate staves marked S, A,
 * T that turn out to name the dialogue's own speakers; and a cloth woven to show a figure on both faces, beside a brass
 * negating device whose cloth is exact and meaningless. Every count is computed (js/core/geb/canons-cinema.js); the
 * sentences are our own.
 */
import { VERBAL, NEGATE, slowSaid, quickSaid, overtakeBeat, zenoGap, carrollGap, SPEAKERS, assignments } from '../../core/geb/canons-cinema.js';
import { LINE } from './ep06-rigor.js';
import { makeDive, part, P, indexOf, every, at, set, lab, win, board, span } from './ep06-dives.js';
import { rod, legs } from './ep05-legs.js';
import { phoneKeys } from './ep06-stand-c.js'; // a phone frame on every camera key the scene already has

const NOTES = Object.freeze(LINE.filter((n) => !n.rest).slice(0, 25).map((n) => n.midi));
const STEPS = NOTES.slice(1).map((p, i) => p - NOTES[i]);
const KIND = (k) => VERBAL.filter((v) => v.kind === k).length;
const OVER = overtakeBeat();

// ---- scene 1: stones and the pool -----------------------------------------------------------------------------------
const AXIS = 62.5; const WY = -0.35;
const stoneAt = (i) => [-4.4 + i * 0.37, WY + 0.25 + (NOTES[i] - AXIS + 6) * 0.07, 0.2];
const imageAt = (i) => [-4.4 + i * 0.37, WY - 0.25 - (NOTES[i] - AXIS + 6) * 0.07, 0.2];
const PUN = [16.0, 21.2];
const BANK = Object.freeze({ pos: [0, WY + 0.05, -1.0], size: [10.0, 0.3, 1.2] });
const STONES_FLOAT = 'a diagram: the line\'s notes as stones by pitch over the water, their image under it';
function pool(l) {
  const set0 = (i) => span(l, 0.8 + i * 0.25, 1.2 + i * 0.25);
  return [
    { kind: 'slab', material: 'stone', channel: 1, ...BANK, g: 200, k: 0.4 },
    { kind: 'water', material: 'water', channel: 1, pos: [0, WY - 0.05, 0.6], radius: 5.2, ripple: [0.0, 0.6, l > PUN[0] ? PUN[0] : 999, 0.4], g: 600 },
    { kind: 'spheres', material: 'stone', channel: 2, points: NOTES.map((_, i) => stoneAt(i)), radius: 0.15, g: 500, float: STONES_FLOAT },
    { kind: 'spheres', material: 'glass', channel: 2, points: NOTES.map((_, i) => imageAt(i)), radius: 0.13, g: 400, alpha: 0.85 * Math.min(1, set0(24) + 0.2), float: STONES_FLOAT },
    // the bank stands on two thin rods down through the water
    ...legs('pool-bank', BANK),
  ];
}
const pick = (k) => VERBAL.find((v) => v.kind === k);
const poolLabels = (l, end) => [
  lab('steps', `${STEPS.length} steps of Bach's line; turned over, each becomes its negative; turned twice, all ${STEPS.length} come back`, [0, 2.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 6.0, 15.6) }),
  lab('neg', `${pick('negation').a}  →  ${pick('negation').b}`, [0, -2.0, 0.3], { tone: 'light', alpha: win(l, 16.2, 20.6) }),
  lab('ant', `${pick('antonym').a}  →  ${pick('antonym').b}`, [0, -2.5, 0.3], { tone: 'light', alpha: win(l, 17.0, 20.6) }),
  lab('pun', `${pick('sense change').a}  →  ${pick('sense change').b}`, [0, -2.0, 0.3], { tone: 'ember', alpha: win(l, 21.4, 25.8) }),
  lab('tally', `our 12 pairs: negation ${KIND('negation')} · antonym ${KIND('antonym')} · both ${KIND('antonym and negation')} · change of sense ${KIND('sense change')}`, [0, 2.6, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 25.8) }),
  lab('brk', 'the pool reflects by itself; every inverted sentence was chosen', [0, 2.6, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 2: prints on the sand -----------------------------------------------------------------------------------
const BEAT = (l) => Math.max(0, Math.min(44, (l - 2.0) * 1.6));
const TX = (k) => -4.4 + k * 0.78;
function prints(l) {
  const t = BEAT(l); const s = slowSaid(t); const q = quickSaid(t);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.75, 0], size: [10, 0.2, 3.4], g: 260, k: 0.3 },
    { kind: 'cloud', material: 'sand', body: false, g: 1600, k: 0.7, points: (j) => [(((j * 0.618034) % 1) - 0.5) * 9.8, -1.62, (((j * 0.7548777) % 1) - 0.5) * 3.2] },
    ...Array.from({ length: s }, (_, k) => ({ id: `footprints-slow-${k}`, kind: 'disc', material: 'wax', channel: 2, pos: [TX(k + 1) * 0.92 + 0.2, -1.6, -0.7], radius: 0.2, thick: 0.05, rot: [-Math.PI / 2, 0, 0], g: 30 })),
    ...Array.from({ length: q }, (_, k) => ({ id: `footprints-quick-${k}`, kind: 'disc', material: 'wax', channel: 2, pos: [TX(k + 1) * 0.92 + 0.2, -1.6, 0.7], radius: 0.13, thick: 0.05, rot: [-Math.PI / 2, 0, 0], tint: '#7fe0cf', g: 20 })),
    { id: 'footprints-stones', kind: 'spheres', material: 'stone', channel: 2, points: Array.from({ length: 11 }, (_, k) => [TX(k + 1) * 0.92 + 0.2, -1.5, 0]), radius: 0.07, g: 120 },
    ...Array.from({ length: 11 }, (_, k) => ({ id: `footprints-line-${k + 1}`, kind: 'text', text: String(k + 1), pos: [TX(k + 1) * 0.92 + 0.2, -1.62, 0.24], rot: [-Math.PI / 2, 0, 0], height: 0.2, font: 'mono', material: 'chalk', channel: 3 })),
  ];
}
const printsLabels = (l, end) => {
  const t = BEAT(l);
  return [
    lab('beat', `beat ${Math.round(t)}: slow voice ${slowSaid(t)} lines, quick voice ${quickSaid(t)}`, [0, -0.5, 0.3], { tone: 'light', alpha: win(l, 2.0, 31.4) }),
    lab('over', `the quick voice passes at beat ${OVER}, between lines 6 and 7`, [0, -0.05, 0.3], { tone: 'gold', size: 'md', alpha: win(l, 2.4 + OVER / 1.6, 31.4) }),
    lab('races', `two races, 20 steps: one gap shrinks ${zenoGap(0)}→${zenoGap(20)}, the other grows ${carrollGap(0)}→${carrollGap(20)}`, [0, 0.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 26.6, 31.4) }),
    lab('brk', 'prints carry pace, not meaning: the inversion would need a sign we add', [0, -2.5, 0.3], { tone: 'dim', alpha: end(27.0) }),
  ];
};

// ---- scene 3: three staves -------------------------------------------------------------------------------------------
const SY = [1.6, 0.4, -0.8]; const WHO = [[-3.0, -1.9, 2.0], [0, -1.9, 2.4], [3.0, -1.9, 2.0]];
function staves(l) {
  const lock = span(l, 21.2, 24.0);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0.4, 0.4, -0.6], size: [9.0, 4.4, 0.2], g: 260, k: 0.4 },
    ...SY.flatMap((y) => [0, 1, 2, 3, 4].map((k) => ({ kind: 'bar', material: 'chalk', channel: 1, a: [-3.4, y - 0.2 + k * 0.1, -0.45], b: [4.4, y - 0.2 + k * 0.1, -0.45], thick: 0.01, g: 14 }))),
    ...['S', 'A', 'T'].map((c, i) => ({ kind: 'text', text: c, pos: [-3.9, SY[i], -0.4], height: 0.6, font: 'serif', material: 'chalk', channel: 3 })),
    ...WHO.map((w, i) => ({ kind: 'spheres', material: 'stone', channel: 2, points: [[w[0], w[1] + 0.85, w[2]]], radius: 0.22, g: 60 })),
    ...WHO.map((w) => ({ kind: 'bar', material: 'stone', channel: 2, a: [w[0], w[1] - 0.2, w[2]], b: [w[0], w[1] + 0.62, w[2]], thick: 0.14, g: 40 })),
    ...WHO.map((w, i) => ({ kind: 'tubes', material: 'chalk', channel: 2, paths: [[[w[0], w[1] + 1.1, w[2]], [w[0] + (-3.6 - w[0]) * lock, w[1] + 1.1 + (SY[i] - w[1] - 1.1) * lock, w[2] + (-0.3 - w[2]) * lock]]], thick: 0.02, g: 30, alpha: span(l, 20.8, 21.6) })),
    { kind: 'spheres', material: 'gold', channel: 2, points: [[-0.2 + 1.2 * Math.sin(l * 0.5), 2.9, 1.4]], radius: 0.12, g: 40, float: 'a moving light: a gold spark swinging over the staves' },
  ];
}
const stavesLabels = (l, end) => [
  lab('guess', 'S, A, T: soprano, alto, tenor? the usual guess', [0.4, 2.9, 0.3], { tone: 'light', alpha: win(l, 5.6, 10.4) }),
  ...WHO.map((w, i) => lab(`w${i}`, SPEAKERS[i], [w[0] + (i === 0 ? 0.4 : 0), w[1] + 1.5, w[2]], { tone: 'gold', alpha: win(l, 11.0, 33.4) })),
  lab('fit', `of the ${assignments().length} ways to give S, A, T to the three speakers, ${assignments().filter((x) => x.fits).length} fits`, [0.4, 2.9, 0.3], { tone: 'gold', alpha: win(l, 16.4, 20.6) }),
  lab('brk', 'no line says the letters name the speakers: the link is made only by a reader', [0.4, 2.9, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- scene 4: both faces ------------------------------------------------------------------------------------------
const ROWS = 10; const RYF = (r) => 1.9 - r * 0.2; const RYB = (r) => -1.2 + r * 0.2 - 0.05;
const FIG = (r, i) => Math.abs(i - 7) + Math.abs(r - 4.5) < 4.5;
const slack = (l) => span(l, 10.8, 12.0) * (1 - span(l, 15.0, 16.0));
const POSTS = [-3.9, 0.6]; const POST_R = 0.08;
function weave(l) {
  const sag = slack(l);
  // each row is tied to both posts: it runs into the face of one and of the other
  const row = (r, y, tint, sg) => ({ kind: 'band', material: 'thread', channel: 1, path: [[POSTS[0] + POST_R - 0.015, y, 0.0], ...Array.from({ length: 9 }, (_, i) => [-3.6 + i * 0.5, y - (r === 5 ? sg * 0.35 * Math.sin((i / 8) * Math.PI) : 0), 0.0]), [POSTS[1] - POST_R + 0.015, y, 0.0]], width: 0.17, tint, g: 50 });
  const out = [
    ...[-3.9, 0.6].map((x) => ({ kind: 'bar', material: 'root', channel: 1, a: [x, -1.4, 0], b: [x, 2.3, 0], thick: 0.08, g: 60 })),
    // the glass runs between the posts and rests against them
    { kind: 'slab', material: 'glass', channel: 2, pos: [(POSTS[0] + POSTS[1]) / 2, -0.15, 0.2], size: [POSTS[1] - POSTS[0] - 2 * POST_R, 0.05, 1.4], g: 160 },
  ];
  for (let r = 0; r < ROWS; r += 1) {
    out.push(row(r, RYF(r), r % 2 ? '#b07a3e' : '#5a7cb4', sag));
    out.push(row(r, RYB(ROWS - 1 - r), r % 2 ? '#5a7cb4' : '#b07a3e', sag));
  }
  out.push({ kind: 'spheres', material: 'gold', channel: 2, points: Array.from({ length: ROWS * 15 }, (_, k) => [Math.floor(k / ROWS), k % ROWS]).filter(([i, r]) => FIG(r, i)).map(([i, r]) => [-3.5 + i * 0.27, RYF(r), 0.08]), radius: 0.05, g: 160 });
  out.push({ kind: 'gear', material: 'brass', channel: 2, pos: [2.4, 1.2, 0], radius: 0.55, teeth: 12, angle: l * 1.2, g: 160 });
  out.push({ kind: 'band', material: 'brass', channel: 2, path: [[2.4, 0.6, 0], [2.4, -0.6, 0.1], [3.6, -1.4, 0.3]], width: 0.5, g: 120 });
  // the posts stand on thin iron feet to the floor; the device's gear turns on a thin axle post behind it
  out.push(...POSTS.map((x, i) => rod(`weave-post${'LR'[i]}-foot`, [x, -1.4, 0], { thick: 0.03 })), rod('weave-device-axle', [2.4, 1.2, -0.165], { thick: 0.025 }));
  return out;
}
const weaveLabels = (l, end) => [
  lab('front', 'front: a figure · in the glass below, the back: its inverse', [-1.6, 2.6, 0.3], { tone: 'light', alpha: win(l, 1.0, 10.4) }),
  lab('slack', 'one slack line, and both faces blur', [-1.6, -1.9, 0.4], { tone: 'ember', alpha: win(l, 11.2, 15.6) }),
  lab('rule', `a rule that only negates, on 24 sentences of ours: ${NEGATE.filter((x) => x.sense).length} still make sense, by our own judgement`, [0.6, -2.5, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 16.4, 25.8) }),
  lab('ex', `${NEGATE[1].s} → ${NEGATE[1].out}`, [3.0, 2.3, 0.3], { tone: 'ember', alpha: win(l, 21.4, 25.8) }),
  lab('brk', 'the device\'s cloth is an exact inverse and means nothing: sense in both voices needs judgement', [0, 2.75, 0.3], { tone: 'dim', alpha: end(26.6) }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze({
  id: 'ep06d8',
  title: 'The sloth\'s canon',
  scenes: [
    {
      id: 'pool', dur: 31, title: 'Stones and their image',
      beats: [
        { at: 0.5, say: 'A short dialogue: a slow voice speaks, and a quick one inverts it.' },
        { at: 5.6, say: 'In music, inversion turns each rise into an equal fall. Exactly.' },
        { at: 10.8, say: 'Turn it twice, and every interval comes back: the mirror undoes itself.' },
        { at: 16.0, say: 'Words have no single mirror: yes turns to no, wide to narrow.' },
        { at: 21.2, say: 'The best pairs turn on a second sense: up and down, out and in.' },
        { at: 26.4, say: 'A piano with its treble on the left plays every tune upside down.' },
      ],
      camera: phoneKeys([at(0, [-2.6, 0.6, 6.0], [-2.6, -0.2, 0], 5.6), at(10, [0, 0.8, 10.2], [0, -0.2, 0]), at(31, [0.4, 0.4, 10.4], [0, -0.3, 0])],
        [[0, [-2.6, -0.2, 0], 5.8], [10, [0, -0.2, 0], 9.8]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'footprints', dur: 32, title: 'Two paces on the sand',
      beats: [
        { at: 0.5, say: 'The slow voice enters first, its lines far apart.' },
        { at: 5.6, say: 'After four, the quick voice starts: two lines for each slow one.' },
        { at: 10.8, say: 'Half speed and upside down: augmentation and inversion together, as in Bach.' },
        { at: 16.0, say: 'The quick voice gains, and passes between the sixth and seventh lines.' },
        { at: 21.2, say: 'Its lines spent, it says goodbye; the slow voice finishes alone.' },
        { at: 26.4, say: 'Two races told inside: a gap that shrinks, and one that grows.' },
      ],
      // the phone holds lines 3 to 7, close enough to read their numbers, the overtaking between 6 and 7 among them
      camera: phoneKeys([at(2.5, [0, 3.2, 7.8], [0, -1.3, 0]), at(16, [0.6, 2.6, 7.2], [0.4, -1.4, 0]), at(32, [0, 3.2, 7.8], [0, -1.3, 0])],
        [[0, [-0.25, -1.5, 0], 3.6]]),
      shots: [{ at: 0.3, dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'staves', dur: 31, title: 'S, A, T',
      beats: [
        { at: 0.5, say: 'The score the friends discuss marks its three staves S, A and T.' },
        { at: 5.6, say: 'Soprano, alto, tenor, guesses one. You could never guess, says another.' },
        { at: 10.8, say: 'Look at who is talking: Sloth, Achilles and Tortoise.' },
        { at: 16.0, say: 'Their initials are the letters on the staves. Only one match fits.' },
        { at: 21.2, say: 'The score they discuss names the voices discussing it.' },
        { at: 26.4, say: 'Indirect, as Gödel\'s sentence is: about itself only through a code.' },
      ],
      camera: phoneKeys([at(2.5, [0.4, 0.6, 9.0], [0.2, 0.6, 0]), at(12, [0, 0.0, 10.4], [0, -0.2, 0.6]), at(22, [-1.6, 0.8, 8.4], [-1.6, 0.4, 0]), at(31, [0.2, 0.4, 10.4], [0.2, 0.2, 0])],
        [[0, [0.3, 0.5, 0], 9.6]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
    {
      id: 'weave', dur: 31, title: 'Sense on both faces',
      beats: [
        { at: 0.5, say: 'A cloth woven to show a figure on its face and its back.' },
        { at: 5.6, say: 'A verbal canon must make sense in both voices, like two faces.' },
        { at: 10.8, say: 'One slack line and both faces blur; pulled tight, both resolve.' },
        { at: 16.0, say: 'Could a rule write the inverted voice? Only for plain negations.' },
        { at: 21.2, say: 'On our sentences, a negating rule keeps half its outputs sensible.' },
        { at: 26.4, say: 'The rest needs knowing what words mean where: no rule supplies it.' },
      ],
      camera: phoneKeys([at(2.5, [-1.4, 0.4, 8.6], [-1.4, 0.3, 0], 7.4), at(16, [0.4, 0.6, 10.0], [0.2, 0.2, 0]), at(31, [0.6, 1.2, 9.8], [0.2, 0.2, 0])],
        [[0, [-1.6, 0.3, 0], 5.6], [16, [0.2, 0.2, 0], 8.6]]),
      shots: [{ at: 0.3, dur: 3.0, lift: 0.7, stagger: 0.5 }],
    },
  ],
});

const SETS = {
  pool: set('pool', pool, poolLabels),
  footprints: set('footprints', prints, printsLabels),
  staves: set('staves', staves, stavesLabels),
  weave: set('weave', weave, weaveLabels),
};

// ---- cast and proofs ----------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'A riverbank and a loom', anchors: Object.freeze([
  Object.freeze({ noun: 'pebble', shares: 'numbered pebbles marking each print along a track' }),
  Object.freeze({ noun: 'slate', shares: 'slates with letters carved at their heads' }),
]) });
export const CAST = Object.freeze([
  part('inversion, exact and verbal', 'ripple', 'water', 'pool', 'every interval turned to its negative; in words, a sentence turned to its opposite', 'stones on a bank and their image in a still pool', 'canons.invert',
    'a reflection is automatic; each verbal inversion was chosen, some by a pun'),
  part('two voices at two speeds', 'pebble', 'stone', 'footprints', 'a slow voice and a quick one entering late at twice the pace', 'two tracks of prints on wet sand, marked by pebbles', 'canons.overtake',
    'prints carry pace, not meaning; the inversion needs a sign we add'),
  part('letters that name their readers', 'slate', 'stone', 'staves', 'S, A, T on the staves are the initials of the dialogue\'s speakers', 'three slates whose carved letters a lamp joins to the speakers', 'canons.sat',
    'no line states the match; the link exists only when a reader makes it'),
  part('sense on both faces', 'loom', 'thread', 'weave', 'a canon needs sense in both voices, not only an exact inverse', 'a cloth that shows a figure on both faces', 'canons.negate',
    'cloth faces are seen at once; lines are read one after another'),
]);
export const PROOFS = Object.freeze({
  'canons.invert': P('each of 24 steps of Bach\'s line, inverted, is its negative, and inverted twice is itself; of our 12 sentence pairs, 6 invert by negation, 2 by antonym, 1 by both and 3 by a change of sense', () => {
    const r = every(STEPS, (s) => (-(-s) === s && -s === 0 - s) || 'step');
    const ok = STEPS.length === 24 && KIND('negation') === 6 && KIND('antonym') === 2 && KIND('antonym and negation') === 1 && KIND('sense change') === 3;
    return r.ok && ok ? r : { ...r, ok: false, fault: r.fault ?? 'tally' };
  }),
  'canons.overtake': P('over the 45 beats 0 to 44, the quick voice is never ahead before beat 27, first ahead at 27, and always ahead from beat 29 until the slow voice ends at 44; at beat 27 the slow voice has said 6 and the quick 7; one gap shrinks and the other grows over 20 steps', () => {
    const r = every(Array.from({ length: 45 }, (_, t) => t), (t) => ((t >= 27 || quickSaid(t) <= slowSaid(t)) && (t < 29 || t > 43 || quickSaid(t) > slowSaid(t))) || 'order');
    const ok = OVER === 27 && slowSaid(27) === 6 && quickSaid(27) === 7 && Array.from({ length: 20 }, (_, n) => zenoGap(n + 1) <= zenoGap(n) && carrollGap(n + 1) > carrollGap(n)).every(Boolean);
    return r.ok && ok ? r : { ...r, ok: false, fault: r.fault ?? 'overtake' };
  }, { cases: 45, domain: 'beats 0 to 44' }),
  'canons.sat': P('of the 6 ways to give the letters S, A, T to the three speakers, exactly one matches every initial',
    () => { const a = assignments(); const r = every(a, (x) => x.fits === (x.who.join() === SPEAKERS.join()) || 'fit'); return r.ok && a.length === 6 ? r : { ...r, ok: false, fault: r.fault ?? 'count' }; },
    { cases: 6, domain: 'the 6 assignments of three letters to three speakers' }),
  'canons.negate': P('the negating rule applied to our 24 sentences gives a negation inside every sentence with is, can, will or should, and a prefixed Not otherwise; by our judgement exactly the 12 inner negations make sense',
    () => { const r = every(NEGATE, (x) => (x.sense === !x.out.startsWith('Not ')) || 'sense'); return r.ok && NEGATE.filter((x) => x.sense).length === 12 ? r : { ...r, ok: false, fault: r.fault ?? 'count' }; }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The Musical Offering (Canon a 2 per augmentationem, contrario motu), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/The_Musical_Offering',
  note: 'A deep dive of episode 6 (the dialogue Sloth Canon, told in our own words; its lines are not quoted). The sentence pairs and the 24 negated sentences are our own, judged by us; Bach\'s line is public domain; every step, beat and count is computed.',
});
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
