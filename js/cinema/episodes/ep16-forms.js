/**
 * Formations of episode 16, "Strange loops" (pure given a glyph sampler; built once, cached by key). Every formation is
 * the whole cloud of n grains; a grain no part takes lies on the sand floor.
 *
 * Grain map: [0, 3200) the stone: sixteen steps of 200, or the palace's stepping stones · [3200, 3320) the glass marble ·
 *   [3320, 10400) the apparatus of a scene · the rest: the floor.
 * Body channels: 1 stone (steps, terraces, bridge, stepping stones) · 2 thread and wax (levels, plait, ribbon, chute,
 *   candle) · 3 glass and gold (the marble, the bead, the station lights).
 *
 *   createForms({ glyph, n }) -> { get(key), stepBlock(i), levelY, braidPath(k), terraces, arch, ribbonPaths, palaceAt(u), ... }
 * Keys: sand, stair, stair:marble, stair:seam, ladder, levels, braid, game, bridge, ribbon, flame:k, palace.
 */
import { markBody } from '../../core/cinema/materials.js';
import { braidAt, ribbonAt, flame, shepard, legal, sqrt2Digits, turnsOf, contrarian } from '../../core/geb/strange-cinema.js';
import { grain } from './ep01-forms.js';
import { TONE, put, ballPoint, segment, along, letterSampler, floorForm, copyForm } from './ep15-forms.js';
import { STAIR } from './ep16-play.js';

const STONE0 = 0; const STEP_G = 200; const MARBLE0 = 3200; const MARBLE_G = 120; const APP = 3320; const APP_END = 10400;
export const FLOOR_Y = -1.9; export const STEP_W = 0.78; export const MARBLE_R = 0.16;
export const BRAID = Object.freeze({ y: 0.3, len: 6.4, amp: 0.9, depth: 0.45, periods: 2 });
export const FLAME = Object.freeze({ pool: 2700, size: 900, shift: 450, wick: -0.3, height: 1.25, width: 0.42 });
export const CANDLE = Object.freeze({ a: [0, FLOOR_Y, 0], b: [0, -0.4, 0], r: 0.3 });
export const RIBBON = Object.freeze({ twists: 1, R: 2.0, w: 0.9, y: 0.0 });
/** The palace's staircase, after js/cinema/palace.js (same turn and rise per board, both boards stacked, scaled to fit). */
export const PALACE = Object.freeze({ R: 3.0, y0: -2.0, height: 6.2, turns: 2.16, a0: -0.35, stones: 44, stations: 16, tread: [0.62, 0.12, 0.95] });
/** The Shepard ladder: rails, and one rung for each octave partial at height x (0..6 octaves). */
export const LADDER = Object.freeze({ x: 0.95, y0: -1.85, gap: 0.68, octaves: 6 });
export const rungY = (x) => LADDER.y0 + 0.1 + x * LADDER.gap;
/** The self-modifying game: a board of side 6 standing upright, its piece, its leap counters, the stone it stands on. */
export const BOARD = Object.freeze({ cell: 0.6, cy: 1.15, base: { pos: [0, -1.35, 0], size: [5.2, 0.6, 1.6] } });
export const squareAt = (x, y) => [(x - 2.5) * BOARD.cell, BOARD.cy + (y - 2.5) * BOARD.cell, 0.15];
const GAME_START = Object.freeze({ x: 0, y: 0, m: 1, n: 2 });
const GAME_TARGETS = [{ x: 1, y: 2 }, { n: 3 }, { x: 2, y: 5 }, { m: 2 }, { x: 4, y: 2 }, { n: 2 }, { x: 2, y: 0 }];
/** The scripted turns: each one a move that legal() offers in the state before it. */
export const GAME_SCRIPT = Object.freeze(GAME_TARGETS.reduce((acc, want) => {
  const prev = acc.at(-1); const mv = legal(prev).find((m) => Object.entries(want).every(([k, v]) => m.to[k] === v));
  if (!mv) throw new RangeError(`no legal move to ${JSON.stringify(want)}`);
  return [...acc, Object.freeze(mv.to)];
}, [GAME_START]));

/** The top of step i (0..steps) and the block standing under it. */
export const stepTop = (i) => { const p = STAIR.at(i); return [p[0], p[1], p[2]]; };
export function stepBlock(i) { const p = stepTop(i); const h = p[1] - FLOOR_Y; return { pos: [p[0], (p[1] + FLOOR_Y) / 2, p[2]], size: [STEP_W, h, STEP_W] }; }
export const marbleOn = (i) => { const p = stepTop(i); return [p[0], p[1] + MARBLE_R, p[2]]; };

export const levelY = (k) => BRAID.y + BRAID.amp * Math.sin((2 * Math.PI * k) / 3);
export const braidPoint = (k, t) => { const p = braidAt(k, t, BRAID); return [p[0], BRAID.y + p[1], p[2]]; };
export const braidPath = (k, n = 90) => Array.from({ length: n + 1 }, (_, i) => braidPoint(k, i / n));
export const levelPath = (k) => [[-BRAID.len / 2, levelY(k), 0], [BRAID.len / 2, levelY(k), 0]];

export const TERRACES = Object.freeze([{ pos: [-2.3, -1.35, 0], size: [2.4, 0.5, 1.5] }, { pos: [2.3, 0.85, 0], size: [2.4, 0.5, 1.5] }]);
/** The bridge's two rails: an arch from the lower terrace's edge up to the upper terrace's edge. */
export const ARCH = Object.freeze([-0.38, 0.38].map((z) => Object.freeze(Array.from({ length: 9 }, (_, i) => {
  const u = i / 8; const a = [-1.1, -1.1]; const b = [1.1, 1.1];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.7 * Math.sin(Math.PI * u), z];
}))));

export const ribbonPoint = (u, v) => { const p = ribbonAt(u, v, RIBBON); return [p[0], RIBBON.y + p[1], p[2]]; };
/** Deep dive 1: a tree of forks (vines), five deep; the marble turns by the digits of root two, or against its own guess. */
export const FORK = Object.freeze({ depth: 5, top: 2.5, drop: 0.85, width: 7.2 });
export const forkNode = (level, i) => [((i + 0.5) / 2 ** level) * FORK.width - FORK.width / 2, FORK.top - level * FORK.drop, 0];
export const forkEdges = () => { const out = []; for (let l = 0; l < FORK.depth; l += 1) for (let i = 0; i < 2 ** l; i += 1) for (const c of [2 * i, 2 * i + 1]) out.push([forkNode(l, i), forkNode(l + 1, c)]); return out; };
export const ROOT2 = Object.freeze(sqrt2Digits(FORK.depth));
export const ROOT2_TURNS = Object.freeze(turnsOf(ROOT2));
/** The self-predicting marble: it guesses it will turn as it last turned, then turns the other way. */
export const GUESS_SAME = (hist) => hist.at(-1);
export const SELF_TURNS = Object.freeze(contrarian(GUESS_SAME, FORK.depth).turns);
/** The nodes a run of turns passes through, level by level. */
export const forkPath = (turns) => { let i = 0; const out = [forkNode(0, 0)]; turns.forEach((t, l) => { i = 2 * i + (t === 'R' ? 1 : 0); out.push(forkNode(l + 1, i)); }); return out; };
/** Deep dive 2: two vines twining along one level, on a stone. */
export const TWINE = Object.freeze({ len: 6.0, r: 0.35, y: 0.3, turns: 4, slab: { pos: [0, -0.4, 0], size: [6.8, 0.4, 1.6] } });
export const twinePath = (k) => Array.from({ length: 121 }, (_, i) => { const u = i / 120; const a = u * Math.PI * 2 * TWINE.turns + k * Math.PI; return [(u - 0.5) * TWINE.len, TWINE.y + TWINE.r * Math.sin(a), TWINE.r * Math.cos(a)]; });
/** The vortex of deep dive 1: water, and arms of foam winding in. */
export const VORTEX = Object.freeze({ y: -1.2, R: 3.0, z: -0.6 });

/** The ribbon's centre line, for the band body (closed: the band carries its one half-twist round). */
export const ribbonPath = () => Array.from({ length: 96 }, (_, i) => ribbonPoint((i / 96) * Math.PI * 2, 0));

export function palaceAt(u) {
  const a = PALACE.a0 + Math.PI * 2 * PALACE.turns * u;
  return [PALACE.R * Math.sin(a), PALACE.y0 + PALACE.height * u, PALACE.R * Math.cos(a)];
}
/** The tread's turn about the vertical: its long side points out from the core. */
export const treadAngle = (u) => PALACE.a0 + Math.PI * 2 * PALACE.turns * u;
export const stationU = (i) => 0.03 + (0.94 * i) / (PALACE.stations - 1);
/** The chute from the top of the last flight down through the core to the foot of the first (after palace.js). */
export function chuteAt(u) {
  const top = palaceAt(1); const foot = palaceAt(0);
  const c1 = [top[0] * 0.35, top[1] + 2.0, top[2] * 0.35]; const c2 = [foot[0] * 0.2, foot[1] - 1.6, foot[2] * 0.2]; const v = 1 - u;
  return [0, 1, 2].map((d) => v * v * v * top[d] + 3 * v * v * u * c1[d] + 3 * v * u * u * c2[d] + u * u * u * foot[d]);
}
export const chutePaths = () => [0, 1, 2].map((s) => Array.from({ length: 61 }, (_, i) => {
  const u = i / 60; const c = chuteAt(u); const ph = u * Math.PI * 2 * 6 + (s * Math.PI * 2) / 3; const r = 0.13 * Math.sin(Math.PI * u) + 0.02;
  return [c[0] + r * Math.cos(ph), c[1] + r * Math.sin(ph) * 0.8, c[2] + r * Math.sin(ph)];
}));

/** The flame's teardrop: radius at height s (0 at the wick, 1 at the tip). */
export const flameRadius = (s) => FLAME.width * Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.95)) ** 0.6 * (1 - s) ** 0.55;
/** Slot j of the flame's shape: a crisp shell of embers, a bright core of light, a tip of fire. */
export function flamePoint(j) {
  const part = j < FLAME.size * 0.55 ? 'shell' : j < FLAME.size * 0.8 ? 'core' : 'tip';
  const s = part === 'tip' ? 0.62 + 0.38 * grain(j, 131) ** 0.7 : (part === 'core' ? 0.05 + 0.5 * grain(j, 131) : grain(j, 131) ** 1.15);
  const r = flameRadius(s) * (part === 'shell' ? 0.97 + 0.06 * grain(j, 132) : part === 'core' ? 0.45 * Math.sqrt(grain(j, 132)) : 0.7 * Math.sqrt(grain(j, 132)));
  const a = grain(j, 133) * Math.PI * 2;
  return { p: [r * Math.cos(a), FLAME.wick + s * FLAME.height, r * Math.sin(a) * 0.8], part };
}

export function createForms({ glyph, n = 12000 }) {
  if (n < APP_END + 600) throw new RangeError(`episode 16 needs at least ${APP_END + 600} grains`);
  const cache = new Map(); const letter = letterSampler(glyph);
  const floor = floorForm(n, FLOOR_Y);
  const base = () => copyForm(floor);

  function sand() {
    const f = base();
    for (let i = 0; i < APP; i += 1) {
      const d = 2.8 * Math.sqrt(grain(i, 81)) * grain(i, 82) ** 0.35; const a = grain(i, 83) * Math.PI * 2;
      put(f, i, [d * Math.cos(a), FLOOR_Y + 1.4 * (1 - d / 2.8) ** 1.6 * grain(i, 84), d * Math.sin(a) + 0.6], TONE.sand, 0.55, 'sand');
    }
    return f;
  }

  function paintStair(f) {
    for (let s = 0; s < STAIR.steps; s += 1) {
      const { pos, size } = stepBlock(s); const top = pos[1] + size[1] / 2;
      for (let j = 0; j < STEP_G; j += 1) {
        const i = STONE0 + s * STEP_G + j; const u = (grain(i, 91) - 0.5) * size[0]; const w = (grain(i, 92) - 0.5) * size[2];
        if (grain(i, 93) < 0.5) put(f, i, [pos[0] + u, top, pos[2] + w], TONE.stone, 0.95, 'stone');
        else {
          const side = Math.floor(grain(i, 94) * 4); const y = top - grain(i, 95) * size[1];
          const e = [[u, size[2] / 2], [u, -size[2] / 2], [size[0] / 2, w], [-size[0] / 2, w]][side];
          put(f, i, [pos[0] + e[0], y, pos[2] + e[1]], TONE.stone, 0.55, 'stone');
        }
      }
    }
    return markBody(f, STONE0, STAIR.steps * STEP_G, 1);
  }
  function paintMarble(f, c) {
    for (let j = 0; j < MARBLE_G; j += 1) put(f, MARBLE0 + j, ballPoint(MARBLE0 + j, c, MARBLE_R), TONE.glass, 1.3, 'glass');
    return markBody(f, MARBLE0, MARBLE_G, 3);
  }
  function seam() {
    const f = paintMarble(paintStair(base()), marbleOn(STAIR.steps));
    const top = stepTop(STAIR.steps); const foot = stepTop(0);
    segment(f, APP, 420, [top[0], top[1] - 0.05, top[2]], [foot[0], foot[1] + 0.05, foot[2]], TONE.light, 1.1, 'light', 0.04);
    return f;
  }

  function strands(paths) {
    const f = base(); let at = APP; const tones = [TONE.thread, TONE.gold, TONE.sand];
    paths.forEach((p, k) => { at = along(f, at, 900, p, tones[k], 1.0, 'thread', 0.06); });
    return markBody(f, APP, at - APP, 2);
  }

  function bridge() {
    const f = base(); let at = APP;
    for (const t of TERRACES) {
      for (let j = 0; j < 800; j += 1, at += 1) {
        const top = grain(at, 141) < 0.6; const u = (grain(at, 142) - 0.5) * t.size[0]; const w = (grain(at, 143) - 0.5) * t.size[2];
        put(f, at, [t.pos[0] + u, t.pos[1] + (top ? t.size[1] / 2 : (grain(at, 144) - 0.5) * t.size[1]), t.pos[2] + (top ? w : t.size[2] / 2)], TONE.stone, top ? 0.9 : 0.6, 'stone');
      }
    }
    for (const rail of ARCH) at = along(f, at, 520, rail, TONE.stone, 0.9, 'stone', 0.06);
    markBody(f, APP, at - APP, 1);
    // the name above (in quotation marks), the phrase below: the same X twice
    const word = (chs, cy, cx, tone) => chs.forEach((ch, i) => {
      const k = 160; const pts = letter(ch, k, 0.7, 90 + i); const x = cx + (i - (chs.length - 1) / 2) * 0.55;
      for (let j = 0; j < k; j += 1, at += 1) put(f, at, [x + pts[j * 3], cy + pts[j * 3 + 1], 0.85 + pts[j * 3 + 2]], tone, 1.3, 'light');
    });
    const w0 = at;
    word(['“', 'X', '”'], TERRACES[1].pos[1] + 0.75, TERRACES[1].pos[0], TONE.gold);
    word(['X'], TERRACES[0].pos[1] + 0.75, TERRACES[0].pos[0], TONE.light);
    return markBody(f, w0, at - w0, 1); // the letters hand over to cast letters (text bodies) once gathered
  }

  function ribbon() {
    const f = base(); let at = APP;
    for (let j = 0; j < 3600; j += 1, at += 1) {
      const u = grain(at, 201) * Math.PI * 2; const v = (grain(at, 202) - 0.5) * RIBBON.w; const edge = Math.abs(v) > RIBBON.w * 0.42;
      put(f, at, ribbonPoint(u, v), TONE.thread, edge ? 1.1 : 0.6, 'thread');
    }
    markBody(f, APP, at - APP, 2);
    return paintMarble(f, ribbonPoint(-Math.PI / 2, 0).map((x, d) => x + (d === 1 ? 0.15 : 0)));
  }

  function flameForm(k) {
    const f = base(); let at = APP;
    for (let j = 0; j < 520; j += 1, at += 1) {
      const a = grain(at, 151) * Math.PI * 2; const y = CANDLE.a[1] + grain(at, 152) * (CANDLE.b[1] - CANDLE.a[1]); const top = grain(at, 153) < 0.2;
      const r = top ? CANDLE.r * Math.sqrt(grain(at, 154)) : CANDLE.r;
      put(f, at, [r * Math.cos(a), top ? CANDLE.b[1] : y, r * Math.sin(a)], TONE.wax, top ? 0.8 : 0.6, 'wax');
    }
    markBody(f, APP, 520, 2);
    const pool0 = at; const members = flame(FLAME, k); const inFlame = new Map(members.map((g, j) => [g, j]));
    for (let g = 0; g < FLAME.pool; g += 1) {
      const i = pool0 + g;
      if (inFlame.has(g)) {
        const { p, part } = flamePoint(inFlame.get(g));
        if (part === 'shell') put(f, i, p, TONE.ember, 1.15, 'ember');
        else if (part === 'core') put(f, i, p, TONE.star, 1.5, 'light');
        else put(f, i, p, TONE.fire, 1.2, 'fire');
      } else {
        // a spark that has left the flame: smoke rising and spreading above it
        const h = 1.4 + 3.2 * grain(i, 161); const a = grain(i, 162) * Math.PI * 2; const r = 0.15 + 0.5 * h * grain(i, 163);
        put(f, i, [r * Math.cos(a), FLAME.wick + h, r * Math.sin(a) * 0.6], TONE.ash, 0.16, 'smoke');
      }
    }
    return f;
  }

  function palace() {
    const f = base();
    const [tw, th, td] = PALACE.tread;
    for (let s = 0; s < PALACE.stones; s += 1) {
      const u = (s + 0.5) / PALACE.stones; const c = palaceAt(u); const a = treadAngle(u);
      for (let j = 0; j < 60; j += 1) {
        const i = STONE0 + s * 60 + j; const lx = (grain(i, 211) - 0.5) * tw; const lz = (grain(i, 212) - 0.5) * td; const ly = (grain(i, 213) - 0.5) * th;
        put(f, i, [c[0] + lx * Math.cos(a) + lz * Math.sin(a), c[1] + ly, c[2] - lx * Math.sin(a) + lz * Math.cos(a)], TONE.stone, 0.85, 'stone');
      }
    }
    markBody(f, STONE0, PALACE.stones * 60, 1);
    let at = APP;
    for (let s = 0; s < PALACE.stations; s += 1) {
      const c = palaceAt(stationU(s)); const tone = s < 8 ? TONE.gold : TONE.light;
      for (let j = 0; j < 60; j += 1, at += 1) put(f, at, ballPoint(at, [c[0], c[1] + 0.45, c[2]], 0.2), tone, 1.3, 'gold');
    }
    markBody(f, APP, at - APP, 3);
    const c0 = at;
    for (const p of chutePaths()) at = along(f, at, 560, p, TONE.thread, 1.0, 'thread', 0.04);
    return markBody(f, c0, at - c0, 2);
  }

  // ---- the Shepard ladder ------------------------------------------------------------------------------------------
  function ladder() {
    const f = base(); let at = APP; const top = rungY(LADDER.octaves);
    for (const x of [-LADDER.x, LADDER.x]) at = segment(f, at, 520, [x, LADDER.y0, 0], [x, top, 0], TONE.brass, 0.9, 'brass', 0.05);
    for (const pt of shepard(0, { octaves: LADDER.octaves })) at = segment(f, at, 150, [-LADDER.x, rungY(pt.x), 0], [LADDER.x, rungY(pt.x), 0], TONE.gold, 0.4 + pt.weight, 'brass', 0.04);
    return markBody(f, APP, at - APP, 2);
  }
  // ---- a game that changes its own rules, on a stone it cannot change ---------------------------------------------
  function game() {
    const f = base(); let at = APP; const h = BOARD.cell * 3;
    for (let k = 0; k <= 6; k += 1) {
      const d = (k - 3) * BOARD.cell;
      at = segment(f, at, 70, [d, BOARD.cy - h, 0], [d, BOARD.cy + h, 0], TONE.brass, 0.7, 'brass', 0.02);
      at = segment(f, at, 70, [-h, BOARD.cy + d, 0], [h, BOARD.cy + d, 0], TONE.brass, 0.7, 'brass', 0.02);
    }
    markBody(f, APP, at - APP, 2);
    const s0 = at; const b = BOARD.base;
    for (let j = 0; j < 900; j += 1, at += 1) {
      const top = grain(at, 221) < 0.5; const u = (grain(at, 222) - 0.5) * b.size[0]; const w = (grain(at, 223) - 0.5) * b.size[2];
      put(f, at, [b.pos[0] + u, b.pos[1] + (top ? b.size[1] / 2 : (grain(at, 224) - 0.5) * b.size[1]), b.pos[2] + (top ? w : b.size[2] / 2)], TONE.stone, top ? 0.9 : 0.6, 'stone');
    }
    markBody(f, s0, at - s0, 1);
    const p0 = at; const c = squareAt(GAME_START.x, GAME_START.y);
    for (let j = 0; j < 140; j += 1, at += 1) put(f, at, ballPoint(at, c, 0.22), TONE.glass, 1.3, 'glass');
    return markBody(f, p0, at - p0, 3);
  }

  // ---- deep dives ---------------------------------------------------------------------------------------------------
  function fork() {
    const f = base(); let at = APP;
    for (const [a, b] of forkEdges()) at = segment(f, at, 40, a, b, TONE.root, 0.9, 'root', 0.05);
    markBody(f, APP, at - APP, 2);
    const p0 = at; const c = forkNode(0, 0);
    for (let j = 0; j < 120; j += 1, at += 1) put(f, at, ballPoint(at, [c[0], c[1] + 0.25, c[2]], 0.2), TONE.glass, 1.3, 'glass');
    return markBody(f, p0, at - p0, 3);
  }
  function vortex() {
    const f = base(); let at = APP;
    for (let j = 0; j < 2400; j += 1, at += 1) {
      const u = grain(at, 241) ** 0.8; const arm = j % 3; const rr = 0.12 + VORTEX.R * u;
      const ang = (arm * Math.PI * 2) / 3 - 2.6 * Math.log(1 + 6 * u) + (grain(at, 242) - 0.5) * 0.35;
      put(f, at, [rr * Math.cos(ang), VORTEX.y + 0.07, VORTEX.z + rr * Math.sin(ang)], grain(at, 243) < 0.35 ? TONE.light : TONE.water, 0.9 + 1.1 * (1 - u), 'water');
    }
    const p0 = at;
    for (let j = 0; j < 120; j += 1, at += 1) put(f, at, ballPoint(at, [VORTEX.R, VORTEX.y + 0.2, VORTEX.z], 0.18), TONE.glass, 1.3, 'glass');
    return markBody(f, p0, at - p0, 3);
  }
  function twine() {
    const f = base(); let at = APP;
    for (const k of [0, 1]) at = along(f, at, 900, twinePath(k), k ? TONE.gold : TONE.sand, 1.0, 'root', 0.06);
    markBody(f, APP, at - APP, 2);
    const s0 = at; const b = TWINE.slab;
    for (let j = 0; j < 700; j += 1, at += 1) {
      const top = grain(at, 251) < 0.6; const u = (grain(at, 252) - 0.5) * b.size[0]; const w = (grain(at, 253) - 0.5) * b.size[2];
      put(f, at, [b.pos[0] + u, b.pos[1] + (top ? b.size[1] / 2 : (grain(at, 254) - 0.5) * b.size[1]), b.pos[2] + (top ? w : b.size[2] / 2)], TONE.stone, top ? 0.9 : 0.6, 'stone');
    }
    return markBody(f, s0, at - s0, 1);
  }

  function make(key) {
    if (key === 'sand') return sand();
    if (key === 'stair') return paintStair(base());
    if (key === 'stair:marble') return paintMarble(paintStair(base()), marbleOn(0));
    if (key === 'stair:seam') return seam();
    if (key === 'levels') return strands([0, 1, 2].map(levelPath));
    if (key === 'braid') return strands([0, 1, 2].map((k) => braidPath(k)));
    if (key === 'bridge') return bridge();
    if (key === 'ribbon') return ribbon();
    if (key === 'ladder') return ladder();
    if (key === 'game') return game();
    if (key === 'fork') return fork();
    if (key === 'vortex') return vortex();
    if (key === 'twine') return twine();
    if (key === 'palace') return palace();
    const m = /^flame:(\d+)$/.exec(key); if (m) return flameForm(+m[1]);
    throw new RangeError(`no formation "${key}"`);
  }

  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); } };
}
