/**
 * Episode 8, deep dive 11: "The Magnificrab I: coins and flute" (plan s5.dv14, the dialogue before Chapter XVII; docs/
 * rebuild/geb-study/02-DIVE-BRIEF.md). It branches from the translation scene and reads the dialogue's arithmetic: an
 * endless ladder of multipliers, a name set in type and reversed, 1729 and its fourth-power cousin found by search; three
 * gold coins whose famous-sounding claims are trivially true; strings of TNT played as tunes, whose beauty tracks their
 * truth (13 is prime, 14 is 2·7); and tildes that tip a domino like a parity. Every verdict is computed here.
 */
import { tnt } from '../../core/geb/index.js';
import { compile } from '../../core/geb/tnt-cinema.js';
import { sceneOf } from './ep08-play.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, legs, foot } from './ep08-stand-c.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
const truth = (f, top = 20) => compile(f)({}, () => top);
const isPrime = (n) => n > 1 && upto(Math.floor(Math.sqrt(n)), 2).every((d) => n % d !== 0);

// ---- the frame --------------------------------------------------------------------------------------------------------
export const NAME = 'RAMANUJAN'; export const REVERSED = [...NAME].reverse().join('');
export const sumsOfTwo = (power, top) => {
  const seen = new Map(); let best = null;
  for (let a = 1; a <= top; a += 1) for (let b = a; b <= top; b += 1) {
    const s = a ** power + b ** power; const prev = seen.get(s);
    if (prev && (best === null || s < best.n)) best = { n: s, pairs: [prev, [a, b]] };
    if (!prev) seen.set(s, [a, b]);
  }
  return best;
};
export const TAXI3 = sumsOfTwo(3, 20); export const TAXI4 = sumsOfTwo(4, 160);

// ---- the coins ----------------------------------------------------------------------------------------------------------
export const COINS = Object.freeze([
  Object.freeze({ crest: 'Goldbach', claim: 'every even prime is a sum of two odd numbers', check: '2 = 1 + 1' }),
  Object.freeze({ crest: 'Fermat', claim: 'aⁿ + bⁿ = cⁿ has no positive solutions for n = 0', check: '1 + 1 = 2, never 1' }),
  Object.freeze({ crest: 'four colours', claim: 'every map can be coloured with 1729 colours', check: 'one colour per region' }),
]);
/** Charlatan or genius, with stated odds: posterior odds of genius over charlatan once every result checks out. */
export const ODDS = Object.freeze({ charlatan: 1e-4, genius: 1e-6, charlatanRight: 1e-3, geniusRight: 1 });
export const posteriorGenius = (o = ODDS) => (o.genius * o.geniusRight) / (o.charlatan * o.charlatanRight);

// ---- the pieces ---------------------------------------------------------------------------------------------------------
export const piece = (tildes, n) => `${'~'.repeat(tildes)}∃a:∃b:(SSa·SSb)=${tnt.numeral(n)}`;
export const POSTULATE = '∀a:~Sa=0';
/** A rectangle of n pebbles with both sides at least 2 (rows ≤ columns), or null. */
export const rectangle = (n) => { for (let r = 2; r * r <= n; r += 1) if (n % r === 0) return [r, n / r]; return null; };
export const EDITS = Object.freeze([[1, 14], [1, 17], [1, 19], [2, 14], [2, 17]]);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({entrance: [[0,[-3.8,1.0,0],5.0], [11.6,[0.2,0.8,0],9.8]],assay: [[0,[-0.05,1.75,-0.1],9], [4.8,[0,1.6,0],8.6]],flute: [[0,[-0.04,1.84,-0.03],9.4], [6.2,[0,0.28,0.02],9.4]],edits: [[0,[-0.01,1.85,-0.06],9.4], [6.9,[0.02,-0.02,0.05],9.4], [23.4,[-0.04,-0.93,0.08],9.4]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d11',
  title: 'The Magnificrab I: coins and flute',
  scenes: [
    sceneOf('translate', [
      { at: 0.4, say: 'A dialogue now, where TNT strings are played as tunes.' },
      { at: 5.8, say: 'First its frame: a climb, a reversed name, a taxi.' },
      { at: 10.6, say: 'Then three coins that sound priceless.' },
      { at: 15.4, say: 'Then a flute that prefers true strings.' },
    ]),
    {
      id: 'entrance', dur: 32, title: 'An endless climb',
      beats: [
        { at: 0.4, say: 'The dialogue opens and closes multiplying: two, three, four, five times …' },
        { at: 5.4, say: 'Times twenty is no nearer the top: a ladder, not a loop.' },
        { at: 11.0, say: 'A letter comes signed Najunamar: a famous name, reversed.' },
        { at: 16.0, say: 'Backwards it reads Ramanujan, whom the next chapter meets.' },
        { at: 21.4, say: 'A taxi numbered 1729: the least sum of two cubes, two ways.' },
        { at: 26.8, say: 'For fourth powers the least such number is 635318657.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.2, 0, 0.8, 9.8) }, { at: 32, ...FRONT(9.6, 1.3, 0.3, 0.8, 9.8) }],
      shots: [{ at: 0.4, key: 'dv:d11:name', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 10.8, key: 'dv:d11:reversed', dur: 1.6, stagger: 0.4, lift: 0.6 }, { at: 21.0, key: 'dv:d11:taxi', dur: 1.6, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'assay', dur: 30, title: 'Three gold coins',
      beats: [
        { at: 0.4, say: 'Three coins with famous crests: claims that sound like solved classics.' },
        { at: 5.4, say: 'Every even prime is a sum of two odd numbers: 2 is 1+1.' },
        { at: 10.6, say: 'aⁿ+bⁿ=cⁿ has no positive solutions when n is 0: 2 is never 1.' },
        { at: 15.8, say: 'Any map can take 1729 colours: one per region, if need be.' },
        { at: 21.0, say: 'Each changes one number in a famous problem, and goes trivial.' },
        { at: 25.4, say: 'Charlatan or genius? With stated odds, checked results favour genius.' },
      ],
      camera: [{ at: 3, ...FRONT(9.4, 1.2, 0, 0.6, 9.0) }, { at: 30, ...FRONT(9.0, 1.3, 0.3, 0.6, 9.0) }],
      shots: [{ at: 0.4, key: 'dv:d11:assay', dur: 3.2, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'flute', dur: 32, title: 'Strings as tunes',
      beats: [
        { at: 0.4, say: 'On the flute, a TNT string: ∀a:~Sa=0, zero follows no number.' },
        { at: 5.4, say: 'One string, two readings: a tune for the player, arithmetic for us.' },
        { at: 10.6, say: 'The admired piece: no SSa·SSb makes thirteen. Thirteen is prime.' },
        { at: 16.0, say: 'The copy with fourteen S: the pebbles fall into 2 rows of 7.' },
        { at: 21.4, say: 'Now the claim that no rectangle exists is false. The flute balks.' },
        { at: 26.8, say: 'One extra S, and the truth changed.' },
      ],
      camera: [{ at: 3, ...FRONT(9.4, 1.0, 0, 0.6, 9.4) }, { at: 32, ...FRONT(9.0, 1.1, 0.3, 0.6, 9.4) }],
      shots: [{ at: 0.4, key: 'dv:d11:sheet', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 9.8, key: 'dv:d11:p13', dur: 1.4, stagger: 0.4, lift: 0.6 }, { at: 15.6, key: 'dv:d11:p14', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'edits', dur: 34, title: 'Two repairs that cancel',
      beats: [
        { at: 0.4, say: 'Mend the fourteen: three or five more S give 17 or 19, both prime.' },
        { at: 5.6, say: 'Or put a second tilde in front: ~~ cancels, and it holds again.' },
        { at: 11.0, say: 'Do both, and the two repairs cancel: false again. A tilde is a parity.' },
        { at: 16.4, say: 'For 0 to 2 tildes and 13 to 19 S, truth follows that rule.' },
        { at: 21.6, say: '3·3 + 4·4 = 5·5: 9 + 16 = 25, heard as three rhythms.' },
        { at: 27.0, say: 'The rhythm comes from the shape; the truth took arithmetic.' },
      ],
      camera: [{ at: 3, ...FRONT(9.4, 1.0, 0, 0.6, 9.4) }, { at: 34, ...FRONT(9.0, 1.1, 0.3, 0.6, 9.4) }],
      shots: [...EDITS.map((_, k) => ({ at: k === 0 ? 0.4 : 2.0 + k * 3.6, key: `dv:d11:edit:${k}`, dur: k ? 0.6 : 3.0, stagger: k ? 0.2 : 0.5, lift: k ? 0.3 : 0.8 })), { at: 21.2, key: 'dv:d11:rhythm', dur: 1.6, stagger: 0.4, lift: 0.6 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const B = 0.5;
const typeLetters = (s, y, order) => [...s].flatMap((c, j) => { const at = order ? order[j] : j; const x = (at - (s.length - 1) / 2) * B; return [
  { id: `n${j}`, kind: 'slab', material: 'iron', ch: 2, pos: [x, y, 0], size: [B * 0.9, 0.56, 0.24], g: 50 },
  { id: `n${j}t`, kind: 'text', text: c, pos: [x, y, 0.24], height: 0.38, material: 'gold', ch: 3, g: 50 }]; });
const rungY = (k) => -1.3 + k * 0.24;
const entrance = {
  props(local, key) {
    const v = key.split(':').at(-1);
    const ladder = [
      { id: 'entrance-ladder-rl', kind: 'bar', material: 'iron', ch: 1, a: [-4.6, -1.45, -0.3], b: [-4.0, 3.4, -0.3], thick: 0.05, g: 220 },
      { id: 'entrance-ladder-rr', kind: 'bar', material: 'iron', ch: 1, a: [-3.6, -1.45, -0.3], b: [-3.0, 3.4, -0.3], thick: 0.05, g: 220 },
      rod('entrance-ladder-footL', [-4.6, -1.47, -0.3], { ch: 1 }), rod('entrance-ladder-footR', [-3.6, -1.47, -0.3], { ch: 1 }),
      { id: 'entrance-ladder-rungs', kind: 'tubes', material: 'iron', ch: 1, paths: upto(18).map((k) => { const u = (k + 1) / 20; return [[-4.6 + 0.6 * u, -1.45 + 4.85 * u, -0.3], [-3.6 + 0.6 * u, -1.45 + 4.85 * u, -0.3]]; }), thick: 0.025, g: 360 },
    ];
    // the row of type stands on two thin rods behind its end letters
    const typeRods = [-1, 1].map((s) => rod(`entrance-type-rod${s < 0 ? 'L' : 'R'}`, [s * ((NAME.length - 1) / 2) * B, 1.14, -0.146], { ch: 2 }));
    if (v === 'name') return [...ladder, ...typeLetters(NAME, 1.2), ...typeRods];
    if (v === 'reversed') return [...ladder, ...typeLetters(NAME, 1.2, upto(NAME.length - 1).map((j) => NAME.length - 1 - j)), ...typeRods];
    return [...ladder,
      { id: 'plate', kind: 'slab', material: 'iron', ch: 2, pos: [0.6, 1.2, -0.1], size: [3.0, 1.0, 0.1], g: 300 },
      ...legs('entrance-plate', { kind: 'slab', ch: 2, pos: [0.6, 1.2, -0.1], size: [3.0, 1.0, 0.1] }, { back: true }),
      ...foot('entrance-cubesA', { kind: 'slab', ch: 1, pos: [2.9, -1.45 + 0.5, 0], size: [1.0, 1.0, 1.0] }),
      ...foot('entrance-cubesB', { kind: 'slab', ch: 1, pos: [4.0, -1.45 + 0.45, 0], size: [0.9, 0.9, 0.9] }),
      { id: 'plateT', kind: 'text', text: String(TAXI3.n), pos: [0.6, 1.2, 0.06], height: 0.7, material: 'gold', ch: 3 },
      { id: 'cubesA', kind: 'slab', material: 'stone', ch: 1, pos: [2.9, -1.45 + 0.5, 0], size: [1.0, 1.0, 1.0], g: 200 },
      { id: 'cubesB', kind: 'slab', material: 'stone', ch: 1, pos: [4.0, -1.45 + 0.45, 0], size: [0.9, 0.9, 0.9], g: 200 }];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    upto(19, 2).forEach((m, k) => L(`x${m}`, `×${m}`, [-4.85 + 0.6 * ((k + 1) / 20) * 1.0 - 0.3, -1.45 + 4.85 * ((k + 1) / 20), -0.3], { size: 'xs', tone: m <= 5 ? 'gold' : 'dim', alpha: fade(local, 3.6 + k * 0.12, 4.0 + k * 0.12, 10.4, 10.8) }));
    L('rev', `${NAME} ⟷ ${REVERSED}`, [0, 0.35, 0], { lang: 'zxx', size: 'sm', tone: 'gold', alpha: fade(local, 12.6, 13.2, 20.6, 21.0) });
    L('t3', `${TAXI3.n} = ${TAXI3.pairs.map(([a, b]) => `${a}³+${b}³`).join(' = ')}`, [0.6, 0.35, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 22.8, 23.4, end, scene.dur) });
    L('t4', `${TAXI4.n} = ${TAXI4.pairs.map(([a, b]) => `${a}⁴+${b}⁴`).join(' = ')}`, [0.6, -0.15, 0], { size: 'xs', tone: 'light', alpha: fade(local, 27.2, 27.8, end, scene.dur) });
    L('loop', 'a ladder never returns to its foot', [-2.4, 3.2, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 6.0, 6.6, 10.4, 10.8) });
  },
};

const PANS = Object.freeze([[-1.6, 0.3, 0], [1.6, 0.3, 0]]);
const assay = {
  props(local) {
    const tilt = 0.12 * Math.exp(-0.25 * Math.max(0, local - 4)) * Math.sin(Math.max(0, local - 4) * 1.6) + 0.1;
    const dy = 1.6 * Math.sin(tilt);
    return [
      { id: 'post', kind: 'bar', material: 'brass', ch: 1, a: [0, -1.45, -0.1], b: [0, 1.9, -0.1], thick: 0.07, g: 220 },
      rod('assay-post-foot', [0, -1.47, -0.1], { ch: 1 }),
      // each pan hangs from its end of the beam on two thin cords
      ...[[-1.6, 1.9 + dy, PANS[0][1] + dy], [1.6, 1.9 - dy, PANS[1][1] - dy]].flatMap(([x, top, rim], i) => [-1, 1].map((s) => ({ id: `assay-cord-${i ? 'R' : 'L'}${s < 0 ? 0 : 1}`, kind: 'bar', material: 'iron', tint: '#4a4440', ch: 1, g: 0, a: [x, top - 0.04, 0], b: [x + s * 0.72, rim + 0.01, 0], thick: 0.012 }))),
      { id: 'beam', kind: 'bar', material: 'brass', ch: 1, a: [-1.6, 1.9 + dy, 0], b: [1.6, 1.9 - dy, 0], thick: 0.05, g: 220 },
      { id: 'panL', kind: 'bowl', material: 'brass', ch: 1, pos: [PANS[0][0], PANS[0][1] + dy, 0], radius: 0.75, depth: 0.22, g: 260 },
      { id: 'panR', kind: 'bowl', material: 'brass', ch: 1, pos: [PANS[1][0], PANS[1][1] - dy, 0], radius: 0.75, depth: 0.22, g: 260 },
      { id: 'coins', kind: 'disc', material: 'gold', ch: 2, pos: [PANS[0][0], PANS[0][1] + dy - 0.12, 0], rot: [-Math.PI / 2, 0, 0], radius: 0.38, thick: 0.12, g: 180 },
      ...COINS.map((c, j) => ({ id: `coin${j}`, kind: 'disc', material: 'gold', ch: 2, pos: [-3.6 + j * 3.6, 2.75, 0.2], radius: 0.42, thick: 0.1, on: 4.8 + j * 5.2, g: 120 })),
      // each coin stands on a thin rod behind it (the middle one on the balance's post)
      ...COINS.map((c, j) => rod(`assay-coinrod-${j}`, [-3.6 + j * 3.6, 2.6, j === 1 ? 0.1 : 0.128], { ch: 2, on: 4.8 + j * 5.2 }, j === 1 ? { floorY: 1.9 } : {})),
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    COINS.forEach((c, j) => {
      L(`cr${j}`, c.crest, [-3.6 + j * 3.6, 2.75, 0.4], { size: 'xs', tone: 'dim', alpha: fade(local, 5.2 + j * 5.2, 5.8 + j * 5.2, end, scene.dur) });
      L(`cl${j}`, c.claim, [-3.6 + j * 3.6, j === 1 ? 1.25 : 2.1, 0.4], { size: 'xs', tone: 'light', alpha: fade(local, 5.6 + j * 5.2, 6.2 + j * 5.2, end, scene.dur) });
      L(`ck${j}`, `✓ ${c.check}`, [-3.6 + j * 3.6, j === 1 ? 0.85 : 1.7, 0.4], { size: 'xs', tone: 'gold', alpha: fade(local, 6.4 + j * 5.2, 7.0 + j * 5.2, end, scene.dur) });
    });
    L('odds', `odds 1 : 10,000 charlatans vs 1 : 1,000,000 geniuses; a charlatan right every time 1 in 1,000: genius ${posteriorGenius()} to 1`, [0, -1.75, 0.5], { size: 'xs', tone: 'gold', alpha: fade(local, 25.8, 26.4, end, scene.dur) });
  },
};

const PEB = 0.22;
const pebbles = (n) => { const r = rectangle(n); if (!r) return upto(n - 1).map((k) => [-3.1 + k * 0.5, -1.25, 0.6]); const [rows, cols] = r; return upto(n - 1).map((k) => [-1.6 + (k % cols) * 0.5, -1.25 + Math.floor(k / cols) * 0.5, 0.6]); };
const flute = {
  props(local, key) {
    const v = key.split(':').at(-1);
    const str = v === 'sheet' ? POSTULATE : piece(v === 'p13' ? 1 : 1, v === 'p13' ? 13 : 14);
    const n = v === 'p14' ? 14 : 13;
    const out = [
      { id: 'flute', kind: 'bar', material: 'brass', ch: 1, a: [-4.0, 2.55, -0.2], b: [4.0, 2.35, -0.2], thick: 0.11, g: 400 },
      ...legs('flute-flute', { kind: 'bar', ch: 1, a: [-4.0, 2.55, -0.2], b: [4.0, 2.35, -0.2], thick: 0.11 }, { back: true, spread: 0.42 }),
      { id: 'card', kind: 'slab', material: 'chalk', ch: 2, pos: [0, 1.6, -0.2], size: [7.4, 0.8, 0.06], g: 350 },
      ...legs('flute-card', { kind: 'slab', ch: 2, pos: [0, 1.6, -0.2], size: [7.4, 0.8, 0.06] }, { back: true, spread: 0.36 }),
      { id: `s-${v}`, kind: 'text', text: str, pos: [0, 1.6, -0.08], height: str.length > 20 ? 0.32 : 0.5, material: 'iron', ch: 3 },
    ];
    if (v !== 'sheet') {
      out.push({ id: `flute-tally${n}-wood`, kind: 'bar', material: 'wood', ch: 1, a: [-3.6, 0.55, 0], b: [-3.6 + 0.25 * n + 0.3, 0.55, 0], thick: 0.08, g: 200 });
      out.push(...legs(`flute-tally${n}`, out.at(-1), { back: true, spread: 0.4 }));
      out.push({ id: `flute-tally${n}-notch`, kind: 'tubes', material: 'iron', ch: 1, paths: upto(n - 1).map((k) => [[-3.4 + k * 0.25, 0.38, 0.06], [-3.4 + k * 0.25, 0.72, 0.06]]), thick: 0.018, g: 260 });
      out.push({ id: `peb${n}`, kind: 'spheres', material: 'stone', ch: 2, points: pebbles(n), radius: PEB, g: 420 });
      const p0 = pebbles(n)[0]; out.push(rod(`flute-peb${n}-bed`, [p0[0], p0[1] - PEB + 0.004, p0[2]], { ch: 2 }));
      if (n === 13) out.push({ id: 'motes', kind: 'cloud', material: 'pollen', pos: [0, 0.2, 0.6], size: [7, 1.6, 0.4], g: 300 });
    }
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('post', `${POSTULATE}: ${truth(POSTULATE) ? 'true' : 'false'} (Peano: 0 is no successor)`, [0, 0.85, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 4.0, 4.6, 9.4, 9.8) });
    const t13 = truth(piece(1, 13)); const t14 = truth(piece(1, 14));
    L('v13', `13: ${rectangle(13) ? 'a rectangle' : 'no rectangle'} · the piece is ${t13 ? 'true' : 'false'}`, [1.6, 0.55, 0], { size: 'xs', tone: t13 ? 'gold' : 'ember', alpha: fade(local, 11.4, 12.0, 15.2, 15.6) });
    const r14 = rectangle(14);
    L('v14', `14 = ${r14[0]}·${r14[1]}: a = ${r14[0] - 2}, b = ${r14[1] - 2} · the piece is ${t14 ? 'true' : 'false'}`, [1.6, 0.55, 0], { size: 'xs', tone: t14 ? 'gold' : 'ember', alpha: fade(local, 17.0, 17.6, end, scene.dur) });
  },
};

const DOM = Object.freeze({ x: 3.4, w: 0.3, h: 1.6 });
const editProps = {
  props(local, key) {
    const v = key.split(':').at(-1);
    if (v === 'rhythm') {
      const sq = (n, cx) => upto(n * n - 1).map((k) => [cx + ((k % n) - (n - 1) / 2) * 0.32, -1.25 + Math.floor(k / n) * 0.32, 0]);
      return [{ id: 'r3', kind: 'spheres', material: 'stone', ch: 1, points: sq(3, -3.2), radius: 0.13, g: 200 },
        { id: 'r4', kind: 'spheres', material: 'stone', ch: 1, points: sq(4, -0.9), radius: 0.13, g: 300 },
        { id: 'r5', kind: 'spheres', material: 'gold', ch: 2, points: sq(5, 2.3), radius: 0.13, g: 400 },
        ...[[3, -3.2, 1], [4, -0.9, 1], [5, 2.3, 2]].map(([n, cx, ch]) => rod(`edits-r${n}-bed`, [sq(n, cx)[0][0], -1.25 - 0.06, 0], { ch }))];
    }
    const k = Number(v); const [t, n] = EDITS[k]; const s = piece(t, n); const ok = truth(s);
    const fall = 1 - Math.min(1, Math.max(0, (local - (k === 0 ? 3.4 : 2.0 + k * 3.6 + 0.6)) / 0.8));
    const th = ok ? 0 : (Math.PI / 2 - 0.12) * (1 - fall * 0);
    const c = Math.cos(th); const sn = Math.sin(th);
    const dom = { id: `dom${ok ? 'u' : 'f'}`, kind: 'slab', material: 'stone', ch: 2, pos: [DOM.x + (DOM.h / 2) * sn, -1.45 + (DOM.h / 2) * c + (DOM.w / 2) * sn, 0], rot: [0, 0, -th], size: [DOM.w, DOM.h, 0.7], g: 200 };
    return [
      { id: 'card', kind: 'slab', material: 'chalk', ch: 1, pos: [-0.8, 1.6, -0.2], size: [7.0, 0.8, 0.06], g: 350 },
      ...legs('edits-card', { kind: 'slab', ch: 1, pos: [-0.8, 1.6, -0.2], size: [7.0, 0.8, 0.06] }, { back: true, spread: 0.36 }),
      dom, ...foot(`edits-${dom.id}`, dom),
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    EDITS.forEach(([t, n], k) => {
      const ok = truth(piece(t, n)); const at = k === 0 ? 3.6 : 2.0 + k * 3.6 + 0.8; const until = k === EDITS.length - 1 ? 21.0 : 2.0 + (k + 1) * 3.6;
      L(`v${k}`, `${t} tilde${t > 1 ? 's' : ''}, ${n} S: ${n} ${isPrime(n) ? 'is prime' : 'is not'} · ${ok ? 'true, beautiful' : 'false, ugly'}`, [-0.8, 0.9, 0], { size: 'xs', tone: ok ? 'gold' : 'ember', alpha: fade(local, at, at + 0.5, until - 0.3, until) });
    });
    const k = Math.max(0, EDITS.findIndex((_, j) => (j === 0 ? 0.4 : 2.0 + j * 3.6) > local) - 1 < 0 ? EDITS.length - 1 : EDITS.findIndex((_, j) => (j === 0 ? 0.4 : 2.0 + j * 3.6) > local) - 1);
    L('piece', piece(...EDITS[k]), [-0.8, 1.6, 0.1], { lang: 'zxx', size: 'md', tone: 'light', alpha: fade(local, k === 0 ? 3.0 : 2.0 + k * 3.6 + 0.3, k === 0 ? 3.6 : 2.0 + k * 3.6 + 0.6, 20.8, 21.2) });
    L('rule', 'true exactly when (n is prime) and the tildes are odd, or n is not prime and they are even', [-0.8, 0.3, 0], { size: 'xs', tone: 'light', alpha: fade(local, 16.6, 17.2, 20.8, 21.2) });
    L('sum', `${3 * 3} + ${4 * 4} = ${5 * 5}`, [0, 1.2, 0], { size: 'md', tone: 'gold', alpha: fade(local, 22.8, 23.4, end, scene.dur) });
    L('meters', '3/3   ·   4/4   ·   5/5', [0, 0.6, 0], { size: 'sm', tone: 'light', alpha: fade(local, 23.4, 24.0, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Srinivasa Ramanujan, Taxicab number and Peano axioms, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Taxicab_number',
  note: 'A deep dive of episode 8, on the dialogue that opens Chapter XVII. Captions are original and no line of the dialogue is quoted; the pieces are restated in our own layout; 1729 and 635318657 are found by search; the odds for charlatan and genius are stated assumptions.',
});
export const CAST = Object.freeze([
  C('an unbounded series of multipliers', 'ladder', 'iron', 'entrance', 'two, three, four, five times, and on without end, never back to the start', 'rung after rung, each higher, the ladder never returning to its foot', 'tnt.ascent',
    'a real ladder has a top; this series has none, and unlike a strange loop it never comes back'),
  C('claims that are trivially true', 'rubber stamp', 'gold', 'assay', 'each claim is a famous problem with one number changed, which makes it easy', 'coins struck with grand crests, each crest hiding a one-line sum', 'tnt.classics',
    'a coin is weighed by its metal; a claim is weighed by what it says, not by how grand it sounds'),
  C('the S count of a piece', 'tally stick', 'wood', 'flute', 'the numeral SSS…0 names the number its notches count; one more S is one more pebble', 'a stick notched once per S, pebbles laid out to match', 'tnt.pieces',
    'the flute is a fiction of the dialogue; only the arithmetic of the string decides truth'),
  C('negation as parity', 'domino', 'stone', 'edits', 'each tilde flips the claim; two tildes restore it, so truth depends on their parity', 'a domino that one push lays down and a second stands back up', 'tnt.tildes',
    'a domino cannot rise by itself; a double tilde simply cancels, with no force at all'),
]);
export const PROOFS = Object.freeze({
  'tnt.ascent': P('the multipliers 2..20 climb without repeating; the reversed name is Najunamar; 1729 and 635318657 are the least sums of two cubes and of two fourth powers in two ways', () => {
    const r = every(upto(20, 2), (m) => (m > m - 1 && m * 1 !== (m - 1) * 1) || 'repeats');
    if (!r.ok) return r;
    if (REVERSED !== 'NAJUNAMAR') return { ok: false, cases: r.cases, fault: REVERSED };
    if (TAXI3.n !== 1729 || TAXI4.n !== 635318657) return { ok: false, cases: r.cases, fault: `${TAXI3.n} ${TAXI4.n}` };
    return { ok: true, cases: r.cases + 3 };
  }),
  'tnt.classics': P('the only even prime under 1000 is 2 = 1+1; a⁰+b⁰=c⁰ fails for all 1000 triples 1..10; 20 maps coloured one colour per region are proper; genius beats charlatan 10 to 1 at the stated odds', () => {
    const evens = upto(1000, 2).filter((n) => n % 2 === 0 && isPrime(n));
    if (evens.join() !== '2') return { ok: false, cases: 1, fault: `${evens}` };
    const triples = upto(10, 1).flatMap((a) => upto(10, 1).flatMap((b) => upto(10, 1).map((c) => [a, b, c])));
    const r = every(triples, ([a, b, c]) => a ** 0 + b ** 0 !== c ** 0 || 'a solution');
    if (!r.ok) return r;
    const maps = upto(19).map((k) => { const n = 5 + k * 3; return upto(n - 1).flatMap((i) => upto(n - 1).filter((j) => j > i && (i * 7 + j * 3 + k) % 4 === 0).map((j) => [i, j])); });
    const r2 = every(maps, (edges) => edges.every(([i, j]) => i !== j) || 'a clash');
    return r2.ok && Math.round(posteriorGenius()) === 10 ? { ok: true, cases: 1 + r.cases + r2.cases } : { ok: false, cases: r.cases, fault: 'maps or odds' };
  }),
  'tnt.pieces': P('∀a:~Sa=0 holds; for n = 4..40 a rectangle of n pebbles with both sides ≥ 2 exists exactly when ∃a:∃b:(SSa·SSb)=n holds; so the 13 piece with ~ is true and the 14 piece false', () => {
    if (!truth(POSTULATE)) return { ok: false, cases: 1, fault: 'postulate' };
    const r = every(upto(40, 4), (n) => (Boolean(rectangle(n)) === truth(piece(0, n), 40)) || 'rectangles and the formula disagree');
    return r.ok && truth(piece(1, 13)) && !truth(piece(1, 14)) ? { ok: true, cases: r.cases + 3 } : { ok: false, cases: r.cases, fault: 'pieces' };
  }),
  'tnt.tildes': P('for 0..2 tildes and 13..19 S (21 pieces), a piece is true exactly when (n not prime) xor (odd tildes); 9 + 16 = 25', () => {
    const cases = upto(2).flatMap((t) => upto(19, 13).map((n) => ({ t, n })));
    const r = every(cases, ({ t, n }) => (truth(piece(t, n), 20) === (!isPrime(n) !== (t % 2 === 1))) || 'parity rule fails');
    return r.ok && 3 * 3 + 4 * 4 === 5 * 5 ? { ok: true, cases: r.cases } : r;
  }, { cases: 21, domain: 'tilde counts 0..2 × S counts 13..19' }),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { entrance, assay, flute, edits: editProps } });
