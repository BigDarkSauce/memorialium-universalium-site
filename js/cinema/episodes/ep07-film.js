/**
 * Episode 7 of the GEB cinema, "The propositional calculus": the screenplay (ep07-play.js) and its formations
 * (ep07-forms.js) made into a pure function of time (js/cinema/film.js), with labels, solid bodies by time, and the
 * interactive hold (the learner's derivation, ep07-hold.js).
 *
 * Bodies: channel 1 the pool and the water standing in basins, 2 the apparatus (iron basins, glass pipes, iron gates set
 * across them, chalk branches of a form tree, the matches' wooden sticks, the brass balance, the stone base), 3 the stone
 * things (tablets, dominoes, pebbles, stepping stones) and a gold marker. Every basin's level is the truth of its sentence
 * in the row on screen; every outlet fills exactly when water reaches it through the gates (ep07-rigor.js flows); the
 * balance tips by tiltOf; the dominoes fall by one law and rise again; every line shown passes checkGEB.
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(s, prev, mix, time), index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, sway, settle } from '../../core/cinema/bodies.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { drift } from '../camera.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep07-play.js';
import {
  textsOf, createForms, POOL_Y, BASIN, BASINS, waterIn, LANE_Y, OUTLET_X, OUTLET, gateAt, GATE, channelsOf, DETACH, detachChannel,
  DOMINO, dominoPose, pipsOf, PIVOT, scaleGeometry, pebbleAt, PEBBLE_R, WEIGHED, WEIGH_AT, MATCH, LIGHT, TABLET, STRING_TABLET,
  treeLayout, NEST, STONES, STONE, FLOOD, ANYTHING, TABLETS, TABLET_SIZE, REGRESS, DOMINO3,
} from './ep07-forms.js';
import { ROWS, LANES, gateOpen, flows, tiltOf, trueCount, FANTASY, NESTED, CHAIN, lastLine, SYLLOGISM, schemaOf, SCHEMA_XS, theoremsOf, caseCount } from './ep07-rigor.js';
import { rod, legs } from './ep05-legs.js';

const sq = (u) => Math.min(1, Math.max(0, u)) ** 2;
const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const rowLabel = (env) => `P ${env.P ? 'true' : 'false'} · Q ${env.Q ? 'true' : 'false'}`;

const BASIN_ROWS = [{ at: -Infinity, env: { P: true, Q: true } }, ...ROWS.map((env, k) => ({ at: 10.6 + k * 1.3, env }))];
const GATE_ROWS = ROWS.map((env, k) => ({ at: [-Infinity, 7.6, 11.0, 14.2][k], env }));
const rowAt = (rows, local) => { let k = 0; while (k + 1 < rows.length && rows[k + 1].at <= local) k += 1; return k; };
/** A value that follows the row's target, settling after each change (pure in local). */
function follow(rows, local, value) {
  const k = rowAt(rows, local); const target = value(rows[k].env);
  if (k === 0) return target;
  return settle(value(rows[k - 1].env), target, local - rows[k].at, 4);
}
// the phone frames the derivation's last line and the goal above it
const HOLD_CAMERA = Object.freeze({ pos: [1.8, 2.6, 9.4], look: [1.8, 2.0, 0], fov: 42, span: 8.4, phone: Object.freeze({ look: [0.6, 1.6, 0], span: 7.4 }) });
const CHAIN_LINES = CHAIN.filter((l, k) => l.f && k >= 4).map((l) => l.f); // the four theorems stepped across
const CHAIN_RULES = ['fantasy rule', 'contrapositive', 'double tilde', 'switcheroo'];
const STEP_AT = (k) => 10.8 + k * 1.3;
const HALF_L = 2.4;

/** The readable strings of a formation as crisp text bodies on their faces (grains of the same channel hand over to them). */
const textBodies = (key, solid) => textsOf(key).map((t, k) => ({ id: `tx${k}-${t.s}`, kind: 'text', text: t.s, pos: [t.c[0], t.c[1], t.c[2] + 0.03], height: t.h, font: 'mono', material: 'chalk', channel: t.ch, solid }));
/** A shot's strings stand solid once the shot has settled, and fade before the next shot moves their grains. */
function textSolid(scene, local) {
  const done = scene.shots.filter((s) => s.at <= local); const cur = done.at(-1); if (!cur) return 0;
  const next = scene.shots.find((s) => s.at > cur.at);
  return solidity(local, cur.at + Math.max(cur.dur, 0.3), Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
}
const keyNow = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1)?.key ?? null;

/** A dive (ep0Nd*.js) passes its own play, index and credit; its scenes reuse this film's scenes by id. */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const TREE = treeLayout();

  const bowl = (id, c, solid, b = BASIN, material = 'iron') => ({ id, kind: 'bowl', material, channel: 2, solid, pos: [c[0], c[1], c[2]], radius: b.r, depth: b.d });
  /** Every basin stands on one thin iron post from the bottom of its bowl down to the floor of the scene. */
  const stand = (id, c, solid, b = BASIN) => rod(`${id}-post`, [c[0], c[1] - b.d, c[2]], { solid });
  const GAP = 0.035; // a pipe leaves a slot for the thin gate that drops across it
  /** A lane's glass pipes, each cut where a gate stands across it, and two thin rods just behind the lane to the floor. */
  function laneBodies(name, s) {
    const gates = LANES[name].edges.map((e, k) => gateAt(name, k));
    const out = [];
    channelsOf(name).forEach(([[ax, ay], [bx, by]], k) => {
      const cuts = ay === by ? gates.filter(([gx, gy]) => Math.abs(gy - ay) < 1e-6 && gx > Math.min(ax, bx) && gx < Math.max(ax, bx)).map(([gx]) => gx).sort((p, q) => p - q) : [];
      const xs = [Math.min(ax, bx), ...cuts.flatMap((x) => [x - GAP, x + GAP]), Math.max(ax, bx)];
      if (!cuts.length) { out.push(pipe(`ch-${name}-${k}`, [ax, ay, 0], [bx, by, 0], s, 0.09)); return; }
      for (let j = 0; j < xs.length; j += 2) out.push(pipe(`ch-${name}-${k}${'abc'[j / 2]}`, [xs[j], ay, 0], [xs[j + 1], ay, 0], s, 0.09));
    });
    const y = channelsOf(name)[0][0][1];
    LANE_POSTS[name].forEach((x, k) => out.push(rod(`ch-${name}-post${'LMR'[k * (3 - LANE_POSTS[name].length) + k]}`, [x, y, -0.115], { solid: s })));
    return out;
  }
  const LANE_POSTS = { and: [-3.5, 0.4, 2.95], or: [-3.2, 2.65], not: [-2.9, 2.35] };
  /** Each gate slides on a thin iron guide just behind it, from the floor to above its raised top; the gates of the or
   *  and not lanes share one (they stand in one line). */
  const guides = (s) => [-1.1, 0, 1.1].flatMap((x, i) => { const top = (x === 0 ? gateAt('or', 0)[1] : LANE_Y.and) + GATE.h / 2 + GATE.lift + 0.08;
    const z = -(GATE.w / 2 + 0.04); return [{ id: `gate-guide${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#4a4440', solid: s, a: [x, -1.9, z], b: [x, top, z], thick: 0.016 }]; });
  const water = (id, c, level, solid, b = BASIN) => ({ id, kind: 'water', material: 'water', channel: 1, solid: solid * Math.min(1, level * 5), pos: waterIn(c, level, b), radius: b.r * (0.55 + 0.4 * level) });
  const pipe = (id, a, b, solid, thick = 0.1) => ({ id, kind: 'bar', material: 'glass', channel: 2, solid, a, b, thick });
  const pool = () => ({ id: 'pool', kind: 'water', material: 'water', channel: 1, solid: 1, pos: [0, POOL_Y, -1.5], radius: 26 });

  function basinBodies(local, s) {
    return [bowl('bP', BASINS.P, s), bowl('bQ', BASINS.Q, s), stand('bP', BASINS.P, s), stand('bQ', BASINS.Q, s),
      water('wP', BASINS.P, follow(BASIN_ROWS, local, (e) => (e.P ? 1 : 0)), s), water('wQ', BASINS.Q, follow(BASIN_ROWS, local, (e) => (e.Q ? 1 : 0)), s)];
  }
  const matchBody = (id, m, solid) => ({ id, kind: 'bar', material: 'root', channel: 2, solid, a: m.a, b: m.b, thick: 0.06 });
  /** A match is held up by a thin iron rod under its foot. */
  const matchRod = (id, m, solid) => rod(`${id}-rod`, [m.a[0], m.a[1] - 0.06, m.a[2]], { solid });
  /** A stone tablet stands on two thin rods behind it. */
  const tablet = (id, c, size, solid) => [{ id, kind: 'slab', material: 'stone', channel: 3, solid, pos: c, size }, ...legs(id, { pos: c, size }, { back: true, solid })];

  function bodiesAt(scene, local) {
    const out = [pool()];
    const end = scene.dur + 0.05;
    switch (scene.id) {
      case 'basins': out.push(...basinBodies(local, solidity(local, 4.9, end))); break;
      case 'coda': out.push(...basinBodies(-1, solidity(local, 4.0, 14.65))); break;
      case 'gates': {
        const s = solidity(local, 4.9, end); out.push(...guides(s));
        for (const name of Object.keys(LANES)) {
          out.push(...laneBodies(name, s));
          LANES[name].edges.forEach((e, k) => {
            const [gx, gy] = gateAt(name, k); const up = follow(GATE_ROWS, local, (env) => (gateOpen(e, env) ? GATE.lift : 0));
            out.push({ id: `g-${name}${k}`, kind: 'grid', material: 'iron', channel: 2, solid: s, xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [0, 0.125, 0.25, 0.375, 0.5], z: 0, pos: [gx, gy - 0.25 + up, GATE.w / 2], rot: [0, Math.PI / 2, 0], thick: 0.022 });
          });
          const oc = [OUTLET_X, LANE_Y[name] + 0.1, 0];
          out.push(bowl(`o-${name}`, oc, s, OUTLET), stand(`o-${name}`, oc, s, OUTLET), water(`ow-${name}`, oc, follow(GATE_ROWS, local, (env) => (flows(LANES[name], env) ? 1 : 0)), s, OUTLET));
        }
        break;
      }
      case 'wff': out.push({ id: 'tree', kind: 'tubes', material: 'chalk', channel: 2, solid: solidity(local, 4.4, end), paths: TREE.edges.map(([a, b]) => [[a[0], a[1] - 0.22, 0], [b[0], b[1] + 0.22, 0]]), thick: 0.035, straight: true, float: 'a diagram: the form tree of the sentence, drawn in chalk in the air' }); break;
      case 'strings': { const tb = STRING_TABLET; out.push(...tablet('tablet', tb.c, tb.size, solidity(local, 3.9, end))); break; }
      case 'detach': {
        const s = solidity(local, 4.4, end); const [a, b] = detachChannel();
        out.push(bowl('bP', DETACH.P, s), bowl('bQ', DETACH.Q, s), stand('bP', DETACH.P, s), stand('bQ', DETACH.Q, s), pipe('channel', a, b, s, 0.12));
        out.push(water('wP', DETACH.P, 1, s), water('wQ', DETACH.Q, span(local, 9.2, 12.2), s));
        break;
      }
      case 'fantasy':
        out.push(matchBody('stick', MATCH, solidity(local, 4.4, end)), matchRod('stick', MATCH, solidity(local, 4.4, end)));
        out.push(...tablet('tablet', TABLET.c, TABLET.size, solidity(local, 14.9, end)));
        break;
      case 'nested':
        out.push(matchBody('stick1', NEST.outer.match, solidity(local, 4.4, end)), matchBody('stick2', NEST.inner.match, solidity(local, 4.4, end)));
        out.push(matchRod('stick1', NEST.outer.match, solidity(local, 4.4, end)), matchRod('stick2', NEST.inner.match, solidity(local, 4.4, end)));
        out.push(...tablet('tablet', NEST.tablet.c, NEST.tablet.size, solidity(local, 16.8, end)));
        break;
      case 'contra': {
        const s = solidity(local, 2.0, end);
        const base = { id: 'base', kind: 'slab', material: 'stone', channel: 2, solid: s, pos: [-0.1, DOMINO.floor - 0.12, 0], size: [5.2, 0.2, 1.8] };
        out.push(base, ...legs('base', base, { solid: s }));
        const [p, q] = dominoAngles(local); const pips = [];
        DOMINO.x.forEach((x, k) => {
          const th = k ? q : p; const pose = dominoPose(x, th); out.push({ id: `d${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: pose.pos, rot: pose.rot, size: [DOMINO.w, DOMINO.h, DOMINO.d] });
          for (const [dz, dy] of pipsOf(k)) { const c = Math.cos(th); const sn = Math.sin(th); const ly = dy * DOMINO.h - DOMINO.h / 2; const hx = DOMINO.w / 2 + 0.02; pips.push([pose.pos[0] + hx * c + ly * sn, pose.pos[1] - hx * sn + ly * c, dz * DOMINO.d]); }
        });
        out.push({ id: 'pips', kind: 'spheres', material: 'ice', channel: 3, solid: s, radius: 0.07, points: pips });
        break;
      }
      case 'schema':
      case 'chain': {
        const s = scene.id === 'schema' ? solidity(local, -2, end) : solidity(local, 4.0, end);
        STONES.forEach((p, k) => out.push({ id: `stone${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: p, size: STONE }));
        const k = Math.max(0, Math.min(3, Math.floor((local - STEP_AT(0)) / 1.3))); const u = (local - STEP_AT(k)) / 1.3;
        const from = STONES[Math.max(0, k - 1)]; const to = STONES[k]; const e = k === 0 ? 1 : sq(Math.min(1, u * 1.6));
        const hop = [from[0] + (to[0] - from[0]) * e, from[1] + 0.4 + Math.sin(Math.PI * Math.min(1, u * 1.6)) * (k ? 0.7 : 0), from[2]];
        out.push({ id: 'walker', kind: 'spheres', material: 'gold', channel: 3, solid: s * span(local, STEP_AT(0) - 0.6, STEP_AT(0)), radius: 0.16, points: [hop], float: 'a marker: the gold bead hops from stone to stone' });
        break;
      }
      case 'weigh': out.push(...balanceBodies(local, solidity(local, 4.4, end))); break;
      case 'weighreg': out.push(...balanceStatic(REGRESS[1], solidity(local, 4.4, end))); break;
      case 'regress': {
        const s = solidity(local, 4.4, end);
        const base = { id: 'base', kind: 'slab', material: 'stone', channel: 2, solid: s, pos: [0, DOMINO.floor - 0.12, 0], size: [8.4, 0.2, 1.6] };
        out.push(base, ...legs('base', base, { solid: s }));
        TABLETS.forEach((c, k) => out.push({ id: `tab${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s * span(local, 4.4 + k * 1.6, 5.0 + k * 1.6), pos: c, size: TABLET_SIZE }));
        break;
      }
      case 'syllogism': {
        const s = solidity(local, 2.0, end);
        const base = { id: 'base', kind: 'slab', material: 'stone', channel: 2, solid: s, pos: [-0.1, DOMINO.floor - 0.12, 0], size: [6.0, 0.2, 1.8] };
        out.push(base, ...legs('base', base, { solid: s }));
        chain3(local).forEach((th, k) => { const pose = dominoPose(DOMINO3[k], th); out.push({ id: `d${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: pose.pos, rot: pose.rot, size: [DOMINO.w, DOMINO.h, DOMINO.d] }); });
        break;
      }
      case 'explode': {
        const s = solidity(local, 4.4, end); const fill = span(local, 8.4, 11.0);
        out.push(bowl('top', FLOOD.top, s), stand('top', FLOOD.top, s), water('wtop', FLOOD.top, 1, s));
        // the four pipes leave the top basin from two spouts: one piece of pipework
        FLOOD.below.forEach((c, k) => { out.push(bowl(`b${k}`, c, s, OUTLET), stand(`b${k}`, c, s, OUTLET), water(`w${k}`, c, fill, s, OUTLET), pipe(`spout-pipe-${k}`, [FLOOD.top[0] + Math.sign(c[0]) * 0.5, FLOOD.top[1] - 0.3, 0], [c[0], c[1] + 0.05, 0], s, 0.08)); });
        break;
      }
      default: break;
    }
    const key = keyNow(scene, local);
    if (key) out.push(...textBodies(key, textSolid(scene, local)));
    return out;
  }

  /** The dominoes: the first is tipped at 2.4 s and fells the second; from 6.0 s both are stood up again. */
  const CONTACT = Math.asin((DOMINO.x[1] - DOMINO.x[0] - DOMINO.w) / DOMINO.h);
  function dominoAngles(local) {
    const fall = span(local, 2.4, 3.0, sq); const on = span(local, 3.0, 3.8, sq);
    const up = 1 - span(local, 6.0, 7.6);
    return [(CONTACT * fall + (1.0 - CONTACT) * on) * up, 1.45 * on * up];
  }

  /** Three dominoes: P is tipped at 6 s and fells Q, which fells R. */
  const CONTACT3 = Math.asin((DOMINO3[1] - DOMINO3[0] - DOMINO.w) / DOMINO.h);
  function chain3(local) {
    const a = span(local, 6.0, 6.6, sq); const b = span(local, 6.6, 7.2, sq); const c = span(local, 7.2, 8.0, sq);
    return [CONTACT3 * a + 0.15 * c, CONTACT3 * b + 0.15 * c, 1.45 * c];
  }
  /** A balance at rest for one string weighed in the four rows. */
  function balanceStatic(str, solid) {
    const g = scaleGeometry(tiltOf(str)); const out = [];
    const B = (id, spec) => out.push({ id, channel: 2, solid, material: 'brass', ...spec });
    B('beam', { kind: 'bar', a: g.L, b: g.R, thick: 0.06 }); B('post', { kind: 'bar', a: [0, PIVOT[1] - 0.3, 0], b: [0, -1.6, 0], thick: 0.07 });
    out.push(rod('post-foot', [0, -1.6, 0], { solid })); B('post-pin', { kind: 'bar', a: [0, PIVOT[1] - 0.3, 0], b: [0, PIVOT[1] - 0.06, 0], thick: 0.022 }); // a thin rod carries the post on to the floor
    for (const [side, endp, pan] of [['l', g.L, g.panL], ['r', g.R, g.panR]]) { B(`c${side}`, { kind: 'bar', a: endp, b: [pan[0], pan[1] + 0.3, 0], thick: 0.013 }); B(`pan${side}`, { kind: 'bowl', pos: [pan[0], pan[1] + 0.02, 0], radius: 0.75, depth: 0.28 }); }
    out.push({ id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, solid, radius: PEBBLE_R, points: [...Array.from({ length: trueCount(str) }, (_, k) => pebbleAt(g.panL, k)), ...Array.from({ length: caseCount(str) }, (_, k) => pebbleAt(g.panR, k))] });
    return out;
  }

  /** The weighing: <P⊃Q> tips; a fourth pebble levels it for <P∨~P>; two pebbles leave for P alone, and it tips again. */
  function weighState(local) {
    const t0 = tiltOf(WEIGHED[0]); const t1 = tiltOf(WEIGHED[1]); const t2 = tiltOf(WEIGHED[2]);
    if (local < WEIGH_AT[1]) return { angle: sway(t0, local - 4.4, 0.05), left: trueCount(WEIGHED[0]), which: 0 };
    if (local < WEIGH_AT[2]) return { angle: sway(settle(t0, t1, local - WEIGH_AT[1], 1.6), local - WEIGH_AT[1] - 1, 0.03), left: trueCount(WEIGHED[1]), which: 1 };
    return { angle: sway(settle(t1, t2, local - WEIGH_AT[2], 1.6), local - WEIGH_AT[2] - 1, 0.03), left: trueCount(WEIGHED[2]), which: 2 };
  }
  function balanceBodies(local, solid) {
    const w = weighState(local); const g = scaleGeometry(w.angle); const out = [];
    const B = (id, spec) => out.push({ id, channel: 2, solid, material: 'brass', ...spec });
    B('beam', { kind: 'bar', a: g.L, b: g.R, thick: 0.06 });
    B('post', { kind: 'bar', a: [0, PIVOT[1] - 0.3, 0], b: [0, -1.6, 0], thick: 0.07 });
    B('post-pin', { kind: 'bar', a: [0, PIVOT[1] - 0.3, 0], b: [0, PIVOT[1] - 0.06, 0], thick: 0.022 }); // the pivot pin the beam turns on
    B('base', { kind: 'bar', a: [-1.1, -1.6, 0], b: [1.1, -1.6, 0], thick: 0.08 });
    out.push(...[-1, 1].map((k) => rod(`base-foot${k < 0 ? 'L' : 'R'}`, [k, -1.68, 0], { solid }))); // two thin feet to the floor
    for (const [side, endp, pan] of [['l', g.L, g.panL], ['r', g.R, g.panR]]) {
      B(`c${side}1`, { kind: 'bar', a: endp, b: [pan[0] - 0.7, pan[1], 0], thick: 0.013 });
      B(`c${side}2`, { kind: 'bar', a: endp, b: [pan[0] + 0.7, pan[1], 0], thick: 0.013 });
      B(`pan${side}`, { kind: 'bowl', pos: [pan[0], pan[1] + 0.02, 0], radius: 0.75, depth: 0.28 });
    }
    const left = Array.from({ length: w.left }, (_, k) => pebbleAt(g.panL, k));
    // the fourth pebble falls in just before <P∨~P> is weighed; two are lifted out before P is
    const drop = span(local, WEIGH_AT[1] - 1.2, WEIGH_AT[1], sq);
    if (w.which === 0 && local > WEIGH_AT[1] - 1.2) { const p = pebbleAt(g.panL, 3); left.push([p[0], p[1] + 2.6 * (1 - drop), p[2]]); }
    const lift = span(local, WEIGH_AT[2] - 1.2, WEIGH_AT[2], sq);
    if (w.which === 1 && local > WEIGH_AT[2] - 1.2) for (const k of [2, 3]) { left[k] = [left[k][0], left[k][1] + 2.6 * lift, left[k][2]]; }
    const right = Array.from({ length: 4 }, (_, k) => pebbleAt(g.panR, k));
    out.push({ id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, solid, radius: PEBBLE_R, points: [...left, ...right] });
    return out;
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    if (scene.id === 'basins' && local > 10.4) {
      const env = BASIN_ROWS[rowAt(BASIN_ROWS, local)].env;
      for (const k of ['P', 'Q']) L(`v${k}`, env[k] ? 'true' : 'false', [BASINS[k][0], BASINS[k][1] - 0.95, 0], { tone: env[k] ? 'light' : 'dim', alpha: end(10.6, 11.2) });
    }
    if (scene.id === 'gates') {
      const env = GATE_ROWS[rowAt(GATE_ROWS, local)].env;
      L('row', rowLabel(env), [0, 3.2, 0], { size: 'xs', alpha: end(4.6, 5.4) });
      for (const name of Object.keys(LANES)) {
        L(`n-${name}`, LANES[name].formula, [-4.3, LANE_Y[name] + 0.05, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(4.6, 5.4) });
        LANES[name].edges.forEach((e, j) => { const [gx, gy] = gateAt(name, j); L(`a-${name}${j}`, e.latch ? `~${e.atom}` : e.atom, [gx + 0.35, gy + 0.55, 0], { size: 'xs', alpha: end(4.8, 5.6) }); });
        const on = flows(LANES[name], env);
        L(`r-${name}`, on ? 'flows' : 'dry', [OUTLET_X, LANE_Y[name] - 0.55, 0], { tone: on ? 'light' : 'dim', alpha: end(5.0, 5.8) });
      }
    }
    if (scene.id === 'wff') {
      TREE.nodes.forEach((nd, k) => nd.rule !== 'atom' && L(`n${k}`, nd.s, nd.at, { lang: 'zxx', size: nd.rule === 'atom' ? 'sm' : 'md', tone: k === TREE.nodes.length - 1 ? 'gold' : 'light', alpha: end(4.6 + (TREE.nodes.length - 1 - k) * 0.25, 5.2 + (TREE.nodes.length - 1 - k) * 0.25) }));
      L('no1', '<P>  ✗', [-2.6, -1.35, 0], { lang: 'zxx', size: 'md', tone: 'ember', alpha: end(16.2, 16.8) });
      L('no2', '<P∧Q∧R>  ✗', [2.4, -1.35, 0], { lang: 'zxx', size: 'md', tone: 'ember', alpha: end(16.6, 17.2) });
    }
    if (scene.id === 'strings') {
      L('join', 'joining', [0, -0.75, 0], { tone: 'gold', alpha: fade(local, 6.0, 6.8, 9.4, 9.8) });
      L('sep', 'separation', [0, -0.75, 0], { tone: 'gold', alpha: fade(local, 10.2, 11.0, 14.4, 15.0) });
      L('tilde', 'P  ⟷  ~~P', [0, 2.75, 0], { lang: 'zxx', size: 'md', alpha: end(11.0, 11.8) });
    }
    if (scene.id === 'detach') {
      const [a, b] = detachChannel();
      L('imp', '<P⊃Q>', [(a[0] + b[0]) / 2 + 0.3, (a[1] + b[1]) / 2 + 0.45, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(5.2, 6.0) });
      L('qf', 'Q', [DETACH.Q[0], DETACH.Q[1] - 0.85, 0], { lang: 'zxx', size: 'md', alpha: end(11.6, 12.4) });
    }
    if (scene.id === 'fantasy') {
      const lines = FANTASY.slice(1, 5); const names = ['suppose', 'separation', 'separation', 'joining'];
      lines.forEach((l, k) => L(`f${k}`, `${l.f}   ${names[k]}`, [LIGHT.c[0], LIGHT.c[1] + 0.9 - k * 0.55, 0], { lang: 'zxx', size: 'md', tone: k ? 'light' : 'gold', alpha: fade(local, k === 0 ? 2.2 : 6.4 + k * 1.1, (k === 0 ? 2.2 : 6.4 + k * 1.1) + 0.6, 12.4, 13.2) }));
      L('br1', '[', [LIGHT.c[0] - 2.0, LIGHT.c[1] + 0.1, 0], { size: 'xl', tone: 'dim', alpha: fade(local, 2.0, 2.8, 12.4, 13.2) });
      L('br2', ']', [LIGHT.c[0] + 2.0, LIGHT.c[1] + 0.1, 0], { size: 'xl', tone: 'dim', alpha: fade(local, 2.0, 2.8, 12.4, 13.2) });
      L('thm', FANTASY.at(-1).f, [TABLET.c[0], TABLET.c[1], 0.3], { lang: 'zxx', size: 'lg', tone: 'gold', alpha: end(15.0, 16.0) });
    }
    if (scene.id === 'nested') {
      const o = NEST.outer.c; const i = NEST.inner.c;
      L('p', 'P   suppose', [o[0] - 1.4, o[1] + 1.55, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, 2.0, 2.6, 14.4, 15.0) });
      L('q', 'Q   suppose', [i[0], i[1] + 0.8, 0.2], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, 3.6, 4.2, 14.4, 15.0) });
      L('carry', 'P   carried in ↓', [i[0], i[1] + 0.3, 0.2], { lang: 'zxx', size: 'md', alpha: fade(local, 6.2, 6.8, 14.4, 15.0) });
      L('join', '<P∧Q>   joining', [i[0], i[1] - 0.2, 0.2], { lang: 'zxx', size: 'md', alpha: fade(local, 8.2, 8.8, 14.4, 15.0) });
      L('inner', NESTED[7].f, [o[0] - 1.2, o[1] - 1.5, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, 11.6, 12.2, 14.4, 15.0) });
      L('thm', NESTED.at(-1).f, [NEST.tablet.c[0], NEST.tablet.c[1], 0.3], { lang: 'zxx', size: 'lg', tone: 'gold', alpha: end(17.0, 18.0) });
    }
    if (scene.id === 'contra') {
      L('nq', '~Q: still standing', [DOMINO.x[1] + 0.4, DOMINO.floor + DOMINO.h + 1.15, 0], { alpha: fade(local, 8.6, 9.4, scene.dur - 0.8, scene.dur) });
      L('np', 'so ~P', [DOMINO.x[0] - 0.3, DOMINO.floor + DOMINO.h + 1.15, 0], { tone: 'gold', alpha: end(10.8, 11.6) });
    }
    if (scene.id === 'chain') {
      CHAIN_LINES.forEach((f, k) => {
        L(`s${k}`, f, [STONES[k][0], STONES[k][1] + 0.75, STONES[k][2]], { lang: 'zxx', size: 'md', tone: k === 3 ? 'gold' : 'light', alpha: end(STEP_AT(k), STEP_AT(k) + 0.6) });
        L(`r${k}`, CHAIN_RULES[k], [STONES[k][0], STONES[k][1] - 0.45, STONES[k][2]], { size: 'xs', alpha: end(STEP_AT(k) + 0.2, STEP_AT(k) + 0.8) });
      });
    }
    if (scene.id === 'regress') {
      // neighbouring names are written high and low in turn, far enough apart that on a phone they never touch
      REGRESS.forEach((j, k) => L(`j${k}`, k < 2 ? j : `${j.length} symbols`, [TABLETS[k][0], TABLETS[k][1] - 1.15 - (k % 2) * 0.45, 0.2], { lang: 'zxx', size: 'xs', tone: k ? 'light' : 'gold', alpha: end(5.0 + k * 1.6, 5.6 + k * 1.6) }));
    }
    if (scene.id === 'weighreg') {
      L('formula', REGRESS[1], [0, 2.75, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(1.0, 1.8) });
      L('pl', `true in ${trueCount(REGRESS[1])} of ${caseCount(REGRESS[1])} rows`, [-HALF_L, -0.8, 0], { alpha: end(5.0, 5.8) });
      L('pr', `all ${caseCount(REGRESS[1])} rows`, [HALF_L, -0.8, 0], { alpha: end(5.4, 6.2) });
    }
    if (scene.id === 'syllogism') {
      L('pq', '<P⊃Q>', [(DOMINO3[0] + DOMINO3[1]) / 2 + 0.1, DOMINO.floor + DOMINO.h + 1.2, 0], { lang: 'zxx', size: 'md', alpha: end(1.0, 1.8) });
      L('qr', '<Q⊃R>', [(DOMINO3[1] + DOMINO3[2]) / 2 + 0.1, DOMINO.floor + DOMINO.h + 1.2, 0], { lang: 'zxx', size: 'md', alpha: end(1.6, 2.4) });
      L('pr', theoremsOf(SYLLOGISM)[0], [0, -1.55, 0], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: end(11.0, 11.8) });
    }
    if (scene.id === 'schema') {
      // as in regress: neighbouring lines alternate high and low
      const k = Math.min(SCHEMA_XS.length - 1, Math.floor(local / (scene.dur / SCHEMA_XS.length))); const x = SCHEMA_XS[k]; const t0 = k * (scene.dur / SCHEMA_XS.length);
      const lines = schemaOf(x).filter((l, j) => l.f && j >= 4).map((l) => l.f);
      lines.forEach((f, j) => L(`s${j}`, f, [STONES[j][0], STONES[j][1] + 0.75 + (j % 2) * 0.45, STONES[j][2]], { lang: 'zxx', size: 'xs', tone: j === 3 ? 'gold' : 'light', alpha: fade(local, t0 + 0.3 + j * 0.3, t0 + 0.8 + j * 0.3, t0 + scene.dur / SCHEMA_XS.length - 0.4, t0 + scene.dur / SCHEMA_XS.length) }));
      L('x', `x = ${x}`, [0, 1.6, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, t0 + 0.2, t0 + 0.6, t0 + scene.dur / SCHEMA_XS.length - 0.4, t0 + scene.dur / SCHEMA_XS.length) });
    }
    if (scene.id === 'weigh') {
      const w = weighState(local); const g = scaleGeometry(w.angle); const s = WEIGHED[w.which];
      const at = WEIGH_AT[w.which]; const until = WEIGH_AT[w.which + 1] ?? scene.dur;
      L('formula', s, [0, 2.75, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, at + 0.6, at + 1.2, until - 0.6, until) });
      L('pl', `true in ${trueCount(s)} of 4`, [g.panL[0], g.panL[1] - 0.6, 0], { alpha: fade(local, Math.max(4.4, at + 0.6), Math.max(5.2, at + 1.2), until - 0.6, until) });
      L('pr', 'all 4 cases', [g.panR[0], g.panR[1] - 0.6, 0], { alpha: end(5.2, 6.0) });
    }
    if (scene.id === 'explode') {
      L('top', '<P∧~P>', [FLOOD.top[0], FLOOD.top[1] + 0.6, 0], { lang: 'zxx', size: 'md', tone: 'ember', alpha: end(1.0, 1.8) });
      FLOOD.below.forEach((c, k) => L(`x${k}`, ANYTHING[k], [c[0], c[1] - 0.6, 0], { lang: 'zxx', size: 'md', alpha: end(5.4 + k * 0.4, 6.0 + k * 0.4) }));
    }
    return out;
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });

  /** A frame of the hold: the derivation's last line in chalk, flowing from the line before (time is real time). */
  function holdFrame(s, prev, mix, time) {
    const key = (x) => `say:${lastLine(x)}`;
    return {
      from: F.get(key(prev)), to: F.get(key(s)), fromKey: key(prev), toKey: key(s),
      mix, lift: 0.6, stagger: 0.3, jitter: 1.2, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } },
      labels: [{ id: 'goal', text: `goal: ${HOLD.goal}`, at: [0, 2.1, 0], tone: 'gold', size: 'sm', lang: 'zxx', alpha: 1 }],
      bodies: [pool(), ...textBodies(key(s), Math.min(1, Math.max(0, (mix - 0.85) / 0.15)))],
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
