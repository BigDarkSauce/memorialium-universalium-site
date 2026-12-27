/**
 * Episode 12 of the GEB cinema, "Numbers that name sentences": the screenplay (pure data), its index, credit and cast.
 *
 * The argument, in order:
 *   1. Gödel's way: a sentence of arithmetic set in brass type, each symbol a code; primes carry the codes in order
 *      (gold stacks); the product is one number (a gold ingot); factoring gives the sentence back (a prism).
 *   2. Any faithful code will do. The MIU game numbered with digits (M 3, I 1, U 0) is punched into salt cards.
 *      The learner spells a number back into its string (the hold).
 *   3. A rule that shifts digits is arithmetic with powers of ten: rule one is "times ten" (arithmetization).
 *      Every derivation becomes a ladder of numbers.
 *   4. The numbers made from 31 are the MIU-numbers: "MU is a theorem" and "30 is a MIU-number" are one question.
 *   5. A derivation written out is one number; it and its last line form a proof-pair (an iron key turning in its lock).
 *      A forged key jams. Testing a key is bounded; searching for one that fits MU's lock never ends.
 *   6. Proof-pairs can be written in TNT, so TNT can say "this is a theorem of TNT": meta-mathematics. Next, Gödel
 *      points that power at TNT itself.
 * Words are original; every code, product, number and verdict is computed (js/core/geb/godel.js, miu.js,
 * godelnum-cinema.js; tests/cinema-ep12.test.mjs).
 *
 * Shot keys (ep12-forms.js): dust, type:S, stacks:S, crucible, assay:S, card:S, ladder, key:right|forged, search, quipu.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep12-stand.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
/** The hold: spell the string whose number is this (MUIU; js/core/geb/godelnum-cinema.js stringOf). */
export const HOLD = Object.freeze({ id: 'spell', start: '', target: '3010', maxLen: 8 });

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep12',
  title: 'Numbers that name sentences',
  scenes: [
    {
      id: 'type', dur: 16, title: 'Metal type',
      beats: [
        { at: 0.8, say: 'A sentence of arithmetic, set in metal type: 0=0.' },
        { at: 5.6, say: 'Each piece of type has a number cast into it.' },
        { at: 10.4, say: 'Our own table: 0 is 1, S is 2, = is 3.' },
      ],
      math: { at: 3.0, text: '0=0' },
      camera: [{ at: 0, pos: [0, 4.5, 14], look: [0, 0, 0], span: 10 }, { at: 16, ...FRONT(9.4, 0.9), span: 7 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'type:0=0', dur: 5.5, lift: 1.4, stagger: 0.7, size: 6 }],
    },
    {
      id: 'primes', dur: 18, title: 'Primes',
      beats: [
        { at: 0.4, say: 'Gödel gave each place a prime: 2, then 3, then 5.' },
        { at: 5.4, say: 'On each prime, stack as many spheres as its code.' },
        { at: 10.6, say: 'Multiply: 2¹ · 3³ · 5¹ = 270.' },
      ],
      math: { at: 10.0, text: '0=0   →   2¹ · 3³ · 5¹ = 270' },
      camera: [{ at: 3, ...FRONT(9.6, 0.2, 0, -1.0), span: 7 }, { at: 18, ...FRONT(9.2, 0.5, 0.6, -1.0), span: 7 }],
      shots: [{ at: 0.4, key: 'stacks:0=0', dur: 4.4, lift: 1.0, stagger: 0.5 }],
    },
    {
      id: 'crucible', dur: 16, title: 'The crucible',
      beats: [
        { at: 0.4, say: 'Pour every piece into one crucible.' },
        { at: 5.2, say: 'Out comes a single gold ingot, stamped 270.' },
        { at: 10.2, say: 'One sentence, one number: Gödel numbering.', concept: 'Gödel numbering' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.6, 0, -0.1), span: 7.5 }, { at: 16, ...FRONT(9.8, 1.2, -0.5, 0), span: 7.5 }],
      shots: [{ at: 0.4, key: 'crucible', dur: 4.4, lift: 1.6, stagger: 0.6 }],
    },
    {
      id: 'assay', dur: 18, title: 'The prism',
      beats: [
        { at: 0.4, say: 'A number splits into primes in one way only.' },
        { at: 5.4, say: 'The beams give back 0, =, 0, each in its place.' },
        { at: 10.4, say: 'So no two sentences share a number, and none is lost.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.8, -0.3, 0.4), span: 9.5 }, { at: 18, ...FRONT(10.2, 1.0, 0.3, 0.4), span: 9.5 }],
      shots: [{ at: 0.4, key: 'assay:0=0', dur: 4.4, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'longer', dur: 14, title: 'A longer sentence',
      beats: [
        { at: 0.4, say: 'S0=S0: one more than zero is itself.' },
        { at: 5.0, say: '2² · 3¹ · 5³ · 7² · 11¹ = 808 500. Always exact.' },
      ],
      math: { at: 4.6, text: 'S0=S0   →   808 500' },
      camera: [{ at: 3, ...FRONT(10.6, 0.3, 0, -0.9), span: 8 }, { at: 14, ...FRONT(10.2, 0.6, -0.4, -0.9), span: 8 }],
      shots: [{ at: 0.4, key: 'stacks:S0=S0', dur: 4.2, lift: 1.0, stagger: 0.5 }],
    },
    {
      id: 'card', dur: 18, title: 'Another code',
      beats: [
        { at: 0.4, say: 'Any faithful code will do. Number MIU with digits.' },
        { at: 5.4, say: 'M is 3, I is 1, U is 0. Holes for digits.' },
        { at: 10.6, say: 'MIIU is 3110: one melody on two instruments.' },
        { at: 14.6, say: 'Now you: spell the string whose number is 3010.' },
      ],
      hold: { at: 17.0, id: 'spell' },
      camera: [{ at: 3, ...FRONT(9.8, 0.3, 0, -0.6), span: 6.5 }, { at: 18, ...FRONT(9.4, 0.5, 0.4, -0.6), span: 6.5 }],
      shots: [{ at: 0.4, key: 'card:MIIU', dur: 4.6, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'rule', dur: 20, title: 'A rule as arithmetic',
      beats: [
        { at: 0.4, say: 'Rule one: a string ending in I may gain a U.' },
        { at: 5.4, say: 'On the card, a new column with no holes: a 0.' },
        { at: 10.4, say: 'On the number: a final 1 means times ten. 31 becomes 310.' },
        { at: 15.2, say: 'Every rule becomes arithmetic: arithmetization.', concept: 'arithmetization' },
      ],
      math: { at: 10.0, text: 'MI → MIU      31 × 10 = 310' },
      camera: [{ at: 3, ...FRONT(9.6, 0.4, 0, -0.5), span: 7 }, { at: 20, ...FRONT(9.8, 0.7, -0.4, -0.5), span: 7 }],
      shots: [{ at: 0.4, key: 'card:MI', dur: 3.0, lift: 0.8, stagger: 0.4 }, { at: 5.8, key: 'card:MIU', dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'ladder', dur: 18, title: 'Digits shifting',
      beats: [
        { at: 0.4, say: 'Rule two copies digits: 3 then k becomes 3, k, k.' },
        { at: 5.6, say: 'Rules three and four cut 111 and 00 out of the number.' },
        { at: 11.0, say: 'Shifting digits is multiplying and dividing by powers of ten.' },
      ],
      camera: [{ at: 3, ...FRONT(11.0, 0.1, 0, -0.5), span: 7 }, { at: 18, ...FRONT(10.6, 0.4, 0.4, -0.5), span: 7 }],
      shots: [{ at: 0.4, key: 'ladder', dur: 4.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'producible', dur: 18, title: 'MIU-numbers',
      beats: [
        { at: 0.4, say: 'Numbers made from 31 by these rules are the MIU-numbers.' },
        { at: 5.6, say: 'Knot each one on a cord: 31, 311, 310, 3110.' },
        { at: 11.0, say: '"Is MU a theorem?" is now "is 30 a MIU-number?"' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.2, 0, -0.4), span: 9 }, { at: 18, ...FRONT(10.4, 0.6, 0.5, -0.4), span: 9 }],
      shots: [{ at: 0.4, key: 'quipu', dur: 4.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'proof', dur: 20, title: 'The key',
      beats: [
        { at: 0.4, say: 'Write a derivation line after line: MI, MII, MIIU.' },
        { at: 5.6, say: 'As numbers: 31, 311, 3110. Written together: 313113110.' },
        { at: 10.6, say: 'That key turns in the lock of 3110.' },
        { at: 15.2, say: 'A proof and its theorem that fit: a proof-pair.', concept: 'proof-pair' },
      ],
      camera: [{ at: 3, pos: [-1.6, 4.4, 8.6], look: [-0.2, 0.2, 0], span: 9 }, { at: 20, pos: [-2.6, 3.6, 8.2], look: [0, 0.2, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'key:right', dur: 4.2, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'forged', dur: 16, title: 'A forged key',
      beats: [
        { at: 0.4, say: 'A forged key: MI, MIU, MIIU.' },
        { at: 5.2, say: 'No rule takes 310 to 3110. The key jams.' },
        { at: 10.4, say: 'Testing a key takes a few checks, always a known number.' },
      ],
      camera: [{ at: 3, pos: [-2.6, 4.0, 8.4], look: [0, 0.2, 0], span: 9 }, { at: 16, pos: [-1.6, 4.4, 8.8], look: [-0.2, 0.2, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'key:forged', dur: 2.6, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'search', dur: 18, title: 'The lock of MU',
      beats: [
        { at: 0.4, say: 'But does any key at all fit the lock of 30?' },
        { at: 5.4, say: 'Try them one after another. No list says when to stop.' },
        { at: 11.0, say: 'A fit is quick to check; a theorem may be endless to seek.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.5, 0, -0.4), span: 8 }, { at: 18, ...FRONT(10, 0.9, -0.5, -0.4), span: 8 }],
      shots: [{ at: 0.4, key: 'search', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'meta', dur: 20, title: 'Two readings',
      beats: [
        { at: 0.4, say: 'Proof-pairs can be tested by arithmetic, so TNT can write them.' },
        { at: 5.6, say: 'One TNT string says "30 is a MIU-number", and so "MU is a theorem".' },
        { at: 11.0, say: 'TNT\'s own strings have numbers: it can speak about itself.' },
        { at: 15.6, say: 'Number theory about formal systems: meta-mathematics.', concept: 'meta-mathematics' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.4, 0, -0.4), span: 9 }, { at: 20, ...FRONT(10.4, 0.8, -0.5, -0.4), span: 9 }],
      shots: [{ at: 0.4, key: 'quipu', dur: 1.2, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So arithmetic can talk about strings of symbols?' },
        { at: 4.6, who: 'Ground', say: 'Including its own. Gödel aims that at itself next.' },
        { at: 9.4, say: 'Next: a sentence that speaks of itself.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.9), span: 8 }, { at: 14, pos: [0, 4.5, 14], look: [0, 0, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'type:0=0', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 8.6, key: 'dust', dur: 4.6, stagger: 0.7, lift: 1.0 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 */
export const FRAMES = Object.freeze({
  type: [[0, [0.03, 1.28, -0.39], 9.61], [6.6, [0.05, -0.39, 0.12], 8.38], [11.2, [0.03, -0.44, 0.07], 7.18]],
  primes: [[0, [-0.06, -0.14, -0.11], 7], [6.2, [-0.04, -0.67, -0.06], 7]],
  crucible: [[0, [0.07, 0.89, -0.14], 7.5], [6.2, [0.01, -0.35, 0.07], 7.5]],
  assay: [[0, [-0.07, 1.63, -0.07], 9.5], [6.2, [0, -0.07, -0.01], 9.5]],
  longer: [[0, [0.06, 0.12, -0.11], 8], [5.8, [-0.05, -0.69, -0.02], 8]],
  card: [[0, [-0.04, 0.26, -0.06], 6.5], [6.2, [-0.01, 1.15, -0.15], 6.5]],
  rule: [[0, [0.01, 0.39, -0.11], 7], [11.2, [-0.06, 1.14, -0.21], 7]],
  ladder: [[0, [0.02, 0.42, -0.03], 7]],
  producible: [[0, [-0.04, 0.75, -0.06], 9], [6.4, [-0.03, -0.15, -0.03], 9]],
  proof: [[0, [-0.9, 1.0, -0.2], 6.4], [6.4, [-0.2, 0.4, 0], 6.4]],
  forged: [[0, [-0.9, 1.0, -0.2], 6.4], [6, [-0.2, 0.4, 0], 6.4]],
  search: [[0, [-0.03, 0.65, -0.11], 8], [6.2, [-0.01, -0.07, -0.05], 8]],
  meta: [[0, [0, 0.3, 0], 7.6]],
  coda: [[0, [-0.06, 1.25, -0.06], 8], [5.4, [0, -0.4, 0.12], 8.71], [10.2, [0.01, 1.22, -0.39], 9.85]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Gödel numbering, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del_numbering',
  note: 'Captions and dialogue are original; the code tables are our own; every code, product, number, proof-pair and search on screen is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('a code for every symbol', 'movable type', 'brass', 'type', 'each symbol has its own number', 'each piece of type has a number cast into it', 'godelnum.type',
    'type is a thing you can hold and wear down; a code is only a number written down'),
  part('Gödel numbering', 'crucible', 'gold', 'crucible', 'a whole sentence becomes one number', 'many pieces melt into one ingot', 'godelnum.crucible',
    'melting really mixes the metal; here the order survives in which prime carries which code'),
  part('factoring the number back', 'prism', 'light', 'assay', 'factoring gives the symbols back, each in its place', 'a prism splits one beam into its colours', 'godelnum.prism',
    'a prism sorts light by colour; factoring sorts by prime, and the prime is the place'),
  part('arithmetization', 'punched card', 'salt', 'rule', 'every rule of the game is a step of arithmetic on the number', 'a card whose holes are digits', 'godelnum.card',
    'a card reader only feels holes; the number does the work by being multiplied and divided'),
  part('a proof-pair', 'key', 'iron', 'proof', 'a proof-number fits exactly its theorem-number, by a bounded test', 'a key turns only in its own lock', 'godelnum.key',
    'a key can be copied by eye; a proof-pair is decided by arithmetic, never by looks'),
  part('MIU-numbers', 'knot', 'thread', 'producible', 'the theorems of the game are the numbers reached from 31 by arithmetic', 'numbers knotted on cords, place by place', 'godelnum.knot',
    'a cord will hold any number; only the arithmetic says which are MIU-numbers'),
]);
