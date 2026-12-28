/**
 * Film c14 (book cmrb): the last five scenes as sets for the shared dive kit: the learned counterweight (laminar.js balance,
 * bipoleCases), candles on wax pedestals (folded feedback, laminar.js foldedFeedback), the aqueduct of locks (primeChain), the
 * stepping stones that lay their own mortar (c14-laminar.js selfPriming) and the loom column the hold continues
 * (./c14-hold.js). Every printed number comes from ./c14-values.js.
 */
import { textWidth } from '../../../dive-kit.js';
import { ownSet as set, lab, win, ease, txt, slateOn, tube, floor, FLOOR_Y, cloud, trail, flame, candle, basinOn as basin, stone, rod, easel, FT } from './c14-kit.js';
import { chalkBoard } from './c03-kit.js';
import { lantern } from '../../../../core/cinema/props.js';
import { strike } from './c04-parts.js';
import { column } from './c14-hold.js';
import * as V from './c14-values.js';

const { f3, f4 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shotOf = (l, ats) => { let k = 0; ats.forEach((a, i) => { if (l >= a) k = i; }); return k; };

// =============================================== balance ==================================================================
/** A brass plate on a pivot, pulled up by an excitatory spring (strength w) and down by an inhibitory one (v); it tilts by w - v. */
function plate(p, x, w, v, { from, to } = {}) {
  const tiltA = clamp(0.5 * (w - v), -0.45, 0.45); const y = 0.1;
  const coil = (x0, y0, y1, n = 7, r = 0.12) => Array.from({ length: n * 6 + 1 }, (_, i) => { const t = i / (n * 6); return [x0 + r * Math.cos(t * n * 2 * Math.PI), y0 + (y1 - y0) * t, 0.1 + r * Math.sin(t * n * 2 * Math.PI)]; });
  const ex = x - 0.7; const ix = x + 0.7; const eY = y + 0.7 * tiltA; const iY = y - 0.7 * tiltA;
  const t = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  const eTop = eY + 0.4 + 0.5 * w; const iBot = iY - 0.4 - 0.5 * v; const gx = ex - 0.45;
  return [
    ...rod(`${p}-stand`, [x, y - 0.075, 0], { thick: 0.05, ...t }),
    { id: `${p}-pl`, kind: 'bar', material: 'brass', channel: 1, a: [ex - 0.25, eY, 0], b: [ix + 0.25, iY, 0], thick: 0.07, g: 50, ...t },
    { id: `${p}-se`, kind: 'tubes', material: 'iron', channel: 2, paths: [coil(ex, eY + 0.05, eTop)], thick: 0.02, g: 70, ...t },
    { id: `${p}-si`, kind: 'tubes', material: 'iron', channel: 2, tint: '#b8592e', paths: [coil(ix, iY - 0.05, iBot)], thick: 0.02, g: 70, ...t },
    // the gallows the excitatory spring hangs from, and the floor anchor of the inhibitory spring
    { id: `${p}-gal-post`, kind: 'bar', material: 'iron', channel: 1, a: [gx, FT, -0.2], b: [gx, eTop + 0.04, -0.2], thick: 0.03, g: 20, ...t },
    { id: `${p}-gal-foot`, kind: 'slab', material: 'iron', channel: 1, pos: [gx, FT + 0.02, -0.2], size: [0.3, 0.04, 0.3], g: 10, ...t },
    { id: `${p}-gal-arm`, kind: 'bar', material: 'iron', channel: 1, a: [gx, eTop + 0.04, -0.2], b: [ex + 0.12, eTop + 0.04, 0.1], thick: 0.025, g: 12, ...t },
    ...rod(`${p}-anc`, [ix + 0.12, iBot, 0.1], { thick: 0.025, ...t }),
  ];
}
const BZ = [0, 1, 2, 3].map((t) => (t === 0 ? 0 : V.BAL[t - 1].z));
const balanceScene = set('bl', (l) => {
  const out = [floor('bl-floor')];
  out.push(...plate('bl-a', -2.9, 1.3, 1, { to: 2 }), ...plate('bl-b', 0, 1, 1, { to: 2 }), ...plate('bl-c', 2.9, 0.6, 1, { to: 2 }));
  out.push({ id: 'bl-sz', ...cloud('ember', [-2.9, 1.4, 0], [1.2, 0.6, 0.4], { g: 200, from: 0, to: 2 }) });
  out.push(...[[-2.9, `1.3 · one flank: ${f3(V.CASES.strongExcitation.u)} > 0.3`], [0, 'balanced: w = v'], [2.9, `0.6 · two flanks: ${f3(V.CASES.weakExcitation.u)} < 0.3`]].map(([x, t], i) => ({ id: `bl-t${i}`, ...txt(t, [x, -1.45, 0.4], { h: 0.2, ink: 'gold', from: 1, to: 2 }) })));
  // the learning curve z(t) = w(1 - e^{-Lt}) and the net w - z
  const map = ([t, z]) => [-3.6 + 1.6 * t, -1.2 + 2.2 * z, -0.24];
  out.push(...chalkBoard('bl-bd-board', [-1.05, 0.0, -0.3], [5.5, 2.7], { from: 2 }));
  const zs = Array.from({ length: 31 }, (_, i) => [i * 0.1, 1 - Math.exp(-i * 0.1)]);
  out.push({ id: 'bl-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[map([0, 1.1]), map([0, 0]), map([3.2, 0])]], thick: 0.02, straight: true, g: 40, from: 2 });
  out.push({ id: 'bl-z', ...tube(zs.map(map), { mat: 'chalk', thick: 0.03, from: 2 }) });
  out.push({ id: 'bl-w', kind: 'bar', material: 'brass', channel: 1, a: map([0, 1]), b: map([3.2, 1]), thick: 0.015, g: 30, from: 2 });
  out.push({ id: 'bl-bd', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [1, 2, 3].map((t) => map([t, BZ[t]])), g: 30, from: 2 });
  out.push(...plate('bl-d', 2.6, 1, BZ[clamp(Math.floor((l - 8.8) / 1.2), 1, 3)], { from: 2 }));
  out.push(...slateOn('bl-sl', [1.6, 2.25, -0.5], [
    'dz/dt = L·(w − z),  z(0) = 0',
    '⇒  z = w·(1 − e^(−Lt))',
    `t = 1, 2, 3:  z ${V.BAL.map((b) => f3(b.z)).join(', ')}`,
    `net ${V.BAL.map((b) => f3(b.net)).join(', ')}`,
  ], { h: 0.18, from: 2, to: 3 }));
  out.push(...slateOn('bl-in', [0, 2.1, -0.5], [
    'spatial competition: layer 6 → 4',
    'orientational competition in layer 4',
    'orientational competition in 2/3 (rivalry)',
  ], { h: 0.22, from: 3 }));
  return out;
}, (l, end) => [
  lab('sz', 'excitation wins: activity spreads (a seizure)', [-2.9, 2.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 1.4, 2.0, 8.2, 8.8) }),
  lab('sl', 'inhibition wins: silence', [2.9, 2.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 8.2, 8.8) }),
  lab('tr', 'the inhibitory spring learns to match the excitatory one', [2.6, -1.5, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 12.6, 13.2) }),
  lab('gw', 'Grossberg and Williamson 2001: balance learned as horizontal links grow', [0, -2.2, 0.6], { tone: 'dim', size: 'xs', alpha: end(13.6) }),
]);

// =============================================== pedestals ================================================================
const CX = [-2.4, 0, 2.4]; const PD_AT = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6, 25.4];
const LINE2 = `second share ${f4(V.FF.cycles[3][1])} → 0.251   (Phase 2 wrote 0.252)`;
/** Where '0.252' stands on the slate's second line (slate on the ledge at 2.287, h 0.18, gap 1.6, depth 0.14). */
const STRIKE_AT = (() => { const h = 0.18; const em = h * 0.6; const i = LINE2.indexOf('0.252'); const y = 2.287 + (2 * h * 1.6 + 0.35) / 2; const x = -textWidth(LINE2, h) / 2 + (i + 2.5) * em; return [x, y + 0.5 * h * 1.6 - h * 1.6, -0.8 + 0.07 + 0.13]; })();
const cycleAt = (l) => (l < 9.0 ? 0 : l < 13.2 ? 1 : l < 15.4 ? 2 : 3);
const pedestals = set('pd', (l) => {
  const k = shotOf(l, PD_AT); const c = cycleAt(l); const sharesNow = V.FF.cycles[c];
  const prevS = V.FF.cycles[Math.max(0, c - 1)]; const at = [0, 9.0, 13.2, 15.4][c]; const u = ease((l - at) / 1.4);
  const sNow = sharesNow.map((s, i) => prevS[i] + (s - prevS[i]) * (c === 0 ? 1 : u));
  const reform = win(l, 25.6, 27.2); const analog = k === 4 ? (l < 19.4 ? V.FF.level : V.FF_STRONG.level) : null;
  const out = [
    floor('pd-floor'),
    { id: 'pd-plate-top', kind: 'slab', material: 'iron', channel: 1, tint: '#7a3a2a', pos: [0, -1.05, 0], size: [7.0, 0.14, 1.4], g: 140 },
    ...[[-3.3, -0.55], [3.3, -0.55], [-3.3, 0.55], [3.3, 0.55]].map(([x, z], i) => ({ id: `pd-plate-leg${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, z], b: [x, -1.12, z], thick: 0.05, g: 14 })),
    { id: 'pd-heat', ...cloud('ember', [0, -1.25, 0], [6.4, 0.12, 1.2], { g: 160, from: 1 }) },
    ...easel('pd-ez', { x: [-3.5, 3.5], y: [2.287, 3.6], z: -0.8, d: 0.14, floorY: FT, from: 3 }),
  ];
  CX.forEach((x, i) => {
    let s = sNow[i];
    if (analog !== null) s = i === 0 ? analog : 0;
    if (reform > 0 && i > 0) s = Math.max(s, 0.3 * reform);
    const fl = clamp(s * 1.6, 0, 1); const ped = 0.25 + 1.1 * s;
    out.push(...candle(`pd-c${i}`, x, { ped, fl, ash: fl < 0.08 ? 1 : 0, chimney: false }));
  });
  V.FF.cycles.forEach((cy, j) => cy.forEach((s, i) => out.push({ id: `pd-v${j}-${i}`, ...txt(f3(s), [CX[i], 1.85, 0.4], { h: 0.24, ink: 'gold', from: [0, 2, 3, 4][j], ...(j < 3 ? { to: [2, 3, 4][j] } : {}) }) })));
  // the slates share one easel; each stands on its ledge (upper face 2.287): y = 2.287 + half its height
  const onLedge = (n, h) => 2.287 + (n * h * 1.6 + 0.35) / 2;
  out.push(...slateOn('pd-sl', [0, onLedge(2, 0.18), -0.8], [
    `cycle 3: ${V.FF.cycles[3].map(f3).join(' · ')}   ratio ${V.FF.ratios.map(V.f2).join(' → ')}`,
    LINE2,
  ], { h: 0.18, w: 7.0, from: 3, to: 4, stand: false }));
  out.push(strike('pd-x', STRIKE_AT, '0.252', 0.18, { from: 3, to: 4, g: 90, float: 'a strike drawn through the slate\'s words' }));
  out.push(...slateOn('pd-an', [0, onLedge(2, 0.19), -0.8], [
    'winner returns to its own equilibrium E/(1 + E)',
    `E = 0.5 → ${f3(V.FF.level)}     E = 2 → ${f3(V.FF_STRONG.level)}`,
  ], { h: 0.19, w: 7.0, from: 4, to: 5, stand: false }));
  out.push(...slateOn('pd-pr', [0, onLedge(3, 0.17), -0.8], [
    'ambiguous image: weak early output, then a larger, faster burst',
    'one clear curve: up in one sweep (Thorpe, Fize, Marlot 1996)',
    'metacontrast masking (Stigler 1910) is a cousin of the catch-up',
  ], { h: 0.17, w: 7.0, from: 5, stand: false }));
  return out;
}, (l, end) => [
  lab('l23', '2/3: the flames', [-4.6, 0.9, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0), align: 'left' }),
  lab('l6', '6: the hot plate', [-4.6, -1.05, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 1.8, 2.4, 8.4, 9.0), align: 'left' }),
  lab('l4', '4: the wax pedestals', [-4.6, -0.4, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 2.2, 2.8, 8.4, 9.0), align: 'left' }),
  lab('on', 'on-centre: firms the strongest', [CX[0], -1.5, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.2) }),
  lab('off', 'off-surround: softens the rest', [CX[2], -1.5, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 5.8, 6.4, 8.6, 9.2) }),
  lab('ev', l < 19.4 ? 'weak evidence: chosen, but stays weak' : 'strong evidence: a taller flame', [CX[0], 1.4, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'input changes: a softened pedestal re-forms. Melted wax never does', [0, -2.2, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// =============================================== aqueduct =================================================================
const AREAS = [
  { name: 'PFC/IT', c: [-4.4, 1.5, 0] }, { name: 'V4', c: [-2.2, 0.75, 0] }, { name: 'V2', c: [0.0, 0.0, 0] }, { name: 'V1', c: [2.2, -0.75, 0] },
];
const LGN = [4.4, -1.4, 0];
const AQ_AT = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6];
const aqueduct = set('aq', (l) => {
  const k = shotOf(l, AQ_AT); const fill = ease((l - 0.6) / 3.0); const river = ease((l - 17.6) / 1.6) * (k >= 4 ? 1 : 0);
  const drop = k >= 5 ? ease((l - 21.8) / 1.4) : 0;
  const out = [{ id: 'aq-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FLOOR_Y, 0], size: [12, 0.06, 4], g: 160, k: 0.35 }];
  AREAS.forEach((a, i) => {
    const isV1 = i === 3; const lv = (0.78 - 0.07 * i * drop) * fill + (isV1 ? 0.2 * river : 0);
    out.push(...basin(`aq-b${i}`, a.c, lv, { gate: isV1 ? river : 0 }));
    out.push({ id: `aq-n${i}`, ...txt(a.name, [a.c[0], a.c[1] - 0.27, 0.73], { h: 0.2, ink: 'gold' }) });
    if (i < 3) out.push({ id: `aq-ch${i}`, kind: 'bar', material: 'stone', channel: 1, a: [a.c[0] + 0.82, a.c[1] + 0.95, -0.2], b: [AREAS[i + 1].c[0] - 0.72, AREAS[i + 1].c[1] + 1.08, -0.2], thick: 0.07, g: 30 });
    if (drop > 0.05 && i > 0) out.push({ id: `aq-q${i}`, ...txt('?', [a.c[0] + 0.85, a.c[1] + 1.25, 0.3], { h: 0.3, ink: 'chalk', from: 5 }) });
  });
  out.push(...basin('aq-lgn', LGN, 0.5 * fill, { gate: 0 }));
  out.push({ id: 'aq-nl', ...txt('LGN', [LGN[0], LGN[1] - 0.27, 0.73], { h: 0.2, ink: 'gold' }) });
  out.push({ id: 'aq-chl', kind: 'bar', material: 'stone', channel: 1, a: [AREAS[3].c[0] + 0.82, AREAS[3].c[1] + 0.95, -0.2], b: [LGN[0] - 0.72, LGN[1] + 1.08, -0.2], thick: 0.07, g: 30 });
  out.push({ id: 'aq-rel', ...trail('water', [[AREAS[0].c[0], AREAS[0].c[1] + 2.0, 0], [AREAS[0].c[0], AREAS[0].c[1] + 0.9, 0]], { g: 80, jitter: 0.05 }) });
  out.push({ id: 'aq-river', kind: 'water', material: 'water', channel: 2, pos: [2.2, FLOOR_Y + 0.05 + 0.5 * river, 1.3], radius: 1.4, ripples: 3, g: 160, from: 4 });
  if (river > 0.5) out.push({ id: 'aq-spill', ...trail('water', [[AREAS[3].c[0] + 0.7, AREAS[3].c[1] + 0.9, 0], [AREAS[3].c[0] + 1.1, FLOOR_Y + 0.2, 0.3]], { g: 80, jitter: 0.05 }) });
  out.push(...slateOn('aq-sl', [1.6, 2.35, -0.8], [
    'x = (B·E − C·J)/(A + E + J)',
    `E = 1, J = 0.9:  0.1/2.9 = ${f3(V.PRIMED)} < 0.1`,
    `river Eb = 0.5 under V1:  ${f3(V.CHAIN_IN.levels[3].layer4)} > 0.1`,
  ], { h: 0.19, froms: [3, 3, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('lgn', 'V1 layer 6 → LGN: on-centre, off-surround (Sillito 1994)', [3.3, 0.15, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 5.0) }),
  lab('p1', 'V2 layer 6 → V1 layer 1 (apical dendrites of layer 5)', [-1.2, 2.55, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 8.4, 9.0) }),
  lab('p2', '→ 5 → 6 → 4 (Gilbert and Wiesel 1979; Lund and Boothe 1975)', [-1.2, 2.25, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.8, 6.4, 8.4, 9.0) }),
  lab('ss', 'every basin: the same six storeys, larger up the stair', [-1.2, 2.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 12.8, 13.4) }),
  lab('hu', 'V2 feedback modulates V1, never creates (Hupé 1997)', [-2.4, -0.6, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 14.2, 14.8, 17.0, 17.6) }),
  lab('ri', 'river from below: bottom-up input', [2.2, -1.55, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 21.2, 21.8) }),
  lab('dr', 'Drevets 1995: attending to fingers dims the face area', [-2.4, -1.5, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 19.0, 19.6, 21.2, 21.8) }),
  lab('brk', 'how priming fades over many steps is open: levels shown dropping, with a question', [0, -2.35, 1.0], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// =============================================== stepping-stones ==========================================================
const N = V.STONES_N; const SX = (i) => -3.0 + i; const SY = -0.95; const STRAY = [0.55, SY, 1.5]; const MUD_TOP = SY - 0.07;
const SS_AT = [0.4, 4.8, 9.0, 13.2, 17.4, 21.2];
const mortarAt = (setTime, tau) => (Number.isFinite(setTime) ? 1 - Math.exp(-tau * Math.log(2) / setTime) : 0);
const stepping = set('ss', (l) => {
  const k = shotOf(l, SS_AT); const tau = k >= 3 ? clamp((l - 13.4) * 0.5, 0, 3) : 0; const tauLit = k >= 4 ? clamp((l - 17.6) * 0.6, 0, 3) : 0;
  const soften = k >= 5 ? ease((l - 21.4) / 2.0) : 0;
  const out = [
    floor('ss-floor'),
    { id: 'ss-bed-mud', kind: 'slab', material: 'earth', channel: 1, tint: '#3b3026', pos: [0, (MUD_TOP + FT) / 2, 0.4], size: [7.2, MUD_TOP - FT, 3.2], g: 200, k: 0.35 },
    { id: 'ss-shL', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [-4.4, (SY + 0.2 + FT) / 2, 0.4], size: [1.6, SY + 0.2 - FT, 3.2], g: 100 },
    { id: 'ss-shR', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [4.4, (SY + 0.2 + FT) / 2, 0.4], size: [1.6, SY + 0.2 - FT, 3.2], g: 100 },
    { id: 'ss-line', kind: 'tubes', material: 'thread', channel: 3, tint: '#ffd36b', paths: [[[SX(0), SY + 0.12, 0], [SX(N - 1), SY + 0.12, 0]]], thick: 0.025, g: 60, straight: true, alpha: 0.7 },
  ];
  for (let i = 0; i < N; i += 1) {
    const base = k >= 1 ? 0.25 * ease((l - 5.0) / 1.5) : 0;
    const m = k >= 4 ? mortarAt(V.SP_LIT.stones[i].setTime, tauLit) : mortarAt(V.SP.stones[i].setTime, tau);
    out.push(...stone(`ss-s${i}`, [SX(i), SY + 0.05, 0], { mortar: Math.max(base, m) * (1 - 0.7 * soften) }));
  }
  // the stray sinks into the mud: its stone and seam are named as parts of the bed (sinking into it is the point)
  out.push(...stone('ss-stray', STRAY, { tint: '#b3a48f', sink: k >= 2 ? 0.5 * ease((l - 9.2) / 1.5) : 0 }).map((p) => ({ ...p, id: p.id.replace('ss-stray-', 'ss-bed-stray') })));
  const lamp = lantern('ss-lamp', { foot: [SX(3), MUD_TOP, -0.98], height: 1.1, from: 4 });
  out.push(...lamp.pieces);
  out.push({ id: 'ss-light', ...flame(lamp.at.flame, { g: 220, h: 0.3, mat: 'light', from: 4 }) });
  out.push(...slateOn('ss-sl', [0, 1.25, -1.6], [
    `matched layer 4: ${f3(V.SP.stones[3].layer4)}   stray: ${f3(V.SP.stray.x0)} → ${f3(V.SP.stray.x)}`,
    `mortar half-set: line ${f3(V.SP.stones[3].setTime)}, ends ${f3(V.SP.stones[0].setTime)}, stray never`,
    `lantern at the middle: ${V.SP_LIT.stones.slice(3).map((s) => f3(s.setTime)).join(' → ')} outward`,
  ], { h: 0.18, froms: [1, 3, 4], from: 1 }));
  return out;
}, (l, end) => [
  lab('ind', 'inducers: the two shores', [-4.4, SY + 0.6, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.4, 9.0) }),
  lab('ill', 'an illusory contour across the mud', [0, SY + 0.55, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 4.6, 5.2) }),
  lab('loop', '2/3 → 6 at every stone, then 6 → 4: matched', [0, SY + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 8.6, 9.2) }),
  lab('st', 'stray stone: off-surround only, it sinks', [STRAY[0], STRAY[1] + 0.5, STRAY[2]], { tone: 'ember', size: 'xs', alpha: win(l, 9.8, 10.4, 16.8, 17.4) }),
  lab('wire', 'cells that fire together wire together; never co-active, never wired', [0, SY - 0.9, 2.0], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 17.0, 17.6) }),
  lab('rl', 'attention spreads along a curve (Roelfsema, Lamme, Spekreijse 1998)', [0, SY - 0.9, 2.0], { tone: 'gold', size: 'xs', alpha: win(l, 18.2, 18.8, 20.8, 21.4) }),
  lab('brk', 'input gone: the mortar softens. Learning stays gradual and dynamic', [0, SY - 0.9, 2.0], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== your-loom ================================================================
const YL_STATES = [{ att: 0, flanks: 0, Eb: 0 }, { att: 1, flanks: 1, Eb: 0 }, { att: 1, flanks: 2, Eb: 1 }];
const yourLoom = set('yl', (l) => {
  const k = l < 4.6 ? 0 : l < 13.6 ? 1 : 2;
  return column(`yl${k}`, YL_STATES[k]).map((p) => ({ ...p, from: k, ...(k < 2 ? { to: k + 1 } : {}) }));
}, (l, end) => [
  lab('a', 'attention: V2 6 → 1 → 5 → 6 → 4', [-0.5, 2.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 11.0, 11.6) }),
  lab('g', 'one flank: the shared pool cancels it', [-1.7, 1.8, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 11.0, 11.6) }),
]);

export const SETS2 = Object.freeze({ balance: balanceScene, pedestals, aqueduct, 'stepping-stones': stepping, 'your-loom': yourLoom });
