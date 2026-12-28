/**
 * Episode 15, deep dive 5: "Ants below, soup above" (plan s5.dv16; docs/rebuild/geb-study/coverage/s5.json). It branches
 * from the versions scene and goes down through the levels Chapter XVII sets out: ants that only follow scent and the trail
 * that forms above them (js/core/geb/minds-cinema.js colony); neurons that fire by a threshold and the informal level
 * floating above; a number problem sealed in its maze against an everyday chain that runs off across the world; a tree whose
 * roots are the unreadable substrate, beside a multiplication open at every step; letters in a bowl that spell a word only
 * with organised input; the microscopic and reductionist versions, with an error that grows; and the receding trophies of AI.
 * Every number is computed (js/core/geb/church-cinema.js, minds-cinema.js). Built with ep15-kit.js.
 */
import { solidity } from '../../core/cinema/bodies.js';
import { colony, shortShare, firing, NEURONS } from '../../core/geb/minds-cinema.js';
import { multiplySteps, soup, divergence, WORLD, reach } from '../../core/geb/church-cinema.js';
import { makeDive, FRONT, fade, lerp, ease, vlerp, textProp, part, P, L } from './ep15-kit.js';
import { rod, down, floated, phoned } from './ep15-stand-j.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a thread arcs between two links';
const SMOOTH_ROOT = 'branches and roots grow in curves';

const S = solidity;
const X = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const DARK = '#2c2824';
const shade = (hex, k) => `#${[1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')}`;

// ---- computed -----------------------------------------------------------------------------------------------------------
const TPS = 12; const RUN = colony({ seed: 1, ticks: 360 });
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1).map((seed) => { const r = colony({ seed, ticks: 300 }); return { seed, late: shortShare(r, 240, 300) }; });
const SETTLED_SHORT = SEEDS.filter((s) => s.late >= 0.95).length; const SETTLED_LONG = SEEDS.filter((s) => s.late <= 0.05).length;
const FIRE = firing({ kick: 4, steps: 9 });
const MUL = multiplySteps(2381, 47059);
const WORD = 'MEANING'; const BOWLS = Array.from({ length: 20 }, (_, i) => ({ free: soup(WORD, { seed: i + 1 }), led: soup(WORD, { seed: i + 1, guided: true }) }));
const GAPS = divergence(0.3, 1e-6, 20);

// ---- scene 1: the anthill ------------------------------------------------------------------------------------------------
const NEST = [-2.9, -1.35, 0]; const FOOD = [3.1, -1.35, 0];
const branchAt = (br, u) => (br === 'S' ? [lerp(NEST[0], FOOD[0], u), NEST[1] + 0.35 * Math.sin(Math.PI * u), 0.15] : [lerp(NEST[0], FOOD[0], u), NEST[1] + 3.0 * Math.sin(Math.PI * u), -0.15]);
const LEN = { S: 5, L: 10, B: 3 };
const PATH = (br) => Array.from({ length: 24 }, (_, i) => branchAt(br, i / 23));
const tickAt = (local) => Math.min(RUN.frames.length - 2, Math.max(0, (local - 2.6) * TPS));
const scentHex = (v) => shade('#7fe0cf', 0.25 + 0.75 * Math.min(1, v / 40));
const anthill = {
  id: 'anthill', dur: 28, title: 'Ants below',
  beats: [
    { at: 0.4, say: 'The thesis: thinking is high-level talk about a system of simple low rules.' },
    { at: 5.8, say: 'Each ant follows a local rule: take the branch that smells stronger.' },
    { at: 11.2, say: 'Above them, a pattern: nearly every trip now takes one branch.' },
    { at: 16.6, say: 'Above that, behaviour: the colony finds the nearer food. No ant knows.' },
    { at: 22.0, say: 'A brain is formal too, but far from a clean mathematical system.' },
  ],
  camera: [{ at: 3, ...FRONT(10.6, 1.0, 0, 10.2, [0, 0.3, 0]) }, { at: 28, ...FRONT(10.2, 1.6, 0.6, 10.2, [0, 0.3, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.4, this.dur + 0.4); const t = tickAt(local); const k = Math.floor(t); const u = t - k;
    const a = RUN.frames[k]; const b = RUN.frames[k + 1];
    const ants = a.ants.map((x, i) => { const y = b.ants[i]; const p = branchAt(x.br, x.node / LEN[x.br]); return y && y.br === x.br ? vlerp(p, branchAt(y.br, y.node / LEN[y.br]), u) : p; });
    const sum = (br) => a.scent[br].reduce((q, v) => q + v, 0) / LEN[br];
    return [
      { id: 'mound', kind: 'cloud', material: 'sand', grains: 1600, glow: 0.8, at: (j, g) => { const r = 1.3 * Math.sqrt(g(1)); const an = g(2) * Math.PI; return X(NEST, r * Math.cos(an) * 1.1, r * Math.sin(an) * 0.8 * (g(3) < 0.75 ? 1 : 0.2) - 0.05, (g(4) - 0.5) * 1.2); } },
      { id: 'sugar', kind: 'cloud', material: 'salt', grains: 600, glow: 1.2, at: (j, g) => { const r = 0.6 * Math.sqrt(g(1)); const an = g(2) * Math.PI; return X(FOOD, r * Math.cos(an), r * Math.sin(an) * 0.7, (g(3) - 0.5) * 0.6); } },
      { id: 'short', kind: 'band', material: 'thread', channel: 1, solid: s, path: PATH('S'), width: 0.14, twist: 0, closed: false, tint: scentHex(sum('S')), grains: 300 },
      { id: 'long', kind: 'band', material: 'thread', channel: 1, solid: s, path: PATH('L'), width: 0.14, twist: 0, closed: false, tint: scentHex(sum('L')), grains: 400 },
      // both branches are laid on thin posts down to the floor, where the ants walk them
      ...['S', 'L'].flatMap((br) => [0.3, 0.7].map((u, q) => down(`anthill-${br === 'S' ? 'short' : 'long'}-post${q}`, branchAt(br, u), { channel: 1, solid: s }))),
      { id: 'ants', kind: 'spheres', material: 'stone', channel: 2, solid: s * fade(local, 2.6, 3.4), radius: 0.085, points: ants.length ? ants : [NEST], tint: '#5a3a26', grains: 0 },
    ];
  },
  labels(local) {
    const t = Math.floor(tickAt(local)); const share = shortShare(RUN, Math.max(0, t - 60), Math.max(1, t));
    return [
      L('ant', 'an ant: take the branch that smells stronger', [NEST[0], NEST[1] + 1.55, 0.4], { tone: 'sand', size: 'xs', alpha: fade(local, 6.0, 6.6, this.dur - 0.8, this.dur) }),
      L('trail', `a trail: ${Math.round(share * 100)}% of recent trips take the short branch`, [0, NEST[1] - 0.55, 0.4], { tone: 'thread', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('colony', 'the colony: the near food found', [FOOD[0], FOOD[1] + 1.0, 0.4], { tone: 'gold', size: 'xs', alpha: fade(local, 16.8, 17.4, this.dur - 0.8, this.dur) }),
      L('seeds', `${SETTLED_SHORT} of 20 colonies settle on the short branch; ${SETTLED_LONG} lock onto the long one`, [0, 2.4, 0], { tone: 'light', size: 'xs', alpha: fade(local, 19.0, 19.6, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 2: two levels ----------------------------------------------------------------------------------------------------
const PANE = (i) => [-1.3, -1.25 + i * 1.45, 0];
const ULAM = ['notions', 'symbols', 'classes of symbols', 'classes of classes'];
const ringAt = (g, i) => X(PANE(0), (g ? 1.2 : -1.2) + 0.55 * Math.cos((i / 8) * 2 * Math.PI), 0.18, 0.55 * Math.sin((i / 8) * 2 * Math.PI));
const stepAt = (local) => Math.max(0, Math.min(FIRE.length - 1, Math.floor((local - 3.0) / 1.1)));
const levels = {
  id: 'levels', dur: 22, title: 'Rigid below, fluid above',
  beats: [
    { at: 0.4, say: 'Ulam wished for a ladder: notions, symbols, classes of symbols, classes of classes.' },
    { at: 5.8, say: 'He guessed a recursive trick: patterns wandering, steered by memories of patterns.' },
    { at: 11.2, say: 'Two levels: rigid below, fluid above. Gödel\'s argument grips the bottom.' },
    { at: 16.6, say: 'The upper level is no hiding place: it must rest on the lower.' },
  ],
  camera: [{ at: 3, pos: [0.4, 3.4, 9.8], look: [0.4, 0.2, 0], span: 10 }, { at: 22, pos: [1.4, 2.6, 9.6], look: [0.4, 0.3, 0], span: 10 }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const st = FIRE[stepAt(local)];
    const on = (g) => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => st[g ? 'B' : 'A'][i]); const off = (g) => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !st[g ? 'B' : 'A'][i]);
    const top = ['puns', 'chess blunders', 'forgotten names'];
    return [
      ...[0, 1, 2].map((i) => ({ id: `pane${i}`, kind: 'slab', material: 'glass', channel: 1, solid: s * 0.7, pos: PANE(i), size: [4.6, 0.08, 2.2], grains: 300 })),
      // the three panes stand one above another on thin corner posts; the gear turns on a thin post on the bottom pane
      ...[0, 1, 2].flatMap((i) => [[-2.2, -1.0], [2.2, -1.0], [-2.2, 1.0], [2.2, 1.0]].map(([dx, dz], k) => rod(`levels-pane${i}-post${k}`,
        X(PANE(i), dx, -0.04, dz), i ? X(PANE(i - 1), dx, 0.04, dz) : [PANE(0)[0] + dx, -1.9, dz], { channel: 1, solid: s * 0.7 }))),
      rod('gear-post', X(PANE(0), 0, 0.5, -0.8), X(PANE(0), 0, 0.04, -0.8), { channel: 2, solid: s }),
      { id: 'gear', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: X(PANE(0), 0, 0.5, -0.8), radius: 0.4, teeth: 10, angle: stepAt(local) * 0.628, thick: 0.12, grains: 200 },
      { id: 'fired', kind: 'spheres', material: 'gold', channel: 2, solid: s * (on(0).length + on(1).length ? 1 : 0), radius: 0.11, points: [...on(0).map((i) => ringAt(0, i)), ...on(1).map((i) => ringAt(1, i))].concat([]), grains: 0 },
      { id: 'quiet', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.1, points: [...off(0).map((i) => ringAt(0, i)), ...off(1).map((i) => ringAt(1, i)), X(PANE(0), 0, -9, 0)], grains: 200 },
      ...['dog', 'broom', 'bulb'].map((w, i) => textProp(`sym${i}`, w, X(PANE(1), -1.4 + i * 1.4, 0.3, 0), { height: 0.3, font: 'serif', material: 'chalk', channel: 3, solid: s })),
      ...top.map((w, i) => textProp(`top${i}`, w, X(PANE(2), -1.75 + i * 1.75, 0.3, 0.3 - 0.3 * i), { height: 0.22, font: 'serif', material: 'gold', channel: 3, solid: s })),
      ...ULAM.map((w, i) => textProp(`ulam${i}`, w, [3.3, -1.0 + i * 0.95, 0.3], { height: 0.28, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 0.6 + i * 1.0, 1.4 + i * 1.0) })),
      ...[0, 1, 2].map((i) => floated({ id: `rung${i}`, kind: 'bar', material: 'root', channel: 1, solid: s, a: [2.2, -0.6 + i * 0.95, 0.2], b: [4.4, -0.6 + i * 0.95, 0.2], thick: 0.03, grains: 50 }, 'Ulam\'s wished-for ladder of levels, drawn: its rungs part the words they order')),
    ];
  },
  labels(local) {
    const st = FIRE[stepAt(local)]; const n = st.A.reduce((q, v) => q + v, 0) + st.B.reduce((q, v) => q + v, 0);
    return [
      L('fire', `step ${stepAt(local)}: ${n} of 16 neurons fire, each by threshold ${NEURONS.THRESHOLD}`, X(PANE(0), 0, -0.55, 1.2), { tone: 'gold', size: 'xs', alpha: fade(local, 3.2, 3.8, this.dur - 0.8, this.dur) }),
      L('formal', 'formal, hidden: Gödel applies here', X(PANE(0), -2.6, 0.2, 1.0), { tone: 'ember', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
      L('informal', 'informal, overt', (X(PANE(2), -2.6, 0.3, 1.0)).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: fade(local, 11.4, 12.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 3: a sealed maze, an open chain ----------------------------------------------------------------------------------
const MAZE = [-2.7, 0.4, 0];
const CHAIN = { 'light bulb': [0.6, 1.6, 0], 'garbage bag': [2.2, 0.8, 0], pills: [3.3, -0.3, 0], broom: [2.2, -1.4, 0], dog: [4.6, -1.3, 0] };
const chain = {
  id: 'chain', dur: 18, title: 'A maze, and the world',
  beats: [
    { at: 0.4, say: 'A number problem is sealed in: a hard-edged maze with clear rules.' },
    { at: 5.6, say: 'Change a bulb, move a bag, spill pills, sweep so the dog stays safe.' },
    { at: 11.0, say: 'A real-world problem is never sealed off. No calculator has a dog button.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0.6, 10.4, [0.6, 0.2, 0]) }, { at: 18, ...FRONT(10.0, 1.1, 1.0, 10.4, [0.6, 0.2, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const xs = [-1.2, -0.6, 0, 0.6, 1.2].map((x) => MAZE[0] + x); const ys = [-1.2, -0.6, 0, 0.6, 1.2].map((y) => MAZE[1] + y);
    const order = ['light bulb', 'garbage bag', 'pills', 'broom', 'dog'];
    const shown = Math.max(0, Math.min(order.length, Math.floor((local - 5.4) / 1.0) + 1));
    return [
      { id: 'maze', kind: 'grid', material: 'brass', channel: 1, solid: s, xs, ys, z: 0, thick: 0.04, grains: 500 },
      ...[xs[0], xs[4]].map((x, q) => down(`chain-maze-leg${q}`, [x, ys[0], 0], { channel: 1, solid: s })),
      ...['7', 'prime', 'two factors'].map((w, i) => textProp(`n${i}`, w, X(MAZE, -0.9 + i * 0.9, 0.9 - i * 0.9, 0.1), { height: 0.24, font: 'serif', material: 'gold', channel: 3, solid: s })),
      ...order.map((w, i) => textProp(`c${i}`, w, CHAIN[w], { height: 0.3, font: 'serif', material: 'chalk', channel: 3, solid: s * (i < shown ? fade(local, 5.4 + i, 6.0 + i) : 0) })),
      ...WORLD.links.filter(([a]) => CHAIN[a]).map(([a, b], i) => floated({ id: `link${i}`, kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, solid: s * (order.indexOf(b) < shown ? fade(local, 5.4 + order.indexOf(b), 6.0 + order.indexOf(b)) : 0), paths: [[X(CHAIN[a], 0, -0.2, 0), X(vlerp(CHAIN[a], CHAIN[b], 0.5), 0.2, 0, 0.2), X(CHAIN[b], 0, 0.2, 0)]], thick: 0.025, grains: 80 }, 'a drawn chain: threads link the words of the everyday chain, which hang as words')),
    ];
  },
  labels(local) {
    const r = reach('light bulb'); const n = reach(7);
    return [
      L('m', `from 7: ${n.things.length} things, ${n.domains.length} domain`, [MAZE[0], MAZE[1] - 1.7, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 2.8, 3.4, this.dur - 0.8, this.dur) }),
      L('w', `from a light bulb: ${r.things.length} things across ${r.domains.length} domains (a toy map)`, [2.6, -2.1, 0], { tone: 'light', size: 'xs', alpha: fade(local, 10.6, 11.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 4: roots and a multiplication ------------------------------------------------------------------------------------
const TREE = [-2.3, -0.55, 0];
const ROOTS = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI * (0.12 + 0.76 * (i / 8)); const r1 = 1.0 + 0.5 * ((i * 7) % 3); return [X(TREE, 0, -0.06, 0), X(TREE, 0.5 * Math.cos(a), 0.5 * Math.sin(a) - 0.1, 0.2 * Math.sin(i)), X(TREE, r1 * Math.cos(a), r1 * Math.sin(a) * 0.9 - 0.2, 0.3 * Math.cos(i)), X(TREE, (r1 + 0.5) * Math.cos(a + 0.2), (r1 + 0.4) * Math.sin(a) * 0.9 - 0.3, 0)]; });
const BRANCHES = [[0.9, 0.6], [-0.8, 0.7], [0.5, 1.0], [-0.4, 1.1], [1.1, 0.2], [-1.0, 0.3]].map(([dx, dy], i) => [i ? X(TREE, 0, Math.max(1.56, 1.4 + i * 0.12), 0) : X(TREE, 0.21, 1.4, 0), /* the low branch leaves the trunk's side, the others start above its top */ X(TREE, dx * 0.6, 1.6 + dy * 0.6 + i * 0.1, 0.1), X(TREE, dx * 1.2, 1.8 + dy, 0.2 * Math.sin(i))]);
const AB = { x: 2.6, y: 0.9, w: 3.4 }; const DIGITS = String(MUL.total).split('').map(Number);
const stepNow = (local) => Math.max(0, Math.min(MUL.steps.length - 1, Math.floor((local - 10.8) / 0.25)));
const roots = {
  id: 'roots', dur: 26, title: 'Roots below ground',
  beats: [
    { at: 0.4, say: 'Thought is a tree: a sturdy trunk above, vital roots out of sight.' },
    { at: 5.6, say: 'The roots: triggering patterns of symbols, below conscious inspection.' },
    { at: 10.8, say: 'A multiplication is all above ground: every one of its steps open to view.' },
    { at: 16.0, say: 'Brain events need not mean anything: substrate, like a calculator\'s transistors.' },
    { at: 21.2, say: 'The author\'s guess: imagery and analogy need several unreadable layers.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, 10.4, [0, 0.2, 0]) }, { at: 26, ...FRONT(10.0, 0.2, 0.6, 10.4, [0, -0.1, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    return [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, solid: s * 0.8, pos: X(TREE, 1.6, -0.05, 0), size: [9.5, 0.08, 2.0], grains: 400 },
      { id: 'trunk', kind: 'bar', material: 'root', channel: 1, solid: s, a: TREE, b: X(TREE, 0, 1.5, 0), thick: 0.16, grains: 200 },
      { id: 'branches', kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 1, solid: s, paths: BRANCHES, thick: 0.05, grains: 300 },
      { id: 'crown', kind: 'cloud', material: 'leaf', grains: 900, glow: 0.9, at: (j, g) => { const r = 1.25 * Math.cbrt(g(1)); const a = g(2) * 6.283; const z = g(3) * 2 - 1; const q = Math.sqrt(1 - z * z); return X(TREE, r * q * Math.cos(a) * 1.2, 2.35 + r * z * 0.6, r * q * Math.sin(a) * 0.6); } },
      ...ROOTS.map((p, i) => ({ id: `root${i}`, kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 2, solid: s, paths: [p], thick: 0.04, tint: shade('#9a7650', 0.7 + 0.9 * Math.max(0, Math.sin(local * 2.2 - i * 0.7))), grains: 70 })),
      ...[0, 1].map((i) => ({ id: `abr${i}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [AB.x - AB.w / 2, AB.y + 0.6 - i * 2.1, 0], b: [AB.x + AB.w / 2, AB.y + 0.6 - i * 2.1, 0], thick: 0.05, grains: 80 })),
      ...DIGITS.map((d, w) => ({ id: `wire${w}`, kind: 'bar', material: 'brass', channel: 2, solid: s, a: [AB.x - AB.w / 2 + 0.2 + w * (AB.w - 0.4) / (DIGITS.length - 1), AB.y + 0.55, 0], b: [AB.x - AB.w / 2 + 0.2 + w * (AB.w - 0.4) / (DIGITS.length - 1), AB.y - 1.45, 0], thick: 0.012, grains: 30 })),
      { id: 'beads', kind: 'spheres', material: 'glass', channel: 3, solid: s, radius: 0.1, points: DIGITS.flatMap((d, w) => Array.from({ length: d }, (_, q) => [AB.x - AB.w / 2 + 0.2 + w * (AB.w - 0.4) / (DIGITS.length - 1), AB.y + 0.45 - q * 0.21, 0])), grains: 400 },
    ];
  },
  labels(local) {
    const k = stepNow(local);
    return [
      L('step', `step ${k + 1} of ${MUL.steps.length}: ${MUL.steps[k].text}`, [AB.x, AB.y + 1.05, 0.3], { tone: 'gold', size: 'xs', alpha: fade(local, 10.8, 11.2, this.dur - 0.8, this.dur) }),
      L('sum', `2381 × 47059 = ${MUL.total.toLocaleString('en')}: the beads read it`, [AB.x, AB.y - 2.7, 0.3], { tone: 'light', size: 'xs', alpha: fade(local, 15.8, 16.4, this.dur - 0.8, this.dur) }),
      L('roots', `${ROOTS.length} roots, none with a name in the world`, X(TREE, 1.4, -0.35, 0.6), { tone: 'sand', size: 'xs', alpha: fade(local, 5.8, 6.4, this.dur - 0.8, this.dur) }),
      L('later', 'later learned layered systems: outside the book', X(TREE, 1.4, -0.8, 0.6), { tone: 'dim', size: 'xs', alpha: fade(local, 21.4, 22.0, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 5: alphabet soup ------------------------------------------------------------------------------------------------
const BOWL = [0, -0.7, 0];
const LETTER_TINT = '#f2d78f';
const soupScene = {
  id: 'soup', dur: 22, title: 'Alphabet soup',
  beats: [
    { at: 0.4, say: 'Alphabet soup holds letters, yet no sentence need appear in it.' },
    { at: 5.6, say: 'Same swaps of neighbours, no guidance: the word forms in none of twenty bowls.' },
    { at: 11.0, say: 'Guided by organised input, the same swaps spell it in all twenty.' },
    { at: 16.4, say: 'Meaning is optional over neurons: substrate without meaning, never meaning without substrate.' },
  ],
  camera: [{ at: 3, pos: [0, 3.6, 9.4], look: [0, -0.3, 0], span: 9 }, { at: 22, pos: [0.8, 2.8, 9.6], look: [0, 0.1, 0], span: 9 }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const led = ease((local - 11.2) / 2.4);
    const letters = [...WORD].map((c, i) => {
      const a = local * 0.45 + i * 0.9 + Math.sin(i * 3.1); const r = 0.7 + 0.25 * ((i * 5) % 3);
      const swirl = X(BOWL, r * Math.cos(a), 0.12, r * Math.sin(a));
      const line = [-1.5 + i * 0.5, BOWL[1] + 1.55, 0.6];
      return textProp(`l${i}`, c, vlerp(swirl, line, led), { height: 0.42, material: 'wax', channel: 3, solid: s, tint: LETTER_TINT, rot: [-0.9 * (1 - led), 0, 0] });
    });
    const ladle = vlerp(X(BOWL, 2.9, 1.6, 0.2), X(BOWL, 1.2, 0.4, 0.2), fade(local, 10.6, 11.6, 14.4, 15.6));
    return [
      { id: 'bowl', kind: 'bowl', material: 'brass', channel: 1, solid: s, pos: X(BOWL, 0, 0.2, 0), radius: 2.0, depth: 0.7, grains: 700 },
      ...[-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].map((a, q) => down(`soup-bowl-leg${q}`, X(BOWL, 1.2 * Math.cos(a), 0.2 - 0.7 * (1 - 0.36), 1.2 * Math.sin(a)), { channel: 1, solid: s })),
      { id: 'broth', kind: 'water', material: 'water', channel: 1, solid: s, pos: BOWL, radius: 1.75, grains: 500 },
      floated({ id: 'handle', kind: 'bar', material: 'brass', channel: 2, solid: s * fade(local, 10.4, 11.0, 15.2, 16.0), a: ladle, b: X(ladle, 1.6, 1.2, 0), thick: 0.05, grains: 80 }, 'the ladle of organised input, dipped in and lifted out by a cook who stands outside the frame'),
      floated({ id: 'scoop', kind: 'bowl', material: 'brass', channel: 2, solid: s * fade(local, 10.4, 11.0, 15.2, 16.0), pos: ladle, radius: 0.32, depth: 0.16, grains: 60 }, 'the ladle of organised input, dipped in and lifted out by a cook who stands outside the frame'),
      ...letters,
    ];
  },
  labels(local) {
    const b = BOWLS[Math.max(0, Math.min(19, Math.floor((local - 5.6) / 0.27)))];
    return [
      L('free', `bowl ${Math.max(1, Math.min(20, Math.floor((local - 5.6) / 0.27) + 1))} of 20, unguided: ${b.free.row}`, [0, 2.0, 0], { tone: 'sand', size: 'xs', alpha: fade(local, 5.8, 6.2, 10.6, 11.0) }),
      L('tally', `unguided: ${BOWLS.filter((x) => x.free.reads).length} of 20 spell it · guided: ${BOWLS.filter((x) => x.led.reads).length} of 20`, [0, 2.0, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 13.6, 14.2, this.dur - 0.8, this.dur) }),
    ];
  },
};

// ---- scene 6: articles of faith ---------------------------------------------------------------------------------------------
const PLOT = { x0: -3.4, dx: 0.32, y0: -1.6, h: 2.4 };
const traj = (x0) => { const out = [x0]; for (let n = 0; n < 20; n += 1) out.push(4 * out[n] * (1 - out[n])); return out; };
const TA = traj(0.3); const TB = traj(0.3 + 1e-6);
const plotAt = (t, n) => [PLOT.x0 + n * PLOT.dx, PLOT.y0 + PLOT.h * t[n], 0];
const shownN = (local) => Math.max(1, Math.min(21, Math.floor((local - 10.8) * 2.2) + 1));
const faith = {
  id: 'faith', dur: 24, title: 'Articles of faith',
  beats: [
    { at: 0.4, say: 'Microscopic version: each cell computable to any accuracy, given its state.' },
    { at: 6.0, say: 'Faith like trusting digestion is chemistry, not magic assimilation.' },
    { at: 11.0, say: 'Accuracy matters: a millionth\'s error grows to the whole range in twenty steps.' },
    { at: 17.0, say: 'Reductionist\'s version follows: every brain process is computable. AI hopes to skim higher.' },
  ],
  camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 10.2, [0, 0.4, 0]) }, { at: 24, ...FRONT(10.0, 1.2, -0.6, 10.2, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4); const n = shownN(local);
    const A = Array.from({ length: n }, (_, i) => plotAt(TA, i)); const B = Array.from({ length: n }, (_, i) => plotAt(TB, i));
    return [
      { id: 'plate', kind: 'slab', material: 'chalk', channel: 1, solid: s, pos: [0, 2.35, -0.2], size: [8.6, 1.3, 0.1], tint: DARK, grains: 500 },
      textProp('micro', 'each cell: computable to any accuracy', [0, 2.6, -0.1], { height: 0.3, font: 'serif', material: 'chalk', channel: 3, solid: s }),
      textProp('reduce', 'so every brain process is computable', [0, 2.1, -0.1], { height: 0.3, font: 'serif', material: 'gold', channel: 3, solid: s * fade(local, 16.8, 17.6) }),
      { id: 'axis', kind: 'bar', material: 'iron', channel: 1, solid: s, a: [PLOT.x0 - 0.2, PLOT.y0, 0], b: [PLOT.x0 + 20 * PLOT.dx + 0.2, PLOT.y0, 0], thick: 0.02, grains: 120 },
      ...[-4.1, 4.1].map((x, q) => down(`faith-plate-post${q}`, [x, 2.35 - 0.65, -0.2], { channel: 1, solid: s })),
      ...[PLOT.x0 - 0.2, PLOT.x0 + 20 * PLOT.dx + 0.2].map((x, q) => down(`faith-axis-leg${q}`, [x, PLOT.y0, 0], { channel: 1, solid: s })),
      floated({ id: 'pathA', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.09, points: A, grains: 300 }, 'a plot: each bead is one step of a run, its height the value'),
      floated({ id: 'pathB', kind: 'spheres', material: 'gold', channel: 2, solid: s, radius: 0.07, points: B, grains: 0 }, 'a plot: each bead is one step of a run, its height the value'),
    ];
  },
  labels(local) {
    const n = shownN(local) - 1;
    return [L('gap', `step ${n}: the two runs differ by ${GAPS[n] < 0.001 ? GAPS[n].toExponential(1) : GAPS[n].toFixed(3)}`, [0, 1.25, 0.3], { tone: GAPS[n] > 0.1 ? 'ember' : 'light', size: 'xs', alpha: fade(local, 11.0, 11.4, this.dur - 0.8, this.dur) })];
  },
};

// ---- scene 7: trophies -------------------------------------------------------------------------------------------------------
const CUPS = [['checkers', 'world class'], ['integration', 'beats most people'], ['chess', 'beats good amateurs']];
const cupAt = (i) => [-2.6 + i * 2.6, -0.3, 0];
const trophies = {
  id: 'trophies', dur: 18, title: 'Receding trophies',
  beats: [
    { at: 0.4, say: 'Checkers, symbolic integration, chess: each was once a test of intelligence.' },
    { at: 6.0, say: 'Each, once mechanised, seemed to show what intelligence is not.' },
    { at: 11.0, say: 'Still on the shelf: learning, creativity, emotion, beauty, a self.' },
  ],
  camera: [{ at: 3, ...FRONT(10.2, 0.9, 0, 9.4, [0, 0.4, 0]) }, { at: 18, ...FRONT(9.8, 1.2, 0.5, 9.4, [0, 0.4, 0]) }],
  shots: [{ at: 0.4, k: 0, dur: 2.6 }],
  stage(local) {
    const s = S(local, 2.6, this.dur + 0.4);
    return [
      { id: 'shelf', kind: 'bar', material: 'root', channel: 1, solid: s, a: [-4.2, -1.46, 0], b: [4.2, -1.46, 0], thick: 0.09, grains: 200 },
      ...[-4.0, 4.0].map((x, q) => down(`shelf-leg${q}`, [x, -1.55, 0], { channel: 1, solid: s })),
      ...CUPS.flatMap((_, i) => {
        const c = cupAt(i); const grey = local > 6.2 + i * 1.3 ? '#8a8378' : null; const tint = grey ? { tint: grey } : {};
        return [
          { id: `base${i}`, kind: 'disc', material: 'gold', channel: 2, solid: s, pos: X(c, 0, -1.0, 0), radius: 0.45, thick: 0.14, rot: [Math.PI / 2, 0, 0], grains: 120, ...tint },
          { id: `stem${i}`, kind: 'bar', material: 'gold', channel: 2, solid: s, a: X(c, 0, -0.93, 0), b: X(c, 0, 0.1, 0), thick: 0.07, grains: 80, ...tint },
          { id: `cup${i}`, kind: 'bowl', material: 'gold', channel: 2, solid: s, pos: X(c, 0, 0.75, 0), radius: 0.65, depth: 0.65, grains: 200, ...tint },
        ];
      }),
      textProp('left', 'learning · creativity · emotion · beauty · a self', [0, 1.9, 0], { height: 0.3, font: 'serif', material: 'chalk', channel: 3, solid: s * fade(local, 10.8, 11.6) }),
    ];
  },
  labels(local) {
    return CUPS.map(([n, w], i) => L(`c${i}`, `${n}: ${w}`, X(cupAt(i), 0, i === 1 ? -1.82 : -1.35, 0.4), { tone: local > 6.2 + i * 1.3 ? 'dim' : 'gold', size: 'xs', alpha: fade(local, 2.8, 3.4, this.dur - 0.8, this.dur) }));
  },
};

// ---- rigor --------------------------------------------------------------------------------------------------------------------
const recompute = (prev) => {
  const { N, THRESHOLD, FAN } = NEURONS; const sumA = prev.A.reduce((q, v) => q + v, 0); const sumB = prev.B.reduce((q, v) => q + v, 0);
  const inB = new Array(N).fill(0); prev.A.forEach((v, j) => { if (v) for (let q = 0; q < FAN; q += 1) inB[(j * FAN + q) % N] += 1; });
  return { A: prev.A.map((v) => (sumA - v >= THRESHOLD ? 1 : 0)), B: prev.B.map((v, i) => (sumB - v + inB[i] >= THRESHOLD ? 1 : 0)) };
};
const PROOFS = {
  'halting.d5.trail': P('in each of twenty colonies one branch comes to carry nearly every trip (95% or more), though no ant\'s rule reads a branch\'s length; most settle on the short one', () => {
    let cases = 0;
    for (const s of SEEDS) { cases += 1; if (!(s.late >= 0.95 || s.late <= 0.05)) return { ok: false, cases, fault: `seed ${s.seed}: ${s.late}` }; }
    return SETTLED_SHORT + SETTLED_LONG === 20 && SETTLED_SHORT > SETTLED_LONG ? { ok: true, cases } : { ok: false, cases, fault: 'the tally' };
  }),
  'halting.d5.threshold': P('every neuron at every step fires exactly when its inputs at the step before reach the threshold: checked for every kick from 0 to 8 over 9 steps', () => {
    let cases = 0;
    for (let kick = 0; kick <= 8; kick += 1) {
      const run = firing({ kick, steps: 9 });
      for (let t = 1; t < run.length; t += 1) { cases += 1; const want = recompute(run[t - 1]); if (want.A.join() !== run[t].A.join() || want.B.join() !== run[t].B.join()) return { ok: false, cases, fault: `kick ${kick} step ${t}` }; }
    }
    return { ok: true, cases };
  }),
  'halting.d5.steps': P('long multiplication shows every step: for 25 pairs, one named step per pair of digits, and the named steps add up to the product', () => {
    let cases = 0;
    for (let i = 1; i <= 25; i += 1) {
      const a = 1000 + ((i * 7919) % 9000); const b = 10000 + ((i * 104729) % 90000); const r = multiplySteps(a, b); cases += 1;
      if (r.steps.length !== 20 || r.total !== a * b) return { ok: false, cases, fault: `${a} × ${b}` };
    }
    return MUL.total === 2381 * 47059 ? { ok: true, cases } : { ok: false, cases, fault: 'the film\'s sum' };
  }),
  'halting.d5.soup': P('the same local rule (swap two neighbours) spells the word in none of twenty bowls unguided and in all twenty when organised input steers it', () => {
    const free = BOWLS.filter((b) => b.free.reads).length; const led = BOWLS.filter((b) => b.led.reads).length;
    return free === 0 && led === 20 ? { ok: true, cases: 40 } : { ok: false, cases: 40, fault: `${free} and ${led}` };
  }),
  'halting.d5.reach': P('in the toy map every thing about numbers reaches only numbers, and every everyday thing reaches three domains or more', () => {
    const nodes = Object.keys(WORLD.nodes); let cases = 0;
    for (const t of nodes) { cases += 1; const r = reach(t); const num = WORLD.nodes[t] === 'numbers'; if (num ? r.domains.length !== 1 : r.domains.length < 3) return { ok: false, cases, fault: t }; }
    return { ok: true, cases };
  }, { cases: 8, domain: 'every thing in the toy map' }),
  'halting.d5.chaos': P('two runs of x -> 4x(1 - x) a millionth apart stay within a thousandth for ten steps, then differ by more than half the range by step twenty', () => {
    const ok = GAPS.slice(0, 10).every((g) => g < 1e-3) && GAPS[20] > 0.5;
    return ok ? { ok: true, cases: GAPS.length } : { ok: false, cases: GAPS.length, fault: 'the gaps' };
  }),
};

const CAST = [
  part('the trail above the ants', 'ribbon', 'thread', 'anthill', 'a pattern above the ants: one branch carries nearly every trip', 'a ribbon of scent that brightens where the trips run', 'halting.d5.trail',
    'a ribbon is laid down whole; the trail is only scent, rebuilt drop by drop and fading'),
  part('neurons firing by rule', 'clockwork', 'brass', 'levels', 'each neuron fires exactly when its inputs reach the threshold', 'a gear that advances one tooth per step, always by the same rule', 'halting.d5.threshold',
    'a gear has no inputs to weigh; a neuron sums many before it fires'),
  part('arithmetic above ground', 'abacus', 'glass', 'roots', 'every step of a multiplication can be named and checked', 'beads that show the product for anyone to read', 'halting.d5.steps',
    'beads show only the answer; the named steps are the labels beside them'),
  part('letters in the soup', 'whirlpool', 'water', 'soup', 'a local rule stirs symbols; meaning appears only with organised input', 'a bowl that swirls its letters round and round', 'halting.d5.soup',
    'neurons carry no letters: the soup understates the organisation meaning needs'),
];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = {
  anthill: [[0, [-0.3, -0.2, 0], 8.4]],
  levels: [[0, [0.5, 0.2, 0], 8.8]],
  chain: [[0, [0.6, 0.2, 0], 9.4]],
  roots: [[0, [-0.2, 0.3, 0], 9.4]],
  soup: [[0, [0.8, -0.2, 0], 7.4]],
  faith: [[0, [0, 0.4, 0], 9.0]],
  trophies: [[0, [0, 0.2, 0], 8.4]],
};

const DIVE = makeDive({
  id: 'ep15d5', title: 'Ants below, soup above',
  scenes: phoned([anthill, levels, chain, roots, soupScene, faith, trophies], FRAMES),
  credit: { text: 'Church–Turing thesis; Ant colony optimization algorithms, Wikipedia, CC BY-SA 4.0', href: 'https://en.wikipedia.org/wiki/Ant_colony_optimization_algorithms', note: 'A deep dive of episode 15. Captions are original; every trail, firing, sum, bowl and gap is computed (js/core/geb/church-cinema.js, minds-cinema.js).' },
  cast: CAST, proofs: PROOFS,
});
export const { PLAY, INDEX, CREDIT, makeEpisode } = DIVE;
const { CAST: CAST_OUT, PROOFS: PROOFS_OUT } = DIVE;
export { CAST_OUT as CAST, PROOFS_OUT as PROOFS };
