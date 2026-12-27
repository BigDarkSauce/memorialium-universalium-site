/**
 * Episode 4, deep dive 6: "Consistent with what? Readings, worlds and three stones" (plan s2.dv3,
 * docs/rebuild/geb-study/coverage/s2.json; Chapter IV, sections 5, 9 and 10, in our words). It branches from the level. A
 * brass balance weighs the modified pq-system's theorems, x + y beads against z, and tips under the reading "equals" until
 * the dial is turned to "at least"; then --p---q- is placed, true and underivable. Three stones T, Z and E joined by beams
 * that cannot all hold when b is "bigger than" (1331 tries), turn as a wheel when b is "beats at chess", and close an
 * impossible loop when b is "was invented by". Four iron sieves, logic, mathematics, physics, biology, stop chalk words at
 * the brand of consistency they break. Counts and truth tables are computed (js/core/geb/consistency-cinema.js).
 */
import { span } from '../../core/cinema/timeline.js';
import { pq2Theorem, pqString, READ, derive, cycleCounts, consistent, SETS as LOGIC_SETS } from '../../core/geb/consistency-cinema.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { set, lab, at } from './ep01-parts.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

const up = (l, a, b) => span(l, a, b);
const ease = (u) => u * u * (3 - 2 * u);

// ---- computed ---------------------------------------------------------------------------------------------------------
export const THEOREMS50 = Object.freeze((() => { const out = []; for (let x = 1; x <= 5; x += 1) for (let y = 1; y <= 5; y += 1) out.push([x, y, x + y], [x, y, x + y - 1]); return out; })());
const FALSE_EQ = THEOREMS50.filter((t) => !READ.equals(...t)).length; const FALSE_GE = THEOREMS50.filter((t) => !READ.atLeast(...t)).length;
const SHOWN = Object.freeze([[2, 1, 2], [1, 1, 1], [2, 2, 3], [1, 1, 2], [3, 2, 4], [2, 3, 5]]);
const COUNTS = cycleCounts(10);
const LITERAL = { P: 'P', p: 'not P', Q: 'Q', q: 'not Q', R: 'R', r: 'not R' };
const say = (c) => c.split('|').map((alt) => [...alt].map((ch) => LITERAL[ch]).join(' and ')).join(' or ');

// ---- the balance ------------------------------------------------------------------------------------------------------------
const PIV = [0, 0.55, 0]; const ARM = 1.5;
const shownAt = (l) => (l >= 28.4 ? [2, 3, 1] : SHOWN[Math.min(SHOWN.length - 1, Math.max(0, Math.floor((l - 5.8) / 2.0)))]);
const reading = (l) => (l < 17.6 ? 'equals' : 'atLeast');
const beads = (n, c) => Array.from({ length: n }, (_, i) => [c[0] + ((i % 3) - 1) * 0.16, c[1] - 0.075 + Math.floor(i / 3) * 0.15, c[2] + (i % 2 ? 0.06 : -0.06)]);

// ---- the ring ---------------------------------------------------------------------------------------------------------------
const RING = { T: [0, 0, -1.35], Z: [1.35, 0, 0.9], E: [-1.35, 0, 0.9] };
const TRIES = [[2, 0, 11], [2, 3, 11]];
const tryAt = (l) => (l < 11.4 ? TRIES[0] : TRIES[1]);

// ---- the sieves ---------------------------------------------------------------------------------------------------------------
const LEVELS = [['logic', 1.35], ['mathematics', 0.55], ['physics', -0.25], ['biology', -1.05]];
const WORDS = [
  { text: 'green and not green', stop: 0, t0: 11.6, x: -0.7 },
  { text: 'a square circle', stop: 0, t0: 13.0, x: 0.8 },
  { text: 'a cell-less animal', stop: 3, t0: 17.2, x: -0.4 },
  { text: 'Shakespeare\'s opera', stop: 4, t0: 22.8, x: 0.4 },
  { text: 'T by Z by E by T', stop: 1.5, t0: 28.4, x: 0.2 },
];
const yOf = (w, l) => { const top = 2.4; const end = w.stop < 4 ? LEVELS[Math.floor(w.stop)][1] + (w.stop % 1 ? -0.4 : 0.18) : -1.42; return top + (end - top) * ease(Math.min(1, Math.max(0, (l - w.t0) / 2.2))); };

export const PLAY = Object.freeze({
  id: 'ep04d6',
  title: 'Consistent with what?',
  scenes: [
    {
      id: 'balance', dur: 34, title: 'Turn the dial',
      beats: [
        { at: 0.4, say: 'A second axiom schema joins the pq-system: x p - q x.' },
        { at: 5.8, say: 'Then --p-q-- is a theorem. Read the old way: two plus one equals two.' },
        { at: 11.4, say: 'False theorems, and theorems that clash. Inconsistent, under the old reading.' },
        { at: 17.0, say: 'Turn the dial: read q as "is at least". Every theorem is true.' },
        { at: 22.6, say: 'Every theorem has z = x+y or z = x+y−1.' },
        { at: 28.2, say: 'Yet --p---q- is true and underivable: expressible, not derived.' },
      ],
      camera: phonedAt([at(3, [0, 1.0, 8.6], [0, 0.2, 0], 6.4), at(14, [0.5, 1.4, 7.2], [0, 0.5, 0], 5.6), at(24, [-0.4, 0.9, 7.6], [0, 0.3, 0], 5.8), at(34, [0.3, 1.1, 8.4], [0, 0.2, 0], 6.2)], [[0, [0, 0.8, 0], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.4, dur: 1.0, lift: 0.4 }, { at: 28.4, dur: 1.2, lift: 0.4 }],
    },
    {
      id: 'ring', dur: 34, title: 'Three stones',
      beats: [
        { at: 0.4, say: 'A system with exactly three theorems: TbZ, ZbE and EbT.' },
        { at: 5.8, say: 'Read b as "bigger than". Z=0, T=2, E=11: one fails.' },
        { at: 11.4, say: 'With Z=3, two fail. In all 1331 tries, never all three.' },
        { at: 17.0, say: 'Read b as "always beats at chess": a cycle, like rock, paper, scissors.' },
        { at: 22.6, say: 'Possible, though false of the real three: compatible is not true.' },
        { at: 28.2, say: 'Read b as "was invented by": each before itself. Inconsistent.' },
      ],
      camera: phonedAt([at(3, [0, 6.2, 4.4], [0, -0.3, 0], 5.6), at(14, [1.6, 5.0, 4.6], [0, -0.2, 0], 5.4), at(24, [-1.2, 5.6, 4.8], [0, -0.3, 0], 5.6), at(34, [0, 6.4, 4.0], [0, -0.3, 0], 5.6)], [[0, [0, -0.3, 0.4], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.2, dur: 1.4, lift: 0.4 }, { at: 28.4, dur: 1.2, lift: 0.4 }],
    },
    {
      id: 'sieves', dur: 34, title: 'Brands of consistency',
      beats: [
        { at: 0.4, say: 'Internal consistency asks for some world where all of them hold.' },
        { at: 5.8, say: 'Imaginable how? Sort worlds by the laws they must keep.' },
        { at: 11.4, say: 'Logic stops "green and not green", and the square circle.' },
        { at: 17.0, say: 'A cell-less animal passes logic, mathematics, physics; biology stops it.' },
        { at: 22.6, say: 'Shakespeare writing an opera passes every sieve: false, but harmless.' },
        { at: 28.2, say: 'Mathematicians draw the line above physics. Cyclic invention lodges between.' },
      ],
      camera: phonedAt([at(3, [0, 3.0, 8.0], [0, 0.0, 0], 6.0), at(14, [1.4, 3.2, 7.0], [0, 0.4, 0], 5.6), at(24, [-1.2, 2.4, 7.4], [0, -0.4, 0], 5.8), at(34, [0.4, 2.8, 8.2], [0, 0.0, 0], 6.2)], [[0, [0.7, 0.2, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
});

const SETS = {
  balance: set('bl', (l) => {
    const [x, y, z] = shownAt(l); const r = reading(l);
    const tilt = r === 'equals' ? 0.16 * Math.sign(z - (x + y)) : 0; // the right pan holds z, the left x + y
    const L = [PIV[0] - ARM * Math.cos(tilt), PIV[1] + ARM * Math.sin(tilt), 0]; const Rr = [PIV[0] + ARM * Math.cos(tilt), PIV[1] - ARM * Math.sin(tilt), 0];
    const panL = [L[0], L[1] - 1.0, 0]; const panR = [Rr[0], Rr[1] - 1.0, 0];
    const dial = r === 'equals' ? '=' : '≥';
    const shown = l < 28.4 ? pqString(x, y, z) : pqString(2, 3, 1);
    return [
      { kind: 'slab', material: 'stone', channel: 1, tint: '#3c3632', pos: [0, -1.75, 0], size: [5.4, 0.3, 1.8], g: 200 },
      { id: 'balance-foot', kind: 'disc', material: 'brass', channel: 2, pos: [0, -1.585, 0], radius: 0.3, thick: 0.03, rot: [-Math.PI / 2, 0, 0], g: 40 },
      { kind: 'bar', material: 'brass', channel: 2, a: [0, -1.57, 0], b: PIV, thick: 0.07, g: 60 },
      { kind: 'bar', material: 'brass', channel: 2, a: L, b: Rr, thick: 0.05, g: 80 },
      { kind: 'tubes', material: 'thread', channel: 3, paths: [[L, [panL[0] - 0.43, panL[1], 0]], [L, [panL[0] + 0.43, panL[1], 0]], [Rr, [panR[0] - 0.43, panR[1], 0]], [Rr, [panR[0] + 0.43, panR[1], 0]]], thick: 0.01, g: 80 },
      { kind: 'bowl', material: 'brass', channel: 2, pos: panL, radius: 0.45, depth: 0.16, g: 90 },
      { kind: 'bowl', material: 'brass', channel: 2, pos: panR, radius: 0.45, depth: 0.16, g: 90 },
      { kind: 'spheres', material: 'glass', channel: 2, points: beads(x + y, panL), radius: 0.07, grains: false },
      { kind: 'spheres', material: 'glass', channel: 2, points: beads(z, panR), radius: 0.07, grains: false },
      { id: 'balance-dialrod', kind: 'bar', material: 'brass', channel: 2, a: [0, PIV[1] + 0.05, 0.02], b: [0, 1.06, 0.02], thick: 0.025, g: 20 },
      { kind: 'disc', material: 'iron', channel: 2, pos: [0, 1.45, 0.05], radius: 0.42, thick: 0.06, g: 100 },
      { kind: 'text', text: dial, font: 'mono', height: 0.42, material: 'gold', channel: 3, pos: [0, 1.42, 0.2], grains: false },
      { kind: 'slab', material: 'stone', channel: 1, tint: '#26221e', pos: [0, -0.95, 0.75], size: [2.6, 0.42, 0.1], g: 100 },
      ...[-1, 1].map((k) => ({ id: `balance-plaque-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [k * 1.0, -1.16, 0.75], b: [k * 1.0, -1.6, 0.75], thick: 0.025, g: 16 })),
      { kind: 'text', text: shown, font: 'mono', height: 0.26, material: l < 28.4 ? 'gold' : 'chalk', channel: 3, pos: [0, -0.95, 0.93], grains: false },
    ];
  }, (l, end) => {
    const [x, y, z] = shownAt(l); const der = derive(x, y, z) ?? []; const r = reading(l);
    const holds = READ[r](x, y, z); const steps = der.map((d) => `${d.s} (${d.why})`); const half = Math.ceil(steps.length / 2);
    return [
      lab('read', `${x} + ${y} ${r === 'equals' ? '=' : '≥'} ${z}: ${holds ? 'true' : 'false'}`, [0, 2.05, 0], { tone: holds ? 'gold' : 'ember', size: 'sm', alpha: up(l, 6.0, 6.6) * (1 - up(l, 28.0, 28.6)) }),
      lab('der', steps.slice(0, half).join(' · '), [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: up(l, 6.4, 7.0) * (1 - up(l, 28.0, 28.6)) }),
      lab('der2', steps.slice(half).join(' · '), [0, 2.85, 0], { tone: 'light', size: 'xs', alpha: up(l, 6.4, 7.0) * (1 - up(l, 28.0, 28.6)) }),
      lab('count', '50 theorems, x, y in 1..5', [0, 3.65, 0], { tone: 'gold', size: 'xs', alpha: up(l, 22.8, 23.4) * (1 - up(l, 28.0, 28.6)) }),
      lab('count2', `false under =: ${FALSE_EQ} · under ≥: ${FALSE_GE}`, [0, 3.25, 0], { tone: 'gold', size: 'xs', alpha: up(l, 22.8, 23.4) * (1 - up(l, 28.0, 28.6)) }),
      lab('nope', '2 + 3 ≥ 1, true · neither 5 nor 4: not a theorem', [0, 2.05, 0], { tone: 'ember', size: 'xs', alpha: up(l, 29.2, 29.8) * end(0) }),
    ];
  }),
  ring: set('rg', (l) => {
    const [T, Z, E] = tryAt(l); const v = { T, Z, E };
    const phase = l < 17.2 ? 'num' : l < 28.4 ? 'chess' : 'invent';
    const turn = phase === 'chess' ? (l - 17.2) * 0.5 : 0;
    const out = [{ kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [0, -0.5, 0], size: [4.6, 0.2, 4.0], g: 220 },
      // the stone table stands on four thin iron legs
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k], n) => ({ id: `ring-table-leg${'ABCD'[n]}`, kind: 'bar', material: 'iron', channel: 1, a: [i * 2.05, -0.6, k * 1.75], b: [i * 2.05, -1.9, k * 1.75], thick: 0.04, g: 20 }))];
    const rot = (p) => [p[0] * Math.cos(turn) - p[2] * Math.sin(turn), p[1], p[0] * Math.sin(turn) + p[2] * Math.cos(turn)];
    const where = Object.fromEntries(Object.entries(RING).map(([k, p]) => [k, rot(p)]));
    for (const [k, p] of Object.entries(where)) {
      out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#9a8e7c', pos: [p[0], -0.1, p[2]], size: [0.7, 0.6, 0.7], id: `st${k}`, g: 100 });
      out.push({ kind: 'text', text: k, font: 'serif', height: 0.42, material: 'gold', channel: 3, pos: [p[0], 0.22, p[2]], rot: [-Math.PI / 2, 0, 0], id: `tx${k}`, g: 260 });
    }
    [['T', 'Z'], ['Z', 'E'], ['E', 'T']].forEach(([a, b], i) => {
      const ok = phase === 'num' ? v[a] > v[b] : phase === 'chess';
      const A = where[a]; const B = where[b]; const mid = A.map((x, d) => x + (B[d] - x) * 0.62);
      out.push({ kind: 'bar', material: ok ? 'brass' : 'rust', channel: 2, a: [A[0] + (B[0] - A[0]) * 0.18, 0.05, A[2] + (B[2] - A[2]) * 0.18], b: [A[0] + (B[0] - A[0]) * 0.82, 0.05, A[2] + (B[2] - A[2]) * 0.82], thick: 0.06, id: `bm${i}`, g: 80, float: 'a diagram: the arrow of b from one stone to the next' });
      out.push({ kind: 'spheres', material: ok ? 'gold' : 'stone', channel: 2, points: [[mid[0], 0.05, mid[2]]], radius: 0.11, id: `ar${i}`, g: 30, float: 'a diagram: the head of the arrow of b' });
    });
    out.push({ kind: 'gear', material: 'brass', channel: 2, pos: [0, -0.25, 0], radius: 0.45, teeth: 3, angle: turn * 3, rot: [-Math.PI / 2, 0, 0], from: 1, to: 2, g: 120 });
    out.push({ kind: 'cloud', material: 'ash', body: false, g: 260, k: 0.7, from: 2, points: (j) => { const a = j * 2.39996; const r = 1.8 * Math.sqrt((j * 0.618) % 1); return [r * Math.cos(a), -0.36, r * Math.sin(a)]; } });
    return out;
  }, (l, end) => {
    const [T, Z, E] = tryAt(l); const n = [T > Z, Z > E, E > T].filter(Boolean).length;
    const tried = Math.min(1331, Math.max(0, Math.round(((l - 12.2) / 4.2) * 1331)));
    return [
      lab('vals', `T = ${T}, Z = ${Z}, E = ${E}: ${n} true, ${3 - n} false`, [0, 0.9, -1.9], { tone: 'gold', size: 'sm', alpha: up(l, 6.0, 6.6) * (1 - up(l, 16.8, 17.4)) }),
      lab('all', `${tried} of 1331 tried`, [0, 0.9, 1.9], { tone: 'light', size: 'xs', alpha: up(l, 12.4, 13.0) * (1 - up(l, 16.8, 17.4)) }),
      lab('all2', `all three true: ${COUNTS[3]} · one: ${COUNTS[1]} · two: ${COUNTS[2]}`, [0, 0.9, 2.35], { tone: 'light', size: 'xs', alpha: up(l, 12.4, 13.0) * (1 - up(l, 16.8, 17.4)) }),
      lab('chess', 'b = always beats at chess: all three can hold', [0, 0.9, -1.9], { tone: 'gold', size: 'xs', alpha: up(l, 17.6, 18.2) * (1 - up(l, 28.0, 28.6)) }),
      lab('true', 'internally consistent · none true of the real T, Z, E', [0, 0.9, 1.9], { tone: 'light', size: 'xs', alpha: up(l, 23.0, 23.6) * (1 - up(l, 28.0, 28.6)) }),
      lab('inv', 'b = was invented by: each would exist before itself', [0, 0.9, -1.9], { tone: 'ember', size: 'xs', alpha: up(l, 28.6, 29.2) * end(0) }),
    ];
  }),
  sieves: set('sv', (l) => {
    const out = [
      { kind: 'bowl', material: 'iron', channel: 2, pos: [0, -1.55, 0], radius: 1.5, depth: 0.35, g: 220 },
      { kind: 'bar', material: 'iron', channel: 2, a: [-1.66, -1.85, 0], b: [-1.66, 1.8, 0], thick: 0.05, g: 60 },
      { kind: 'bar', material: 'iron', channel: 2, a: [1.66, -1.85, 0], b: [1.66, 1.8, 0], thick: 0.05, g: 60 },
    ];
    LEVELS.forEach(([name, y], i) => {
      const n = 6 + i * 4; const xs = Array.from({ length: n + 1 }, (_, k) => -1.6 + (3.2 * k) / n); const zs = Array.from({ length: 4 }, (_, k) => -0.45 + 0.3 * k);
      out.push({ kind: 'grid', material: 'brass', channel: 2, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], xs, ys: zs, z: 0, thick: 0.025, g: 200 });
      out.push({ kind: 'text', text: name, font: 'serif', height: 0.2, align: 'left', material: 'gold', channel: 3, pos: [1.85, y, 0.1], g: 260 });
    });
    WORDS.forEach((w, i) => {
      const y = yOf(w, l); const spin = w.stop % 1 ? Math.sin((l - w.t0) * 3) * 0.5 : 0; const a = up(l, w.t0 - 0.6, w.t0);
      out.push({ kind: 'text', text: w.text, font: 'serif', height: 0.22, material: 'chalk', channel: 3, pos: [w.x, y + 0.12, 0.85], rot: [0, 0, spin], alpha: a, id: `w${i}`, grains: false });
    });
    out.push({ kind: 'cloud', material: 'sand', body: false, g: 500, k: 0.6, points: (j) => { const a = j * 2.39996; const r = 1.3 * Math.sqrt((j * 0.618) % 1); return [r * Math.cos(a), -1.75 + 0.05 * ((j * 0.7548) % 1), r * Math.sin(a) * 0.6]; } });
    return out;
  }, (l, end) => {
    const k = Math.min(LOGIC_SETS.length - 1, Math.max(0, Math.floor((l - 6.0) / 0.22))); const s = LOGIC_SETS[k];
    return [
      lab('tt', `{ ${s.map(say).join('; ')} }`, [0, 2.75, 0], { tone: consistent(s) ? 'light' : 'ember', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 11.0, 11.6)) }),
      lab('tt2', consistent(s) ? 'some row of the truth table fits' : 'no row fits', [0, 2.35, 0], { tone: consistent(s) ? 'light' : 'ember', size: 'xs', alpha: up(l, 6.0, 6.6) * (1 - up(l, 11.0, 11.6)) }),
      lab('line', 'mathematicians\' line: logic and mathematics only', [0, 2.2, 0], { tone: 'gold', size: 'xs', alpha: up(l, 29.4, 30.0) * end(0) }),
    ];
  }),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Consistency; Interpretation (logic); Truth table, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Consistency',
  note: 'A deep dive of episode 4, told in our own words. The balance, stones and sieves are our pictures. The theorem counts, the 1331 tries and the 24 truth tables are computed; the sieves below mathematics are judgements, not computations.',
});

export const PROOFS = Object.freeze({
  'cons.readings': P('the 50 strings z = x + y and z = x + y − 1 for x, y in 1..5 are each derived from an axiom by the rule; all 50 are true when q reads "at least", and exactly 25 are false when q reads "equals"', () => {
    let cases = 0;
    for (const t of THEOREMS50) {
      cases += 1; const d = derive(...t);
      if (!d || !pq2Theorem(...t) || d.length !== t[1] || d.at(-1).s !== pqString(...t) || !READ.atLeast(...t)) return fail(cases, pqString(...t));
    }
    if (FALSE_EQ !== 25 || FALSE_GE !== 0 || pq2Theorem(2, 3, 1)) return fail(cases, 'counts');
    return { ok: true, cases };
  }, { cases: 50, domain: 'both families of theorems x p y q z with x, y in 1..5' }),
  'cons.cycle': P('over every T, Z, E in 0..10, the statements T > Z, Z > E and E > T are never all true; one or two hold in most cases', () => {
    let cases = 0; const c = [0, 0, 0, 0];
    for (let T = 0; T <= 10; T += 1) for (let Z = 0; Z <= 10; Z += 1) for (let E = 0; E <= 10; E += 1) { cases += 1; c[(T > Z) + (Z > E) + (E > T)] += 1; }
    if (c[3] !== 0 || c.join() !== COUNTS.join() || !(c[1] > 0 && c[2] > 0)) return fail(cases, c.join());
    return { ok: true, cases };
  }, { cases: 1331, domain: 'all T, Z, E in 0..10' }),
  'cons.tables': P('24 sets of two or three statements over P, Q, R: a set is logically consistent exactly when some row of its 8-row truth table makes every statement true (checked against a second evaluation)', () => {
    let cases = 0;
    const lit = (ch, v) => (ch === ch.toUpperCase() ? v[ch] : !v[ch.toUpperCase()]);
    for (const s of LOGIC_SETS) {
      cases += 1; let any = false;
      for (const P1 of [false, true]) for (const Q of [false, true]) for (const R of [false, true]) { const v = { P: P1, Q, R }; if (s.every((c) => c.split('|').some((alt) => [...alt].every((ch) => lit(ch, v))))) any = true; }
      if (any !== consistent(s)) return fail(cases, s.join(', '));
    }
    if (consistent(['P', 'p']) || !consistent(['P', 'Q'])) return fail(cases, 'known sets');
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Workshop and kitchen', anchors: Object.freeze([
  Object.freeze({ noun: 'scales', shares: 'weigh two pans and tip toward the heavier, as the reading demands' }),
  Object.freeze({ noun: 'sieve', shares: 'a mesh stops what is coarser than its holes' }),
  Object.freeze({ noun: 'stone', shares: 'a fixed marker standing for one thing in a game' }),
]) });

export const CAST = Object.freeze([
  part('a reading of q', 'scales', 'brass', 'balance', 'a reading makes every theorem true or not; change the rules and the reading must change', 'scales that tip under the dial at "=" and rest under "≥"', 'cons.readings',
    'scales weigh by physics; a reading is chosen, and several fit the same theorems'),
  part('internal consistency', 'stone', 'stone', 'ring', 'statements compatible in some imaginable world, true or not', 'three stones joined by beams that can or cannot all hold at once', 'cons.cycle',
    'stones and beams are physical; compatibility is about meanings, whatever the stones stand for'),
  part('brands of consistency', 'sieve', 'iron', 'sieves', 'kinds of world, each keeping more laws: logic, mathematics, physics, biology', 'a column of sieves from coarse to fine, stopping words at the law they break', 'cons.tables',
    'only the logic sieve is computed; the others are judgements, and the brands are not cleanly separable'),
  part('a reading that tracks no rule', 'chalk', 'chalk', 'balance', 'a reading under which theorems and truths drift apart is a poor fit, as horse-apple-happy was', 'chalk strings placed before the scales, read under each dial', 'cons.readings',
    'chalk marks never mean anything by themselves; here they mean what the dial says'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
