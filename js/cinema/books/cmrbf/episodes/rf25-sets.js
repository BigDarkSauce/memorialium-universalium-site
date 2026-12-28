/**
 * Film rf25 (book cmrbf): its first seven scenes as sets for the shared dive kit (trough, decibels, range, harp, map, bands, hair).
 * The flume's crests stand λ = c/f apart at its scale and the bracket spans two of them; the ladder's water stands at the computed
 * level; the beads crossing equal windows on two shells are counted from the pieces drawn; the string that rings stands at
 * Greenwood's place for the tone, the ribbons over the channel are one ERB wide there; the ratchet turns by the integral of the
 * rectified wave. Slates carry the derivations, one line a caption, and stand only while their lines are spoken.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, slate, TR, trFloor, S, flume, crests, bracket, ladder, dbY, rungY, LD, shells, windowAt, SH, harpChannel, envelopeLine, placeRule, erbBands, placeX, HC, halfW, ratchet, trace, RT, WATER } from './rf25-kit.js';
import { T4, T5, T6, PLAY, HARP_SL } from './rf25-play.js';
import * as V from './rf25-values.js';

const H = V.H; const F = V.F; const fmt = V.fmt;
export const beatOf = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), 0);
/** Is the slate's beat on at moment l of a scene (its phone and desktop frame the slate, so readouts on the objects step aside)? */
export const onSlate = (play, sid, l) => { const s = play.scenes.find((x) => x.id === sid); const T = s.beats.map((b) => b.at); return s.pat[beatOf(l, T)] === 's'; };
const sl = (sid, l) => onSlate(PLAY, sid, l);
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
/** A line of words held over the objects, facing the camera. */
export const say = (id, s, pos, o = {}) => txt(id, s, pos, { h: o.h ?? 0.16, ink: o.ink ?? 'gold', ...(o.align ? { align: o.align } : {}), ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) });

// ================================================ trough: c = f λ ================================================================
/** The tone the flume carries at moment l: 500 Hz, then 1 kHz, then 5 kHz against the head. */
export const troughF = (l) => { const b = beatOf(l, T6); return b <= 2 ? 500 : b <= 4 ? 1000 : 5000; };
/** The bracket's two crests: the pair nearest the flume's middle. */
export function bracketCrests(f, l) { const cs = crests(f, l); let best = 0; cs.forEach((x, i) => { if (i + 1 < cs.length && Math.abs((x + cs[i + 1]) / 2 + 1.7) < Math.abs((cs[best] + cs[best + 1]) / 2 + 1.7)) best = i; }); return [cs[best], cs[best + 1]]; }
const RY = trFloor + TR.d + 0.12;
const troughSet = set('tr', (l) => {
  const b = beatOf(l, T6); const f = troughF(l); const [xa, xb] = bracketCrests(f, l); const lamTxt = f === 5000 ? `${V.HEAD.l5k} cm` : `${fmt(H.wavelength(f), 3)} m`;
  return [
    floor('tr-floor'), ...flume('tr-fl', f, l),
    ...(b >= 1 ? bracket('tr-br', xa, xb, RY, `λ = ${lamTxt}`, { h: 0.15 }) : []),
    ...(b >= 5 ? bracket('tr-hd', 0.05, 0.05 + 0.18 * S, RY + 0.08, 'a head: 18 cm', { material: 'iron', ink: 'chalk', h: 0.17 }) : []),
    ...(sl('trough', l) ? [] : [say('tr-r0', b >= 5 ? `5 kHz: λ ${V.HEAD.l5k} cm, under the head` : `${f} Hz${b >= 2 ? `: c = f λ = ${fmt(f * H.wavelength(f), 0)} m/s` : ''}`, [-1.7, TOP + 1.62, -0.4], { h: 0.18 })]),
    say('tr-r1', b >= 5 ? `500 Hz: λ ${V.HEAD.l500} m, bends round` : 'sound pushes air along; water heaves up', [-1.7, TOP + 1.36, -0.4], { h: 0.17, ink: 'chalk' }),
    ...slate('tr-pf', l, T6, [[3, 'c = 331.3 √(1 + T/273.15) m/s'], [3, `T = 20 °C: ${V.WAVE.c20} m/s`], [3, 'the films use c = 343 m/s']]),
  ];
});

// ================================================ decibels: the ladder ===========================================================
const PRESS = ['20 µPa', '200 µPa', '2 mPa', '20 mPa', '0.2 Pa', '2 Pa', '20 Pa'];
/** The level the ladder shows at moment l (dB) and the pressure it stands for (Pa). */
export function ladderLevel(l) {
  const b = beatOf(l, T6);
  if (b === 0) { const u = ease((l - T6[0] - 0.8) / 2.2); return 120 * u; }
  if (b <= 2) return H.dbSpl(0.02);
  if (b === 3) { const u = ease((l - T6[3] - 0.9) / 1.2); return H.dbSpl(0.5 * (1 + u)); }
  return H.dbSpl(1);
}
const decibelsSet = set('db', (l) => {
  const b = beatOf(l, T6); const L = ladderLevel(l); const p = H.P0 * 10 ** (L / 20); const face = LD.z + 0.08;
  const pTxt = p < 1e-3 ? `${fmt(p * 1e6, 0)} µPa` : p < 1 ? `${fmt(p, p < 0.1 ? 3 : 2)} Pa` : `${fmt(p, 1)} Pa`;
  return [
    floor('db-floor'), ...ladder('db-ld', L, l),
    ...PRESS.map((s, k) => say(`db-p${k}`, s, [LD.x - LD.w / 2 + 0.3, rungY(k) + 0.1, face + 0.13], { h: 0.13, ink: 'chalk', align: 'left' })),
    ...V.DB.rungDb.map((s, k) => say(`db-d${k}`, `${s} dB`, [LD.x + LD.w / 2 - 0.3, rungY(k) + 0.1, face + 0.13], { h: 0.13, ink: 'chalk', align: 'right' })),
    ...(sl('decibels', l) ? [] : [say('db-r0', `p = ${pTxt}: ${fmt(L, 2)} dB SPL`, [LD.x, rungY(6) + 0.3, face + 0.13], { h: 0.18 })]),
    ...slate('db-pf', l, T6, [[1, 'L = 20 log₁₀(p/p₀) dB'], [1, 'p₀ = 20 µPa'], [2, 'power ∝ p²'], [2, '10 log₁₀(p²/p₀²)'], [2, '  = 20 log₁₀(p/p₀)'], [3, `2p: 20 log₁₀ 2 = ${V.DB.dbl} dB`], [3, `10 I: 10 log₁₀ 10 = ${V.DB.ten} dB`]]),
  ];
});

// ================================================ range: twice as far =============================================================
const rangeSet = set('rg', (l) => {
  const b = beatOf(l, T5); const c1 = windowAt(SH.r1); const c2 = windowAt(SH.r2);
  return [
    floor('rg-floor'), ...shells('rg-sh', b >= 1, {}),
    say('rg-n1', '16', [c1[0] - 0.36, c1[1] + 0.02, c1[2] + 0.05], { h: 0.15 }),
    ...(b >= 1 ? [say('rg-n2', '4', [c2[0] + 0.33, c2[1] + 0.02, c2[2] + 0.05], { h: 0.15 })] : []),
    ...(sl('range', l) ? [] : [say('rg-r0', b === 0 ? 'r: 16 beads cross the window' : b === 1 ? '2r: the same 16 spread over 4 windows' : `quarter the power: ${V.RANGE.far} dB`, [SH.x, SH.y + SH.r2 + 0.04, 0.1], { h: 0.15 })]),
    ...slate('rg-pf', l, T5, [[2, 'I = W/(4πr²)'], [2, 'r → 2r:  I → I/4'], [2, `10 log₁₀(1/4) = ${V.RANGE.far} dB`], [3, '120 dB: p × 10⁶, I × 10¹²'], [4, `log₂(20000/20) = ${V.RANGE.oct}`]], { pos: [2.2, -0.55, -0.35] }),
  ];
});

// ================================================ harp: the travelling wave =========================================================
/** The tone ringing in the harp scenes at moment l (Hz). */
export function harpF(l) {
  const b = beatOf(l, T5);
  if (b === 3) { const u = ((l - T5[3]) / 3.4) % 1; return 250 * 16 ** u; }
  return 1000;
}
const SHEET = (o = {}) => ({ id: 'hp-sheet', kind: 'extrude', material: 'glass', channel: 2, tint: '#e8dcc0', pos: [0, HC.y + 0.03, 0], rot: [Math.PI / 2, 0, 0], outline: [[HC.X0, -halfW(HC.X0)], [HC.X1, -halfW(HC.X1)], [HC.X1, halfW(HC.X1)], [HC.X0, halfW(HC.X0)]], depth: 0.012, bevel: 0.002, g: 60, float: 'one sheet laid over the strings', ...o });
const harpSet = set('hp', (l) => {
  const b = beatOf(l, T5); const f = harpF(l); const xp = H.greenwoodInverse(f);
  return [
    floor('hp-floor'), ...harpChannel('hp-ch', xp, l),
    ...(b >= 2 ? [envelopeLine('hp-env', xp)] : []),
    ...(b >= 4 ? [SHEET({ alpha: ease((l - T5[4] - 1.0) / 1.5) * 0.9 })] : []),
    say('hp-r0', b === 3 ? `${fmt(f, 0)} Hz peaks at x = ${fmt(xp, 3)}` : b === 4 ? 'one sheet, not strings' : `1 kHz rings x = ${V.MAP.k1}`, [-1.65, TOP + 1.45, -0.5], { h: 0.25 }),
    say('hp-base', 'base: narrow, stiff', [HC.X0 + 0.95, TOP + 0.95, -0.7], { h: 0.23, ink: 'chalk' }),
    say('hp-apex', 'apex: wide, slack', [HC.X1 - 0.9, TOP + 0.95, -0.7], { h: 0.23, ink: 'chalk' }),
  ];
});

// ================================================ map: Greenwood ======================================================================
export function mapXp(l) {
  const b = beatOf(l, T6);
  if (b === 2) return V.XS[Math.min(2, Math.floor((l - T6[2]) / 1.13))];
  if (b === 3) return V.XS[3 + Math.min(1, Math.floor((l - T6[3]) / 1.7))];
  return H.greenwoodInverse(1000);
}
const mapSet = set('mp', (l) => {
  const b = beatOf(l, T6); const xp = mapXp(l); const f = H.greenwood(xp);
  return [
    floor('mp-floor'), ...harpChannel('mp-ch', xp, l),
    ...placeRule('mp-rule', V.XS, sl('map', l) ? [] : V.XS.map((x, k) => `${V.MAP.f[k]}`), { h: 0.22 }),
    ...(b >= 4 ? [say('mp-k', '1 kHz here', [placeX(H.greenwoodInverse(1000)), HC.y + 0.85, 0], { h: 0.19 })] : []),
    ...(sl('map', l) ? [] : [say('mp-r0', `x = ${fmt(xp, 3)}: ${fmt(f, 1)} Hz`, [-1.45, TOP + 1.45, -0.5], { h: 0.27 })]),
    ...slate('mp-pf', l, T6, [[1, 'f = A(10^(a x) − k)'], [1, `A ${V.GW.A}, a ${V.GW.a}, k ${V.GW.k}`], [4, 'x = log₁₀(f/A + k)/a'], [4, `x(1000) = ${V.MAP.k1}`]], { pos: HARP_SL }),
  ];
});

// ================================================ bands: ERB =========================================================================
const bandsSet = set('bd', (l) => {
  const b = beatOf(l, T5); const harm = b >= 3; const fs = harm ? range(12).map((k) => [(k + 1) * 200, k % 2]) : V.ERB_F.map((f) => [f, 0]);
  const mark = harm ? range(12).map((k) => (k + 1) * 200) : V.ERB_F;
  return [
    floor('bd-floor'), ...harpChannel('bd-ch', null, l),
    ...(b >= 1 ? erbBands('bd-band', fs) : []),
    { id: 'bd-pins', kind: 'spheres', material: 'gold', channel: 3, points: mark.map((f) => [placeX(H.greenwoodInverse(f)), HC.y + 0.4, 0]), radius: 0.03, g: 40, float: 'gold pins at each tone\'s place' },
    ...(sl('bands', l) ? [] : [say('bd-r0', harm ? `8th: ERB ${V.BAND.e8} < 200;  9th: ${V.BAND.e9} > 200` : b >= 2 ? `100 Hz ${V.BAND.erb[0]} · 1 kHz ${V.BAND.erb[1]} · 4 kHz ${V.BAND.erb[2]}` : 'each place: a band of frequencies', [-1.65, TOP + 1.45, -0.5], { h: 0.16 })]),
    ...(b >= 2 ? [say('bd-r1', `a band at 1 kHz: ${V.BAND.mm} mm`, [-1.65, TOP + 1.2, -0.5], { h: 0.15, ink: 'chalk' })] : []),
    ...slate('bd-pf', l, T5, [[1, 'ERB = 24.7 (4.37 F + 1) Hz'], [1, 'F in kHz; moderate levels'], [1, 'Glasberg and Moore 1990']], { pos: HARP_SL }),
  ];
});

// ================================================ hair: rectification ===============================================================
const hairSet = set('hc', (l) => {
  const b = beatOf(l, T5); const show = b === 0 ? 0 : b === 1 ? 1 : 2;
  return [
    floor('hc-floor'), ...ratchet('hc-rt', l), ...trace('hc-tr', show),
    say('hc-r0', b === 0 ? 'push and pull: the wheel turns only on the push' : b === 1 ? 'gold: [sin]⁺, the half that opens channels' : b === 2 ? `mean ${V.RECTV.mean} = 1/π` : b === 3 ? 'one pulse a cycle, same phase' : 'cat, guinea pig: locked to ~1–2 kHz', [-1.9, RT.by + RT.bh / 2 + 0.16, 0.1], { h: 0.16 }),
    ...(b >= 2 ? [say('hc-r1', `c₁ ${V.RECTV.first} · c₂ ${V.RECTV.second}`, [RT.bx, RT.by - RT.bh / 2 + 0.14, 0.2], { h: 0.15, ink: 'chalk' })] : []),
  ];
});

export const SETS1 = { trough: troughSet, decibels: decibelsSet, range: rangeSet, harp: harpSet, map: mapSet, bands: bandsSet, hair: hairSet };
void T4; void WATER; void dbY;
