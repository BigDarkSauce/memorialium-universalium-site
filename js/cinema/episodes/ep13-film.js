/**
 * Episode 13, "The incompleteness theorem": the screenplay (ep13-play.js) and its formations (ep13-forms.js) made into a
 * pure function of time by js/cinema/film.js, with labels pinned to the things and the bodies the grains become.
 * Bodies: channel 1 the ink pad and the sea; 2 the wax candle and stamp (with its wooden handle), the brass type, the iron
 * lock, the stone walls of the well, the roots of the fork, the brass cage; 3 the glass pane and mirror, the chalk paper,
 * the numeral's brass beads, the iceberg, the keys, the falling stone. The stamp dips, turns to the paper and presses
 * twice (the printed lines appear on the paper as it lifts); the iceberg rides the swell with the sea drawn over its
 * bulk; the stone falls past every mark of the well. Every verdict in a label is computed.
 * The hold (ep13-hold.js): the learner builds the row that differs from row n at place n (holdFrame draws it).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame, index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { diagonal, godel, quine } from '../../core/geb/index.js';
import { godelWorlds, liarWorlds, arithmoquine, excludedMiddle } from '../../core/geb/incompleteness-cinema.js';
import { glyphPoints } from '../glyphs.js';
import { drift } from '../camera.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep13-play.js';
import { createForms, TABLES, BASE_TABLE } from './ep13-forms.js';
import { fade, currentShot, shotSolid } from './ep12-forms.js';
import { legs } from './ep13-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROOT = 'a forking root grows in curves';

const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** How many numbers the well's label says were checked (tests/cinema-ep13.test.mjs and the rigor proof check them). */
export const WELL_CHECKED = 50000;

export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const world = godelWorlds()[0];
  const AQ = arithmoquine('a=S0', godel.encode, godel.TNT_CODES); const AQN = arithmoquine('~a=S0', godel.encode, godel.TNT_CODES);
  const phrase = quine.construction('has no proof')[1];

  function tableLabels(rows, L, a, { esc = true, cand = null } = {}) {
    const d = cand ?? diagonal.flipped(rows); const y = F.escapeY(rows.length);
    rows.forEach((_, r) => L(`r${r}`, r < BASE_TABLE.length ? `proof ${r + 1}` : 'added', [F.cellAt(r, 0)[0] - 0.95, F.cellAt(r, 0)[1], 0], { tone: r < BASE_TABLE.length ? 'dim' : 'gold', size: 'sm', alpha: a }));
    if (esc) L('esc', `${d.join('')} · ${diagonal.inTable(rows, d) ? 'a row' : 'in no row'}`, [0, y - 0.55, 0], { tone: 'light', alpha: a });
  }

  // the brass cage of proofs on two thin posts at its outer bars
  const cageLegs = (cage, g) => legs('table-cage-leg', cage, [g.xs[0], g.xs.at(-1)], Math.min(...g.ys) - 0.03, 0.05);

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = currentShot(scene, local).key;
    if (scene.id === 'liar') {
      L('flame', 'the sentence', [F.CANDLE[0] - 1.9, F.flameTip[1] + 0.2, F.CANDLE[2]], { tone: 'ember', alpha: end(6.0, 6.8) });
      L('image', 'what it claims', [F.CANDLE[0] + 1.4, F.flameTip[1] + 0.5, 2 * F.PANE[2] - F.CANDLE[2]], { tone: 'light', alpha: end(6.4, 7.2) });
      L('none', `values that fit: ${liarWorlds().length}`, [F.PANE[0] + F.PANE_S[0] / 2 + 1.2, F.PANE[1] - 0.6, F.PANE[2]], { tone: 'ember', alpha: end(11.0, 11.8) });
    }
    if (key.startsWith('stamp:')) {
      const at = (q) => [F.PAPER[0] - 1.05 + F.IMPRESS[q][0], F.PAPER[1] + F.IMPRESS[q][1], 0.12];
      // the printed lines, on the paper: the phrase in quotation marks, then bare (no lang: legible on phones too)
    }
    if (key.startsWith('subst:')) {
      const codes = [...'a=S0'].map((c) => godel.TNT_CODES[c]);
      codes.forEach((c, i) => L(`c${i}`, String(c), [F.slotX(i), 0.6 - F.SLOT_R - 0.32, 0], { tone: 'gold', alpha: fade(local, 5.6 + i * 0.3, 6.4 + i * 0.3, 10.4, 11.0) }));
      const cp = F.chainPoints();
      L('chain', `${group(AQ.g)} S's`, (cp[14]).map((v, i) => v + [0, -0.6, 0][i]), { tone: 'light', alpha: end(13.4, 14.2) });
      L('says', `${group(AQ.g)} = 1 : ${AQ.value ? 'true' : 'false'}`, [0.9, -0.5, 0], { tone: AQ.value ? 'gold' : 'ember', alpha: end(15.2, 16.0) });
      L('neg', `~a=S0 → not ${group(AQN.g)} = 1 : ${AQN.value ? 'true' : 'false'}`, [0.9, -1.1, 0], { tone: AQN.value ? 'gold' : 'ember', size: 'sm', alpha: end(17.0, 17.8) });
    }
    if (key === 'mirror' && scene.id === 'mirror') {
      L('uncle', 'uncle: no a with PROOF-PAIR(a, a′) and a′ = AQ(a″)', [0, 2.45, 0], { tone: 'thread', alpha: fade(local, 1.0, 1.8, 5.6, 6.2) });
      L('u', 'G = the uncle, with u for a″', [0, 2.45, 0], { tone: 'light', alpha: fade(local, 6.4, 7.0, 10.6, 11.2) });
      L('says', 'G: "no proof of AQ(u)" = itself', [0, 2.45, 0], { tone: 'gold', alpha: end(11.4, 12.0) });
      L('q', 'quotation ⟷ Gödel number', [-3.0, 1.2, 0], { tone: 'dim', size: 'sm', alpha: end(3.0, 3.8) });
      L('aq', 'quining ⟷ arithmoquining', [-3.0, 0.6, 0], { tone: 'dim', size: 'sm', alpha: end(3.6, 4.4) });
      L('falsity', 'false ⟷ no proof', [-3.0, 0.0, 0], { tone: 'dim', size: 'sm', alpha: end(4.2, 5.0) });
    }
    if (key === 'ice') {
      L('tip', 'provable', [F.TIP[0] + 1.3, F.TIP[1] + 0.3, 0.4], { tone: 'light', alpha: end(1.6, 2.4) });
      L('bulk', 'true', [F.BULK[0] + 2.2, F.BULK[1], 0.4], { tone: 'gold', alpha: end(5.6, 6.4) });
      L('G', `G: ${world.trueG ? 'true' : 'false'}, ${world.provG ? 'proved' : 'no proof'}`, [F.BULK[0], F.BULK[1] + 0.6, F.BULK[2] + F.BULK_S[2] / 2 + 0.3], { tone: 'gold', alpha: end(10.4, 11.2) });
    }
    if (key === 'lock') {
      L('hG', 'G', [F.HOLES[0][0], F.HOLES[0][1] + 0.55, 0.3], { tone: 'light', alpha: end(1.4, 2.2) });
      L('hN', 'not-G', [F.HOLES[1][0], F.HOLES[1][1] + 0.55, 0.3], { tone: 'light', alpha: end(1.8, 2.6) });
      L('keys', 'proofs', [F.RING[0] + 1.9, F.RING[1] - 0.6, F.RING[2]], { tone: 'dim', alpha: end(3.0, 3.8) });
      L('verdict', world.provG || world.provNotG ? 'one opens' : 'neither opens', [F.LOCK[0] + F.LOCK_R + 1.2, F.LOCK[1] + 0.3, 0.3], { tone: 'ember', alpha: end(5.8, 6.6) });
      L('lem', `G or not-G: ${excludedMiddle().every(Boolean) ? 'a theorem' : 'not a theorem'}`, [F.LOCK[0] + F.LOCK_R + 1.2, F.LOCK[1] - 0.3, 0.3], { tone: 'gold', alpha: end(11.2, 12.0) });
      L('con', '"TNT is consistent": no proof', [F.LOCK[0] - F.LOCK_R - 1.4, F.LOCK[1] - 0.9, 0.3], { tone: 'dim', alpha: end(16.6, 17.4) });
    }
    if (key === 'well') {
      for (let k = 0; k < F.LEVELS; k += 1) L(`k${k}`, `${k} ✓`, [F.WELL.x + 0.75, F.wellLevel(k), 0.3], { tone: 'light', size: 'md', alpha: fade(local, 5.2 + k * 0.9, 5.8 + k * 0.9, scene.dur - 0.8, scene.dur) * (1 - 0.12 * k) });
      L('all', '"no number proves G": no proof', [0, F.WELL.top + 0.5, 0.3], { tone: 'ember', alpha: end(11.2, 12.0) });
      L('mu', `MIU: ${group(WELL_CHECKED)} checked,`, [-2.9, -0.4, 0.3], { tone: 'dim', size: 'sm', alpha: end(6.0, 6.8) });
      L('mu2', 'none proves MU', [-2.9, -0.9, 0.3], { tone: 'dim', size: 'sm', alpha: end(6.4, 7.2) });
    }
    if (key.startsWith('fork:')) {
      const names = { TNT: 'TNT', G: 'TNT+G', '¬G': 'TNT+¬G', 'G,G′': '+G′', 'G,¬G′': '+¬G′', '¬G,G′': '+G′', '¬G,¬G′': '+¬G′' };
      F.forkNodes(+key.split(':')[1]).forEach((nd) => L(`n${nd.id}`, names[nd.id], [nd.p[0], nd.p[1] - 0.42, 0.2], { tone: nd.id.includes('¬') ? 'ember' : 'gold', alpha: end(1.6, 2.4) }));
      L('super', 'supernatural numbers', [2.2, -0.6, 0.2], { tone: 'ember', size: 'sm', lang: undefined, alpha: fade(local, 6.0, 6.8, 14.6, 15.2) });
      L('euclid', 'as with the parallel postulate', [-2.6, -1.3, 0.2], { tone: 'dim', size: 'sm', lang: undefined, alpha: end(11.6, 12.4) });
    }
    const m = /^table:(\d)$/.exec(key);
    if (m) tableLabels(TABLES[+m[1]], L, end(scene.id === 'table' ? 5.6 : 1.6, scene.id === 'table' ? 6.4 : 2.4), { esc: scene.id !== 'table' || local > 10.4 });
    return out;
  }

  // ---- the stamp's flight: dip in the pad, turn to the paper, press the quotation, then the phrase ----------------
  function stampPose(local) {
    const rest = F.STAMP; const down = [F.PAD[0], F.PAD[1] + F.STAMP_S[1] / 2 + 0.02, F.PAD[2]];
    const over = (q) => [F.PAPER[0] - 1.05 + F.IMPRESS[q][0], F.PAPER[1] + F.IMPRESS[q][1], 0.95];
    const press = (q) => [over(q)[0], over(q)[1], 0.03 + F.STAMP_S[1] / 2];
    let p = rest; let a = 0;
    if (local < 5.2) p = rest;
    else if (local < 7.0) p = lerp(rest, down, span(local, 5.2, 5.9) * (1 - span(local, 6.2, 7.0)));
    else if (local < 9.0) { p = lerp(rest, over(0), span(local, 7.0, 9.0)); a = (Math.PI / 2) * span(local, 7.0, 8.6); }
    else if (local < 10.2) { p = lerp(over(0), press(0), span(local, 9.0, 9.4) * (1 - span(local, 9.7, 10.2))); a = Math.PI / 2; }
    else if (local < 11.4) { p = lerp(over(0), over(1), span(local, 10.2, 11.4)); a = Math.PI / 2; }
    else if (local < 12.6) { p = lerp(over(1), press(1), span(local, 11.4, 11.8) * (1 - span(local, 12.1, 12.6))); a = Math.PI / 2; }
    else { p = lerp(over(1), [over(1)[0] + 2.6, over(1)[1] + 1.4, 1.6], span(local, 12.6, 14.0)); a = Math.PI / 2; }
    return { p, a };
  }

  function bodiesAt(scene, local, t) {
    const out = []; const key = currentShot(scene, local).key; const s = shotSolid(scene, local);
    const B = (spec) => out.push({ solid: s, ...spec });
    // thin iron rods to the floor, on the channel and solidity of what they hold (ep13-stand.js)
    const held = (id) => out.find((b) => b.id === id); const stand = (id, of, xs, top, z) => out.push(...legs(id, held(of), xs, top, z));
    if (key.startsWith('liar:')) {
      const solid = scene.id === 'liar' ? solidity(local, 4.4, scene.dur + 0.05) : solidity(local, -2, scene.dur + 0.05);
      B({ id: 'candle', kind: 'bar', material: 'wax', channel: 2, solid, a: F.CANDLE, b: [F.CANDLE[0], F.CANDLE[1] + F.CANDLE_H, F.CANDLE[2]], thick: F.CANDLE_R });
      B({ id: 'pane', kind: 'slab', material: 'glass', channel: 3, solid, pos: F.PANE, size: F.PANE_S });
      stand('liar-candle-leg', 'candle', [F.CANDLE[0] - F.CANDLE_R * 0.95, F.CANDLE[0] + F.CANDLE_R * 0.95], F.CANDLE[1], F.CANDLE[2]);
      stand('liar-pane-leg', 'pane', [F.PANE[0] - F.PANE_S[0] * 0.38, F.PANE[0] + F.PANE_S[0] * 0.38], F.PANE[1] - F.PANE_S[1] / 2 + 0.004, F.PANE[2]);
    }
    if (key.startsWith('stamp:')) {
      const solid = solidity(local, 4.4, scene.dur + 0.05); const { p, a } = stampPose(local);
      const up = [0, Math.cos(a), Math.sin(a)]; const h0 = F.STAMP_S[1] / 2;
      B({ id: 'pad', kind: 'water', material: 'ink', channel: 1, solid, pos: F.PAD, radius: F.PAD_R });
      const inHand = 'the stamp in the hand: lifted to ink, then pressed to the paper';
      B({ id: 'stamp', kind: 'slab', material: 'wax', channel: 2, solid, pos: p, size: F.STAMP_S, rot: [a, 0, 0], float: inHand, covers: 'the stamp hides a print only for the moment it presses it' });
      B({ id: 'handle', kind: 'bar', material: 'root', channel: 2, solid, a: p.map((x, i) => x + up[i] * h0), b: p.map((x, i) => x + up[i] * (h0 + 1.2)), thick: 0.1, float: inHand });
      B({ id: 'paper', kind: 'slab', material: 'chalk', channel: 3, solid, pos: [F.PAPER[0], F.PAPER[1], -0.14], size: [F.PAPER_S[0], F.PAPER_S[1], 0.04] });
      stand('stamp-paper-leg', 'paper', [F.PAPER[0] - F.PAPER_S[0] * 0.41, F.PAPER[0] + F.PAPER_S[0] * 0.41], F.PAPER[1] - F.PAPER_S[1] / 2 + 0.004, -0.14);
      // the two printed lines, in ink-dark rust on the chalk paper: the phrase in quotation marks, then bare
      const at = (q) => [F.PAPER[0] - 1.05 + F.IMPRESS[q][0], F.PAPER[1] + F.IMPRESS[q][1], 0.02];
      // each print set in two lines so it reads when the camera comes close
      const half = (t) => { const w = t.split(' '); const k = Math.ceil(w.length / 2); return [w.slice(0, k).join(' '), w.slice(k).join(' ')]; };
      const lines = [half(`“${phrase}”`), half(phrase)];
      lines.forEach((pair, q) => pair.forEach((text, r) => {
        const shown = q === 0 ? key === 'stamp:1' || key === 'stamp:2' : key === 'stamp:2';
        if (shown) B({ id: `print${q}${r}`, kind: 'text', text, pos: [at(q)[0], at(q)[1] + 0.17 - r * 0.34, 0.02], height: 0.26, font: 'serif', material: 'gold', tint: '#2a1a10', channel: 3, solid: solid * span(local, q ? 11.9 : 9.5, q ? 12.3 : 9.9) });
      }));
    }
    if (key.startsWith('subst:')) {
      const done = key === 'subst:1';
      for (let i = done ? 1 : 0; i < 4; i += 1) B({ id: `slot${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [F.slotX(i), 0.6, -0.12], radius: F.SLOT_R, thick: 0.22 });
      // a thin rail behind the brass slots, on two posts beyond the row
      const RX = F.slotX(3) + F.SLOT_R + 0.2; const RZ = -0.12 - 0.11 - 0.022;
      B({ id: 'subst-rail-bar', kind: 'bar', material: 'iron', tint: '#4a4440', grains: false, channel: 2, a: [-RX, 0.6, RZ], b: [RX, 0.6, RZ], thick: 0.022 });
      stand('subst-rail-post', 'subst-rail-bar', [-RX, RX], 0.6, RZ);
      for (let i = done ? 1 : 0; i < 4; i += 1) B({ id: `glyph${i}`, kind: 'text', text: F.SUBST[i], pos: [F.slotX(i), 0.6, 0.12], height: 0.56, font: 'mono', material: 'gold', channel: 2 });
      // the numeral: a long line of S, each cast in brass, receding with no end in view
      if (done) F.chainPoints(16).forEach((p, k) => B({ id: `S${k}`, kind: 'text', text: 'S', pos: p, height: 0.5 * (1 - 0.55 * (k / 15)), font: 'mono', material: 'brass', channel: 3 }));
    }
    if (key === 'mirror') {
      B({ id: 'mirror', kind: 'slab', material: 'glass', channel: 3, pos: F.MIRROR, size: F.MIRROR_S });
      stand('mirror-glass-leg', 'mirror', [F.MIRROR[0] - F.MIRROR_S[0] * 0.38, F.MIRROR[0] + F.MIRROR_S[0] * 0.38], F.MIRROR[1] - F.MIRROR_S[1] / 2 + 0.004, F.MIRROR[2]);
    }
    if (key === 'ice') {
      const bob = 0.05 * Math.sin(t * 0.8); const sea = solidity(local, 2.0, scene.dur + 0.05);
      B({ id: 'bulk', kind: 'slab', material: 'ice', channel: 3, pos: [F.BULK[0], F.BULK[1] + bob, F.BULK[2]], size: F.BULK_S });
      out.push({ id: 'sea', kind: 'water', material: 'water', channel: 1, solid: sea * 0.85, pos: [0, F.SEA_Y, 0], radius: 9, ripple: [0, 0.4, t - local + 4.6, 0.6] });
      B({ id: 'tip', kind: 'slab', material: 'ice', channel: 3, pos: [F.TIP[0], F.TIP[1] + bob, F.TIP[2]], size: F.TIP_S });
      // the ice between tip and bulk, under the sea line: one iceberg
      const neckTop = F.TIP[1] - F.TIP_S[1] / 2; const neckLow = F.BULK[1] + F.BULK_S[1] / 2;
      B({ id: 'ice-neck', kind: 'slab', material: 'ice', channel: 3, grains: false, pos: [F.TIP[0], (neckTop + neckLow) / 2 + bob, 0.1], size: [0.5, neckTop - neckLow, 0.5] });
    }
    if (key === 'lock') {
      B({ id: 'lock', kind: 'disc', material: 'iron', channel: 2, pos: [F.LOCK[0], F.LOCK[1], -0.15], radius: F.LOCK_R, thick: 0.3 });
      stand('lock-disc-pin', 'lock', [F.LOCK[0]], F.LOCK[1] - F.LOCK_R + 0.004, -0.15);
      const ring = Array.from({ length: 17 }, (_, k) => { const u = (k / 16) * Math.PI * 2; return [F.RING[0] + 0.3 * Math.cos(u), F.RING[1] + 0.3 * Math.sin(u), F.RING[2]]; });
      B({ id: 'ring', kind: 'tubes', material: 'iron', channel: 3, paths: [ring], thick: 0.05 });
      // the keys swing together on their ring, each threaded just outside the ring's wire
      for (let k = 0; k < F.KEYS; k += 1) { const [a0, b] = F.keyLine(k, 0.05 * Math.sin(1.1 * t + 3.25)); const u = 0.06 / 0.95; const a = a0.map((x, i) => x + (b[i] - x) * u); B({ id: `key${k}`, kind: 'bar', material: 'iron', channel: 3, a, b, thick: 0.055 }); }
    }
    if (key === 'well') {
      const W = F.WELL;
      for (const side of [-1, 1]) B({ id: `wall${side}`, kind: 'slab', material: 'stone', channel: 2, pos: [side * W.x, (W.top + W.bottom) / 2, 0], size: [W.w, W.top - W.bottom, W.d] });
      const depth = W.top + 0.35 - (W.bottom + 0.3); const fall = (0.8 * Math.max(0, local - 5.0)) % depth; const y = W.top + 0.35 - fall;
      B({ id: 'stone', kind: 'spheres', material: 'stone', channel: 3, solid: s, radius: F.STONE_R, points: [[0, y, 0.3]], float: 'a stone in free fall down the well' });
    }
    if (key.startsWith('fork:')) B({ id: 'fork', kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 2, paths: F.forkPaths(+key.split(':')[1]), thick: 0.08 });
    const m = /^table:(\d)$/.exec(key);
    if (m) { const g = F.gridOf(TABLES[+m[1]].length); B({ id: 'cage', kind: 'grid', material: 'brass', channel: 2, xs: g.xs, ys: g.ys, z: 0.05, thick: 0.03 }); out.push(...cageLegs(held('cage'), g)); }
    return out;
  }

  // ---- the hold: the table, and under it the row the learner is building ------------------------------------------
  const HOLD_CAMERA = { pos: [0, 0.4, 10.6], look: [0, -0.2, 0], fov: 42, span: 7, phone: { look: [-0.5, 0.2, 0], span: 6.6 } };
  function holdFrame(state, prev, mix, time) {
    const rows = TABLES[HOLD.table]; const bits = [...(state ?? '')].map(Number); const was = [...(prev ?? '')].map(Number);
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    tableLabels(rows, L, 1, { esc: false });
    rows.forEach((row, r) => { if (r < bits.length) L(`m${r}`, bits[r] !== row[r] ? '≠' : '=', [F.cellAt(r, r)[0], F.escapeY(rows.length) + 0.5, 0.2], { tone: bits[r] !== row[r] ? 'gold' : 'ember' }); });
    const g = F.gridOf(rows.length);
    return {
      from: F.get(`table:${HOLD.table}:c:${was.join('')}`), to: F.get(`table:${HOLD.table}:c:${bits.join('')}`), fromKey: `c${was.join('')}`, toKey: `c${bits.join('')}`,
      mix, lift: 0.3, stagger: 0.2, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels: out,
      bodies: [{ id: 'cage', kind: 'grid', material: 'brass', channel: 2, solid: 1, xs: g.xs, ys: g.ys, z: 0.05, thick: 0.03 }, ...cageLegs({ channel: 2, solid: 1 }, g)],
    };
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  return play === PLAY ? { ...film, hold: { ...HOLD, rows: TABLES[HOLD.table] }, holdFrame } : film;
}
