/**
 * Film gf22 (book gebf): its scenes as sets for the shared dive kit. Every name, count and table is computed (./gf22-values.js):
 * the tile's poses come from the moves themselves (gf22-cinema.poseOf), the slate's table is groups.cayley written with names.
 * The socket is the square; the glass tile one way of setting it back; brass trays of tiles are subgroups and their cosets.
 */
import { set, lab, win, floor, txt, GROUND, kerb, plaque, clamp01, ease, range, lerp, proof, inksFor, SLATE, table, TBL, RUST,
  socket, tile, poseNum, moving, SK, triangle, last, sock, shoe, LAST, tray, trayW, clock, CLK, cup, die, DIE, turntable, necklace, pegboard, hung, pegAt, frame, musicBox, STRIP, TT } from './gf22-kit.js';
import { shotAt } from './gf18-sets.js';
import { T6, T5, T4, T3, DOOR } from './gf22-play.js';
import * as V from './gf22-values.js';

const ROOM = (id) => [floor(`${id}-floor`)];
/** A plaque raised on an iron post behind the things (its post stands on the floor). */
export const posted = (id, x, words, o) => { const h = o.h ?? 0.15; const H = words.length * h * 1.5 + 0.18; const z = o.z ?? -1.0;
  return [...plaque(id, x, words, { ...o, z, float: 'a plaque fixed to the top of its post' }), { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, z - 0.06], b: [x, o.y - H / 2 + 0.02, z - 0.06], thick: 0.03, g: 14 }]; };
export const slateAt = (id, lines, l, times, froms, lights, o = {}) => proof(`${id}-pf`, SLATE, lines, { h: o.h ?? 0.15, froms, inks: inksFor(l, times, lights) });
const E = poseNum(V.C.permOf('e'));
/** The tile's pose at local time l along a schedule of [time, move name] (each move takes `d` seconds). */
export function poseAt(sched, l, d = 1.3, start = 'e') {
  let pose = poseNum(V.C.permOf(start));
  for (const [t, nm] of sched) {
    const to = poseNum(V.C.permOf(nm));
    if (l < t) break;
    if (l < t + d) return moving(pose, to, (l - t) / d);
    pose = to;
  }
  return { pose, lift: 0 };
}
const tileAt = (id, sched, l, o = {}) => { const m = poseAt(sched, l, o.d ?? 1.3, o.start ?? 'e'); return tile(id, m.pose, m.lift, o); };

// ================================================ the socket ===========================================================
const SOCK_SCHED = [[1.6, 'r'], [3.0, 'r²'], [5.0, 'r³'], [6.6, 'e'], [9.0, 'rs'], [10.6, 'e'], [12.8, 'r²s'], [14.4, 'r³s'], [16.6, 'e']];
const SOCKET_LINES = ['isometry: |f(P) − f(Q)| = |P − Q|', 'corner 0: 4 places', 'corner 1: beside it, 2 ways', `4 × 2 = ${V.D4_ORDER} symmetries`, `${V.ISOMETRIES} of ${V.ALL_PERMS} reshufflings keep`, '  every distance'];
const socketSet = set('sk', (l) => { const k = shotAt(l);
  return [
    ...ROOM('sk'), ...socket('sks'), ...tileAt('skt', SOCK_SCHED, l),
    ...(k === 5 ? posted('skb', -0.4, ['0 1 2 3 ↦ 0 2 1 3', `side 0-1: ${V.BAD_STRETCH.from} becomes √2`, 'not a symmetry'], { y: GROUND + 1.3, z: -0.25, h: 0.14, inks: ['gold', 'chalk', 'rust'] }) : []),
    ...slateAt('sk', SOCKET_LINES, l, T6, [1, 1, 2, 3, 4, 4], [1, 1, 2, 3, 4, 4]),
  ];
}, (l) => [
  lab('brk', 'a flip in space plays a mirror move', [SK.x, GROUND + 2.6, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6) }),
]);

// ================================================ compose ==============================================================
export const XL = -3.75; export const XR = -1.55;
const COMP_L = [[1.0, 's'], [2.6, 'rs'], [8.4, 'e'], [9.0, 's'], [10.6, 'rs']];
const COMP_R = [[1.0, 'r'], [2.6, 'r³s'], [8.4, 'e'], [9.0, 'r'], [10.6, 'r³s']];
const COMP_LINES = ['g∘f: first f, then g', `r = ${V.R.join('')}: a quarter turn`, `s = ${V.S.join('')}: flip on diagonal 0-2`, `r∘s = ${V.RS_PERM},  s∘r = ${V.SR_PERM}`, 'list: where corners 0 1 2 3 land', `r, s generate ${V.D4_ORDER} moves: D4`];
const compose = set('cp', (l) => [
  ...ROOM('cp'), ...socket('cpl', { x: XL }), ...socket('cpr', { x: XR }),
  ...tileAt('cplt', COMP_L, l, { x: XL, d: 1.2 }), ...tileAt('cprt', COMP_R, l, { x: XR, d: 1.2 }),
  ...slateAt('cp', COMP_LINES, l, T5, [1, 1, 1, 2, 2, 3], [0, 1, 1, 2, 2, 3]),
], () => [
  lab('l', 'r∘s: s first', [XL, GROUND + 2.55, 0.2], { tone: 'gold', size: 'xs' }),
  lab('r', 's∘r: r first', [XR, GROUND + 2.55, 0.2], { tone: 'gold', size: 'xs' }),
]);

// ================================================ table ================================================================
const pad = (t, n) => t + ' '.repeat(Math.max(0, n - [...t].length));
const NM = V.C.NAMES.map((x) => x.name);
export const TABLE_LINES = Object.freeze([`∘   │ ${NM.map((x) => pad(x, 4)).join('')}`.trimEnd(), ...V.TABLE.map((row, i) => `${pad(NM[i], 4)}│ ${row.map((x) => pad(x, 4)).join('')}`.trimEnd())]);
const KLEIN_LINES = ['Klein 1872, Erlangen:', 'a geometry studies what', 'its group of moves keeps'];
const RECT_SCHED = [[1.0, 'rs'], [2.6, 'r²'], [4.2, 'r³s'], [5.8, 'e']];
const tableSet = set('tb', (l) => { const k = shotAt(l);
  return [
    ...ROOM('tb'), ...socket('tbs', { x: XL }), ...tileAt('tbt', [[1.0, 'r'], [2.6, 'r²s']], l, { x: XL }),
    ...socket('tbr', { x: XR, w: 1.3, h: 0.65 }), ...tileAt('tbrt', k >= 4 ? RECT_SCHED.map(([t, m]) => [t + 16.4, m]) : [], l, { x: XR, w: 1.3, h: 0.65, digit: 0.16 }),
    ...(k === 5 ? slateAt('tbk', KLEIN_LINES, l, T6, [5, 5, 5], [5, 5, 5]) : slateAt('tb', TABLE_LINES, l, T6, TABLE_LINES.map(() => 1), [1, 2, 2, 2, 2, 2, 2, 2, 2], { h: 0.13 })),
  ];
}, (l) => [
  lab('brk', 'a 2-by-1 socket accepts only four moves', [(XL + XR) / 2, GROUND + 2.6, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 16.9, 17.5) }),
]);

// ================================================ undo and unique ======================================================
const UNDO_LINES = ['group: a set G with ∘, and', '  closure, associativity,', '  identity e, inverses', 'g∘f keeps distances too', '(h∘g)∘f = h∘(g∘f): h(g(f(x)))', `(5−3)−1 = ${V.SUB.left},  5−(3−1) = ${V.SUB.right}`];
const worn = (l, on0, off0) => ({ s: clamp01((l - on0) / 1.2) - clamp01((l - off0 - 1.4) / 1.2), h: clamp01((l - on0 - 1.4) / 1.0) - clamp01((l - off0) / 1.0) });
const undo = set('ud', (l) => { const w = worn(l, 0.8, 20.9);
  return [
    ...ROOM('ud'), ...last('udl-last'), ...sock('udl-last', w.s), ...shoe('udl-last', w.h),
    ...slateAt('ud', UNDO_LINES, l, T6, [1, 1, 1, 2, 3, 4], [1, 1, 1, 2, 3, 4]),
  ];
}, (l) => [
  lab('so', 'sock on, then shoe', [LAST.x + 0.2, LAST.y + 1.05, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
  lab('off', 'off: shoe first, then sock', [LAST.x + 0.2, LAST.y + 1.05, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);
const UNIQUE_LINES = ['e = e∘e′ = e′', 'b = b∘e = b∘(a∘c)', '  = (b∘a)∘c     associative', '  = e∘c = c', '(f⁻¹∘g⁻¹)∘(g∘f) = e', `(s∘r)⁻¹ = ${V.SOCKS.inv} = r⁻¹∘s⁻¹`, `s⁻¹∘r⁻¹ = ${V.SOCKS.wrong}: wrong order`];
const unique = set('uq', (l) => { const w = worn(l, -5, 20.9);
  return [
    ...ROOM('uq'), ...last('uql-last'), ...sock('uql-last', w.s), ...shoe('uql-last', w.h),
    ...slateAt('uq', UNIQUE_LINES, l, T6, [0, 1, 1, 1, 2, 3, 4], [0, 1, 1, 1, 2, 3, 4]),
  ];
}, (l) => [
  lab('brk', 'one foot, one shoe: only the order of undoing', [LAST.x + 0.3, LAST.y + 1.15, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ abelian ==============================================================
export const TL = -3.65; export const TR = -1.75;
const RHO = [1, 2, 0]; const SIG = [0, 2, 1];
const compose3 = (g, f) => f.map((v) => g[v]);
export const RHO_SIG = compose3(RHO, SIG); export const SIG_RHO = compose3(SIG, RHO);
const ABEL = [
  ['left ρ: a third of a turn;', 'right σ: flip through 0'], ['left ρ∘σ, right σ∘ρ:', 'two different reflections'], [`${V.PAIRS3.nonCommuting} of ${V.PAIRS3.total} ordered pairs`, 'do not commute in D3'], ['stated: order ≤5 abelian;', 'D3, order 6, is smallest'],
];
const abelian = set('ab', (l) => { const k = shotAt(l, T4);
  return [
    ...ROOM('ab'),
    ...triangle('abl', TL, k === 0 ? RHO : RHO_SIG), ...triangle('abr', TR, k === 0 ? SIG : SIG_RHO),
    ...posted(`abp${k}`, -2.7, ABEL[k], { y: GROUND + 2.05, z: -0.9, h: 0.16, inks: ['gold', 'chalk'] }),
  ];
});

// ================================================ trays and cosets =====================================================
const NAMES = (ps) => ps.map(V.name);
const at3 = () => { const w = [trayW(2), trayW(2), trayW(4)]; const gap = 0.14; const tot = w.reduce((a, b) => a + b, 0) + 2 * gap; let x = TBL.x - tot / 2; return w.map((wi) => { const c = x + wi / 2; x += wi + gap; return c; }); };
const TRAY3 = at3();
/** A tile that spilled out of its tray: standing on the table beside it, its name in rust. */
const spilled = (id, x, nm) => { const y = TBL.top + 0.05 + 0.05 + 0.17; const z = TBL.z + 0.25;
  return [{ id: `${id}-tile`, kind: 'slab', material: 'glass', channel: 2, tint: '#cfe6ee', pos: [x, y, z], size: [0.4, 0.4, 0.05], g: 40 }, txt(`${id}-name`, nm, [x, y - 0.07, z + 0.025 + 0.05 + 0.08], { h: 0.16, ink: 'rust' })]; };
const TRAY_LINES = ['subgroup H: holds e, closed', '  (finite: inverses follow)', `${2 ** V.D4_ORDER} subsets searched: ${V.SUBS.length}`, `sizes ${V.SUB_ORDERS.join(' ')}`, `order 1: e;  order 4: r, r³`, '  order 2: the other five'];
const trays = set('ty', (l) => { const k = shotAt(l);
  return [
    ...ROOM('ty'), ...table('tyt', { at: { w: 5.6 } }),
    ...(k < 5 ? [...tray('ty0', TRAY3[0], ['e', 'r²']), ...tray('ty1', TRAY3[1], ['e', 's']), ...tray('ty2', TRAY3[2], ['e', 'r', 'r²', 'r³'])] : [
      ...tray('tyx', TBL.x - 0.6, NAMES(V.REFLECTIONS)),
      ...spilled('tyo', TBL.x + 1.6, V.SPILL.c),
    ]),
    ...slateAt('ty', TRAY_LINES, l, T6, [1, 1, 2, 3, 4, 4], [1, 1, 2, 3, 4, 4]),
  ];
}, (l) => [
  lab('brk', 'not every tray is a subgroup: this one spills', [TBL.x, TBL.top + 1.1, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);
const at4 = (n, w) => range(n).map((i) => TBL.x + (i - (n - 1) / 2) * (w + 0.1));
const LAG_LINES = ['gH = { g∘h : h in H }', '1. h ↦ g∘h: |gH| = |H|', '2. g = g∘e lies in gH', '3. aH, bH equal or disjoint', `so |G| = [G:H]·|H|: ${V.D4_ORDER} = ${V.COSETS2.length}·2`, `${V.LAG_OK} of ${V.LAG_SWEEP.length} subgroups pass`];
const lagrange = set('lg', (l) => { const k = shotAt(l); const four = k === 3 || k === 4;
  const cs = four ? V.COSETS4 : V.COSETS2; const xs = at4(cs.length, trayW(cs[0].length));
  return [
    ...ROOM('lg'), ...table('lgt', { at: { w: 5.6 } }),
    ...cs.flatMap((c, i) => tray(`lg${four ? 'f' : 't'}${i}`, xs[i], c, { alpha: k === 0 ? win(l, 1.0 + 0.6 * i, 1.6 + 0.6 * i) : 1, tint: i === 0 ? '#c9a24a' : undefined })),
    ...(k === 5 ? posted('lga', TBL.x, [`A4: ${V.A4.length} even moves of 4 things`, `subgroup sizes: ${V.A4_ORDERS.join(', ')}`, `none of size 6 (${2 ** V.A4.length} subsets)`], { y: GROUND + 1.95, z: -1.0, h: 0.15, inks: ['gold', 'chalk', 'rust'] }) : []),
    ...slateAt('lg', LAG_LINES, l, T6, [1, 1, 2, 2, 3, 4], [1, 1, 2, 2, 3, 4]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('h', k === 3 || k === 4 ? 'H = the four turns' : 'H = {e, s}', [TBL.x - 1.55, TBL.top + 0.95, 0.4], { tone: 'gold', size: 'xs', alpha: k === 5 ? 0 : 1 }),
]; });

// ================================================ clock ================================================================
/** Jumps of j from 0, one every 0.25 s from t0: the hours lit so far and the hand's place. */
function jumping(l, j, t0) {
  const hours = V.reached(j); const n = Math.min(hours.length, Math.max(0, Math.floor((l - t0) / 0.25) + 1));
  const u = clamp01((l - t0 - (n - 1) * 0.25) / 0.2); const from = hours[Math.max(0, n - 2)]; const to = hours[Math.max(0, n - 1)];
  let d = to - from; if (d < 0) d += 12;
  return { lit: new Set(hours.slice(0, Math.max(1, n))), hand: n >= 2 ? from + d * ease(u) : 0 };
}
const JUMP = [1, 5, 4, 3, 1];
const CLOCK_LINES = ['Z12: hours 0-11, add mod 12', 'k generates: gcd(k, 12) = 1', `generators ${V.GENS12.join(', ')}`, `⟨4⟩ = {${V.reached(4).join(', ')}}`, 'H in ⟨g⟩; m least, gᵐ in H;', 'k = qm + r, 0 ≤ r < m:', '  gʳ in H, so r = 0, H = ⟨gᵐ⟩', `D4: largest order ${V.D4_MAX_ORDER},`, `  none of order ${V.D4_ORDER}: not cyclic`];
const clockSet = set('ck', (l) => { const k = shotAt(l, T5); const j = jumping(l, JUMP[k], T5[k] + 0.5);
  return [
    ...ROOM('ck'), ...clock('ckc', (h) => j.lit.has(h), j.hand),
    ...slateAt('ck', CLOCK_LINES, l, T5, [1, 1, 1, 2, 3, 3, 3, 4, 4], [1, 1, 1, 2, 3, 3, 3, 4, 4]),
  ];
}, (l) => [lab('j', `jumps of ${JUMP[shotAt(l, T5)]}`, [CLK.x, CLK.y + CLK.r + 0.35, 0.2], { tone: 'gold', size: 'xs' })]);

// ================================================ actions ==============================================================
const ACT_LINES = ['orbit(x): every g·x', 'Stab(x): the g with g·x = x', 'g Stab(x) ↦ g·x: one to one', '|G| = |orbit(x)|·|Stab(x)|', `faces: ${V.CUBE_ORBIT} × ${V.CUBE_STAB} = ${V.CUBE.length}`];
const actions = set('ac', (l) => { const k = shotAt(l); const spin = k === 1 ? (Math.PI / 2) * Math.min(4, Math.floor(clamp01((l - 5.2) / 2.8) * 4 + 1e-9)) + (Math.PI / 2) * ease(clamp01(((l - 5.2) % 0.7) / 0.5)) * (l > 5.2 && l < 8.0 ? 1 : 0) : 0;
  return [
    ...ROOM('ac'), ...table('act'), cup('acc'), ...die('acd', spin),
    ...(k === 5 ? posted('acp', -1.4, [`corners: ${V.CORNER_ORBIT} × ${V.CORNER_STAB} = ${V.CORNER.length}`, `with mirrors: ${V.FULL_ORBIT} × ${V.FULL_STAB} = ${V.CUBE_FULL.length}`], { y: GROUND + 1.7, z: -0.95, h: 0.13, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('ac', ACT_LINES, l, T6, [1, 1, 3, 2, 4], [1, 1, 3, 2, 4]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('top', 'top face: 6 can come up', [DIE.x, TBL.top + 1.65, 0.3], { tone: 'gold', size: 'xs', alpha: k === 0 || k === 4 ? 1 : 0 }),
  lab('spin', '4 turns keep the top', [DIE.x, TBL.top + 1.65, 0.3], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
]; });

// ================================================ doors and return =====================================================
const countDoor = set('cd', (l) => [
  ...ROOM('cd'),
  ...turntable('cdt'), ...necklace('cdk', V.beadsOf(5), (Math.PI / 2) * Math.floor(clamp01((l - 1.4) / 6) * 4)),
], () => [lab('o', `${V.NECK2} necklaces up to turning (C4)`, [TT.x, TT.plinth + 0.9, TT.z], { tone: 'gold', size: 'xs' })]);
const canons = set('cn', (l) => [
  ...ROOM('cn'), ...table('cnt'), ...musicBox('cnm', l * 2.2),
  ...frame('cnf', [V.THEME, V.KLEIN.R], { h: 0.62, dp: 0.045, axis: true, mid: true }),
], () => [
  lab('e', `theme ${V.THEME.join(' ')}`, [STRIP.x - STRIP.w / 2 + 0.75, STRIP.y + 0.61, -0.9], { tone: 'light', size: 'xs' }),
  lab('r', 'R: read backwards', [STRIP.x - STRIP.w / 2 + 0.75, STRIP.y - 0.13, -0.9], { tone: 'gold', size: 'xs' }),
]);
const ret = set('rt', (l) => [...ROOM('rt'), ...socket('rts'), ...tileAt('rtt', [[1.0, 'r²']], l, { d: 1.6 })],
  (l) => [lab('fg', 'Figure and Ground', [SK.x, GROUND + 2.6, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2) })]);

export const SETS1 = { socket: socketSet, compose, table: tableSet, undo, unique, abelian, trays, lagrange, clock: clockSet, actions, 'count-door': countDoor, canons, return: ret };
export { E };
