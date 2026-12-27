/**
 * Three more scenes for episode 15's deep dive 8 (js/cinema/episodes/ep15-d8.js), closing ch17.K.1 (the AI version and
 * the AI Thesis, now computed on toy worlds instead of asserted), L.1 (Tarski's question, expressing against
 * representing, and doubt about truth) and L.4 (why the Crab's mind is impossible either way, and what is still allowed);
 * docs/rebuild/geb-study/phase4/audit.md gap 5. Numbers from js/core/geb/ch17-cinema.js, church-cinema.js, crab-cinema.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { thesisWorlds } from '../../core/geb/ch17-cinema.js';
import { fragment, searchFor } from '../../core/geb/church-cinema.js';
import { PIECES, LIKES, truthOf, napkinUpTo } from '../../core/geb/crab-cinema.js';
import { FRONT, fade, textProp, beam, P, L } from './ep15-kit.js';
import { rod, strut, stood, floated } from './ep15-stand-l.js';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// ---- computed ----------------------------------------------------------------------------------------------------------
export const WORLDS = thesisWorlds(3);
const COMBOS = [['TT', 'both true'], ['TF', 'version only'], ['FT', 'thesis only'], ['FF', 'neither']];
const OCCUR = COMBOS.filter(([k]) => WORLDS.count[k] > 0).length;
const YES = ['(S0+0)=S0', '(S0+S0)=SS0', 'SS0=SS0']; const NO = ['0=S0', 'S0=0', '(S0+0)=0'];
const FOUND = YES.map((t) => searchFor(t, 8)); const MISSED = NO.map((t) => searchFor(t, 8));
const PLAYED = PIECES.filter((p) => p.word in LIKES); const RIGHT = PLAYED.filter((p) => LIKES[p.word] === truthOf(p).value).length;
const NAPKIN = napkinUpTo(2000);

// ---- scene: four combinations ---------------------------------------------------------------------------------------------
const CELL = (k) => [-1.6 + (k % 2) * 3.2, 0.9 - Math.floor(k / 2) * 2.0, 0];
const heap = (k, n) => Array.from({ length: n }, (_, i) => X(CELL(k), -0.9 + (i % 6) * 0.36, -0.45 + Math.floor(i / 6) * 0.3, 0.2));
const grid = {
  id: 'grid', dur: 20, title: 'Four combinations, counted', model: 'our toy worlds',
  beats: [
    { at: 0.4, say: 'Two claims, tested for independence on toy worlds of three mental processes.' },
    { at: 3.8, say: 'In each, a process is simulable or not, and machines work brain-like or not.' },
    { at: 7.2, say: `All ${WORLDS.worlds} worlds: both true ${WORLDS.count.TT}, version only ${WORLDS.count.TF}, thesis only ${WORLDS.count.FT}, neither ${WORLDS.count.FF}.` },
    { at: 10.6, say: 'Every combination occurs: neither claim follows from the other.' },
    { at: 14.0, say: 'Simulation could be possible while practical AI works quite differently from brains.' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.8, 0, 9.8, [0, 0.0, 0]) }, { at: 20, ...FRONT(9.6, 1.1, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const fill = fade(local, 7.2, 8.0);
    return [
      ...COMBOS.map(([k], i) => ({ id: `box${i}`, kind: 'slab', material: 'iron', channel: 1, solid: s, pos: X(CELL(i), 0, 0, -0.1), size: [2.9, 1.7, 0.1], tint: k === 'TT' ? '#8a7030' : '#4a4640', grains: 250 })),
      ...COMBOS.map(([k], i) => ({ id: `w${i}`, kind: 'spheres', material: k === 'TT' ? 'gold' : 'glass', channel: 2, solid: s * fill, radius: 0.15, points: heap(i, WORLDS.count[k]), grains: 0 })),
      textProp('ths', 'Thesis holds', [-1.6, 2.2, 0], { height: 0.24, material: 'chalk', channel: 3, solid: s }),
      textProp('thf', 'Thesis fails', [1.6, 2.2, 0], { height: 0.24, material: 'chalk', channel: 3, solid: s }),
    ];
  },
  labels(local) {
    const a = fade(local, 7.6, 8.2, this.dur - 0.8, this.dur);
    return [
      ...COMBOS.map(([k, t], i) => L(`c${i}`, `${t}: ${WORLDS.count[k]}`, X(CELL(i), 0, 0.65, 0.3), { tone: k === 'TT' ? 'gold' : 'light', size: 'xs', alpha: a })),
      L('all', `${OCCUR} of 4 combinations occur in ${WORLDS.worlds} worlds`, [0, -1.95, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 10.8, 11.4, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: Tarski's question ----------------------------------------------------------------------------------------------
const DOOR = (i, row) => [-2.6 + i * 1.1 + (row ? 0.5 : 0), row ? -1.1 : 0.6, 0];
const truthq = {
  id: 'truthq', dur: 19, title: 'Tarski\'s question',
  beats: [
    { at: 0.4, say: 'Tarski asked: could one TNT formula, TRUE{a}, say \'formula a expresses a truth\'?' },
    { at: 3.8, say: 'Theoremhood is expressible: \'a proof pair exists for x\' holds just of theorems.' },
    { at: 7.2, say: 'Not representable: TNT cannot always prove the \'no\' for a non-theorem.' },
    { at: 10.6, say: 'Tarski asked the same of truth; his answer appeared in 1933, in Polish.' },
    { at: 14.0, say: 'And after TNT\'s bifurcation into standard and nonstandard, is truth itself definite?' },
  ],
  camera: [{ at: 3, ...FRONT(10.0, 0.7, 0, 9.8, [0, 0.0, 0]) }, { at: 19, ...FRONT(9.6, 1.0, 0.5, 9.8, [0, 0.0, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const open = fade(local, 4.2, 5.0);
    return [
      ...YES.map((t, i) => ({ id: `yes${i}`, kind: 'slab', material: 'brass', channel: 2, solid: s, pos: X(DOOR(i, 0), 0, 0, -0.3 * open * (FOUND[i].found ? 1 : 0)), size: [1.0, 1.1, 0.08], rot: [0, -0.9 * open * (FOUND[i].found ? 1 : 0), 0], grains: 80 })),
      ...NO.map((t, i) => ({ id: `no${i}`, kind: 'slab', material: 'iron', channel: 2, solid: s, pos: DOOR(i, 1), size: [1.0, 1.1, 0.08], grains: 80 })),
      { id: 'key', kind: 'bar', material: 'gold', channel: 2, solid: s * fade(local, 3.8, 4.4), a: [1.4, 0.6, 0.3], b: [2.3, 0.6, 0.3], thick: 0.06, grains: 0 },
      textProp('true', 'TRUE{a}?', [1.9, 1.6, 0], { height: 0.36, material: 'gold', channel: 3, solid: s * fade(local, 0.6, 1.2) }),
      textProp('year', '1933', [1.9, -0.8, 0], { height: 0.42, material: 'chalk', channel: 3, solid: s * fade(local, 10.6, 11.2) }),
    ];
  },
  labels(local) {
    return [
      ...YES.map((t, i) => L(`y${i}`, `${t} ✓ ${FOUND[i].depth}`, X(DOOR(i, 0), 0, i % 2 ? 1.15 : 0.8, 0.3), { tone: 'gold', size: 'xs', alpha: fade(local, 4.8, 5.4, this.dur - 0.8, this.dur) })),
      ...NO.map((t, i) => L(`n${i}`, `${t}: ${MISSED[i].found ? 'found?!' : 'no verdict'}`, X(DOOR(i, 1), 0, i % 2 ? -1.1 : -0.75, 0.3), { tone: 'ember', size: 'xs', alpha: fade(local, 7.4, 8.0, this.dur - 0.8, this.dur) })),
      L('dep', 'search to depth 8: true ones found (depth shown), false ones never', [-1.8, 2.15, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 7.6, 8.2, 13.8, 14.2) }),
      L('pub', 'Polish 1933 · German 1935–36', [1.6, -1.4, 0.2], { tone: 'sand', size: 'xs', alpha: fade(local, 11.0, 11.6, this.dur - 0.8, this.dur) }),
      L('bif', 'G or ~G: both extensions consistent', [0, 2.3, 0], { tone: 'light', size: 'xs', alpha: fade(local, 14.2, 14.8, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene: the Crab's mind, impossible both ways ----------------------------------------------------------------------------
const SHEET = (i) => [-3.4 + i * 0.85, -1.4, 0.3];
const crabmind = {
  id: 'crabmind', dur: 24, title: 'Neither truth nor theorems',
  beats: [
    { at: 0.4, say: 'A truth recognizer breaks Tarski: decidable means represented, hence expressed, and truth is not.' },
    { at: 3.7, say: 'A theorem recognizer breaks Church\'s theorem.' },
    { at: 7.0, say: 'Both pass from programs to minds only through the AI version.' },
    { at: 10.3, say: `Allowed: right on all ${PLAYED.length} pieces he played, with others he cannot judge.` },
    { at: 13.6, say: 'He never played the napkin: Goldbach\'s variant, unknown to anyone.' },
    { at: 16.9, say: 'A finite truth-guesser is a mathematician: often right, sometimes wrong, silent on open problems.' },
    { at: 20.2, say: 'Against Lucas: under the AI version, no human recognizes all truth either.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.8, 0, 10.0, [0, 0.2, 0]) }, { at: 24, ...FRONT(9.8, 1.1, 0.5, 10.0, [0, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.8 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const b = beam('even', { x: 0, y: 1.6, half: 2.2, tilt: 0, solid: s * fade(local, 20.0, 20.8), drop: 0.8, panR: 0.5 });
    const marks = Math.max(0, Math.min(PLAYED.length, Math.floor((local - 10.3) * 3)));
    return [
      { id: 'tray', kind: 'slab', material: 'brass', channel: 1, solid: s, pos: [-0.4, -1.46, 0.2], size: [7.6, 0.08, 1.2], grains: 300 },
      ...PLAYED.map((p, i) => ({ id: `sheet${i}`, kind: 'slab', material: 'chalk', channel: 2, solid: s, pos: SHEET(i), size: [0.7, 0.04, 0.9], grains: 40 })),
      { id: 'ticks', kind: 'spheres', material: 'gold', channel: 2, solid: s * (marks ? 1 : 0), radius: 0.12, points: marks ? PLAYED.slice(0, marks).map((p, i) => X(SHEET(i), 0, 0.2, 0)) : [[0, -9, 0]], grains: 0 },
      { id: 'napkin', kind: 'slab', material: 'chalk', channel: 2, solid: s * fade(local, 13.6, 14.2), pos: [3.6, -0.6, 0.4], size: [0.9, 0.9, 0.03], rot: [0.3, 0.4, 0.2], tint: '#f4ece0', grains: 0 },
      ...[0, 1].map((i) => ({ id: `lock${i}`, kind: 'slab', material: 'iron', channel: 2, solid: s * fade(local, 0.4 + i * 3.3, 1.0 + i * 3.3, 9.8, 10.3), pos: [-1.6 + i * 3.2, 0.9, 0], size: [1.4, 1.0, 0.3], grains: 120 })),
      ...b.props,
      { id: 'human', kind: 'spheres', material: 'stone', channel: 2, solid: s * fade(local, 20.2, 20.8), radius: 0.28, points: [X(b.pans[0], 0, 0.3, 0)], tint: '#d8b48c', grains: 0 },
      { id: 'mech', kind: 'gear', material: 'brass', channel: 2, solid: s * fade(local, 20.2, 20.8), pos: X(b.pans[1], 0, 0.35, 0), radius: 0.3, teeth: 8, angle: local, thick: 0.1, grains: 0 },
    ];
  },
  labels(local) {
    return [
      L('l0', 'truth: not expressible (Tarski)', [-1.6, 2.05, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 1.0, 1.6, 9.8, 10.3) }),
      L('l1', 'theoremhood: not decidable (Church)', [1.6, 1.65, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 4.2, 4.8, 9.8, 10.3) }),
      L('ai', 'from programs to minds: the AI version', [0, 0.0, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 7.2, 7.8, 9.8, 10.3) }),
      L('rt', `judged rightly: ${RIGHT} of ${PLAYED.length}`, [-0.6, -0.65, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 10.8, 11.4, this.dur - 0.8, this.dur) }),
      L('nk', `napkin: ${NAPKIN.checked} even numbers to 2000, no failure, no proof`, [3.0, 0.1, 0.4], { tone: 'sand', size: 'xs', alpha: fade(local, 14.0, 14.6, this.dur - 0.8, this.dur) }),
      L('even', 'human · machine: the same limit', [0, 2.35, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 20.6, 21.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- what holds the sets up (ep15-stand-l.js): thin rods on the channel and solidity of what they hold -------------------------
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
// the upper panels on rods behind the lower ones; each heap of worlds on a thin shelf with two brackets back to its panel
const GRID = stood(grid, (ps) => {
  const b = byId(ps); const out = [...ps];
  [0, 1].forEach((i) => { const bx = b.get(`box${i}`); for (const dx of [-1.1, 1.1]) out.push(rod(`box${i}-post${dx < 0 ? 'L' : 'R'}`, [bx.pos[0] + dx, bx.pos[1] - 0.5, bx.pos[2] - 0.05 - 0.026], bx)); });
  COMBOS.forEach((_, i) => { const w = b.get(`w${i}`); const c = CELL(i); const y = c[1] - 0.45 - 0.15 - 0.022;
    out.push(strut(`w${i}-shelf`, [c[0] - 1.1, y, 0.2], [c[0] + 1.0, y, 0.2], w));
    for (const x of [c[0] - 1.0, c[0] + 0.9]) out.push(strut(`w${i}-shelf-bracket${x < c[0] ? 'L' : 'R'}`, [x, y, 0.2 - 0.022], [x, y, -0.05], w)); });
  return out;
});
// each door turns on a pin under its own middle (the pins stand in the gaps of the row below); the lower doors on short legs
const TRUTHQ = stood(truthq, (ps) => {
  const b = byId(ps); const out = ps.map((p) => (p.id === 'key' ? floated(p, 'a sign beside the doors: the search is the key that opens the true ones') : p));
  YES.forEach((_, i) => { const d = b.get(`yes${i}`); const a = d.rot?.[1] ?? 0; const q = [-0.05 * Math.cos(a), 0, 0.05 * Math.sin(a)];
    out.push(rod(`yes${i}-pin`, [d.pos[0] + q[0], d.pos[1] - 0.55, d.pos[2] + q[2]], d)); });
  NO.forEach((_, i) => { const d = b.get(`no${i}`); for (const dx of [-0.47, 0.47]) out.push(rod(`no${i}-leg${dx < 0 ? 'L' : 'R'}`, [d.pos[0] + dx, d.pos[1] - 0.55 + 0.004, d.pos[2]], d)); });
  return out;
});
const CRABMIND = stood(crabmind, (ps) => {
  const b = byId(ps); const tr = b.get('tray'); const top = tr.pos[1] + 0.04;
  const out = ps.map((p) => (p.id === 'even-post' ? { ...p, b: [p.b[0], p.b[1] - 0.06, p.b[2]] } : p)); // the post stops under the beam
  for (const x of [-4.0, 3.2]) for (const z of [-0.25, 0.65]) out.push(rod(`tray-leg${x < 0 ? 'L' : 'R'}${z < 0 ? 'B' : 'F'}`, [x, top - 0.08, z], tr));
  [0, 1].forEach((i) => { const lk = b.get(`lock${i}`); for (const dx of [-0.5, 0.5]) out.push(rod(`lock${i}-leg${dx < 0 ? 'L' : 'R'}`, [lk.pos[0] + dx, lk.pos[1], -0.15 - 0.026], lk, { floorY: top })); });
  const nk = b.get('napkin'); out.push(rod('napkin-stem', [nk.pos[0], nk.pos[1] - 0.03, nk.pos[2]], nk));
  const foot = b.get('even-foot'); out.push(rod('even-stem', [0, foot.pos[1] - 0.06, -0.3], foot, { floorY: top }));
  const pans = [b.get('even-pan0'), b.get('even-pan1')];
  out.push(rod('human-stem', [pans[0].pos[0], pans[0].pos[1] + 0.12, 0], b.get('human'), { floorY: pans[0].pos[1] - 0.22 }));
  out.push(rod('mech-stem', [pans[1].pos[0], pans[1].pos[1] + 0.35, 0], b.get('mech'), { floorY: pans[1].pos[1] - 0.22 }));
  return out;
});

export const SCENES = Object.freeze([GRID, TRUTHQ, CRABMIND]);
export const MODELS = Object.freeze({ grid: grid.model });
export const INDEPENDENT = `independent: ${OCCUR} of 4 combinations occur in our toy worlds`;

export const PROOFS = Object.freeze({
  'halting.d8.worlds': P('every one of the 27 toy worlds is classified once, and each of the four combinations of the AI version and the AI Thesis occurs', () => {
    const total = Object.values(WORLDS.count).reduce((a, b) => a + b, 0);
    return total === 27 && OCCUR === 4 ? { ok: true, cases: 27 } : { ok: false, cases: 27, fault: JSON.stringify(WORLDS.count) };
  }, { cases: 27, domain: 'every world of three processes, each unsimulable, brain-like or other' }),
  'halting.d8.express': P('true theorems of the toy arithmetic are found by search; false equations are never found to depth 8, so the search gives no "no"', () => {
    let cases = 0; for (const f of FOUND) { cases += 1; if (!f.found) return { ok: false, cases, fault: 'yes' }; } for (const m of MISSED) { cases += 1; if (m.found) return { ok: false, cases, fault: 'no' }; }
    const lv = fragment(8).flat(); for (const t of NO) { cases += lv.length; if (lv.includes(t)) return { ok: false, cases, fault: t }; }
    return { ok: true, cases };
  }),
  'halting.d8.crab': P('of the pieces the Crab played, his liking matches their truth every time; the napkin, checked to 2000, has no known truth value', () => {
    let cases = 0; for (const p of PLAYED) { cases += 1; if (LIKES[p.word] !== truthOf(p).value) return { ok: false, cases, fault: p.id }; }
    return NAPKIN.failures.length === 0 && truthOf(PIECES.find((p) => p.id === 'napkin')).value === null ? { ok: true, cases: cases + NAPKIN.checked } : { ok: false, cases, fault: 'napkin' };
  }),
});
