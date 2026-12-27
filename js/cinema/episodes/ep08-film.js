/**
 * Episode 8 of the GEB cinema, "Typographical number theory": the screenplay (ep08-play.js) and its formations
 * (ep08-forms.js) made into a pure function of time (js/cinema/film.js), with labels and solid bodies by time.
 *
 * Bodies: channel 2 wood, brass and thread (tally sticks with iron notches, the odometer wheel and its pawl, the net, the
 * fence), channel 3 stone (the pebble stacks, the dominoes). The wheel turns one tooth per S (wheelAngle), the net drops
 * over the numbers, each domino tips by fallAngle; all are functions of time shared with the proofs (ep08-rigor.js).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), index, holds, hold: null, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { tnt } from '../../core/geb/index.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { drift } from '../camera.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep08-play.js';
import { FLOOR_Y, textsOf, createForms, STICK_Y, STICK_T, stickAt, pebblesOf, PEBBLE_R, STACK_Y, FENCE, dominoPose, netPaths, OPEN_X, openPebbles, SQUARE_AT, squarePebbles, WAX, lineAt, STAMP, BANKS, BANK, ropePath } from './ep08-forms.js';
import { rod, legsUnder, leanLimit } from './ep08-stand.js';
import { stickOf, ODOMETER, wheelAngle, ROW, postX, DOMINOES, dominoX, fallAngle, FENCE_CLAIM, openRow, ONE_PLUS_ONE, LEMMA, COMM, DISASTER1, checkTNT2 } from './ep08-rigor.js';

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
const CLICK = Object.freeze({ start: 5.4, every: 0.9, count: 9 });
/** How many S the wheel has counted at local time t, as a smooth count (each click eased over a third of a second). */
const clicks = (local) => { const u = (local - CLICK.start) / CLICK.every; if (u <= 0) return 0; const k = Math.min(CLICK.count, Math.floor(u)); return Math.min(CLICK.count, k + span(u - k, 0, 0.35)); };
const NET_DROP = [5.6, 8.2];
const PRESS = (k) => 14.8 + k * 0.62; // when line k of the derivation is stamped
const HOLD_CAMERA = Object.freeze({ pos: [1.6, 2.6, 9.0], look: [1.6, 2.0, 0], fov: 42, span: 8, phone: Object.freeze({ look: [0, 2.8, 0], span: 5 }) });

/** The readable strings of a formation as crisp text bodies on their faces (grains of the same channel hand over to them). */
const textBodies = (key, solid) => textsOf(key).map((t, k) => ({ id: `tx${k}-${t.s}`, kind: 'text', text: t.s, pos: [t.c[0], t.c[1], t.c[2] + 0.03], height: t.h, font: 'mono', material: 'chalk', channel: t.ch, solid }));
/** A shot's strings stand solid once the shot has settled, and fade before the next shot moves their grains. */
function textSolid(scene, local) {
  const done = scene.shots.filter((s) => s.at <= local); const cur = done.at(-1); if (!cur) return 0;
  const next = scene.shots.find((s) => s.at > cur.at);
  return solidity(local, cur.at + Math.max(cur.dur, 0.3), Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
}
const keyNow = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1)?.key ?? null;

/**
 * The episode's parts without the film: its forms, and its labels and bodies by scene id. The newer deep dives
 * (ep08-dive.js) build their own scenes and hand the episode's scenes back to these.
 */
export function filmParts({ glyph = glyphPoints, n = 12000 } = {}) {
  const F = createForms({ glyph, n });

  const shotsUpTo = (scene, local) => scene.shots.filter((s) => s.at <= local);
  function shotSolid(scene, local) {
    const cur = shotsUpTo(scene, local).at(-1); if (!cur) return 0;
    const next = scene.shots.find((s) => s.at > cur.at);
    return solidity(local, cur.at + cur.dur, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
  }
  /** A tally stick as bodies: the wood, and an iron notch for every S. */
  function stickBodies(id, numeral, solid, { cx = 0, x0 = null } = {}) {
    const s = x0 === null ? stickAt(numeral, cx) : stickOf(numeral, x0);
    const from = s.notches.length ? s.notches[0] - 0.35 : cx - s.length / 2;
    return [{ id: `${id}-wood`, kind: 'bar', material: 'wood', channel: 2, solid, a: [from, STICK_Y, 0], b: [from + s.length, STICK_Y, 0], thick: STICK_T },
      ...s.notches.map((x, k) => ({ id: `${id}-n${k}`, kind: 'bar', material: 'iron', channel: 2, solid, a: [x, STICK_Y - 0.2, STICK_T + 0.027], b: [x, STICK_Y + 0.2, STICK_T + 0.027], thick: 0.025 })),
      ...legsUnder(`${id}-wood`, from, from + s.length, 0, STICK_Y - STICK_T, solid, 2)];
  }
  /** The wax tablet stands on two thin rods behind it. */
  const waxStand = (solid) => [-1, 1].map((k) => rod(`derive-wax-leg${k < 0 ? 'L' : 'R'}`, [WAX.c[0] + k * WAX.size[0] * 0.32, WAX.c[1] - WAX.size[1] / 2 + 0.3, WAX.c[2] - WAX.size[2] / 2 - 0.028], solid, 3));
  /** The stamp hangs on a thin rod from a short rail just above the tablet, over the stamp's travel only; the rail rests on
   *  the tablet's top edge on two short brackets. */
  const TOP = WAX.c[1] + WAX.size[1] / 2;
  const HOIST = Object.freeze({ y: TOP + 0.4, x0: -2.5, x1: 3.4, z: 0.6 });
  const hoist = (at, solid) => [
    { id: 'derive-hoist-rail', kind: 'bar', material: 'iron', channel: 2, solid, a: [HOIST.x0, HOIST.y, HOIST.z], b: [HOIST.x1, HOIST.y, HOIST.z], thick: 0.018 },
    ...[['L', HOIST.x0 + 0.08], ['R', HOIST.x1 - 0.08]].map(([s, x]) => ({ id: `derive-hoist-bracket${s}`, kind: 'bar', material: 'iron', channel: 2, solid, a: [x, HOIST.y - 0.02, HOIST.z], b: [x, TOP + 0.004, WAX.c[2]], thick: 0.016 })),
    { id: 'stamp-hanger', kind: 'bar', material: 'iron', channel: 2, solid, a: [at[0], HOIST.y - 0.03, HOIST.z], b: [at[0], at[1] + STAMP.r + 0.006, at[2]], thick: 0.018 },
  ];
  /** A domino tips on a thin iron hinge under its right edge (in the sand), on a pin to the floor. */
  const pivot = (id, x, solid) => [{ id: `${id}-hinge`, kind: 'bar', material: 'iron', channel: 3, solid, a: [x, FLOOR_Y - 0.02, -0.33], b: [x, FLOOR_Y - 0.02, 0.33], thick: 0.016 }, rod(`${id}-pin`, [x, FLOOR_Y - 0.04, 0], solid, 3, { thick: 0.016 })];
  function fenceBodies(solid) {
    const out = [];
    for (let k = 0; k < ROW.count; k += 1) out.push({ id: `post${k}`, kind: 'bar', material: 'wood', channel: 2, solid, a: [postX(k), FENCE.y0, 0], b: [postX(k), FENCE.y1, 0], thick: 0.07 }, rod(`fence-post${k}-pin`, [postX(k), FENCE.y0 - 0.004, 0], solid, 2));
    FENCE.rails.forEach((y, r) => out.push({ id: `rail${r}`, kind: 'bar', material: 'wood', channel: 2, solid, a: [postX(0) - 0.3, y, 0.113], b: [postX(ROW.count - 1) + 0.3, y, 0.113], thick: 0.04 }));
    return out;
  }
  function bodiesAt(scene, local) {
    const out = [];
    const end = scene.dur + 0.05;
    switch (scene.id) {
      case 'numerals': { const key = shotsUpTo(scene, local).at(-1)?.key; const m = key && /^numeral:(\d)$/.exec(key); if (m) out.push(...stickBodies('st', tnt.numeral(+m[1]), shotSolid(scene, local))); break; }
      case 'coda': if (local < 11) out.push(...stickBodies('st', 'SSS0', solidity(local, 4.0, 11.05))); break;
      case 'successor': {
        const s = solidity(local, 4.0, end); const c = ODOMETER.c;
        out.push({ id: 'wheel', kind: 'gear', material: 'brass', channel: 2, solid: s, pos: c, radius: ODOMETER.r, teeth: ODOMETER.teeth, thick: 0.3, angle: -0.45 * (2 * Math.PI / ODOMETER.teeth) + wheelAngle(clicks(local)) });
        const kick = Math.max(0, Math.sin(Math.PI * Math.min(1, (((local - CLICK.start) / CLICK.every) % 1) / 0.35))) * (local > CLICK.start && clicks(local) < CLICK.count ? 1 : 0);
        out.push({ id: 'pawl', kind: 'bar', material: 'iron', channel: 2, solid: s, a: [c[0] + ODOMETER.r + 0.75, c[1] + 0.9, 0.1], b: [c[0] + ODOMETER.r + 0.1 + 0.08 * kick, c[1] + 0.25 + 0.12 * kick, 0.1], thick: 0.05 });
        out.push(rod('successor-wheel-axle', [c[0], c[1], -0.15 - 0.026], s, 2), rod('successor-pawl-post', [c[0] + ODOMETER.r + 0.75, c[1] + 0.9 - 0.05, 0.1 - 0.072], s, 2));
        break;
      }
      case 'open': { const s = solidity(local, 4.0, end);
        out.push({ id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: PEBBLE_R, points: openRow().flatMap(({ b }) => openPebbles(b)) });
        openRow().forEach(({ b }) => { if (b) out.push(rod(`open-stack${b}-pin`, [OPEN_X(b), STACK_Y - 0.004, 0], s, 3)); }); break; }
      case 'translate': { const s = solidity(local, 4.0, end);
        out.push({ id: 'squares', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: 0.15, points: SQUARE_AT.flatMap(([b, cx]) => squarePebbles(b, cx)) });
        // a thin pin under the outer pebbles of each square's bottom row
        SQUARE_AT.forEach(([b, cx], k) => { const row = squarePebbles(b, cx).filter((p) => p[1] < -0.89); const xs = [...new Set([row[0][0], row.at(-1)[0]])];
          xs.forEach((x, i) => out.push(rod(`translate-square${k}-pin${i}`, [x, row[0][1] - 0.15 - 0.004, 0], s, 3))); }); break; }
      case 'derive': {
        const s = solidity(local, 4.0, end);
        out.push({ id: 'wax', kind: 'slab', material: 'wax', channel: 3, solid: s, pos: WAX.c, size: WAX.size });
        // the stamp rests at the right, then visits each line: moving there, pressing in, lifting off
        const k = Math.max(0, Math.min(ONE_PLUS_ONE.length - 1, Math.floor((local - PRESS(0) + 0.3) / 0.62)));
        const u = local < PRESS(0) - 0.3 ? -1 : (local - PRESS(k) + 0.3) / 0.62;
        const rest = [3.0, 1.2, 0.9]; const at = lineAt(k); const spot = [at[0] - 0.55, at[1], 0.0];
        const prev = k ? [lineAt(k - 1)[0] - 0.55, lineAt(k - 1)[1], 0] : rest;
        const slide = u < 0 ? 0 : Math.min(1, u / 0.4); const pressIn = u < 0.4 ? 0 : Math.sin(Math.PI * Math.min(1, (u - 0.4) / 0.6));
        const base = u < 0 || local > PRESS(ONE_PLUS_ONE.length - 1) + 0.8 ? rest : prev.map((v, d) => v + (spot[d] - v) * slide);
        out.push({ id: 'stamp', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: [base[0], base[1], 0.6 - 0.35 * pressIn], radius: STAMP.r, thick: STAMP.thick });
        out.push(...waxStand(s), ...hoist([base[0], base[1], 0.6 - 0.35 * pressIn], s));
        break;
      }
      case 'rope': {
        const s = solidity(local, 4.0, end); const sag = 0.25 + span(local, 11.6, 13.8) * 0.5; const snap = span(local, 13.8, 15.2);
        BANKS.forEach((c, k) => out.push({ id: `bank${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: c, size: BANK }, ...legsUnder(`rope-bank${k}`, c[0] - BANK[0] / 2, c[0] + BANK[0] / 2, c[2], c[1] - BANK[1] / 2, s, 3)));
        out.push({ id: 'thin', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: ropePath(1.0, sag, snap), thick: 0.03 });
        const thick = ropePath(0.1, 0.35)[0].map((p, i, a) => (i === 0 ? [p[0] + 0.11, p[1], p[2]] : i === a.length - 1 ? [p[0] - 0.11, p[1], p[2]] : p));
        out.push({ id: 'thick', kind: 'tubes', material: 'root', channel: 2, solid: s, paths: [thick], thick: 0.11 });
        break;
      }
      case 'supernatural': out.push(...fenceBodies(solidity(local, 4.0, end))); break;
      case 'clash': { const s = solidity(local, 4.0, end); out.push(...stickBodies('a', 'S0', s, { cx: -1.7 }), ...stickBodies('b', '0', s, { cx: 1.7 })); break; }
      case 'disaster':
      case 'guard': {
        const s = solidity(local, 4.0, end);
        out.push({ id: 'wax', kind: 'slab', material: 'wax', channel: 3, solid: s, pos: WAX.c, size: WAX.size });
        out.push({ id: 'stamp', kind: 'disc', material: 'brass', channel: 2, solid: s, pos: [3.0, 1.2, 0.6], radius: STAMP.r, thick: STAMP.thick });
        out.push(...waxStand(s), ...hoist([3.0, 1.2, 0.6], s));
        break;
      }
      case 'quantifier': {
        const s = solidity(local, 4.4, end);
        out.push({ id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: PEBBLE_R, points: Array.from({ length: ROW.count }, (_, k) => pebblesOf(k)).flat() });
        for (let k = 1; k < ROW.count; k += 1) out.push(rod(`quantifier-stack${k}-pin`, [postX(k), STACK_Y - 0.004, 0], s, 3));
        const drop = span(local, NET_DROP[0], NET_DROP[1]);
        out.push({ id: 'net', kind: 'tubes', material: 'thread', channel: 2, solid: s, paths: netPaths(drop), thick: 0.018, ...(drop < 1 ? { float: 'thrown: the net in the air until it lands on the row' } : {}) });
        break;
      }
      case 'fence': out.push(...fenceBodies(solidity(local, 4.4, end))); break;
      case 'beyond': out.push(...fenceBodies(solidity(local, 4.0, end))); break;
      case 'lemma':
      case 'comm':
      case 'induction': {
        const s = solidity(local, 3.4, end); const start = scene.id === 'induction' ? DOMINOES.start : 8.0;
        const th = Array.from({ length: DOMINOES.count }, (_, k) => fallAngle(k, local, start));
        for (let k = 0; k < DOMINOES.count; k += 1) {
          const lean = k < DOMINOES.count - 1 ? Math.min(th[k], leanLimit(dominoX(k), dominoX(k + 1), th[k + 1], DOMINOES.w, DOMINOES.h)) : th[k];
          const p = dominoPose(k, lean); out.push({ id: `d${k}`, kind: 'slab', material: 'stone', channel: 3, solid: s, pos: p.pos, rot: p.rot, size: [DOMINOES.w, DOMINOES.h, 0.7] }, ...pivot(`domino-d${k}`, dominoX(k) + DOMINOES.w, s));
        }
        break;
      }
      default: break;
    }
    const key = keyNow(scene, local);
    if (key) out.push(...textBodies(key, textSolid(scene, local)));
    return out;
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    if (scene.id === 'numerals') {
      const key = shotsUpTo(scene, local).at(-1)?.key; const m = key && /^numeral:(\d)$/.exec(key);
      if (m) { const sh = shotsUpTo(scene, local).at(-1); L('n', `${tnt.numberOf(tnt.numeral(+m[1]))}`, [0, -0.75, 0], { size: 'lg', tone: 'gold', alpha: fade(local, sh.at + sh.dur, sh.at + sh.dur + 0.5, (scene.shots.find((s) => s.at > sh.at)?.at ?? scene.dur) - 0.4, (scene.shots.find((s) => s.at > sh.at)?.at ?? scene.dur)) }); }
    }
    if (scene.id === 'successor') {
      const k = Math.round(clicks(local) - 0.49); const s = tnt.numeral(Math.max(0, k));
      L('num', s, [0, -0.95, 0], { lang: 'zxx', size: 'lg', tone: 'gold', alpha: end(4.4, 5.0) });
      L('val', `= ${tnt.value(s)}`, [0, -1.45, 0], { alpha: end(4.6, 5.2) });
    }
    if (scene.id === 'open') {
      openRow().forEach(({ b, holds }) => L(`o${b}`, holds ? '✓' : '✗', [OPEN_X(b), STACK_Y + 0.35 + b * 0.19, 0], { tone: holds ? 'gold' : 'dim', size: 'md', alpha: end(6.8 + b * 0.3, 7.4 + b * 0.3) }));
      for (let b = 0; b < 4; b += 1) L(`n${b}`, `b=${tnt.numeral(b)}`, [OPEN_X(b), STACK_Y - 0.4 - (b % 2) * 0.22, 0], { lang: 'zxx', size: 'md', alpha: end(4.6 + b * 0.2, 5.2 + b * 0.2) });
      L('ex', '∃b: true', [OPEN_X(1), 1.6, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(11.4, 12.2) });
      L('all', '∀b: false', [OPEN_X(5), 1.6, 0], { lang: 'zxx', size: 'md', tone: 'ember', alpha: end(16.8, 17.6) });
    }
    if (scene.id === 'translate') {
      SQUARE_AT.forEach(([b, cx], k) => L(`q${k}`, b ? `${b}·${b} = ${b * b}` : '2: no square', [cx, -1.45, 0], { size: 'md', tone: b ? 'light' : 'ember', alpha: end(10.8 + k * 0.4, 11.4 + k * 0.4) }));
    }
    if (scene.id === 'derive') {
      L('ax', '∀a:(a+0)=a', [-1.6, 2.05, 0.2], { lang: 'zxx', size: 'md', tone: 'gold', alpha: fade(local, 1.0, 1.8, 13.8, 14.4) });
      L('sp', '(SS0+0)=SS0', [-1.6, 1.55, 0.2], { lang: 'zxx', size: 'md', alpha: fade(local, 6.6, 7.4, 13.8, 14.4) });
      ONE_PLUS_ONE.forEach((l, k) => { const p = lineAt(k); L(`l${k}`, `${l.f}   ${l.by}`, [p[0] + 1.1, p[1], 0.2], { lang: 'zxx', size: 'xs', tone: k === ONE_PLUS_ONE.length - 1 ? 'gold' : 'light', alpha: end(PRESS(k) + 0.35, PRESS(k) + 0.7) }); });
    }
    if (scene.id === 'lemma' || scene.id === 'comm') {
      const claim = scene.id === 'lemma' ? LEMMA : COMM;
      L('claim', claim, [-1.0, 1.6, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(1.0, 1.8) });
      L('base', scene.id === 'lemma' ? 'base: (d+S0)=(Sd+0)' : 'base: (c+0)=(0+c)', [-2.0, 1.15, 0], { lang: 'zxx', size: 'xs', alpha: end(4.4, 5.0) });
      L('step', scene.id === 'lemma' ? 'step: c ⟶ Sc' : 'step: d ⟶ Sd, using the lemma', [0.6, 0.4, 0], { lang: 'zxx', size: 'xs', alpha: end(6.4, 7.0) });
    }
    if (scene.id === 'clash') L('neq', '≠', [0, 1.15, 0], { size: 'xl', tone: 'ember', alpha: end(5.0, 5.8) });
    if (scene.id === 'disaster' || scene.id === 'guard') {
      const lines = DISASTER1; const faults = checkTNT2(lines); const badLine = faults.length ? Number(/line (\d+)/.exec(faults[0])[1]) : 0;
      let k = 0;
      lines.forEach((l, j) => { if (!l.f) return; const p = lineAt(k * 0.66); const wrong = scene.id === 'guard' && j + 1 === badLine; const last = j === lines.length - 1;
        L(`l${j}`, `${wrong ? '✗ ' : ''}${l.f}   ${l.by}`, [p[0] + 1.1, p[1] + 0.1, 0.2], { lang: 'zxx', size: 'xs', tone: wrong || (last && scene.id === 'disaster') ? 'ember' : 'light', alpha: end(1.0 + k * 0.5, 1.4 + k * 0.5) }); k += 1; });
      if (scene.id === 'guard') L('why', faults[0].replace(/^line \d+: /, ''), [0.2, -1.55, 0.2], { size: 'xs', tone: 'ember', alpha: end(7.0, 7.8) });
    }
    if (scene.id === 'rope') {
      L('thin', 'finitistic reasoning', [0, 1.5, 0], { size: 'sm', alpha: fade(local, 6.4, 7.2, 13.8, 14.6) });
      L('thick', 'a system as strong as TNT', [0, -0.85, 0], { size: 'sm', tone: 'gold', alpha: end(12.6, 13.4) });
    }
    if (scene.id === 'supernatural') L('far', 'no numeral names these', [postX(13.5), 0.9, 0], { tone: 'dim', alpha: end(6.4, 7.2) });
    if (scene.id === 'quantifier') {
      for (let k = 0; k < 4; k += 1) L(`k${k}`, tnt.numeral(k), [postX(k), STACK_Y - 0.4, 0], { lang: 'zxx', size: 'md', alpha: end(4.6 + k * 0.3, 5.2 + k * 0.3) });
      L('dots', '… without end', [postX(8), STACK_Y - 0.4, 0], { alpha: end(6.0, 6.8) });
    }
    if (scene.id === 'fence') {
      const inst = tnt.instances(FENCE_CLAIM, [0, ROW.count - 1]);
      inst.forEach((row, k) => L(`ok${k}`, '✓', [postX(k), FENCE.y1 + 0.3, 0], { tone: 'gold', size: 'md', alpha: row.holds ? end(6.2 + k * 0.45, 6.6 + k * 0.45) : 0 }));
      inst.slice(0, 3).forEach((row, k) => L(`i${k}`, row.instance, [postX(k) + 0.4, FENCE.y1 + 0.85 + k * 0.52, 0], { lang: 'zxx', size: 'md', alpha: end(6.2 + k * 0.45, 6.8 + k * 0.45) }));
      L('u', `${FENCE_CLAIM}  ?`, [2.4, 2.4, 0], { lang: 'zxx', size: 'md', tone: 'ember', alpha: end(16.6, 17.4) });
    }
    if (scene.id === 'induction') {
      L('base', '(0+0)=0', [-4.9, 0.6, 0], { lang: 'zxx', size: 'md', tone: 'gold', alpha: end(1.2, 2.0) });
      L('step', 'a ⟶ Sa', [-1.0, 0.6, 0], { lang: 'zxx', size: 'md', alpha: end(6.0, 6.8) });
      L('peano', 'Peano\'s fifth postulate, as a rule', [-1.0, 1.15, 0], { size: 'xs', alpha: end(11.2, 12.0) });
    }
    if (scene.id === 'beyond') L('far', 'Gödel\'s fence: ahead', [postX(13.5), 0.9, 0], { tone: 'dim', alpha: end(5.0, 5.8) });
    return out;
  }

  return { F, labelsAt, bodiesAt, textBodies };
}

/** A dive (ep0Nd*.js) passes its own play, index and credit; its scenes reuse this film's scenes by id. */
export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const { F, labelsAt, bodiesAt } = filmParts({ glyph, n });
  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  /** A frame of the hold: the learner's term in grains of light, flowing from the one before (time is real time). */
  function holdFrame(s, prev, mix, time) {
    return {
      from: F.get(`term:${prev}`), to: F.get(`term:${s}`), fromKey: `term:${prev}`, toKey: `term:${s}`,
      mix, lift: 0.6, stagger: 0.3, jitter: 1.2, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } },
      labels: [{ id: 'val', text: `names ${tnt.value(s)}`, at: [0, 2.2, 0], tone: 'gold', size: 'sm', alpha: 1 }],
      bodies: textBodies(`term:${s}`, Math.min(1, Math.max(0, (mix - 0.85) / 0.15))),
    };
  }
  return play === PLAY ? { ...film, hold: HOLD, holdFrame } : film;
}
