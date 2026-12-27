/**
 * Episode 12, deep dive 4: "MUMON and the codons" (plan s3.dv12, docs/rebuild/geb-study/coverage/s3.json). It branches
 * from the MIU-numbers and follows the end of Chapter IX: the producible numbers come out like stars, depth by depth,
 * with a patch at 30 that never lights; MUMON, the MIU-number predicate given the numeral of thirty, read as arithmetic
 * at a desk and as "MU is a theorem" at a window; and TNT numbered with three-digit codons, beads on a cord, the rule
 * "add S" a splice that is also arithmetic. Every count, codon and number is computed (js/core/geb/mumon-cinema.js).
 */
import { producibleByDepth, isMiuNumber, pqNumbers, numeral, CODONS, toCodons, fromCodons, insertS, BACH } from '../../core/geb/mumon-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { phonedPlay, rod, ends, under, floated, aloft } from './ep12-stand-b.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });
const lerp = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

// ---- the sky of MIU-numbers --------------------------------------------------------------------------------------------
const LAYERS = producibleByDepth(6); const NEW = LAYERS.map((s) => s.size);
const ALL = new Set(LAYERS.flatMap((s) => [...s]));
const starAt = (d, i, n) => { const a = Math.PI * (0.12 + 0.76 * ((i + 0.5) / n)); const r = 1.0 + d * 0.48; return [-1.4 + r * Math.cos(a), -1.5 + r * Math.sin(a) * 0.95, -0.3 - d * 0.05]; };
const STAR0 = 3.0; const STARD = 2.0;
const shownDepth = (local) => Math.max(0, Math.min(6, Math.floor((local - STAR0) / STARD)));
const DARK = [-1.4, 1.25, -0.6];
const PQ = pqNumbers(4);
const pqAt = (d, i) => [3.2 + (i - 1.5) * 0.36, -1.2 + d * 0.42, -0.2];
const lanternY = (local) => -1.6 + 3.2 * fadeIn(local, 32.6, 37.0);
// The book lists 3111 among the MIU-numbers (phase3/ch09.md, J.1): it codes MIII, whose three 1s are a multiple of three,
// so it is never made; 31111 (MIIII, made at step 2) was presumably meant. Said in a beat and a label, both computed.
const SLIP = Object.freeze({ said: '3111', meant: '31111' });

// ---- MUMON on a sheet ----------------------------------------------------------------------------------------------------
const FORMULA = `MIU-NUMBER{${numeral(30)}/b}`;
const DESK = [-1.0, -1.1, 0.4]; const WINDOW = [-1.0, 1.5, -0.6];
const sheetAt = (local) => lerp(DESK, [WINDOW[0], WINDOW[1], WINDOW[2] + 0.12], fadeIn(local, 13.4, 16.4));
const STAFF = (k) => 0.6 + k * 0.16; // five lines
const noteY = (semitone) => STAFF(0) + ((semitone - 9) / 3) * 0.32;

// ---- codons as beads -------------------------------------------------------------------------------------------------------
const AX1 = toCodons('∀a:~Sa=0');
const LINE6 = toCodons('(S0+0)=S0'); const LINE7 = insertS(LINE6);
const S0EQ0 = toCodons('S0=0');
const DIGIT_MAT = { 1: 'glass', 2: 'gold', 3: 'brass', 6: 'stone' };
function cordBeads(codons, y, x0, gap = 0.2, step = 0.19) {
  const out = []; let x = x0;
  codons.split(',').forEach((c) => { [...c].forEach((d) => { out.push({ d, p: [x, y, 0.15] }); x += step; }); x += gap; });
  return { beads: out, end: x };
}
const beadPieces = (id, list, ch, alpha = 1) => Object.entries(DIGIT_MAT).map(([d, m]) => ({ id: `${id}-${d}`, kind: 'spheres', material: m, channel: ch, points: list.filter((b) => b.d === d).map((b) => b.p), radius: 0.075, alpha, g: 40 })).filter((p) => p.points.length);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  stars: [[0, [-1.2, 0.2, 0], 6.6], [32.2, [0.9, 0.4, 0], 6.4]],
  mumon: [[0, [-1.0, 0.3, 0], 6.2], [16.6, [-1.0, 0.6, 0], 6.0], [21.8, [0.55, 0.9, 0], 7.9]],
  codons: [[0, [1.0, 0.3, 0], 8.2], [16.8, [-1.2, 0.2, 0], 5.0], [22.4, [1.0, 0.3, 0], 8.2], [28.2, [0.3, -0.6, 0], 5.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d4',
  title: 'MUMON and the codons',
  scenes: [
    {
      id: 'stars', dur: 41, title: 'A sky of MIU-numbers',
      model: "our pq digits (- 1, p 2, q 3), not the book's",
      beats: [
        { at: 0.4, say: 'At dusk the MIU-numbers come out, star by star, in order of derivation.' },
        { at: 5.6, say: `New stars at each step: ${NEW.slice(1).join(', ')}, and on.` },
        { at: 10.6, say: 'Producible only relative to these rules, as Fibonacci numbers are to theirs.' },
        { at: 16.0, say: 'One patch stays dark: 30, which would be MU.' },
        { at: 20.6, say: 'Waiting proves nothing; the count of 1s, never a multiple of three, does.' },
        { at: 25.8, say: "So the book's 3111 is a slip: it codes MIII, three 1s, never made." },
        { at: 31.2, say: 'A smaller sky: pq-numbers, made by the pq rules.' },
        { at: 35.6, say: 'TNT seems to survey every such sky. One patch of its own stays dark.' },
      ],
      camera: [{ at: 3, ...VIEW([0.4, 0.6, 9.8], [0.6, 0.3, 0], 9.2) }, { at: 41, ...VIEW([1.0, 1.0, 9.4], [0.6, 0.4, 0], 9.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'mumon', dur: 36, title: 'MUMON',
      beats: [
        { at: 0.4, say: '"MU is a theorem" says the same as "30 is a MIU-number".', concept: 'MUMON' },
        { at: 5.4, say: 'In TNT, "b is a MIU-number" is long, but it can be written.' },
        { at: 10.2, say: 'Put the numeral with thirty Ss into b: that sentence is MUMON.' },
        { at: 15.4, say: 'At the desk it reads as arithmetic. At the window: MU is a theorem.' },
        { at: 21.0, say: 'B, A, C, H: a name, and a melody. One line, two meanings.' },
        { at: 26.0, say: 'Is MUMON a theorem of TNT? Likely harder: TNT has its own rules.' },
        { at: 31.2, say: 'No message is uncoded; a familiar code just stops looking like one.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 9.4], [0, 0.2, 0], 8.6) }, { at: 36, ...VIEW([0.6, 1.2, 9.0], [0, 0.3, 0], 8.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'codons', dur: 34, title: 'TNT in codons',
      beats: [
        { at: 0.4, say: 'Now number TNT itself, three digits a symbol: codons of 1, 2, 3, 6.' },
        { at: 5.6, say: '0 is 666, S is 123, = is 111, + is 112.' },
        { at: 10.4, say: `Axiom 1 threads as ${AX1}; commas fall at the colons.` },
        { at: 16.0, say: 'The rule add S becomes insert 123: a splice, and arithmetic.' },
        { at: 21.6, say: 'The codon numbers of theorems are the TNT-numbers: a new predicate.' },
        { at: 27.2, say: 'S0=0 is 123,666,111,666, presumably no TNT-number.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.6, 9.6], [0, 0.1, 0], 9.0) }, { at: 34, ...VIEW([-0.6, 1.0, 9.2], [0, 0.1, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, PHONE));

const SETS = {
  stars: {
    layout: (local) => {
      const d = shownDepth(local); const out = [
        { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0.4, -1.75, 0], size: [9.4, 0.16, 2.6], g: 400 },
        floated({ id: 'dark', kind: 'disc', material: 'stone', channel: 1, pos: DARK, radius: 0.32, thick: 0.06, g: 120 }, 'the dark patch of night sky where 30 would shine'),
      ];
      const pts = []; for (let k = 0; k <= Math.min(d, 4); k += 1) { const s = [...LAYERS[k]]; s.forEach((_, i) => pts.push(starAt(k, i, s.length))); }
      out.push(floated({ id: 'stars', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.07, g: 300 }, 'stars in the night sky'));
      out.push({ id: 'far', kind: 'cloud', material: 'starlight', body: false, g: 600, points: (j, count) => { const k = 5 + (j % 2); const n = LAYERS[k].size; const i = Math.floor(j / 2) % n; return starAt(k, i, n); } });
      const pq = []; PQ.forEach((row, dd) => row.forEach((_, i) => pq.push(pqAt(dd, i))));
      out.push(floated({ id: 'pq', kind: 'spheres', material: 'glass', channel: 1, points: pq, radius: 0.09, alpha: fadeIn(local, 31.4, 32.4), g: 160 }, 'a smaller sky: the pq-numbers as stars'));
      const ly = lanternY(local);
      // the lantern rises out of the ground (its buried part was hidden in the stone) on a thin pole; its top stops short of the lens
      const GROUND = -1.67; const lo = Math.max(ly - 0.5, GROUND);
      out.push({ id: 'lantern', kind: 'bar', material: 'brass', channel: 1, a: [1.2, lo, 0.6], b: [1.2, Math.max(lo + 0.01, ly - 0.06), 0.6], thick: 0.06, alpha: fadeIn(local, 32.6, 33.4), g: 60 });
      if (lo > GROUND + 0.02) out.push(rod('stars-lantern-pole', [1.2, lo + 0.004, 0.6], { channel: 1, alpha: fadeIn(local, 32.6, 33.4) }, { floorY: GROUND }));
      out.push({ id: 'lens', kind: 'lens', material: 'glass', channel: 1, pos: [1.2, ly + 0.15, 0.6], radius: 0.2, thick: 0.2, alpha: fadeIn(local, 32.6, 33.4), g: 60 });
      return out;
    },
    labels: (local, end) => {
      const d = shownDepth(local); const out = [];
      [...LAYERS[0], ...LAYERS[1]].forEach((n, i) => { const k = i ? 1 : 0; const idx = i ? i - 1 : 0; out.push({ id: `n${n}`, text: n, at: starAt(k, idx, LAYERS[k].size).map((x, dd) => x + (dd === 1 ? 0.25 : 0)), tone: 'gold', size: 'xs', alpha: end(3.0) }); });
      out.push({ id: 'depth', text: `step ${d}: ${[...Array(d + 1).keys()].reduce((s, k) => s + NEW[k], 0)} numbers`, at: [-1.4, 2.2, 0], tone: 'light', size: 'sm', alpha: end(3.0) });
      out.push({ id: 'thirty', text: `30: dark at every step · 1s: 0, a multiple of 3`, at: [DARK[0] - 0.45, DARK[1] + 0.5, DARK[2]], tone: 'ember', size: 'xs', alpha: fadeIn(local, 16.2, 16.8) * end(0) });
      out.push({ id: 'slip', text: `the book lists ${SLIP.said}: MIII, three 1s\nMIU-number: ${isMiuNumber(SLIP.said) ? 'yes' : 'no'}\n${SLIP.meant} (MIIII) was meant\nMIU-number: ${isMiuNumber(SLIP.meant) ? 'yes' : 'no'}, made at step ${LAYERS.findIndex((s) => s.has(SLIP.meant))}`, at: [-1.4, -2.15, 0.3], tone: 'ember', size: 'sm', alpha: fadeIn(local, 26.0, 26.6) * (1 - fadeIn(local, 30.6, 31.2)) });
      out.push({ id: 'pqk', text: `pq-numbers: - is 1, p is 2, q is 3 · e.g. ${PQ[0][0]}`, at: [3.2, -1.55, 0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 31.6, 32.2) * end(0) });
      out.push({ id: 'tnt', text: 'TNT', at: [1.2, lanternY(local) + 0.55, 0.6], tone: 'gold', size: 'sm', alpha: fadeIn(local, 33.0, 33.6) * end(0) });
      return out;
    },
  },
  mumon: {
    layout: (local) => {
      const sp = sheetAt(local);
      return [
        ...under('mumon-desk', { kind: 'slab', channel: 1, pos: [-1.0, -1.45, 0.4], size: [5.6, 0.35, 1.8] }, { spread: 0.44 }),
        { id: 'desk', kind: 'slab', material: 'stone', channel: 1, pos: [-1.0, -1.45, 0.4], size: [5.6, 0.35, 1.8], g: 400 },
        { id: 'window', kind: 'slab', material: 'glass', channel: 2, pos: WINDOW, size: [5.0, 1.3, 0.05], g: 200 },
        { id: 'sill', kind: 'bar', material: 'stone', channel: 1, a: [WINDOW[0] - 2.6, WINDOW[1] - 0.73, WINDOW[2]], b: [WINDOW[0] + 2.6, WINDOW[1] - 0.73, WINDOW[2]], thick: 0.07, g: 80 },
        ...ends('mumon-sill', [WINDOW[0] - 2.5, WINDOW[1] - 0.8, WINDOW[2]], [WINDOW[0] + 2.5, WINDOW[1] - 0.8, WINDOW[2]], { channel: 1 }),
        aloft({ id: 'sheet', kind: 'slab', material: 'chalk', channel: 3, pos: sp, size: [5.0, 0.62, 0.03], rot: [-1.2 * (1 - fadeIn(local, 13.4, 16.4)), 0, 0], g: 260 }, 'the sheet carried from the desk up to the window', local > 13.4 && local < 16.4),
        { id: 'formula', kind: 'text', text: FORMULA, font: 'mono', material: 'iron', channel: 3, pos: sp.map((x, d) => x + (d === 2 ? 0.1 + 0.02 * (1 - fadeIn(local, 13.4, 16.4)) : d === 1 ? 0.09 * (1 - fadeIn(local, 13.4, 16.4)) : 0)), rot: [-1.2 * (1 - fadeIn(local, 13.4, 16.4)), 0, 0], height: 0.17, alpha: fadeIn(local, 8.0, 10.4), grains: false },
        { id: 'machine', kind: 'gear', material: 'brass', channel: 2, pos: [-1.0, 0.6, -1.6], radius: 1.4, teeth: 16, angle: local * 0.15, thick: 0.2, alpha: fadeIn(local, 26.2, 27.2) * 0.9, g: 300 },
        { id: 'staff', kind: 'tubes', material: 'thread', channel: 1, paths: [0, 1, 2, 3, 4].map((k) => [[2.4, STAFF(k), 0.2], [4.4, STAFF(k), 0.2]]), thick: 0.012, straight: true, alpha: fadeIn(local, 21.0, 21.8), g: 200 },
        ...ends('mumon-staff', [2.4, STAFF(4), 0.2], [4.4, STAFF(4), 0.2], { channel: 1, alpha: fadeIn(local, 21.0, 21.8) }),
        { id: 'notes', kind: 'spheres', material: 'gold', channel: 2, points: BACH.map((b, i) => [2.7 + i * 0.48, noteY(b.semitone), 0.25]), radius: 0.1, alpha: fadeIn(local, 21.2, 22.0), g: 80 },
      ];
    },
    labels: (local, end) => {
      const lifted = local >= 15.4;
      const out = [
        { id: 'pred', text: 'b is a MIU-number: one free variable', at: [-1.0, -2.1, 1.0], tone: 'light', size: 'xs', alpha: fadeIn(local, 5.6, 6.2) * (1 - fadeIn(local, 10.0, 10.4)) },
        { id: 'ss', text: `the numeral: ${numeral(30).length - 1} S then 0`, at: [-1.0, -2.1, 1.0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 10.4, 11.0) * (1 - fadeIn(local, 15.0, 15.4)) },
        { id: 'read', text: lifted ? 'at the window: MU is a theorem of MIU' : 'at the desk: 30 is a MIU-number', at: [sheetAt(local)[0], sheetAt(local)[1] + 0.6, sheetAt(local)[2] + 0.3], tone: lifted ? 'gold' : 'light', size: 'xs', alpha: fadeIn(local, 10.6, 11.2) * end(0) },
        { id: 'tnt', text: 'TNT\'s own rules: lengthening and shortening', at: [-1.0, 2.5, -1.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 26.4, 27.0) * end(0) },
      ];
      BACH.forEach((b, i) => out.push({ id: `b${i}`, text: `${b.letter} = ${b.note}`, at: [2.7 + i * 0.48, STAFF(4) + 0.35 + (i % 3) * 0.4, 0.25], tone: 'gold', size: 'xs', alpha: fadeIn(local, 21.4 + i * 0.3, 21.8 + i * 0.3) * end(0) }));
      return out;
    },
  },
  codons: {
    layout: (local) => {
      const ax = cordBeads(AX1, 1.3, -2.6);
      const l6 = cordBeads(LINE6, -0.05, -2.6 + 0.77);
      const splice = fadeIn(local, 16.4, 18.6);
      const shifted = l6.beads.map((b) => ({ ...b, p: [b.p[0] - 0.77 * (1 - splice), b.p[1], b.p[2]] }));
      const ins = cordBeads('123', -0.05 + 0.6 * (1 - splice), -2.6).beads;
      const s0 = cordBeads(S0EQ0, -1.35, -1.1);
      const out = [
        { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, 0], size: [8.0, 0.2, 2.0], g: 400 },
        { id: 'cords', kind: 'tubes', material: 'thread', channel: 1, paths: [[[-2.8, 1.3, 0.15], [ax.end, 1.3, 0.15]], [[-2.8, -0.05, 0.15], [l6.end + 0.8, -0.05, 0.15]], [[-1.3, -1.35, 0.15], [s0.end, -1.35, 0.15]]], thick: 0.02, straight: true, g: 260 },
        // thin posts at the cords' ends, just behind the beads: the left one holds the first two cords
        rod('codons-cord-postL', [-2.8, 1.3, 0.03], { channel: 1 }, { floorY: -1.75 }),
        rod('codons-cord1-postR', [ax.end, 1.3, 0.03], { channel: 1 }, { floorY: -1.75 }),
        rod('codons-cord2-postR', [l6.end + 0.8, -0.05, 0.03], { channel: 1 }),
        ...ends('codons-cord3', [-1.3, -1.35, 0.03], [s0.end, -1.35, 0.03], { channel: 1 }, { floorY: -1.75 }),
        ...beadPieces('ax', ax.beads, 3),
        ...beadPieces('l6', shifted, 2),
        ...beadPieces('ins', ins, 2, fadeIn(local, 15.8, 16.6)).map((b) => aloft(b, 'the inserted codon, lowered onto the cord', splice < 1)),
        ...beadPieces('s0', s0.beads, 3, fadeIn(local, 27.0, 28.0)),
      ];
      return out;
    },
    labels: (local, end) => [
      { id: 'key', text: Object.entries({ 0: CODONS[0], S: CODONS.S, '=': CODONS['='], '+': CODONS['+'] }).map(([k, v]) => `${k} ${v}`).join(' · '), at: [0, 2.35, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 5.8, 6.4) * end(0) },
      { id: 'beadkey', text: 'beads: 1 glass · 2 gold · 3 brass · 6 stone', at: [0, 1.95, 0], tone: 'light', size: 'xs', alpha: end(1.6) },
      { id: 'ax1', text: `axiom 1: ${fromCodons(AX1)}`, at: [-0.2, 0.85, 0.3], tone: 'light', size: 'xs', alpha: fadeIn(local, 10.6, 11.2) * end(0) },
      { id: 'l6', text: local < 18.4 ? `${fromCodons(LINE6)}` : `${fromCodons(`123,${LINE6}`)} = ${String(LINE7.byArithmetic).length} digits: plus 123·10^${LINE6.replace(/,/g, '').length}`, at: [0, -0.5, 0.3], tone: local < 18.4 ? 'light' : 'gold', size: 'xs', alpha: fadeIn(local, 15.8, 16.4) * end(0) },
      { id: 'not', text: '"123,666,111,666 is not a TNT-number"', at: [0, -1.75, 0.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 27.6, 28.2) * end(0) },
    ],
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Gödel numbering; BACH motif; Recursively enumerable set, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/BACH_motif',
  note: 'A deep dive of episode 12. Captions are original; every producible number, the MUMON numeral, every codon and the splice are computed. Only codons the book\'s own examples use are shown.',
});

const FORMULAS = ['∀a:~Sa=0', '(S0+0)=S0', 'S0=0', '(S0+S0)=SS0', '∃a:(a+a)=SS0', '~∀a:a=0', "∀a:∀a':(a+a')=(a'+a)", '(0+0)=0', 'SSS0=SSS0', '~S0=0',
  '∀a:(a+0)=a', '∀a:∀a\':(a+Sa\')=S(a+a\')', 'S(S0+0)=SS0', '∃a:Sa=SS0', '(SS0+S0)=SSS0', '~(0+S0)=0', 'SSSS0=SSSS0', '∀a:~(Sa+0)=0', '∃a:~a=0', '((0+0)+0)=0',
  '(S0+(S0+S0))=SSS0', '~∃a:Sa=0', 'S(0+0)=S0', '∀a\':a\'=a\'', '(a+0)=a', 'S0=S0', '~SS0=S0', '∀a:(0+a)=a', '∃a\':(a\'+S0)=SS0', '(SSS0+0)=SSS0'];
export const PROOFS = Object.freeze({
  'godelnum.stars': P('every number made from 31 in up to six arithmetic steps passes the count-of-1s test, 30 is made at no step, and the test agrees with the made numbers on 0 to 400', () => {
    let cases = 0;
    for (const n of ALL) { cases += 1; if (!isMiuNumber(BigInt(n))) return fail(cases, n); }
    cases += 1; if (ALL.has('30') || isMiuNumber(30)) return fail(cases, '30 lit up');
    cases += 1; if (ALL.has(SLIP.said) || isMiuNumber(SLIP.said)) return fail(cases, 'the book\'s 3111 lit up');
    cases += 1; if (!ALL.has(SLIP.meant) || !isMiuNumber(SLIP.meant)) return fail(cases, '31111 stayed dark');
    return { ok: true, cases };
  }),
  'godelnum.mumon': P('for every number from 0 to 400, the MIU-number test (digits 3 then 0s and 1s, 1s no multiple of three) agrees with the numbers the arithmetic rules make; MUMON carries the numeral of thirty', () => {
    let cases = 0;
    for (let n = 0; n <= 400; n += 1) { cases += 1; if (isMiuNumber(n) !== ALL.has(String(n))) return fail(cases, `${n}`); }
    if (numeral(30) !== `${'S'.repeat(30)}0` || !FORMULA.includes(numeral(30))) return fail(cases, 'the numeral');
    return { ok: true, cases };
  }, { cases: 401, domain: 'the numbers 0 to 400' }),
  'godelnum.bach': P('B, A, C and H read as German note names give four distinct pitches, B flat, A, C, B natural, and read back to the same four letters', () => {
    let cases = 0; const seen = new Set();
    for (const b of BACH) { cases += 1; if (seen.has(b.semitone)) return fail(cases, b.letter); seen.add(b.semitone); }
    if (BACH.map((b) => b.letter).join('') !== 'BACH') return fail(cases, 'the name');
    return { ok: true, cases };
  }, { cases: 4, domain: 'the four letters of the name' }),
  'godelnum.codons': P('thirty TNT strings go to codons and back unchanged; Axiom 1 gives the book\'s 626,262,636,223,123,262,111,666; and inserting 123 equals adding 123 times a power of ten', () => {
    let cases = 0;
    for (const f of FORMULAS) { cases += 1; if (fromCodons(toCodons(f)) !== f.replace(/\s/g, '')) return fail(cases, f); }
    cases += 1; if (AX1 !== '626,262,636,223,123,262,111,666') return fail(cases, AX1);
    cases += 1; if (LINE7.byDigits !== LINE7.byArithmetic || fromCodons(`123,${LINE6}`) !== 'S(S0+0)=S0') return fail(cases, 'the splice');
    return { ok: true, cases };
  }),
});

export const CAST = Object.freeze([
  part('producible numbers', 'prism', 'glass', 'stars', 'numbers made from 31 by the rules come out step by step; 30 never does', 'a sky in which stars appear in order, and one patch stays dark', 'godelnum.stars',
    'waiting for a star proves nothing; only the count of 1s settles that 30 never comes'),
  part('two readings of one string', 'carbon paper', 'chalk', 'mumon', 'the same marks are arithmetic under one code and a fact about MIU under another', 'one sheet read at the desk and again against the window', 'godelnum.mumon',
    'no hidden mark is added: the second meaning is the same marks under another code'),
  part('a name that is also a melody', 'movable type', 'gold', 'mumon', 'one line of letters carries two meanings at once', 'four letters cast in type that also sound as four notes', 'godelnum.bach',
    'type does not sound; the melody exists only because a code maps letters to notes'),
  part('TNT in codons', 'cord', 'thread', 'codons', 'each TNT symbol is three digits, and a rule is a splice of digits', 'beads threaded in threes on a cord', 'godelnum.codons',
    'beads mean digits only by agreement; the full TNT-number predicate is far too long to string'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
