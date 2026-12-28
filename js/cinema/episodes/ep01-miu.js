/**
 * Episode 1 of the GEB cinema, "The MIU game" (docs/rebuild/cinema/01-BRIEF.md): the screenplay (ep01-play.js) made
 * into a pure function of time. Formations are built once and cached by key (ep01-forms.js); frameAt(t) only picks keys
 * and computes the mix, the lift, the camera and the labels from t, so any moment can be drawn again exactly.
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame(s, prev, mix, time), index, holds, hold, credit }
 *   glyph(ch, k, { height, seed }) -> Float32Array(k*3): letters as sand (js/cinema/glyphs.js glyphPoints in the page)
 */
import { timeline } from '../../core/cinema/index.js';
import { span } from '../../core/cinema/timeline.js';
import { miu } from '../../core/geb/index.js';
import { glyphPoints } from '../glyphs.js';
import { path, drift } from '../camera.js';
import { solidity } from '../../core/cinema/bodies.js';
import { PLAY, INDEX, CREDIT } from './ep01-play.js';
import { createForms } from './ep01-forms.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROOT = 'roots grow in curves';

const DEFAULT_SIZE = 6;
const HOLD = Object.freeze({ id: 'play', start: 'MI', goal: 'MUI', maxMoves: 10 });
const HOLD_CAMERA = Object.freeze({ pos: [0, 1.0, 11.6], look: [0, 0.2, 0], fov: 42 });
/** The hold's phone frame: the learner's string, whole, with room on both sides (js/core/cinema/phone.js phoneHoldView). */
const holdPhone = (w) => ({ look: [0, 0.35, 0], span: Math.max(5.2, w + 3.2), weight: 1, hold: true });

const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
/**
 * Where the tree's labels sit, by node, so that on a phone (the whole tree in 390 px) no string covers another or a rule
 * number: a string beside its star (s: below it towards the viewer 'z', beyond it along its thread 'out', back along it 'in',
 * to one side 'L'/'R', at distance d, raised y), a rule number on its own thread (f of the way from the parent, o to the side,
 * at height ry). Found by a search over the phone and desktop views of the threads scene; nodes not listed keep the defaults.
 */
const SPOT = Object.freeze({ 1: { f: 0.52, o: 0.5 }, 2: { s: 'R', d: 1, y: -0.35, f: 0.3, o: -0.15 }, 3: { y: -0.35, f: 0.3, o: 0.34 },
  4: { s: 'in', d: 0.8, y: 0.7, f: 0.3, o: 0.15 }, 5: { s: 'L', d: 1.3 }, 6: { s: 'in', d: 1.3, f: 0.6, o: 0.34, ry: 0.6 },
  7: { s: 'out', d: 1.3, y: 0.7, ry: 0 }, 8: { s: 'in', f: 0.52, o: 0.5, ry: 0.6 }, 9: { s: 'back', d: 1 }, 10: { s: 'L' } });
/** While only the first rings show (close up), rule numbers 2 and 5 sit on the other side of their threads, clear of their strings. */
const EARLY = Object.freeze({ 2: -0.5, 5: -0.5 });
const blendSpot = (o, w, i) => (EARLY[i] === undefined ? { ...o, w } : { ...o, w, o: EARLY[i] + ((o.o ?? 0.34) - EARLY[i]) * w });
function stringSpot(p, ux, uz, { s = 'z', d = 0.6, y = 0, w = 1 }) {
  const z = [p[0], p[1], p[2] + 0.62]; const at = spotOf(p, ux, uz, s, d); return at.map((v, k) => z[k] + (v + (k === 1 ? y : 0) - z[k]) * w);
}
function spotOf(p, ux, uz, s, d) {
  return s === 'out' ? [p[0] + ux * d, 0, p[2] + uz * d] : s === 'in' ? [p[0] - ux * d, 0, p[2] - uz * d] : s === 'back' ? [p[0], 0, p[2] - d]
    : s === 'L' ? [p[0] - d * 1.4, 0, p[2]] : s === 'R' ? [p[0] + d * 1.4, 0, p[2]] : [p[0], p[1], p[2] + 0.62];
}

export function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
  const F = createForms({ glyph, n });
  const ep = timeline.build(PLAY);

  // Every shot of every scene on one line of time; a shot flows from the formation before it.
  const shots = []; let size = DEFAULT_SIZE;
  for (const s of ep.scenes) for (const sh of s.shots) { size = sh.size ?? size; shots.push({ T: s.start + sh.at, key: sh.key, dur: sh.dur, lift: sh.lift ?? 0, stagger: sh.stagger ?? 0.35, size }); }
  const cam = path(ep.scenes.flatMap((s) => s.camera.map((k) => ({ ...k, t: s.start + k.at }))));
  const shotAt = (t) => { let k = 0; while (k + 1 < shots.length && shots[k + 1].T <= t) k += 1; return k; };

  const embers = ep.scenes.find((s) => s.id === 'embers');
  const emberStrings = embers.derives.filter((x) => typeof x === 'string');
  const emberRules = embers.derives.filter((x) => typeof x === 'number');
  const tree = F.tree;

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, ...o });
    const under = (x) => [x, F.LETTER_Y - F.HEIGHT * 0.78, 0];
    if (scene.id === 'rule1') L('x1', 'x', under(F.letterX('MIU', 0)), { tone: 'dim', size: 'lg', alpha: fade(local, 1.8, 2.8, 12, 13), lang: 'zxx' });
    if (scene.id === 'rule2') {
      const mid = (s, a, b) => (F.letterX(s, a) + F.letterX(s, b)) / 2;
      L('x2', 'x', under(mid('MIU', 1, 2)), { tone: 'dim', size: 'lg', alpha: fade(local, 1.6, 2.6, 4.6, 5.4), lang: 'zxx' });
      L('x3', 'x', under(mid('MIUIU', 1, 2)), { tone: 'dim', size: 'lg', alpha: fade(local, 7.4, 8.4, 12.6, 13.6), lang: 'zxx' });
      L('x4', 'x', under(mid('MIUIU', 3, 4)), { tone: 'light', size: 'lg', alpha: fade(local, 7.4, 8.4, 12.6, 13.6), lang: 'zxx' });
    }
    if (scene.id === 'question') {
      L('q-start', 'the axiom', [-2.7, -1.1, 0], { tone: 'gold', size: 'md', alpha: fade(local, 2.2, 3.2) });
      L('q-goal', 'the goal?', [2.7, -1.1, 0], { tone: 'dim', size: 'md', alpha: fade(local, 3.6, 4.6) });
    }
    if (scene.id === 'threads' || scene.id === 'endless') {
      const reveal = scene.id === 'threads' ? [0.5, 3.6, 8.2, 13.2, 18.4] : [-9, -9, -9, -9, -9];
      tree.nodes.forEach((x, i) => {
        if (x.depth > 3) return;
        const away = scene.id === 'endless' ? 1 - span(local, 0.2, 1.0) : 1;
        const a = span(local, reveal[x.depth] + 1.2, reveal[x.depth] + 2.4) * (i === 0 ? 1 : away);
        // the spread layout glides in as the third ring arrives and the camera rises to show the whole tree
        const w = scene.id === 'threads' ? span(local, 13.0, 14.0) : 1; const o = blendSpot(SPOT[i] ?? {}, w, i); const p = tree.flat[i];
        const q = i > 0 ? tree.flat[x.parent] : p; const dx = p[0] - q[0]; const dz = p[2] - q[2]; const len = Math.hypot(dx, dz) || 1;
        L(`s-${i}`, x.s, stringSpot(p, dx / len, dz / len, o), { tone: i === 0 ? 'gold' : x.s === 'MUI' ? 'thread' : 'light', size: x.depth >= 3 ? 'sm' : 'md', alpha: a, lang: 'zxx' });
        if (i > 0) {
          const f = o.f ?? 0.45; const side = o.o ?? 0.34;
          L(`r-${i}`, String(x.rule), [q[0] + dx * f - (dz / len) * side, o.ry ?? 0.3, q[2] + dz * f + (dx / len) * side], { tone: 'thread', size: 'xs', alpha: a * 0.9 });
        }
      });
    }
    if (scene.id === 'outside') {
      L('m-1', 'one I left over', [-18, 0, 0], { tone: 'ember', size: 'sm', alpha: fade(local, 9.4, 10.6) });
      L('m-2', 'two I left over', [18, 0, 0], { tone: 'light', size: 'sm', alpha: fade(local, 10.2, 11.4) });
    }
    if (scene.id === 'embers') {
      const sh = scene.shots; let k = -1;
      for (let i = 0; i < sh.length; i += 1) if (sh[i].at <= local) k = i;
      if (k >= 0) {
        const a = fade(local, sh[k].at, sh[k].at + 0.7, 21.2, 22);
        L(`e-s${k}`, emberStrings[k], [-1.7, 3.45, 0], { size: emberStrings[k].length > 9 ? 'sm' : 'md', alpha: a, lang: 'zxx' });
        L(`e-n${k}`, String(miu.countI(emberStrings[k])), [1.75, 1.0, 0], { tone: 'ember', size: 'xl', alpha: a });
        if (k > 0) L(`e-r${k}`, `rule ${emberRules[k - 1]}`, [1.75, 0.05, 0], { tone: emberRules[k - 1] === 3 ? 'ember' : 'light', size: 'xs', alpha: a });
      }
    }
    if (scene.id === 'shadow') {
      L('sh-0', '0', [3.4, 0.55, 0], { tone: 'dim', size: 'xl', alpha: fade(local, 1.6, 2.8, 12.4, 13.6) });
      L('sh-1', 'count of I', [3.4, -0.45, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 2.0, 3.2, 12.4, 13.6) });
    }
    return out;
  }

  /** Solid bodies (docs/rebuild/cinema/02-MATTER.md): the granite tablet of the axiom, the mycelium of derivations as real
   *  roots, the iron sieve that holds the embers. Fire, ash, sand and starlight stay grains: that is their nature. */
  function bodiesAt(scene, local) {
    const out = [];
    if (scene.id === 'axiom') {
      const s = F.slabOf('MI'); const solid = solidity(local, 4.0, scene.dur + 0.05);
      out.push({ id: 'tablet', kind: 'slab', material: 'stone', channel: 2, solid, pos: s.pos, size: s.size });
      // the tablet stands on two granite posts near its ends, set into the sand; the middle stays clear for the axiom's line
      const foot = s.pos[1] - s.size[1] / 2; const FLOOR_Y = -1.9;
      for (const k of [-1, 1]) out.push({ id: `tablet-post${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 2, solid, pos: [k * s.size[0] * 0.38, (FLOOR_Y + foot) / 2, s.pos[2]], size: [s.size[0] * 0.12, foot - FLOOR_Y, s.size[2] * 1.4] });
      // The axiom cut in gold into the granite: the letters' grains settle, then the cut letters read crisp.
      out.push({ id: 'axiom-text', kind: 'text', material: 'gold', channel: 2, solid, text: 'MI', font: 'serif', pos: [0, F.LETTER_Y, -0.24], height: F.HEIGHT * 0.95 });
    }
    if (scene.id === 'threads') out.push({ id: 'roots', kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 3, solid: solidity(local, 21.6, scene.dur + 0.4), paths: F.rootPaths(4), thick: 0.035, float: 'the derivation tree drawn as roots in the air: a diagram of moves, not a plant in soil' });
    if (scene.id === 'embers') out.push({ id: 'sieve', kind: 'grid', material: 'iron', channel: 2, solid: solidity(local, 3.4, scene.dur - 0.6), xs: F.SIEVE_XS, ys: F.SIEVE_YS, z: -0.45, thick: 0.035 });
    return out;
  }

  function frameAt(t) {
    const u = Math.min(Math.max(t, 0), ep.total);
    const k = shotAt(u); const sh = shots[k]; const prev = shots[Math.max(0, k - 1)];
    const mix = sh.dur > 0 ? Math.min(1, Math.max(0, (u - sh.T) / sh.dur)) : 1;
    const { scene, local } = timeline.locate(ep, u);
    return {
      from: F.get(prev.key), to: F.get(sh.key), fromKey: prev.key, toKey: sh.key,
      mix, lift: sh.lift, stagger: sh.stagger, jitter: 1.7, time: u,
      size: prev.size + (sh.size - prev.size) * mix, glow: 1,
      camera: drift(cam(u), u),
      labels: labelsAt(scene, local),
      bodies: bodiesAt(scene, local),
    };
  }

  /** A frame of the interactive hold: the learner's last string flowing into the new one (time is real time). */
  function holdFrame(s, prevS, mix, time) {
    const w = Math.max(F.stringWidth(s), F.stringWidth(prevS));
    return {
      from: F.get(F.stringKey(prevS)), to: F.get(F.stringKey(s)), fromKey: F.stringKey(prevS), toKey: F.stringKey(s),
      mix, lift: 0.9, stagger: 0.3, jitter: 1, time, size: DEFAULT_SIZE, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.6), span: Math.max(10.5, w + 2.5), phone: holdPhone(w) },
      labels: [],
    };
  }

  return { play: PLAY, ep, frameAt, holdFrame, index: INDEX, holds: ep.holds, hold: HOLD, credit: CREDIT, forms: F };
}
