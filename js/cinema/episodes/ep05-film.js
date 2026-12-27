/**
 * Episode 5 of the GEB cinema, "Recursion": the screenplay (ep05-play.js) and its formations (ep05-forms.js) made into a
 * pure function of time by js/cinema/film.js, with labels and the solid bodies of each moment: glass dolls and a stone
 * pebble (spheres), the glass mirror (slab), stone rooms (discs) and brass corridors (tubes) in one channel, the gold bead
 * that reads the string (spheres) in its own, brass bowls on a spring (bowls, tubes) in the third; the thread (tubes); the
 * FIBO call tree (glass and stone spheres, brass tubes); Diagram G's fern (leaf tubes). The bead's moves, the depth and the
 * stack are the walk of network B (ep05-rigor.js). The hold lets the learner walk a string (holdFrame).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(state, prev, mix, time), index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { rtn } from '../../core/geb/index.js';
import { drift } from '../camera.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep05-play.js';
import { createForms, DOLLS, PEBBLE, LEVELS, roomPos, corridors, TRACE, WALK, STACKS, beadSpot, THREAD_PATH, BOWLS, springPath, MIRROR, BRACKET_X, TREE_LAYOUT, CUT_LAYOUT, STEPS, FIBO_TREE, FIBO_ROW, DIAGRAM_G, QX, QY, FMX, FMY } from './ep05-forms.js';
import { GRAMMAR, INPUT, bowlHeight, fiboForward, G, FM, Q, decode, movesFrom, won, ROOT, playKeys, MODULATE, RESOLVE, PSEUDO } from './ep05-rigor.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const smooth = (u) => u * u * (3 - 2 * u);
/** When the reading starts and how long each move takes, per scene. */
export const PACE = Object.freeze({ network: [Infinity, 1], descend: [3.0, 1.1], stack: [3.4, 1.15], thread: [3.6, 0.7] });
/** The move the reader has reached at local time (-1 before it starts). */
export const moveAt = (scene, local) => { const [t0, dt] = PACE[scene] ?? [Infinity, 1]; return local < t0 ? -1 : Math.min(WALK.length - 1, Math.floor((local - t0) / dt)); };
// the phone frames the whole network and the bowls the walk moves
const HOLD_CAMERA = Object.freeze({ pos: [1.2, 0.8, 12.4], look: [1.1, 0.4, 0], fov: 42, span: 13.5, phone: Object.freeze({ look: [0.9, 0.6, 0], span: 11.6 }) });

/** The key changes of deep dive 2, per scene: when each move happens and where the piece starts. */
export const KEY_SCENES = Object.freeze({ modulate: { start: [], ops: MODULATE, at: [4.0, 9.0] }, return: { start: MODULATE, ops: RESOLVE, at: [3.0, 8.0] }, pseudo: { start: [], ops: PSEUDO, at: [2.5, 6.0, 10.5] } });
/** The stack of keys at local time, and its depth eased. */
export function keyStateAt(id, local) {
  const k = KEY_SCENES[id]; const before = playKeys(k.start).at(-1)?.stack ?? ['G'];
  const done = k.at.filter((t) => t <= local).length; const seq = playKeys([...k.start, ...k.ops.slice(0, done)]);
  const stack = seq.at(-1)?.stack ?? before; const prevLen = done ? (playKeys([...k.start, ...k.ops.slice(0, done - 1)]).at(-1)?.stack ?? ['G']).length : stack.length;
  const u = done ? Math.min(1, (local - k.at[done - 1]) / 0.5) : 1; const e = u * u * (3 - 2 * u);
  return { stack, depth: prevLen + (stack.length - prevLen) * e };
}
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
  const reads = (k) => WALK.slice(0, k + 1).filter((e) => e.type === 'read').length;

  function beadAt(id, local) {
    const [t0, dt] = PACE[id] ?? [Infinity, 1]; if (local < t0) return beadSpot(0);
    const k = Math.min(WALK.length - 1, Math.floor((local - t0) / dt)); const u = smooth(Math.min(1, ((local - t0) / dt - k) / 0.6));
    const a = beadSpot(k - 1 < 0 ? 0 : k - 1); const b = beadSpot(k);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.35 * Math.sin(Math.PI * u) * (a[1] === b[1] ? 1 : 0.3), a[2] + (b[2] - a[2]) * u];
  }
  /** The stack's depth, eased, at local time of the stack scene (the bowls and the spring follow it). */
  function depthAt(local) {
    const [t0, dt] = PACE.stack; const e = moveAt('stack', local); if (e < 0) return 0;
    const prev = e ? STACKS[e - 1].length : 0; const u = smooth(Math.min(1, (local - (t0 + e * dt)) / 0.5));
    return prev + (STACKS[e].length - prev) * u;
  }

  function networkLabels(L, scene, local, end) {
    const al = scene.id === 'network' ? end(3.6, 4.4) : end(0, 0.6);
    for (const c of corridors(1)) L(`c${c.from}${c.to}`, c.label, [c.path[6][0], c.path[6][1] + (c.from === 3 ? -0.3 : 0.3), 0], { tone: c.label === 'B' ? 'gold' : 'light', size: 'md', alpha: al, lang: 'zxx' });
    if (scene.id === 'network') L('callB', 'B: walk the whole network', [corridors(1)[1].path[6][0], LEVELS[0].y + 1.85, 0], { tone: 'gold', alpha: fade(local, 5.8, 6.6, 15.0, 15.6) });
    if (scene.id !== 'network' || local > 17.6) for (const d of [2, 3]) L(`copy${d}`, `copy ${d}`, [roomPos(d, 0)[0] - 0.9 * LEVELS[d - 1].s - 0.5, LEVELS[d - 1].y, 0], { tone: 'dim', size: 'xs', alpha: scene.id === 'network' ? end(17.8, 18.6) : al });
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = current(scene, local)?.key;
    if (scene.id === 'pebble') L('base', 'the pebble: the base case', [PEBBLE.c[0], PEBBLE.c[1] - 0.55, 0], { tone: 'gold', alpha: end(3.0, 3.8) });
    if (scene.id === 'tunnel') L('nofloor', 'no last frame', [0, MIRROR.pos[1] - 1.95, 0.3], { tone: 'ember', alpha: end(5.4, 6.2) });
    if (scene.id === 'brackets') {
      const p = rtn.parse(GRAMMAR, rtn.tokens(INPUT));
      L('depth', `${p.calls} pairs that hold pairs · ${p.depth} deep`, [0, -1.55, 0], { tone: 'gold', alpha: end(9.8, 10.6) });
      L('pebble', '( ) : the pebble', [-1.86 + 0.31, 2.05, 0], { alpha: fade(local, 5.2, 6.0, 9.0, 9.4), size: 'xs' });
    }
    if (['network', 'descend', 'stack', 'thread'].includes(scene.id)) {
      networkLabels(L, scene, local, end);
      const k = moveAt(scene.id, local);
      if (k >= 0) {
        const w = WALK[k]; const r = reads(k); const e = TRACE[k];
        L('tape', `${INPUT.slice(0, r)} | ${INPUT.slice(r)}`, [-0.6, 4.0, 0], { size: 'md', alpha: end(0, 0.6), lang: 'zxx' });
        L('move', e.type === 'call' ? `call B: depth ${e.depth}` : e.type === 'read' ? `read ${e.sym}` : 'back up', beadSpot(k).map((x, i) => x + [-0.25, -0.42, 0][i]), { tone: e.type === 'read' ? 'light' : 'gold', size: 'xs', alpha: end(0, 0.6) });
        if (scene.id === 'stack') {
          L('stack', `stack: ${STACKS[k].length ? STACKS[k].join(' ') : 'empty'}`, [BOWLS.x, bowlHeight(0, 1) + 1.0, 0], { tone: 'gold', alpha: end(0, 0.6), lang: 'zxx' });
          if (e.type !== 'read') L('pp', e.type === 'call' ? 'push' : 'pop', [BOWLS.x - 1.3, bowlHeight(0, 1) + 0.45, 0], { tone: e.type === 'call' ? 'light' : 'ember', size: 'md', alpha: end(0, 0.6) });
          STACKS[k].forEach((_, j) => { if (j) L(`ret${j}`, `back to copy ${j}, room 2`, [BOWLS.x + 1.95, bowlHeight(j, STACKS[k].length) + (j - 1.5) * 0.3, 0], { tone: 'dim', size: 'xs', alpha: end(10.8, 11.6) }); });
        }
        if (w && scene.id === 'descend') L('depth', `depth ${w.depth}`, [3.2, 3.85, 0], { tone: 'gold', alpha: end(0, 0.6) });
      }
    }
    if (scene.id === 'fibo') {
      if (key === 'fibo:tree') FIBO_TREE.nodes.forEach((nd, i) => L(`f${i}`, `F(${nd.n}) = ${nd.value}`, [nd.x, nd.y + 0.45, 0], { tone: nd.base ? 'gold' : 'light', size: 'xs', alpha: fade(local, 3.0, 3.8, 11.4, 12.0) }));
      if (key === 'fibo:tree') L('bottoms', `${FIBO_TREE.nodes.filter((nd) => nd.base).length} calls reach the floor`, [0, -2.2, 0], { tone: 'gold', alpha: fade(local, 6.4, 7.2, 11.4, 12.0) });
      if (key === 'fibo:line' || key === 'lucas:line') {
        const vals = key === 'lucas:line' ? fiboForward(8, [1, 3]) : fiboForward(8);
        vals.forEach((v, i) => L(`v${i}`, String(v), [FIBO_ROW[i][0], FIBO_ROW[i][1] - 0.55, 0], { tone: i < 2 ? 'gold' : 'light', size: 'md', alpha: key === 'fibo:line' ? fade(local, 13.6, 14.4, 18.0, 18.4) : end(19.4, 20.2) }));
        L('name', key === 'lucas:line' ? 'Lucas: floor 1, 3' : 'Fibonacci: floor 1, 1', [0, 0.6, 0], { tone: key === 'lucas:line' ? 'ember' : 'gold', alpha: key === 'fibo:line' ? fade(local, 13.6, 14.4, 18.0, 18.4) : end(19.4, 20.2) });
      }
    }
    if (scene.id === 'diagramG') {
      const { pos, N } = DIAGRAM_G; const fib = new Set(fiboForward(10));
      for (let k = 1; k <= N; k += 1) L(`g${k}`, String(k), [pos[k][0] + 0.18, pos[k][1] + 0.1, 0], { tone: fib.has(k) ? 'gold' : 'dim', size: 'xs', alpha: end(3.8, 4.6) });
      L('rule', `G(13) = 13 − G(G(12)) = 13 − G(${G(12)}) = ${G(13)}`, [3.2, -1.4, 0], { tone: 'light', alpha: end(7.6, 8.4), lang: 'zxx' });
    }
    if (scene.id === 'married') {
      const a = end(3.4, 4.2);
      for (let k = 0; k <= 12; k += 1) { L(`F${k}`, String(FM.F[k]), [FMX(k) - 0.1, FMY(FM.F[k]) + 0.3, 0], { tone: 'gold', size: 'xs', alpha: a }); L(`M${k}`, String(FM.M[k]), [FMX(k) + 0.1, FMY(FM.M[k]) - 0.3, 0], { tone: 'light', size: 'xs', alpha: a }); }
      L('F', 'F(n) = n − M(F(n−1))', [-3.4, 2.4, 0], { tone: 'gold', alpha: end(1.4, 2.2), lang: 'zxx' });
      L('M', 'M(n) = n − F(M(n−1))', [-3.4, 1.9, 0], { tone: 'light', alpha: end(1.8, 2.6), lang: 'zxx' });
      const gap = Math.max(...Array.from({ length: 201 }, (_, i) => FM.F[i] - FM.M[i])); const low = Math.min(...Array.from({ length: 201 }, (_, i) => FM.F[i] - FM.M[i]));
      L('gap', `F(n) − M(n) is always ${low} or ${gap}, n up to 200`, [2.6, -2.7, 0], { tone: 'gold', alpha: end(11.4, 12.2) });
    }
    if (scene.id === 'tree' || scene.id === 'values' || scene.id === 'depth') {
      const layout = scene.id === 'depth' ? CUT_LAYOUT : TREE_LAYOUT; const a = end(3.2, 4.0);
      const rows = [0, 3, 6].map((i) => ROOT.slice(i, i + 3).split('').map((c) => (c === '.' ? '·' : c)).join(' '));
      const bx = scene.id === 'depth' ? -3.0 : -4.6; const by = scene.id === 'depth' ? 3.4 : 2.6;
      rows.forEach((r, i) => L(`row${i}`, r, [bx, by - i * 0.42, 0], { tone: 'light', size: 'md', lang: 'zxx', alpha: a }));
      L('turn', 'X to move', [bx, by - 1.4, 0], { tone: 'dim', size: 'xs', alpha: a });
      layout.nodes.forEach((nd, i) => {
        if (nd.move != null) L(`m${i}`, `${nd.depth % 2 ? 'X' : 'O'} at ${nd.move + 1}`, [nd.x, nd.y + 0.42, 0], { tone: 'dim', size: 'xs', alpha: a });
        if (scene.id !== 'tree') L(`v${i}`, nd.floor && scene.id === 'depth' && !Number.isInteger(nd.value) ? `guess ${nd.value.toFixed(2)}` : nd.value > 0 ? 'X wins' : nd.value < 0 ? 'O wins' : 'draw', [nd.x, nd.y - 0.42, 0], { tone: nd.value > 0 ? 'gold' : nd.value < 0 ? 'ember' : 'light', size: 'xs', alpha: end(4.0 + (3 - nd.depth) * 1.6, 4.8 + (3 - nd.depth) * 1.6) });
      });
      if (scene.id === 'depth') STEPS.forEach((st, k) => L(`st${k}`, `depth ${k}`, [st.pos[0], st.pos[1] + st.size[1] / 2 + 0.3, 0], { tone: 'dim', size: 'xs', alpha: a }));
    }
    if (KEY_SCENES[scene.id]) {
      const { stack } = keyStateAt(scene.id, local);
      L('heard', `key heard: ${stack.at(-1)} · stack: ${stack.join(' ')}`, [3.5, 3.0, 0], { tone: stack.length === 1 ? 'gold' : 'light', alpha: end(0.6, 1.2), lang: 'zxx' });
      if (stack.length === 1 && scene.id === 'return' && local > 8.4) L('rest', 'back to the tonic: at rest', [BOWLS.x, bowlHeight(0, 1) + 1.0, 0], { tone: 'gold', alpha: end(8.6, 9.4) });
      if (scene.id === 'pseudo' && local > 10.8) L('tension', 'a local rest, but G still waits below: tension', [BOWLS.x - 1.2, bowlHeight(0, 1) + 1.5, 0], { tone: 'ember', alpha: end(11.0, 11.8) });
    }
    if (scene.id === 'qseq') {
      L('first', Q.slice(1, 18).join(', '), [0, 2.6, 0], { lang: 'zxx', alpha: end(2.4, 3.2) });
      L('q18', `Q(18) = Q(18 − ${Q[17]}) + Q(18 − ${Q[16]}) = ${Q[18 - Q[17]]} + ${Q[18 - Q[16]]} = ${Q[18]}`, [0, 1.95, 0], { tone: 'gold', lang: 'zxx', alpha: end(5.4, 6.2) });
    }
    return out;
  }

  // ---- bodies ----------------------------------------------------------------------------------------------------
  const DOLL_AT = PLAY.scenes[0].shots.filter((s) => /^dolls:/.test(s.key)).map((s) => s.at);
  function dollBodies(local, appear, gone) {
    const out = [];
    DOLLS.forEach((d, j) => {
      const t0 = appear(j); const from = j ? DOLLS[j - 1] : d; const u = settle(0, 1, local - t0, 1.8);
      const solid = solidity(local, t0, gone); const mv = (p, q) => p.map((x, i) => x + (q[i] - x) * u);
      out.push({ id: `doll${j}`, kind: 'spheres', material: 'glass', channel: 2, solid, radius: d.r, points: [mv(from.body, d.body)] });
      out.push({ id: `head${j}`, kind: 'spheres', material: 'glass', channel: 2, solid, radius: d.hr, points: [mv(from.head, d.head)] });
      const c = mv(from.body, d.body); const h = mv(from.head, d.head);
      out.push(...post(`doll${j}`, c, d.r, solid));
      out.push({ id: `doll${j}-neck`, kind: 'lens', material: 'glass', channel: 2, solid, pos: [c[0], (c[1] + d.r + h[1] - d.hr) / 2, c[2]], radius: 0.35 * d.hr, thick: 0.03, rot: [Math.PI / 2, 0, 0] });
    });
    return out;
  }
  // Each doll (and the pebble) stands on its own thin iron pin, on the dolls' own channel (2) so the grains of the
  // next doll, forming on channel 1, keep their glow down to the floor; the network, the call trees and the
  // score are diagrams drawn in the air, and say so.
  const FLOOR_Y = -1.9;
  const post = (id, c, r, solid) => [
    { id: `${id}-seat`, kind: 'disc', material: 'iron', channel: 2, tint: '#4a4440', solid, pos: [c[0], c[1] - r * 0.965, c[2]], radius: 0.28 * r, thick: 0.02, rot: [Math.PI / 2, 0, 0] },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 2, tint: '#4a4440', solid, a: [c[0], c[1] - r * 0.97, c[2]], b: [c[0], FLOOR_Y, c[2]], thick: 0.022 }];
  const NET_FLOAT = 'a diagram: network B, its rooms and corridors drawn in the air';
  const rooms = (d, solid) => [0, 1, 2, 3].map((i) => ({ id: `room${d}-${i}`, kind: 'disc', material: 'stone', channel: 1, solid, pos: [...roomPos(d, i).slice(0, 2), -0.05], radius: 0.36 * LEVELS[d - 1].s, thick: 0.14, float: NET_FLOAT }));
  const CORR = [1, 2, 3].map((d) => corridors(d).map((c) => c.path));
  const halls = (d, solid) => ({ id: `halls${d}`, kind: 'tubes', material: 'brass', channel: 1, solid, paths: CORR[d - 1], thick: 0.035 * LEVELS[d - 1].s + 0.01, float: NET_FLOAT });
  const net = (solids) => solids.flatMap((s, i) => [...rooms(i + 1, s), halls(i + 1, s)]);
  const bead = (p, solid) => ({ id: 'bead', kind: 'spheres', material: 'gold', channel: 2, solid, radius: 0.13, points: [p], float: 'the reader: a bead moving along the drawn network' });
  const SPRINGS = [0, 1, 2, 3].map((k) => springPath(k));
  /** The bowls and the spring for a (possibly fractional) stack depth: whole bowls only, the spring pressed to match. */
  function stackBodies(depth, solid) {
    const out = []; const whole = Math.round(depth);
    for (let k = 0; k < 3; k += 1) {
      const on = Math.max(0, Math.min(1, depth - k)); // bowl k is set on the pile as the depth passes k
      out.push({ id: `bowl${k}`, kind: 'bowl', material: 'brass', channel: 3, solid: solid * on, pos: [BOWLS.x, bowlHeight(k, depth) + (1 - on) * 0.9 + 0.02, 0], radius: BOWLS.radius, depth: BOWLS.depth });
    }
    SPRINGS.forEach((p, k) => out.push({ id: `spring${k}`, kind: 'tubes', material: 'brass', channel: 3, solid: solid * Math.max(0, 1 - Math.abs(depth - k) * 2), paths: [p], thick: 0.03 }));
    // three thin guide rods hold the pile upright on the spring's base, touching each bowl's rim
    [0, 1, 2].forEach((k) => { const a = (k * 2 * Math.PI) / 3 + Math.PI / 2; const r = BOWLS.radius + 0.045;
      out.push({ id: `pile-rod${k}`, kind: 'bar', material: 'brass', channel: 3, solid, a: [BOWLS.x + r * Math.cos(a), -2.32, r * Math.sin(a)], b: [BOWLS.x + r * Math.cos(a), bowlHeight(0, 1) + 0.04, r * Math.sin(a)], thick: 0.018 }); });
    out.push({ id: 'floor', kind: 'bar', material: 'brass', channel: 3, solid: whole >= 0 ? solid : 0, a: [BOWLS.x - 0.7, -2.32, 0], b: [BOWLS.x + 0.7, -2.32, 0], thick: 0.05 });
    return out;
  }
  const TREE_EDGES = FIBO_TREE.edges; const FIBO_FLOAT = 'a diagram: the calls of FIBO drawn as a tree in the air';
  const GAME_FLOAT = 'a diagram: the tree of moves and replies drawn in the air';

  const pebbleAt = (local) => DOLLS[4].body.map((x, i) => x + (PEBBLE.c[i] - x) * settle(0, 1, local - 0.6, 1.8));
  const MIRROR_LEGS = (solid) => { const [x, y, z] = MIRROR.pos; const [w, h, d] = MIRROR.size; const zb = z - d / 2 - 0.028;
    return [-1, 1].map((k) => ({ id: `mirror-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 2, tint: '#4a4440', solid, a: [x + k * w * 0.32, y - h / 2 + 0.3, zb], b: [x + k * w * 0.32, FLOOR_Y, zb], thick: 0.022 })); };
  function bodiesAt(scene, local) {
    const key = current(scene, local)?.key;
    switch (scene.id) {
      case 'dolls': return dollBodies(local, (j) => (j === 0 ? 4.0 : DOLL_AT[j]), Infinity);
      case 'pebble': return [...dollBodies(local, () => -9, scene.dur + 0.05),
        { id: 'pebble', kind: 'spheres', material: 'stone', channel: 1, solid: solidity(local, 0.4, scene.dur + 0.05), radius: PEBBLE.r, points: [pebbleAt(local)] }, ...post('pebble', pebbleAt(local), PEBBLE.r, solidity(local, 0.4, scene.dur + 0.05))];
      case 'brackets': { const s = solidity(local, 3.4, scene.dur + 0.05); return [...INPUT].map((ch, i) => ({ id: `b${i}`, kind: 'text', text: ch, pos: [BRACKET_X[i], 0.9, 0.02], height: 1.1, font: 'mono', material: 'brass', channel: 1, solid: s })); }
      case 'tunnel': { const s = solidity(local, 3.8, scene.dur + 0.05); return [{ id: 'mirror', kind: 'slab', material: 'glass', channel: 2, solid: s, pos: MIRROR.pos, size: MIRROR.size }, ...MIRROR_LEGS(s)]; }
      case 'network': { const a = solidity(local, 3.8); const b = solidity(local, 18.0); return [...net([a, b, b]), bead(beadSpot(0), a)]; }
      case 'descend': return [...net([1, 1, 1]), bead(beadAt('descend', local), 1)];
      case 'stack': return [...net([1, 1, 1]), bead(beadAt('stack', local), 1), ...stackBodies(depthAt(local), solidity(local, 3.0))];
      case 'thread': { const g = solidity(local, -2); return [...net([g, g, g]), bead(beadAt('thread', local), g), { id: 'thread', kind: 'tubes', material: 'thread', channel: 3, solid: solidity(local, 3.4, scene.dur + 0.05), paths: [THREAD_PATH], thick: 0.03, float: 'a diagram: the thread drawn along the bead\'s way' }]; }
      case 'walk': return [...net([1, 1, 1]), bead(beadSpot(0), 1), ...stackBodies(1, solidity(local, 2.4, scene.dur + 0.05))];
      case 'fibo': {
        if (key !== 'fibo:tree') {
          const s = solidity(local, key === 'fibo:line' ? 14.4 : -9, key === 'fibo:line' ? 18.45 : scene.dur + 0.05);
          return [{ id: 'row-floor', kind: 'spheres', material: 'stone', channel: 1, solid: s, radius: 0.2, points: FIBO_ROW.slice(0, 2), float: FIBO_FLOAT }, { id: 'row', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.26, points: FIBO_ROW.slice(2), float: FIBO_FLOAT }];
        }
        const s = solidity(local, 3.4, 12.05);
        return [{ id: 'calls', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.26, points: FIBO_TREE.nodes.filter((nd) => !nd.base).map((nd) => [nd.x, nd.y, 0]), float: FIBO_FLOAT },
          { id: 'floors', kind: 'spheres', material: 'stone', channel: 1, solid: s, radius: 0.2, points: FIBO_TREE.nodes.filter((nd) => nd.base).map((nd) => [nd.x, nd.y, 0]), float: FIBO_FLOAT },
          { id: 'edges', kind: 'tubes', material: 'brass', channel: 3, solid: s, paths: TREE_EDGES, thick: 0.025, straight: true, float: FIBO_FLOAT }];
      }
      case 'diagramG': return [{ id: 'fern', kind: 'tubes', material: 'leaf', channel: 3, solid: solidity(local, 3.8, scene.dur + 0.05), paths: DIAGRAM_G.edges, thick: 0.03 }];
      case 'tree': case 'values': case 'depth': {
        const layout = scene.id === 'depth' ? CUT_LAYOUT : TREE_LAYOUT; const sh = current(scene, local); const s = solidity(local, (sh?.at ?? 0) + (sh?.dur ?? 0), scene.dur + 0.05);
        const out = [{ id: 'moves', kind: 'spheres', material: 'glass', channel: 2, solid: s, radius: 0.22, points: layout.nodes.filter((n) => !n.floor).map((n) => [n.x, n.y, 0]), float: GAME_FLOAT },
          { id: 'floor', kind: 'spheres', material: 'stone', channel: 1, solid: s, radius: 0.18, points: layout.nodes.filter((n) => n.floor).map((n) => [n.x, n.y, 0]), float: GAME_FLOAT },
          { id: 'fern', kind: 'tubes', material: 'leaf', channel: 3, solid: s, paths: layout.edges, thick: 0.03, float: GAME_FLOAT }];
        if (scene.id === 'depth') STEPS.forEach((st, k) => out.push({ id: `step${k}`, kind: 'slab', material: 'stone', channel: 1, solid: s, pos: st.pos, size: st.size }));
        return out;
      }
      case 'modulate': case 'return': case 'pseudo': {
        const { stack, depth } = keyStateAt(scene.id, local); const s = solidity(local, scene.id === 'modulate' ? 3.0 : -2, scene.id === 'pseudo' ? scene.dur + 0.05 : Infinity);
        return [...stackBodies(depth, s), ...stack.map((k, i) => ({ id: `key${i}`, kind: 'text', text: k, pos: [BOWLS.x, bowlHeight(i, depth) + 0.08, BOWLS.radius + 0.05], height: 0.42, font: 'serif', material: 'brass', channel: 2, solid: s * Math.max(0, Math.min(1, depth - i)) })),
          { id: 'score', kind: 'tubes', material: 'thread', channel: 1, solid: s, paths: [[[0.6, 2.2, 0], [6.4, 2.2, 0]]], thick: 0.025, straight: true, float: 'a diagram: the line of the score drawn in the air' }];
      }
      case 'coda': { const sh = current(scene, local); return sh?.key === 'dolls:5' ? dollBodies(local, () => 3.4, 8.65) : []; }
      default: return [];
    }
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });

  /** A frame of the hold: the learner's configuration on the network, the bead in its room, a bowl for every open copy. */
  function holdFrame(state, prevState, mix, time) {
    const c = decode(state); const p = decode(prevState);
    const at = (cfg) => { const top = cfg.frames.at(-1); if (!top) return beadSpot(WALK.length - 1); const d = Math.min(3, cfg.frames.length); const r = roomPos(d, top.state); return [r[0], r[1] + 0.52 * LEVELS[d - 1].s, 0.15]; };
    const a = at(p); const b = at(c); const u = smooth(mix);
    const labels = [];
    const L = (id, text, pos, o = {}) => labels.push({ id, text, at: pos, tone: 'light', size: 'sm', alpha: 1, ...o });
    L('tape', `${HOLD.text.slice(0, c.pos)} | ${HOLD.text.slice(c.pos)}`, [-0.6, 4.0, 0], { size: 'md', lang: 'zxx' });
    L('depth', won(c, HOLD.text) ? 'read, and the stack is empty' : `depth ${c.frames.length} · moves: ${movesFrom(c, HOLD.text).map((m) => m.label).join(', ') || 'none: start again'}`, [3.2, 3.85, 0], { tone: 'gold' });
    for (const cor of corridors(1)) L(`c${cor.from}${cor.to}`, cor.label, [cor.path[6][0], cor.path[6][1] + (cor.from === 3 ? -0.3 : 0.3), 0], { tone: cor.label === 'B' ? 'gold' : 'light', size: 'md', lang: 'zxx' });
    return {
      from: F.get('stack'), to: F.get('stack'), fromKey: 'stack', toKey: 'stack',
      mix: 1, lift: 0, stagger: 0, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels,
      bodies: [...net([1, 1, 1]), bead(a.map((x, i) => x + (b[i] - x) * u), 1), ...stackBodies(p.frames.length + (c.frames.length - p.frames.length) * u, 1)],
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
