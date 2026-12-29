/**
 * Station gf26 (book gebf): the things its main film draws, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the floor
 * through parts that touch (tools/scene-check.mjs). Reuses gf25's kit (and through it gf24's board, plaques, the slate, the floor).
 *   the zipper: laid on the upright board (gf24's tapestry): two cloth tapes (thread bands) and brass teeth between them, as a metal
 *     zipper's teeth stand on its tape; a purine's tooth is long and a pyrimidine's short, so every pair spans the same gap (a large
 *     base fits a small one across a constant width). The letters stand on the board beside the tapes, never on a tooth. Old teeth
 *     are darker brass, new teeth bright.
 *   the card loom: iron cards laced in a row on the board (a Jacquard card chain, one letter a card), a brass reading head that frames
 *     three cards at a time, and below it a wooden warp bar from which one coloured thread hangs for each codon read (the cloth).
 *   the message: letters written on the board in one row; brass brackets under each codon of a frame and its amino acid below.
 *   the spice rack: a wooden rack of four shelves (the first letter, U C A G from the top) on two wide uprights; on each shelf four
 *     groups of four round glass jars (the second letter, then the third), each with a brass lid; a jar's glass is tinted by the
 *     spice it holds (its amino acid; stops dark red). Jars of one tint are one instanced body, so 64 jars are about twenty bodies.
 *   the histogram: stone bars set on the board's face over a brass axis, a gold rod at the real table's count.
 * Words stand beside the things on plaques, the slate, the board's face or the rack's uprights and rail, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh, TAP, SIGN_Y, raised, tapestry,
  AMBER, SMOKE, IRON, onBoard, write, ON } from './gf25-kit.js';
import { CODE } from '../../../../core/geb/genetic.js';
import { rackOrder, slotOf } from '../../../../core/gebf/gf26-cinema.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh, TAP, SIGN_Y, raised, tapestry, AMBER, SMOKE, IRON, onBoard, write, ON };
export const OLD = '#8a6a3a'; export const NEW = '#e8c070'; export const TAPE = '#3d4a5c'; export const RED = '#b8402a'; export const GREEN = '#5f9a3c';

// ---- the zipper ------------------------------------------------------------------------------------------------------------------
export const ZP = Object.freeze({ pitch: 0.42, gap: 0.4, long: 0.26, short: 0.14, thick: 0.1, tape: 0.12 });
export const toothU = (n, i) => (i - (n - 1) / 2) * ZP.pitch;
const isPurine = (b) => b === 'A' || b === 'G';
/** One row of teeth hanging from a tape at vTape, pointing down (dir −1) or up (dir 1); `fresh` marks which teeth are new. */
function teeth(id, seq, vTape, dir, fresh, o = {}) {
  const n = seq.length; const groups = {};
  [...seq].forEach((b, i) => { if (b === ' ') return; const key = `${isPurine(b) ? 'L' : 'S'}${fresh[i] ? 'n' : 'o'}`; (groups[key] ??= []).push(i); });
  return Object.entries(groups).map(([key, is]) => {
    const L = key[0] === 'L' ? ZP.long : ZP.short;
    const paths = is.map((i) => [onBoard(toothU(n, i), vTape + dir * 0.04, 0.06), onBoard(toothU(n, i), vTape + dir * (0.04 + L), 0.06)]);
    return { id: `${id}-t${key}`, kind: 'tubes', material: 'brass', channel: 2, tint: key[1] === 'n' ? NEW : OLD, straight: true, paths, thick: ZP.thick / 2, g: 24 * is.length, float: 'teeth crimped on a tape', ...sh(o) };
  });
}
/** A tape: a cloth band lying on the board along the row. */
const tape = (id, n, v, o = {}) => ({ id: `${id}-tape`, kind: 'band', material: 'thread', channel: 1, tint: TAPE, path: [onBoard(toothU(n, 0) - 0.3, v, 0.03), onBoard(toothU(n, n - 1) + 0.3, v, 0.03)], width: ZP.tape, g: 80, float: 'a tape laid on the board', ...sh(o) });
/**
 * A zipper on the board centred at height v: the top strand on the upper tape (read 5′ to 3′ left to right), the bottom strand on
 * the lower tape. o.open lifts the halves apart by that much each; o.top/o.bottom: which teeth are new (booleans); a space in a
 * strand leaves its place empty; o.letters: false hides the letters.
 */
export function zipper(id, top, bottom, v, o = {}) {
  const n = top.length; const open = o.open ?? 0; const vt = v + ZP.gap / 2 + open; const vb = v - ZP.gap / 2 - open; const s = sh(o);
  const out = [
    tape(`${id}u`, n, vt + 0.02, o), ...teeth(`${id}u`, top, vt, -1, o.top ?? [...top].map(() => false), o),
    ...(bottom.trim() || o.tapeAlways ? [tape(`${id}d`, n, vb - 0.02, o)] : []), ...teeth(`${id}d`, bottom, vb, 1, o.bottom ?? [...bottom].map(() => false), o),
  ];
  if (o.letters !== false) {
    const h = SPACED_H;
    if (top.trim()) out.push(write(`${id}-top`, spaced(top), 0, vt + 0.2, { h, ink: o.inkTop ?? 'gold', ...s }));
    if (bottom.trim()) out.push(write(`${id}-bot`, spaced(bottom), 0, vb - 0.22, { h, ink: o.inkBot ?? 'chalk', ...s }));
    if (o.ends !== false) out.push(write(`${id}-e1`, '5′', toothU(n, 0) - 0.45, vt + 0.02, { h: 0.18, ink: 'chalk', ...s }), write(`${id}-e2`, '3′', toothU(n, n - 1) + 0.45, vt + 0.02, { h: 0.18, ink: 'chalk', ...s }));
    if (o.ends !== false && bottom.trim()) out.push(write(`${id}-e3`, '3′', toothU(n, 0) - 0.45, vb - 0.02, { h: 0.18, ink: 'chalk', ...s }), write(`${id}-e4`, '5′', toothU(n, n - 1) + 0.45, vb - 0.02, { h: 0.18, ink: 'chalk', ...s }));
  }
  return out;
}
/** Letters spaced to stand over their teeth: one letter every ZP.pitch (a mono letter is 0.6 em wide). */
export const SPACED_H = ZP.pitch / 1.8;
export const spaced = (seq) => [...seq].join('  ');
/** An enzyme-shaped clamp drawn in outline round the place the halves part (machinery not shown). */
export function clamp(id, u, v, o = {}) {
  const pts = range(25).map((k) => { const a = (k / 24) * Math.PI * 2; const r = 0.42 + 0.06 * Math.cos(3 * a); return onBoard(u + r * 0.7 * Math.cos(a), v + r * Math.sin(a), 0.12); });
  return { id: `${id}-clamp`, kind: 'tubes', material: 'chalk', channel: 3, tint: '#f2ece0', paths: [pts], thick: 0.014, g: 60, float: 'an outline drawn on the board', ...sh(o) };
}

// ---- the card loom ---------------------------------------------------------------------------------------------------------------
export const CARD = Object.freeze({ pitch: 0.26, size: 0.22, v: 0.55 });
export const cardU = (n, i) => (i - (n - 1) / 2) * CARD.pitch;
/** The card chain: one iron card per letter, its letter on its face (the punched pattern read as a letter). */
export function cards(id, seq, o = {}) {
  const n = seq.length; const v = o.v ?? CARD.v; const s = sh(o); const z = ON + 0.04;
  return [
    { id: `${id}-lace`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d9ccaa', straight: true, paths: [[onBoard(cardU(n, 0) - 0.2, v + CARD.size / 2 - 0.03, 0.05), onBoard(cardU(n, n - 1) + 0.2, v + CARD.size / 2 - 0.03, 0.05)]], thick: 0.012, g: 40, float: 'a lace fixed to the board', ...s },
    ...[...seq].map((c, i) => ({ id: `${id}-c${i}`, kind: 'slab', material: 'iron', channel: 1, tint: o.dim?.includes(i) ? '#2c2f34' : '#4a4f57', pos: [TAP.x + cardU(n, i), TAP.y + v, z], size: [CARD.size, CARD.size, 0.03], g: 16, float: 'a card laced to the chain', ...s })),
    ...[...seq].map((c, i) => txt(`${id}-l${i}`, c, [TAP.x + cardU(n, i), TAP.y + v, z + 0.015 + 0.05 + 0.02], { h: 0.17, ink: o.dim?.includes(i) ? 'chalk' : 'gold', ...s })),
  ];
}
/** The brass reading head framing cards from..from+2 of a chain of n. */
export function head(id, n, from, o = {}) {
  const v = o.v ?? CARD.v; const u0 = cardU(n, from) - CARD.pitch * 0.5; const u1 = cardU(n, from + 2) + CARD.pitch * 0.5; const z = 0.12; const h = CARD.size * 0.5 + 0.08;
  return { id: `${id}-head`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[onBoard(u0, v - h, z), onBoard(u1, v - h, z), onBoard(u1, v + h, z), onBoard(u0, v + h, z), onBoard(u0, v - h, z)]], thick: 0.03, g: 50, float: 'a head riding on the chain', ...sh(o) };
}
/**
 * A tint for each of the 20 amino acids: twenty well-separated colours, dealt so that runs of jars standing side by side on a shelf,
 * or one above the other, differ by at least SPICE_MARGIN in RGB distance (tests/cinema-gf26.test.mjs). Stops are not a spice:
 * their jars are empty clear glass sealed with black wax.
 */
export const AMINOS = Object.freeze([...new Set(Object.values(CODE))].filter((a) => a !== 'Stop').sort());
export const SPICE = Object.freeze({ Ala: '#f58231', Arg: '#ffe119', Asn: '#911eb4', Asp: '#a01818', Cys: '#ffd8b1', Gln: '#3cb44b', Glu: '#4363d8', Gly: '#b06ad0', His: '#ff8080', Ile: '#808000', Leu: '#f032e6', Lys: '#e6194b', Met: '#7f7fff', Phe: '#469990', Pro: '#bfef45', Ser: '#42d4f4', Thr: '#aaffc3', Trp: '#b8b8b8', Tyr: '#9a6324', Val: '#fabed4' });
export const SPICE_MARGIN = 100;
export const STOP_GLASS = '#e4eef0'; export const WAX = '#141414';
/** A codon's own jar tint: its spice, or clear glass for a stop. */
export const spiceOf = (c) => SPICE[CODE[c]] ?? STOP_GLASS;
/** One-letter names for a run of one jar (three letters do not fit under one jar at 12 px on a phone). */
export const ONE = Object.freeze({ Met: 'M', Trp: 'W', Stop: '*' });
/** The warp bar at height v and one thread hanging from it per amino acid read, its name under it. */
export const WARP = Object.freeze({ v: -0.15, drop: 0.55, pitch: 0.62 });
export function cloth(id, aminos, o = {}) {
  const s = sh(o); const n = Math.max(3, o.n ?? aminos.length); const u = (i) => (i - (n - 1) / 2) * WARP.pitch + (o.u0 ?? 0); const W = { ...WARP, v: o.v ?? WARP.v, drop: o.drop ?? WARP.drop };
  const groups = {}; aminos.forEach((a, i) => (groups[a] ??= []).push(i));
  return [
    { id: `${id}-bar`, kind: 'bar', material: 'wood', channel: 1, a: onBoard(u(0) - 0.45, W.v, 0.08), b: onBoard(u(n - 1) + 0.45, W.v, 0.08), thick: 0.05, g: 30, float: 'a warp bar pegged to the board', ...s },
    ...Object.entries(groups).map(([a, is]) => ({ id: `${id}-th${a}`, kind: 'tubes', material: 'thread', channel: 2, tint: SPICE[a], straight: true, paths: is.map((i) => [onBoard(u(i), W.v - 0.04, 0.1), onBoard(u(i), W.v - W.drop, 0.1)]), thick: 0.035, g: 40 * is.length, float: 'threads hung from the bar', ...s })),
    ...aminos.map((a, i) => write(`${id}-n${i}`, a, u(i), W.v - W.drop - 0.2, { h: 0.2, ink: 'gold', ...s })),
  ];
}

// ---- the message and its frames ----------------------------------------------------------------------------------------------------
export const MSG = Object.freeze({ h: 0.26, v: 0.55 });
const cellW = () => 0.6 * MSG.h;
/** Where letter i of an n-letter message stands (u). */
export const letterU = (n, i) => (i - (n - 1) / 2) * cellW();
export const message = (id, seq, o = {}) => write(`${id}-msg`, seq, 0, o.v ?? MSG.v, { h: MSG.h, ink: o.ink ?? 'gold', ...sh(o) });
/** Brackets under the codons of a frame (codon k covers letters f + 3k .. f + 3k + 2) with their amino acids below. */
export function frameMarks(id, n, f, codons, v, o = {}) {
  const z = ON + 0.005; const s = sh(o); const paths = []; const out = [];
  codons.forEach((c, k) => {
    const u0 = letterU(n, f + 3 * k) - cellW() * 0.42; const u1 = letterU(n, f + 3 * k + 2) + cellW() * 0.42;
    const a = onBoard(u0, v + 0.07); const b = onBoard(u0, v); const cc = onBoard(u1, v); const d = onBoard(u1, v + 0.07);
    paths.push([[a[0], a[1], z], [b[0], b[1], z], [cc[0], cc[1], z], [d[0], d[1], z]]);
    out.push(write(`${id}-a${k}`, c.amino === 'Stop' ? 'stop' : c.amino, (u0 + u1) / 2, v - 0.2, { h: 0.18, ink: c.amino === 'Stop' ? 'rust' : (o.ink ?? 'gold'), ...s }));
  });
  return [{ id: `${id}-br`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths, thick: 0.018, g: 20 + 12 * paths.length, float: 'brackets drawn on the board', ...s }, ...out];
}
/** A red ring round letter i (an inserted base). */
export const letterRing = (id, n, i, v, o = {}) => ({ id: `${id}-ring`, kind: 'tubes', material: 'iron', channel: 3, tint: RED, straight: true, paths: [[onBoard(letterU(n, i) - 0.07, v - 0.19, 0.06), onBoard(letterU(n, i) + 0.07, v - 0.19, 0.06)]], thick: 0.022, g: 16, float: 'a red mark drawn under the letter', ...sh(o) });

// ---- the spice rack ----------------------------------------------------------------------------------------------------------------
export const RK = Object.freeze({ x: -2.45, z: -0.3, pitch: 0.24, gapG: 0.16, r: 0.1, shelf0: 0.3, dy: 0.52, half: 2.28, depth: 0.34, lip: 0.2 });
/** The centre of codon c's jar (its glass ball) in the rack. */
export function jarAt(c, h = 0) { const { tier, group, place } = slotOf(c); const k = group * 4 + place; return [RK.x + (k - 7.5) * RK.pitch + (group - 1.5) * RK.gapG, RK.shelf0 - tier * RK.dy + 0.045 + RK.r + h, RK.z]; }
export const shelfY = (tier) => RK.shelf0 - tier * RK.dy;
export const RACK_TOP = RK.shelf0 + 0.62;
/** Runs: jars side by side in one block of four holding the same amino acid (or stop), shelf by shelf, left to right. */
export const RUNS = Object.freeze(rackOrder().reduce((out, c) => { const last = out.at(-1); const same = last && last.codons[0].slice(0, 2) === c.slice(0, 2) && last.amino === CODE[c];
  if (same) last.codons.push(c); else out.push({ amino: CODE[c], codons: [c] }); return out; }, []).map((r) => Object.freeze({ ...r, codons: Object.freeze(r.codons), tier: slotOf(r.codons[0]).tier, name: r.codons.length === 1 ? ONE[r.amino] : r.amino === 'Stop' ? 'stop' : r.amino })));
export const LIP_Z = RK.z + RK.depth / 2 - 0.015;
/** The rack's wood: two wide uprights, four shelves with a lip under each, a back board and a top rail; first letters on the left
 *  upright, second letters on the rail, and under every run of jars its amino acid on the shelf's lip. */
export function rack(id, o = {}) {
  const s = sh(o); const { x, z, half, depth } = RK; const H = RACK_TOP - GROUND; const lipFace = LIP_Z + 0.015 + 0.025 + 0.02;
  return [
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3e26', pos: [x, GROUND + H / 2, z - depth / 2 - 0.02], size: [2 * half, H, 0.04], g: 120, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-up${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5534', pos: [x + k * (half + 0.12), GROUND + H / 2, z], size: [0.24, H, depth], g: 60, ...s })),
    ...range(4).map((t) => ({ id: `${id}-sh${t}`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5534', pos: [x, shelfY(t), z], size: [2 * half, 0.04, depth], g: 50, ...s })),
    ...range(4).map((t) => ({ id: `${id}-lip${t}`, kind: 'slab', material: 'wood', channel: 1, tint: '#3e2a1a', pos: [x, shelfY(t) - RK.lip / 2 + 0.02, LIP_Z], size: [2 * half, RK.lip, 0.03], g: 40, ...s })),
    { id: `${id}-rail`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5534', pos: [x, RACK_TOP - 0.1, z + depth / 2 - 0.03], size: [2 * half, 0.2, 0.05], g: 40, ...s },
    ...(o.letters === false ? [] : [
      ...range(4).map((t) => txt(`${id}-f${t}`, 'UCAG'[t], [x - half - 0.12, shelfY(t) + 0.15, z + depth / 2 + 0.05 + 0.02], { h: 0.2, ink: 'gold', ...s })),
      ...range(4).map((g) => txt(`${id}-s${g}`, 'UCAG'[g], [jarAt(`U${'UCAG'[g]}U`)[0] + 1.5 * RK.pitch, RACK_TOP - 0.1, z + depth / 2 - 0.03 + 0.025 + 0.05 + 0.02], { h: 0.17, ink: 'gold', ...s })),
      ...RUNS.map((r, i) => { const xs = r.codons.map((c) => jarAt(c)[0]); return txt(`${id}-run${i}`, r.name, [(xs[0] + xs.at(-1)) / 2, shelfY(r.tier) - RK.lip / 2 + 0.02, lipFace], { h: 0.17, ink: r.amino === 'Stop' ? 'chalk' : 'gold', ...s }); }),
    ]),
  ];
}
/**
 * The 64 jars, tinted by tintOf(codon) (default: the spice; a stop's empty jar is clear), one glass body per tint; brass lids on the
 * spice jars and a black wax seal on each stop jar.
 */
export function jars(id, tintOf = spiceOf, o = {}) {
  const s = sh(o); const groups = new Map(); const codons = o.only ?? rackOrder();
  for (const c of codons) { const t = tintOf(c); if (!t) continue; if (!groups.has(t)) groups.set(t, []); groups.get(t).push(c); }
  const out = [...groups.entries()].map(([t, cs], i) => ({ id: `${id}-j${i}`, kind: 'spheres', material: 'glass', channel: 2, tint: t, points: cs.map((c) => jarAt(c)), radius: RK.r, g: Math.max(40, 14 * cs.length), float: 'jars standing on a shelf', ...s }));
  const spice = codons.filter((c) => CODE[c] !== 'Stop'); const stops = codons.filter((c) => CODE[c] === 'Stop');
  out.push({ id: `${id}-lids`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: spice.map((c) => { const p = jarAt(c); return [[p[0], p[1] + RK.r * 0.8, p[2]], [p[0], p[1] + RK.r * 1.25, p[2]]]; }), thick: 0.035, g: 3 * spice.length, float: 'lids screwed on the jars', ...s });
  stops.forEach((c, i) => { const p = jarAt(c); out.push({ id: `${id}-seal${i}`, kind: 'disc', material: 'wax', channel: 1, tint: WAX, pos: [p[0], p[1] + RK.r * 0.95, p[2]], radius: 0.045, thick: 0.05, rot: [Math.PI / 2, 0, 0], g: 20, float: 'a wax seal on the jar', ...s }); });
  return out;
}
/** Darken a tint towards the rack's shadow (a jar not spoken of). */
export const dim = (hex = STOP_GLASS, f = 0.25) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f + 0x3c * (1 - f)).toString(16).padStart(2, '0')).join('')}`;
/** A brass ring round one jar (the jar knocked). */
export const FRONT = RK.z + RK.depth / 2 + 0.06;
export const jarRing = (id, c, o = {}) => ({ id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 3, pos: [jarAt(c)[0], jarAt(c)[1], FRONT], radius: RK.r + 0.02, thick: 0.014, g: 30, float: 'a ring held round the jar', ...sh(o) });
/** Brass frames round the given jars (each a square in front of the jar). */
export function jarFrames(id, codons, o = {}) {
  const h = RK.r + 0.025; const z = FRONT;
  const paths = codons.map((c) => { const [x, y] = jarAt(c); return [[x - h, y - h, z], [x + h, y - h, z], [x + h, y + h, z], [x - h, y + h, z], [x - h, y - h, z]]; });
  return { id: `${id}-fr`, kind: 'tubes', material: 'brass', channel: 3, tint: o.tint, straight: true, paths, thick: 0.012, g: 20 * codons.length, float: 'frames held before the jars', ...sh(o) };
}

// ---- the histogram --------------------------------------------------------------------------------------------------------------
export const HG = Object.freeze({ u0: -1.95, u1: 1.85, v0: -0.65, max: 140, scale: 0.0028 });
export const countU = (c) => HG.u0 + ((HG.u1 - HG.u0) * c) / HG.max;
export function histogramBars(id, hist, width, o = {}) {
  const s = sh(o); const z = ON + 0.03;
  return [
    { id: `${id}-axis`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[onBoard(HG.u0, HG.v0, 0.03), onBoard(HG.u1, HG.v0, 0.03)]], thick: 0.016, g: 40, float: 'an axis drawn on the board', ...s },
    ...hist.flatMap((n, k) => (n ? [{ id: `${id}-b${k}`, kind: 'slab', material: 'stone', channel: 2, tint: '#cfc6b8', pos: [TAP.x + countU((k + 0.5) * width), TAP.y + HG.v0 + (n * HG.scale) / 2, z], size: [((HG.u1 - HG.u0) * width) / HG.max - 0.02, n * HG.scale, 0.02], g: 14, float: 'a bar set in the board', ...s }] : [])),
  ];
}

// ---- plaques raised over the board or the rack -----------------------------------------------------------------------------------
/** A plaque raised on posts behind the board or the rack, its words over the thing (one tall phone frame holds both). */
export const OVER = Object.freeze({ x: -2.45, z: -0.85, board: SIGN_Y, rack: RACK_TOP + 0.55 });
export const over = (id, words, inks, y = OVER.board) => raised(id, OVER.x, words, { y, z: OVER.z, h: 0.2, inks });
export const overRack = (id, words, inks) => over(id, words, inks, OVER.rack);
/** The tints of a knock's outcome. */
export const KIND_TINT = Object.freeze({ synonymous: GREEN, missense: AMBER, nonsense: RED });

// ---- the copying loom (gf26d1, and the main film's last scene) -------------------------------------------------------------------
/** The card's holes: a strand's bases, two bits each (A 00, C 01, G 10, T 11). */
export const cardBits = (strand) => Object.freeze([...strand].flatMap((b) => ({ A: [0, 0], C: [0, 1], G: [1, 0], T: [1, 1] })[b]));
export const LM = Object.freeze({ x0: -4.0, x1: -0.9, top: 0.75, breast: -1.0, z: -0.2, card: [0.2, 0.75], hole: 0.16 });
export const LX = (LM.x0 + LM.x1) / 2;
/** How many rows of weft the cloth has (0..10) and whether the copy's holes are woven yet, at local time l. */
export const wovenAt = (l) => Math.max(0, Math.min(10, Math.floor((l - 0.9) / 0.28) + 1));
export const holeAt = (i, y0) => [LX + (i % 8 - 3.5) * LM.hole, y0 + (i < 8 ? 0.09 : -0.09), LM.z + 0.06];
export function loom(id, rows, CARD_BITS) {
  const out = [
    ...[LM.x0, LM.x1].map((x, k) => ({ id: `${id}-post${k ? 'R' : 'L'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, LM.z], b: [x, LM.top + 0.15, LM.z], thick: 0.06, g: 30 })),
    { id: `${id}-beam`, kind: 'bar', material: 'wood', channel: 1, a: [LM.x0, LM.top, LM.z], b: [LM.x1, LM.top, LM.z], thick: 0.05, g: 30 },
    { id: `${id}-breast`, kind: 'bar', material: 'wood', channel: 1, a: [LM.x0, LM.breast, LM.z], b: [LM.x1, LM.breast, LM.z], thick: 0.05, g: 30 },
    { id: `${id}-warp`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d9ccaa', straight: true, paths: range(18).map((j) => [[LM.x0 + 0.2 + j * 0.16, LM.top - 0.04, LM.z], [LM.x0 + 0.2 + j * 0.16, LM.breast + 0.04, LM.z]]), thick: 0.012, g: 120, float: 'warp threads stretched between the beams' },
    // the punched card rests on the top beam: an iron plate with its holes (stone dots), read by the loom
    { id: `${id}-card`, kind: 'slab', material: 'iron', channel: 1, tint: '#6a6f78', pos: [LX, LM.top + 0.32, LM.z + 0.02], size: [1.5, 0.5, 0.03], g: 40, float: 'a card hung on the top beam' },
    { id: `${id}-holes`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1a1a1a', points: CARD_BITS.map((b, i) => (b ? holeAt(i, LM.top + 0.32) : null)).filter(Boolean).map((p) => [p[0], p[1], LM.z + 0.06]), radius: 0.045, g: 60, float: 'holes punched in the card' },
  ];
  if (rows) {
    const y0 = LM.breast + 0.06; const yTop = y0 + rows * 0.07;
    out.push({ id: `${id}-cloth`, kind: 'band', material: 'thread', channel: 2, tint: '#a8743c', path: [[LM.x0 + 0.15, (y0 + yTop) / 2, LM.z + 0.02], [LM.x1 - 0.15, (y0 + yTop) / 2, LM.z + 0.02]], width: yTop - y0, g: 160, float: 'cloth woven on the warp' });
    if (rows >= 10) out.push({ id: `${id}-copy`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1a1a1a', points: CARD_BITS.map((b, i) => (b ? holeAt(i, (y0 + yTop) / 2) : null)).filter(Boolean), radius: 0.045, g: 60, float: 'the card\'s pattern woven in the cloth' });
  }
  return out;
}

// ---- beads on the board (gf26d2, and the main film's last scene) ------------------------------------------------------------------------------------------------------
export const BD = Object.freeze({ pitch: 0.21, r: 0.08 });
export const beadU = (n, i) => (i - (n - 1) / 2) * BD.pitch;
const PURINE = '#e0b050'; const PYR = '#7fb0d0';
/** A strand of beads at height v: purines amber, pyrimidines blue; a null leaves a gap; letters written above each bead. */
export function strandBeads(id, seq, v, o = {}) {
  const n = seq.length; const pts = { pu: [], py: [] }; const out = [];
  seq.forEach((b, i) => { if (b === null) return; (('AG'.includes(b)) ? pts.pu : pts.py).push(onBoard(beadU(n, i), v, 0.1)); });
  const segs = []; let cur = [];
  seq.forEach((b, i) => { if (b === null || (o.cuts ?? []).includes(i)) { if (cur.length > 1) segs.push(cur); cur = []; } if (b !== null) cur.push(onBoard(beadU(n, i), v, 0.1)); });
  if (cur.length > 1) segs.push(cur);
  if (segs.length) out.push({ id: `${id}-thread`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d9ccaa', straight: true, paths: segs, thick: 0.012, g: 60, float: 'a thread laid on the board' });
  if (pts.pu.length) out.push({ id: `${id}-pu`, kind: 'spheres', material: 'glass', channel: 2, tint: PURINE, points: pts.pu, radius: BD.r, g: 16 * pts.pu.length, float: 'beads strung on the thread' });
  if (pts.py.length) out.push({ id: `${id}-py`, kind: 'spheres', material: 'glass', channel: 2, tint: PYR, points: pts.py, radius: BD.r, g: 16 * pts.py.length, float: 'beads strung on the thread' });
  out.push(write(`${id}-l`, seq.map((b) => b ?? ' ').join(' '), 0, v + 0.24, { h: BD.pitch / 1.2, ink: 'gold' }));
  return out;
}

