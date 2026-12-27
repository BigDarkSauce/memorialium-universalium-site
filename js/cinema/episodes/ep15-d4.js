/**
 * Episode 15, deep dive 4: "The Magnificrab: beauty, tiles and the napkin" (plan s5.dv15; docs/rebuild/geb-study/coverage/s5.json).
 * It branches from the church scene and goes through the dialogue's pieces as the strings they are: a music box plays
 * each sheet while its form and its truth are computed; the Crab's verdicts are laid beside the truths; the song of
 * Pythagoras is checked to ten thousand and then proved by descent; fifty is weighed as a sum of two squares in two ways
 * (and 1729, 635318657 for cubes and fourth powers); the napkin's Goldbach variant is checked far and left open; the Crab
 * comes down the hill speaking backwards. Every number is computed in js/core/geb/crab-cinema.js. Built with ep15-kit.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { PIECES, LIKES, truthOf, wellFormed, twoSquaresNoSquare, descent, evenSquareEvenRoot, twoWays, napkinUpTo, reversed, isPalindrome } from '../../core/geb/crab-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, textProp, beam, part, P, L } from './ep15-kit.js';
import { rod, down, floated, phoned } from './ep15-stand-j.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
// a side of a square frame starts just past the corner, where the side before it ends, so the two do not run into each other
const inset = (a, b, d) => { const L = Math.hypot(...b.map((x, k) => x - a[k])) || 1; return a.map((x, k) => x + ((b[k] - x) * d) / L); };
const DARK = '#2c2824';

// ---- computed --------------------------------------------------------------------------------------------------------
const PLAYED = PIECES.filter((p) => ['postulate', 'thirteen', 'squares', 'fourteen', 'seventeen', 'twotildes', 'both', 'noise'].includes(p.id));
const SQRT_LIMIT = 10000; const SQRT_HITS = twoSquaresNoSquare(SQRT_LIMIT);
const SQ = twoWays(2, 50); const CU = twoWays(3, 2000); const FO = twoWays(4, 7e8);
const NAPKIN_LIMIT = 20000; const NAPKIN = napkinUpTo(NAPKIN_LIMIT);
const SENSE = ['Hello, you two!', 'Off up the hill?', 'I have just come down.', 'The cakes are superb.', 'Goodbye for now!'];
const SAID = reversed(SENSE);
const PUNS = ['Peano · piano', 'prime teas · prime T\'s', 'a big bluff: a steep hillside, and a sham', 'words without end · world without end', 'Magnificrab · Magnificat'];

// ---- scene 1: the music box plays the sheets --------------------------------------------------------------------------
const T0 = 5.0; const DT = 3.6;
const SAYS = { postulate: 'zero follows no number', thirteen: '13 is prime', squares: '3·3 + 4·4 = 5·5', fourteen: '14 is prime', seventeen: '17 is prime', twotildes: '14 is not prime', both: '17 is not prime', noise: 'nothing: it breaks the rules of form' };
const pieceAt = (local) => Math.max(-1, Math.min(PLAYED.length - 1, Math.floor((local - T0) / DT)));
const DRUM = { c: [-0.2, -0.95, 0.2], r: 0.55, len: 3.4 };
const SHEET = [0, 1.15, 0];
const pieces = {
  id: 'pieces', dur: 36, title: 'Sheets for a flute',
  beats: [
    { at: 0.4, say: 'The Crab plays tunes from sheets. Each sheet is a string of TNT.' },
    { at: 5.0, say: 'A postulate: zero follows no number. Charming, says the Crab.' },
    { at: 8.6, say: 'Thirteen is prime: lovely. Nine plus sixteen is twenty-five: nice.' },
    { at: 15.8, say: 'Fourteen is prime? False, and the Crab turns stern.' },
    { at: 19.4, say: 'His fixes make it true again: seventeen, or a second tilde.' },
    { at: 26.6, say: 'Both fixes at once: false again. Beauty, he says, has no rules.' },
    { at: 30.2, say: 'A string that breaks the rules of form: mere cacophony.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 1.2, 0, 8.6, [0, 0.2, 0]) }, { at: 36, ...FRONT(9.6, 1.5, 0.6, 8.6, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }, ...PLAYED.map((_, i) => ({ at: T0 + DT * i - 0.3, k: i + 1, dur: 1.0, stagger: 0.15, lift: 0.3, formAt: T0 + DT * i + 1.5 }))],
  stage(local, k) {
    const s = S(local, 2.6, this.dur + 0.4); const turn = local * 1.6;
    const i = k === null ? pieceAt(local) : k - 1;
    const pins = Array.from({ length: 26 }, (_, q) => { const a = turn + q * 2.399; const x = DRUM.c[0] - DRUM.len / 2 + 0.15 + ((q * 0.37) % (DRUM.len - 0.3)); return [x, DRUM.c[1] + DRUM.r * Math.cos(a), DRUM.c[2] + DRUM.r * Math.sin(a)]; });
    const out = [
      { id: 'drum', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: DRUM.c, radius: DRUM.r, thick: DRUM.len, rot: [0, Math.PI / 2, 0], grains: 700 },
      { id: 'pins', kind: 'spheres', material: 'brass', channel: 2, solid: s, radius: 0.05, points: pins.filter((p) => p[2] > DRUM.c[2] - 0.1), grains: 120 },
      ...Array.from({ length: 11 }, (_, q) => { const x = DRUM.c[0] - DRUM.len / 2 + 0.2 + q * 0.3; return { id: `tine${q}`, kind: 'bar', material: 'iron', channel: 2, solid: s, a: [x, DRUM.c[1] + DRUM.r + 0.05, DRUM.c[2] + 0.75 + q * 0.0], b: [x, DRUM.c[1] + DRUM.r - 0.02, DRUM.c[2] + 0.1], thick: 0.025, grains: 30 }; }),
      { id: 'case', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: [DRUM.c[0], DRUM.c[1] - 0.75, DRUM.c[2]], size: [DRUM.len + 0.8, 0.3, 1.8], grains: 400 },
      { id: 'sheet', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: SHEET, size: [7.6, 0.95, 0.1], tint: DARK, grains: 600 },
      // the comb's tines are fixed at their far ends to a thin back rail on two posts in the case; the sheet stands on two thin posts
      rod('pieces-comb-back', [-1.8, -0.35, 1.0], [1.4, -0.35, 1.0], { channel: 2, solid: s }),
      ...[-1.8, 1.4].map((x, q) => rod(`pieces-comb-post${q}`, [x, -0.35, 1.0], [x, DRUM.c[1] - 0.6, 1.0], { channel: 2, solid: s })),
      ...[-3.6, 3.6].map((x, q) => down(`pieces-sheet-post${q}`, [x, SHEET[1] - 0.475, 0], { channel: 1, solid: s })),
    ];
    if (i >= 0) {
      const p = PLAYED[i]; const t0 = T0 + DT * i;
      out.push(textProp(`piece-${p.id}`, p.text, X(SHEET, 0, 0, 0.14), { height: p.text.length > 30 ? 0.3 : 0.38, material: p.id === 'noise' ? 'rust' : 'chalk', channel: 3, solid: k === null ? s * fade(local, t0 + 0.6, t0 + 1.0, t0 + DT - 0.2, t0 + DT) : 1 }));
    }
    return out;
  },
  labels(local) {
    const i = pieceAt(local); if (i < 0) return [];
    const p = PLAYED[i]; const t0 = T0 + DT * i; const a = fade(local, t0 + 0.9, t0 + 1.3, t0 + DT - 0.2, t0 + DT); const tr = truthOf(p);
    const form = wellFormed(p) ? 'well formed' : 'not well formed';
    const truth = tr.value === null ? tr.how : `${tr.value ? 'true' : 'false'} (${tr.how})`;
    return [
      L('form', form, [-2.4, 2.1, 0], { tone: wellFormed(p) ? 'gold' : 'ember', size: 'xs', alpha: a }),
      L('truth', truth, [0.6, 2.1, 0], { tone: tr.value === false ? 'ember' : tr.value ? 'gold' : 'dim', size: 'xs', alpha: a }),
      L('says', `it says: ${SAYS[p.id]}`, [0, 0.45, 0.4], { tone: 'sand', size: 'xs', alpha: a }),
      L('crab', `the Crab: ${p.word}`, [2.6, -0.4, 0.6], { tone: LIKES[p.word] === false || p.id === 'noise' ? 'ember' : 'light', alpha: a }),
    ];
  },
};

// ---- scene 2: the verdicts beside the truths -------------------------------------------------------------------------
const ROWS = PIECES.filter((p) => p.id !== 'taxi');
const ROW = (r) => 2.3 - r * 0.42; const COL = [-0.2, 0.9, 2.0];
const verdicts = {
  id: 'verdicts', dur: 22, title: 'Verdicts and truths',
  beats: [
    { at: 0.4, say: 'Every verdict he gives matches the truth. Rule-free, yet never unsure.' },
    { at: 5.6, say: 'A prime tester would fail at Pythagoras: no case-check covers all numbers.' },
    { at: 11.2, say: 'Only G would part a truth sensor from a theorem sensor.' },
    { at: 16.4, say: 'On the AI version of the thesis, both sensors are impossible.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.6, 0.3, 8.6, [0.3, 0.3, 0]) }, { at: 22, ...FRONT(9.8, 0.9, 0.8, 8.6, [0.3, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.8, this.dur + 0.4);
    const cell = (c, r) => [COL[c], ROW(r), 0.15];
    const pick = (fn) => ROWS.flatMap((p, r) => fn(p, r));
    return [
      { id: 'board', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: [0.4, ROW(5), -0.1], size: [7.2, 4.9, 0.12], tint: DARK, grains: 900 },
      { id: 'grid', kind: 'grid', material: 'iron', channel: 1, solid: s, xs: [-3.1, -0.75, 0.35, 1.45, 2.55, 3.9].slice(0, 5), ys: Array.from({ length: ROWS.length + 1 }, (_, r) => ROW(r) + 0.21), z: 0.0, thick: 0.012, grains: 400 },
      { id: 'formed', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.13, points: pick((p, r) => (wellFormed(p) ? [cell(0, r)] : [])), grains: 300 },
      { id: 'trueb', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.15, points: pick((p, r) => (truthOf(p).value === true ? [cell(1, r)] : [])), tint: '#9fe6c0', grains: 300 },
      { id: 'falseb', kind: 'spheres', material: 'stone', channel: 2, solid: s, radius: 0.14, points: pick((p, r) => (truthOf(p).value === false ? [cell(1, r)] : [])), grains: 200 },
      { id: 'liked', kind: 'spheres', material: 'gold', channel: 3, solid: s, radius: 0.14, points: pick((p, r) => (LIKES[p.word] === true ? [cell(2, r)] : [])), grains: 300 },
      { id: 'disliked', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: 0.13, points: pick((p, r) => (LIKES[p.word] === false ? [cell(2, r)] : [])), grains: 160 },
      { id: 'ash', kind: 'cloud', material: 'ash', grains: 240, at: (j, g) => { const r = ROWS.findIndex((p) => p.id === 'noise'); return [COL[0] + (g(1) - 0.5) * 0.5, ROW(r) + (g(2) - 0.5) * 0.3, 0.2]; } },
    ];
  },
  labels(local) {
    const a = fade(local, 3.2, 3.8, this.dur - 0.8, this.dur);
    return [
      ...['form', 'true', 'liked'].map((t, c) => L(`h${c}`, t, [COL[c], ROW(0) + 0.6, 0.2], { tone: 'gold', size: 'xs', alpha: a })),
      ...ROWS.map((p, r) => L(`r${r}`, p.id === 'napkin' ? 'napkin: unknown' : p.id, [-1.95, ROW(r), 0.2], { tone: 'sand', size: 'xs', alpha: a })),
    ];
  },
};

// ---- scene 3: the song of Pythagoras ------------------------------------------------------------------------------------
const TILE = [-2.3, 0.5, 0]; const SIDE = 2.6;
const STEPS = ['a·a = 2·b·b', 'so a·a is even, and a is even: a = 2c', 'so b·b = 2·c·c: a smaller pair', 'smaller, and smaller, without end', 'impossible for whole numbers: a = 0'];
const BOARD = [2.2, 0.5, 0];
const pythagoras = {
  id: 'pythagoras', dur: 26, title: 'The song of Pythagoras',
  beats: [
    { at: 0.4, say: 'The song of Pythagoras: whenever a·a equals two·b·b, a is zero.' },
    { at: 6.0, say: 'Zero is the only way out: so no fraction squares to two.' },
    { at: 11.4, say: 'Checked for every b to ten thousand: two·b·b is never a square.' },
    { at: 16.4, say: 'But checks never end. Proof: any solution gives a smaller one, forever.' },
    { at: 21.4, say: 'A flaw in the world of numbers: it shook the Pythagoreans.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 9.6, [0, 0.4, 0]) }, { at: 26, ...FRONT(9.8, 1.0, -0.6, 9.6, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const h = SIDE / 2;
    const ring = (id, n, size, ang, solid, mat) => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const r = [x * size / 2, y * size / 2]; return X(TILE, r[0] * Math.cos(ang) - r[1] * Math.sin(ang), r[0] * Math.sin(ang) + r[1] * Math.cos(ang), 0.135 + n * 0.06); }); return c.map((a, i) => ({ id: `${id}${i}`, kind: 'bar', material: mat, channel: 2, solid, a: inset(a, c[(i + 1) % 4], 0.04), b: c[(i + 1) % 4], thick: 0.035, grains: 40 })); };
    const shrink = Array.from({ length: 5 }, (_, n) => ring(`sq${n}-`, n + 1, SIDE / Math.SQRT2 ** (n + 1), ((n + 1) * Math.PI) / 4, s * fade(local, 16.6 + n * 0.8, 17.2 + n * 0.8), 'gold')).flat();
    return [
      { id: 'tile', kind: 'slab', material: 'stone', channel: 1, solid: s, pos: TILE, size: [SIDE, SIDE, 0.16], grains: 800 },
      { id: 'diag', kind: 'bar', material: 'gold', channel: 2, solid: s, a: X(TILE, -h, -h, 0.12), b: X(TILE, h, h, 0.12), thick: 0.05, grains: 160 },
      ...shrink,
      { id: 'board', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: BOARD, size: [4.6, 3.0, 0.1], tint: DARK, grains: 600 },
      ...[-1.2, 1.2].map((dx, q) => down(`pythagoras-tile-leg${q}`, [TILE[0] + dx, TILE[1] - h, 0], { channel: 1, solid: s })),
      ...[-2.15, 2.15].map((dx, q) => down(`pythagoras-board-leg${q}`, [BOARD[0] + dx, BOARD[1] - 1.5, 0], { channel: 1, solid: s })),
      ...STEPS.map((t, i) => textProp(`st${i}`, t, X(BOARD, 0, 1.1 - i * 0.55, 0.1), { height: 0.27, font: 'serif', material: i === 4 ? 'gold' : 'chalk', channel: 3, solid: s * fade(local, i ? 16.4 + i * 0.9 : 2.6, i ? 17.0 + i * 0.9 : 3.6) })),
    ];
  },
  labels(local) {
    return [
      L('diag', 'side and diagonal: no whole-number ratio', [TILE[0], TILE[1] - SIDE / 2 - 0.4, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 6.2, 6.8, this.dur - 0.8, this.dur) }),
      L('sweep', `b = 1 to ${SQRT_LIMIT.toLocaleString('en')}: 2·b·b a square ${SQRT_HITS} times`, [0, -1.95, 0.6], { tone: 'light', size: 'xs', alpha: fade(local, 11.6, 12.2, 16.0, 16.6) }),
    ];
  },
};

// ---- scene 4: fifty in two ways ---------------------------------------------------------------------------------------
const sweepN = (local) => Math.max(2, Math.min(50, Math.round(lerp(2, 50, ease((local - 11.8) / 4.4)))));
const waysOf = (n) => { const w = []; for (let x = 1; x * x <= n; x += 1) { const y = Math.round(Math.sqrt(n - x * x)); if (y >= x && x * x + y * y === n) w.push([x, y]); } return w; };
const tiles = {
  id: 'tiles', dur: 26, title: 'Fifty, two ways',
  beats: [
    { at: 0.4, say: 'The taxi tune: five squared plus five squared equals seven squared plus one squared.' },
    { at: 6.4, say: 'Fifty, two ways. And the tune says no smaller number manages it.' },
    { at: 12.0, say: 'Sweep every number up to fifty: the first with two ways is fifty.' },
    { at: 17.6, say: 'For cubes the least is 1729, the taxi; for fourth powers, 635318657.' },
    { at: 22.0, say: 'Order does not count: one plus forty-nine is forty-nine plus one.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 9.6, [0, 0.6, 0]) }, { at: 26, ...FRONT(9.8, 1.3, 0.6, 9.6, [0, 0.6, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const { props, pans } = beam('scale', { x: 0, y: 1.6, half: 2.4, tilt: 0, solid: s, panR: 0.95, drop: 1.6 });
    const grid = (side, at, gap = 0.13) => Array.from({ length: side * side }, (_, q) => X(at, ((q % side) - (side - 1) / 2) * gap, Math.floor(q / side) * gap + 0.12, 0));
    const left = [...grid(SQ.ways[0][0], X(pans[0], -0.62, 0, 0)), ...grid(SQ.ways[0][1], X(pans[0], 0.12, 0, 0))];
    const right = [...grid(SQ.ways[1][0], X(pans[1], -0.38, 0, 0)), ...grid(SQ.ways[1][1], X(pans[1], 0.38, 0, 0))];
    // each column of beads is strung on a thin wire standing in its pan (an abacus); the scale's foot stands on a thin stem
    const cols = (side, at, pan, gap = 0.13) => Array.from({ length: side }, (_, c) => { const x = at[0] + (c - (side - 1) / 2) * gap; const dx = x - pan[0];
      return [[x, pan[1] - 0.22 * (1 - (dx / 0.95) ** 2), 0], [x, at[1] + (side - 1) * gap + 0.12 + 0.055, 0]]; });
    const wires = [...cols(SQ.ways[0][0], X(pans[0], -0.62, 0, 0), pans[0]), ...cols(SQ.ways[0][1], X(pans[0], 0.12, 0, 0), pans[0]),
      ...cols(SQ.ways[1][0], X(pans[1], -0.38, 0, 0), pans[1]), ...cols(SQ.ways[1][1], X(pans[1], 0.38, 0, 0), pans[1])];
    return [...props, down('scale-stem', [0, 1.6 - 2.68, 0], { channel: 2, solid: s }, { thick: 0.03 }),
      ...wires.map(([a, b], q) => rod(`tiles-wire${q}`, a, b, { channel: 3, solid: s }, { thick: 0.012 })),
      { id: 'beads', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.055, points: [...left, ...right], grains: 700 }];
  },
  labels(local) {
    const n = sweepN(local); const w = waysOf(n); const a = fade(local, 12.0, 12.4, 16.8, 17.2);
    return [
      L('lw', `${SQ.ways[0][0]}² + ${SQ.ways[0][1]}² = ${SQ.n}`, [-2.4, -0.7, 0.6], { tone: 'gold', size: 'xs', alpha: fade(local, 3.2, 3.8, this.dur - 0.8, this.dur) }),
      L('rw', `${SQ.ways[1][0]}² + ${SQ.ways[1][1]}² = ${SQ.n}`, [2.4, -0.7, 0.6], { tone: 'gold', size: 'xs', alpha: fade(local, 3.2, 3.8, this.dur - 0.8, this.dur) }),
      L('sweep', `n = ${n}: ${w.length} way${w.length === 1 ? '' : 's'}${w.length ? ` (${w.map(([x, y]) => `${x}²+${y}²`).join(', ')})` : ''}`, [0, 3.0, 0], { tone: w.length >= 2 ? 'gold' : 'light', alpha: a }),
      L('cubes', `cubes: ${CU.n} = ${CU.ways.map(([x, y]) => `${x}³+${y}³`).join(' = ')}`, [0, 3.2, 0], { tone: 'light', size: 'xs', alpha: fade(local, 17.6, 18.2, this.dur - 0.8, this.dur) }),
      L('fourth', `fourth powers: ${FO.n} = ${FO.ways.map(([x, y]) => `${x}⁴+${y}⁴`).join(' = ')}`, [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: fade(local, 18.4, 19.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 5: the napkin -------------------------------------------------------------------------------------------------
const NAP = [0.9, 0.9, 0.3];
const NAP_LINES = ['∀a:∃b:∃c:<~∃d:∃e:<(SSd·SSe)=b', '∨(SSd·SSe)=c>∧(a+a)=(b+c)>'];
const checkedTo = (local) => Math.min(NAPKIN_LIMIT, 2 * Math.round(10 ** lerp(0.5, Math.log10(NAPKIN_LIMIT / 2), ease((local - 11.6) / 6))));
const clicks = (local) => Math.max(0, (local - 11.6) * 3.2);
const STILE = [-3.4, -1.2, 0.6];
const KINDS = [['postulate', 'an axiom'], ['thirteen', 'checkable'], ['pythagoras', 'proved for all'], ['taxi', 'checkable minimum'], ['napkin', 'open']];
const napkin = {
  id: 'napkin', dur: 36, title: 'The napkin',
  beats: [
    { at: 0.4, say: 'On a napkin: every even number is a sum of two non-composites.' },
    { at: 6.0, say: 'Non-composite: no two factors both at least two. So 0, 1 and primes.' },
    { at: 11.6, say: 'A form of Goldbach\'s conjecture: checked here to 20,000, proved by no one.' },
    { at: 17.2, say: 'The Crab raises his flute, lowers it, and pleads good manners.' },
    { at: 22.6, say: 'Balked, or could not? The dialogue leaves it open, and so do we.' },
    { at: 28.4, say: 'The pieces climbed: axiom, checkable, proved for all, minimal, open.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 1.2, 0, 9.8, [0, 0.4, 0]) }, { at: 36, ...FRONT(10.0, 1.6, -0.6, 9.8, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const turn = (Math.floor(clicks(local)) + ease(clicks(local) % 1)) * (2 * Math.PI / 3);
    const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, (local - 17.4) / 4.6))); const fl = X(NAP, 0, 1.25 + 0.6 * lift, 0.2);
    const arms = [0, 1, 2].map((q) => { const a = turn + q * 2 * Math.PI / 3; return { id: `arm${q}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: X(STILE, 0.13 * Math.cos(a), 1.2, 0.13 * Math.sin(a)), b: X(STILE, 0.9 * Math.cos(a), 1.2 + 0.25 * Math.sin(a), 0.9 * Math.sin(a)), thick: 0.05, grains: 70 }; });
    return [
      { id: 'napkin', kind: 'slab', material: 'wax', channel: 1, solid: s, pos: NAP, size: [6.0, 1.5, 0.05], tint: '#3b3530', grains: 700 },
      ...NAP_LINES.map((t, i) => textProp(`nl${i}`, t, X(NAP, 0, 0.3 - i * 0.6, 0.14), { height: 0.32, material: 'chalk', channel: 3, solid: s })),
      floated({ id: 'flute', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 16.8, 17.4), a: X(fl, -1.6, -0.1, 0), b: X(fl, 1.6, 0.1, 0), thick: 0.07, grains: 120 }, 'the Crab raises and lowers his flute; he stands outside the frame'),
      ...[-2.05, 3.15].map((x, q) => down(`napkin-leg${q}`, [x, NAP[1] - 0.75, NAP[2]], { channel: 1, solid: s })),
      down('post-foot', STILE, { channel: 2, solid: s }, { thick: 0.03 }),
      { id: 'post', kind: 'bar', material: 'brass', channel: 2, solid: s, a: STILE, b: X(STILE, 0, 1.2, 0), thick: 0.08, grains: 90 },
      ...arms,
      ...KINDS.map(([id], i) => ({ id: `k${i}`, kind: 'slab', material: 'chalk', channel: 1, solid: s * fade(local, 28.0 + i * 0.5, 28.6 + i * 0.5), pos: [-1.4 + i * 1.3, -1.3, 0.6], size: [1.1, 0.6, 0.06], tint: i === 4 ? '#5a3a2a' : DARK, grains: 60 })),
      ...KINDS.map((_, i) => down(`k${i}-leg`, [-1.4 + i * 1.3, -1.6, 0.6], { channel: 1, solid: s * fade(local, 28.0 + i * 0.5, 28.6 + i * 0.5) })),
    ];
  },
  labels(local) {
    const n = checkedTo(local); const a = fade(local, 11.8, 12.4, this.dur - 0.8, this.dur);
    return [
      L('nc', 'non-composite: 0, 1, 2, 3, 5, 7, 11, 13 ...', [NAP[0], NAP[1] - 1.05, 0.4], { tone: 'sand', size: 'xs', alpha: fade(local, 6.2, 6.8, 11.2, 11.8) }),
      L('count', `every even number up to ${n.toLocaleString('en')}: yes · then? no end mark`, [NAP[0], NAP[1] - 1.05, 0.4], { tone: 'gold', size: 'xs', alpha: a * (local < 27.6 ? 1 : 0) }),
      L('clicks', `${n / 2 + 1 > 10000 ? NAPKIN.checked.toLocaleString('en') : (n / 2 + 1).toLocaleString('en')} checked`, X(STILE, 0, -0.35, 0), { tone: 'light', size: 'xs', alpha: a }),
      L('open', 'balked, or could not? left undecided', [NAP[0], NAP[1] + 2.3, 0.3], { tone: 'ember', size: 'xs', alpha: fade(local, 22.8, 23.4, 27.6, 28.2) }),
      ...KINDS.map(([, k], i) => L(`kk${i}`, k, [-1.4 + i * 1.3, i % 2 ? -0.78 : -1.3, 0.8], { tone: i === 4 ? 'ember' : 'light', size: 'xs', alpha: fade(local, 28.6 + i * 0.5, 29.2 + i * 0.5, this.dur - 0.8, this.dur) })),
    ];
  },
};

// ---- scene 6: down the hill, backwards -----------------------------------------------------------------------------------
const HILL = [-2.2, -1.85, -0.6];
const RIB = { x: 2.6, y0: 2.1, dy: 0.62 };
const lineY = (i) => RIB.y0 - i * RIB.dy;
const hill = {
  id: 'hill', dur: 32, title: 'Down the hill, backwards',
  beats: [
    { at: 0.4, say: 'Coming down the hill, the Crab speaks his lines in reverse order.' },
    { at: 5.8, say: 'Goodbye first, hello last: a crab canon, in speech.' },
    { at: 11.2, say: 'Put back in order, it makes sense. Only the lines reverse, not letters.' },
    { at: 16.6, say: 'Puns ride two readings on one string: Peano and piano, prime teas.' },
    { at: 22.0, say: 'A big bluff, and words without end, for world without end.' },
    { at: 27.0, say: 'The title echoes Bach\'s Magnificat: a song that magnifies.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.4, 0, 10, [0, 0.3, 0]) }, { at: 32, pos: [-2.2, 2.6, 9.8], look: [0, 0.1, 0], span: 10 }],
  shots: [{ at: 0.4, k: 0, dur: 3.0 }],
  stage(local) {
    const s = S(local, 3.0, this.dur + 0.4); const order = ease((local - 11.4) / 2.2);
    const terraces = [2.6, 2.1, 1.6, 1.1, 0.7].map((r, i) => ({ id: `ter${i}`, kind: 'disc', material: 'stone', channel: 1, solid: s, pos: X(HILL, 0, 0.18 + i * 0.5, 0), radius: r, thick: 0.5, rot: [Math.PI / 2, 0, 0], grains: 320 - i * 40 }));
    const path = Array.from({ length: 40 }, (_, q) => { const u = q / 39; const a = u * Math.PI * 4.2; const r = lerp(2.5, 0.75, u); return X(HILL, r * Math.cos(a), 0.46 + u * 2.0, r * Math.sin(a)); });
    const crabU = Math.max(0, Math.min(1, 1 - (local - 2) / 9));
    const crabAt = path[Math.round(crabU * 39)];
    const house = X(HILL, 0, 2.75, 0);
    return [
      ...terraces,
      { id: 'path', kind: 'band', material: 'chalk', channel: 2, solid: s, path, width: 0.16, twist: 0, closed: false, grains: 300 },
      { id: 'house', kind: 'slab', material: 'wax', channel: 2, solid: s, pos: house, size: [0.8, 0.5, 0.6], tint: '#c79a5a', grains: 120 },
      { id: 'roof', kind: 'bar', material: 'rust', channel: 2, solid: s, a: X(house, -0.55, 0.34, 0), b: X(house, 0.55, 0.34, 0), thick: 0.09, grains: 50 },
      { id: 'crab', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.13, points: [X(crabAt, 0, 0.16, 0)], tint: '#ff8a4a', grains: 40 },
      { id: 'ribbon', kind: 'band', material: 'gold', channel: 3, solid: s * 0.55, path: [[RIB.x, RIB.y0 + 0.45, -0.1], [RIB.x + 0.05, lineY(2), -0.12], [RIB.x, lineY(4) - 0.45, -0.1]], width: 3.4, twist: 0, closed: false, grains: 260 },
      ...SENSE.map((t, i) => {
        const saidRow = SAID.indexOf(t); const y = lerp(lineY(saidRow), lineY(i), order);
        return textProp(`ln${i}`, t, [RIB.x + (order > 0 && order < 1 ? Math.sin(order * Math.PI) * (i % 2 ? 0.5 : -0.5) : 0), y, 0.05], { height: 0.3, font: 'serif', material: 'iron', channel: 3, solid: s * fade(local, 3.0 + saidRow * 0.9, 3.6 + saidRow * 0.9) });
      }),
    ];
  },
  labels(local) {
    const pun = Math.max(0, Math.min(PUNS.length - 1, Math.floor((local - 16.8) / 2.6)));
    return [
      L('said', local < 11.4 ? 'as said: last line first' : 'in time order', [RIB.x, lineY(4) - 0.75, 0.2], { tone: 'gold', size: 'xs', alpha: fade(local, 5.8, 6.4, 15.8, 16.4) }),
      L('pal', `a palindrome? ${SENSE.some((t) => isPalindrome(t)) ? 'yes' : 'no'}: only the order of lines turns`, [RIB.x, lineY(4) - 1.32, 0.2], { tone: 'light', size: 'xs', alpha: fade(local, 13.6, 14.2, 16.0, 16.4) }),
      L('pun', PUNS[pun], [HILL[0], HILL[1] + 3.75, 0], { tone: 'thread', alpha: fade(local, 16.8, 17.4, 29.4, 30.0) }),
    ];
  },
};

// ---- rigor ----------------------------------------------------------------------------------------------------------------
const PROOFS = {
  'halting.d4.verdicts': P('every piece the Crab judges is checked: each well-formed piece he likes is true and each he dislikes is false; the noise is not a formula', () => {
    let cases = 0;
    for (const p of PIECES) {
      cases += 1; const t = truthOf(p);
      if (p.id === 'noise') { if (wellFormed(p)) return { ok: false, cases, fault: 'noise parses' }; continue; }
      if (p.kind !== 'minimal' && !wellFormed(p)) return { ok: false, cases, fault: p.id };
      if (p.word in LIKES && LIKES[p.word] !== t.value) return { ok: false, cases, fault: `${p.id}: ${p.word} but ${t.value}` };
    }
    // the bounded pieces, checked again by plain arithmetic: N is prime exactly when no a, b give (a+2)(b+2) = N
    for (let N = 0; N <= 40; N += 1) {
      cases += 1; let comp = false; for (let a = 0; a <= N; a += 1) for (let b = 0; b <= N; b += 1) if ((a + 2) * (b + 2) === N) comp = true;
      const want = N >= 2 && Array.from({ length: N - 2 }, (_, d) => d + 2).every((d) => N % d);
      if (!comp !== (want || N < 4)) return { ok: false, cases, fault: `N=${N}` };
    }
    return { ok: true, cases };
  }),
  'halting.d4.sqrt2': P('for every b from 1 to 10,000, 2·b·b is no square; and the descent step holds: an even square has an even root, so any solution would give a smaller one', () => {
    if (SQRT_HITS !== 0 || !evenSquareEvenRoot(SQRT_LIMIT) || descent(7, 5) !== null) return { ok: false, cases: SQRT_LIMIT, fault: 'a square' };
    return { ok: true, cases: SQRT_LIMIT };
  }),
  'halting.d4.twoways': P('no number below 50 is a sum of two positive squares in two ways (order not counted) and 50 is; for cubes the least is 1729, for fourth powers 635318657', () => {
    let cases = 0;
    for (let n = 1; n <= 50; n += 1) { cases += 1; const w = waysOf(n).length; if ((n < 50 && w >= 2) || (n === 50 && w !== 2)) return { ok: false, cases, fault: `n=${n}` }; }
    return SQ.n === 50 && CU.n === 1729 && FO.n === 635318657 ? { ok: true, cases } : { ok: false, cases, fault: 'the least numbers' };
  }, { cases: 50, domain: 'every n from 1 to 50' }),
  'halting.d4.napkin': P('every even number up to 20,000 is a sum of two non-composites (0, 1 or primes): one click of the turnstile per even number checked, and no failure', () => (NAPKIN.failures.length === 0 && NAPKIN.checked === NAPKIN_LIMIT / 2 + 1 ? { ok: true, cases: NAPKIN.checked } : { ok: false, cases: NAPKIN.checked, fault: String(NAPKIN.failures[0]) })),
  'halting.d4.reverse': P('for every order of five lines, reading the said order backwards gives the time order back; and no line of the greeting is a palindrome, so only the order turns', () => {
    const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    let cases = 0;
    for (const p of perms(SENSE)) { cases += 1; if (reversed(reversed(p)).join('|') !== p.join('|')) return { ok: false, cases, fault: 'reverse' }; }
    return reversed(SAID).join('|') === SENSE.join('|') && !SENSE.some(isPalindrome) ? { ok: true, cases } : { ok: false, cases, fault: 'the greeting' };
  }, { cases: 120, domain: 'all 120 orders of the five lines' }),
};

const CAST = [
  part('the Crab reading a sheet', 'music box', 'brass', 'pieces', 'the Crab plays exactly the string on the sheet, and his verdict tracks its truth', 'a drum plays what is pinned on it, note for note', 'halting.d4.verdicts',
    'a music box cannot judge what it plays; the Crab claims a sense no pinned drum has'),
  part('fifty in two ways', 'abacus', 'glass', 'tiles', 'a number counted out as sums of two squares in two different ways', 'beads laid out as squares on two pans that balance', 'halting.d4.twoways',
    'the balance finds the number, but not why anyone would ask for it'),
  part('checking evens one by one', 'turnstile', 'brass', 'napkin', 'each even number checked is one click, and the count has no last click', 'a turnstile that clicks once per person and never closes', 'halting.d4.napkin',
    'a turnstile counts what has passed; no count of checked evens settles the ones still to come'),
  part('the Crab\'s backward speech', 'ribbon', 'gold', 'hill', 'his lines come in reverse order and read right only when turned round', 'a ribbon of lines read from its far end first', 'halting.d4.reverse',
    'a ribbon reversed reverses its letters too; the Crab reverses only the order of whole lines'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = {
  pieces: [[0, [0, 0.5, 0], 8.0]],
  verdicts: [[0, [0.4, 0.3, 0], 7.6]],
  pythagoras: [[0, [0.5, 0.2, 0], 9.0]],
  tiles: [[0, [0, 0.9, 0], 7.4]],
  napkin: [[0, [0.2, 0.5, 0.3], 9.2]],
  hill: [[0, [-0.4, 0.5, 0], 10.2]],
};

const DIVE = makeDive({
  id: 'ep15d4', title: 'The Magnificrab: beauty, tiles and the napkin',
  scenes: phoned([pieces, verdicts, pythagoras, tiles, napkin, hill], FRAMES),
  credit: { text: 'Goldbach\'s conjecture; Taxicab number; Square root of 2, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Taxicab_number', note: 'A deep dive of episode 15. Captions and the Crab\'s greeting are original; every truth, sweep and count is computed (js/core/geb/crab-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
export const { PLAY, INDEX, CREDIT, makeEpisode } = DIVE;
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
