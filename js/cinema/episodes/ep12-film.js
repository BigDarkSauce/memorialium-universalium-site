/**
 * Episode 12, "Numbers that name sentences": the screenplay (ep12-play.js) and its formations (ep12-forms.js) made into a
 * pure function of time by js/cinema/film.js, with labels pinned to the pieces (codes under the type, primes under the
 * stacks, the number on the ingot, digits under the card's columns, the rule between the ladder's lines, the derivation
 * on the key, the numbers on the cords) and the bodies the grains become. Every number in a label is computed
 * (js/core/geb/godel.js, miu.js, godelnum-cinema.js).
 *
 * Bodies: channel 2 brass type faces and prime plates, the iron crucible and locks, the thread cords; channel 3 the gold
 * spheres and ingot, the iron keys. The key slides into its lock and turns only when isProofPair says the lines fit; at
 * MU's lock the keys of the ring are lifted to the keyhole one after another, and none turns.
 * The hold (ep12-hold.js): the learner spells letters; the card is punched for what they spell (holdFrame).
 *
 *   makeEpisode({ glyph?, n? }) -> { play, ep, frameAt(t), holdFrame, index, holds, hold, credit, forms }
 */
import { span } from '../../core/cinema/timeline.js';
import { solidity, settle, sway } from '../../core/cinema/bodies.js';
import { godel, miu } from '../../core/geb/index.js';
import { numberOf, isProofPair, proofNumber, searchPartner, holes } from '../../core/geb/godelnum-cinema.js';
import { glyphPoints } from '../glyphs.js';
import { drift } from '../camera.js';
import { makeFilm } from '../film.js';
import { PLAY, INDEX, CREDIT, HOLD } from './ep12-play.js';
import { post, backPost, trim } from './ep12-stand.js';
import { createForms, fade, currentShot, shotSolid, factorsOf, KEYS, QUIPU_STRINGS, QUIPU_NUMBERS, LADDER, TYPE_R, SPHERE_R } from './ep12-forms.js';

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => [...String(k)].map((d) => SUP[d]).join('');
const group = (n) => (String(n).length > 4 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
const enc = (s) => godel.encode([...s], godel.TNT_CODES);
/** How many numbers a search from 31 has made by each depth, while it looks for a partner of 30. */
const TRIED = Array.from({ length: 8 }, (_, d) => searchPartner(30n, d).tried);
const ruleBetween = (a, b) => miu.successors(a).find((st) => st.result === b)?.rule;

export function makeEpisode({ glyph = glyphPoints, n = 12000, play = PLAY, index = INDEX, credit = CREDIT } = {}) {
  const F = createForms({ glyph, n });
  const strOf = (key) => key.slice(key.indexOf(':') + 1);

  function cardLabels(s, L, alpha, { number = true } = {}) {
    const [, h] = F.cardSize(s);
    holes(s).forEach((d, i) => L(`d${i}`, String(d), [F.cardCell(s, i, 0)[0], F.CARD_Y - h / 2 - 0.3, 0], { tone: 'light', alpha }));
    if (number && s) L('num', `${s} = ${numberOf(s)}`, [0, F.CARD_Y + h / 2 + 1.15, 0], { tone: 'gold', alpha });
  }

  function labelsAt(scene, local) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
    const key = currentShot(scene, local).key;
    if (key.startsWith('type:') && scene.id === 'type') {
      F.typeAt(strOf(key)).forEach(({ ch, c }, i) => L(`code${i}`, String(godel.TNT_CODES[ch]), [c[0], c[1] - TYPE_R - 0.32, 0], { tone: 'gold', alpha: end(6.4 + i * 0.4, 7.2 + i * 0.4) }));
    }
    if (key.startsWith('stacks:')) {
      const s = strOf(key);
      factorsOf(s).forEach(({ prime, code }, i) => L(`p${i}`, `${prime}${sup(code)}`, [F.xAt(factorsOf(s).length, i), F.BASE_Y - 0.62, 0], { tone: 'light', alpha: end(1.6 + i * 0.35, 2.4 + i * 0.35) }));
    }
    if (key.startsWith('assay:')) {
      const s = strOf(key); const fs = factorsOf(s);
      fs.forEach(({ prime, code }, i) => L(`beam${i}`, `${prime}${sup(code)}`, [F.targetAt(fs.length, i)[0] + 0.85, F.targetAt(fs.length, i)[1], 0], { tone: 'light', alpha: end(5.6 + i * 0.5, 6.4 + i * 0.5) }));
    }
    if (key.startsWith('card:') && key !== 'card:') cardLabels(strOf(key), L, scene.id === 'card' ? end(5.6, 6.4) : end(scene.id === 'rule' && strOf(key) === 'MIU' ? 6.0 : 1.4, scene.id === 'rule' && strOf(key) === 'MIU' ? 6.8 : 2.2), { number: scene.id === 'card' });
    if (key === 'ladder') {
      LADDER.forEach((l, k) => {
        L(`s${k}`, l, [-2.7, F.LADDER_Y(k), 0], { tone: 'light', alpha: end(1.6 + k * 0.4, 2.4 + k * 0.4) });
        L(`n${k}`, String(numberOf(l)), [2.9, F.LADDER_Y(k), 0], { tone: 'gold', alpha: end(2.6 + k * 0.4, 3.4 + k * 0.4) });
        if (k > 0) L(`r${k}`, `rule ${ruleBetween(LADDER[k - 1], l)}`, [-2.7, (F.LADDER_Y(k) + F.LADDER_Y(k - 1)) / 2, 0], { tone: 'dim', size: 'sm', alpha: end(5.6 + k * 0.4, 6.4 + k * 0.4) });
      });
    }
    if (key === 'quipu') {
      QUIPU_STRINGS.forEach((s, p) => {
        L(`s${p}`, s, [F.PEND_X[p], F.QUIPU_TOP + 0.45, 0], { tone: p < 4 ? 'light' : 'ember', alpha: end(1.6 + p * 0.3, 2.4 + p * 0.3) });
        L(`n${p}`, p < 4 ? String(QUIPU_NUMBERS[p]) : `${numberOf(s)} ?`, [F.PEND_X[p], F.PLACE_Y(0) - 0.6, 0], { tone: p < 4 ? 'gold' : 'ember', alpha: end(5.6 + p * 0.3, 6.4 + p * 0.3) });
      });
      if (scene.id === 'meta') {
        L('arith', '"30 is a MIU-number"', [0, F.QUIPU_TOP + 1.25, 0], { tone: 'gold', alpha: end(5.8, 6.6) });
        L('meta', '"MU is a theorem"', [0, F.QUIPU_TOP + 0.88, 0], { tone: 'light', alpha: end(7.4, 8.2) });
        L('tnt', '∃a: MIU-PROOF-PAIR{a, 30}', [0, F.QUIPU_TOP + 1.62, 0], { tone: 'thread', alpha: end(1.6, 2.4) });
      }
    }
    if (key.startsWith('key:')) {
      const lines = KEYS[strOf(key)]; const kp = F.keyParts(lines); const m = proofNumber(lines);
      lines.forEach((l, k) => L(`line${k}`, `${l} ${numberOf(l)}`, [kp.bits[k][0][0], 0.8 + k * 0.32, 0], { tone: 'light', alpha: end(1.6 + k * 0.4, 2.4 + k * 0.4) }));
      L('lock', `MIIU · ${numberOf('MIIU')}`, [F.LOCK[0], F.LOCK[1] + F.LOCK_R + 0.4, 0], { tone: 'gold', alpha: end(3.0, 3.8) });
      L('m', `m = ${m}`, [-1.4, -1.0, 0], { tone: 'dim', alpha: end(6.0, 6.8) });
      const t = isProofPair(m, numberOf('MIIU'));
      L('verdict', t.ok ? `it turns · ${t.checks} checks` : `it jams · ${t.checks} checks`, [F.LOCK[0], F.LOCK[1] - F.LOCK_R - 0.45, 0], { tone: t.ok ? 'gold' : 'ember', alpha: end(scene.id === 'proof' ? 11.0 : 6.0, scene.id === 'proof' ? 11.8 : 6.8) });
    }
    if (key === 'search') {
      L('lock', 'MU · 30', [F.SLOCK[0], F.SLOCK[1] + F.SLOCK_R + 0.35, 0], { tone: 'ember', alpha: end(1.4, 2.2) });
      const d = Math.max(0, Math.min(TRIED.length - 1, Math.floor((local - 5) / 1.6)));
      L('tried', `made from 31: ${TRIED[d]}`, [2.9, 0.35, 0], { tone: 'light', alpha: end(5.6, 6.4) });
      L('none', 'none is 30', [2.9, -0.15, 0], { tone: 'ember', alpha: end(6.0, 6.8) });
    }
    return out;
  }

  // ---- bodies ------------------------------------------------------------------------------------------------
  function bodiesAt(scene, local, t) {
    const out = []; const sh = currentShot(scene, local); const key = sh.key; const s = shotSolid(scene, local);
    const B = (spec) => out.push({ solid: s, ...spec });
    // every letter the grains painted becomes crisp gold type on its face once settled (third pass: text must read)
    F.lettersOf(key).forEach((l, i) => B({ id: `glyph${i}`, kind: 'text', text: l.ch, pos: l.pos, height: l.h, font: 'mono', material: 'gold', channel: 2 }));
    if (key.startsWith('type:')) F.typeAt(strOf(key)).forEach(({ c }, i) => { B({ id: `face${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [c[0], c[1], -0.12], radius: TYPE_R, thick: 0.22 }); B(backPost(`type-face${i}-post`, c, -0.23, s)); });
    if (key.startsWith('stacks:')) {
      const st = strOf(key); const fs = factorsOf(st); const pts = [];
      fs.forEach(({ code }, i) => { B({ id: `plate${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [F.xAt(fs.length, i), F.BASE_Y, -0.12], radius: F.PLATE_R, thick: 0.16 }); for (let k = 0; k < code; k += 1) pts.push(F.stackAt(st, i, k)); });
      B({ id: 'spheres', kind: 'spheres', material: 'gold', channel: 3, radius: SPHERE_R, points: pts });
    }
    if (key === 'crucible') {
      B({ id: 'crucible', kind: 'bowl', material: 'iron', channel: 2, pos: F.CRU, radius: F.CRU_R, depth: F.CRU_D });
      const rise = settle(-0.9, 0, local - 5.0, 1.6);
      const ingotSolid = solidity(local, 5.0, scene.dur + 0.05); const ingotLow = F.INGOT[1] + rise - F.INGOT_S[1] / 2 + 0.004;
      B({ id: 'ingot', kind: 'slab', material: 'gold', channel: 3, solid: ingotSolid, pos: [F.INGOT[0], F.INGOT[1] + rise, 0], size: F.INGOT_S });
      [-1, 1].forEach((side, k) => B(post(`crucible-ingot-rod${k}`, [F.INGOT[0] + side * 0.7, ingotLow, 0], ingotSolid, { channel: 3 })));
      B({ id: 'stamp270', kind: 'text', text: String(enc('0=0')), pos: [F.INGOT[0], F.INGOT[1] + rise + F.INGOT_S[1] / 2 + 0.42, 0.1], height: 0.5, font: 'mono', material: 'gold', channel: 3, solid: solidity(local, 5.6, scene.dur + 0.05) });
    }
    if (key.startsWith('assay:')) {
      const fs = factorsOf(strOf(key));
      B({ id: 'ingot', kind: 'slab', material: 'gold', channel: 3, pos: F.ASSAY_INGOT, size: F.ASSAY_S });
      [-1, 1].forEach((side, k) => B(post(`assay-ingot-leg${k}`, [F.ASSAY_INGOT[0] + side * 0.5, F.ASSAY_INGOT[1] - F.ASSAY_S[1] / 2 + 0.004, 0], s, { channel: 3 })));
      B({ id: 'stampN', kind: 'text', text: group(enc(strOf(key))), pos: [F.ASSAY_INGOT[0], F.ASSAY_INGOT[1] + F.ASSAY_S[1] / 2 + 0.38, 0.1], height: 0.42, font: 'mono', material: 'gold', channel: 3 });
      fs.forEach((_, i) => { const tg = F.targetAt(fs.length, i); B({ id: `face${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [tg[0], tg[1], -0.12], radius: TYPE_R * 0.8, thick: 0.18 }); });
      B(backPost('assay-face-post', F.targetAt(fs.length, 0), -0.21, s));
    }
    if (key.startsWith('key:')) {
      const lines = KEYS[strOf(key)]; const fits = isProofPair(proofNumber(lines), numberOf('MIIU')).ok;
      const t0 = sh.at + sh.dur + 1.0;
      const dx = -1.2 * (1 - span(local, t0, t0 + 2.2));
      const turn = fits ? (Math.PI / 2) * span(local, t0 + 3.2, t0 + 5.0) : sway(0.16 * span(local, t0 + 3.2, t0 + 3.6), local - (t0 + 3.6), 0.05);
      const kp = F.keyParts(lines, dx, turn);
      B({ id: 'lock', kind: 'disc', material: 'iron', channel: 2, pos: F.LOCK, radius: F.LOCK_R, thick: F.LOCK_T, rot: [0, Math.PI / 2, 0] });
      [-1, 1].forEach((side, k) => B(post(`key-lock-leg${k}`, [F.LOCK[0] + side * 0.3, F.LOCK[1] - F.LOCK_R + 0.01, 0], s)));
      B({ id: 'bow', kind: 'tubes', material: 'iron', channel: 3, paths: [kp.bow], thick: 0.06 });
      B({ id: 'shaft', kind: 'bar', material: 'iron', channel: 3, a: trim(kp.shaft[0], kp.shaft[1], 0.07), b: kp.shaft[1], thick: 0.07 });
      kp.bits.forEach((b, k) => B({ id: `bit${k}`, kind: 'bar', material: 'iron', channel: 3, a: trim(b[0], b[1], 0.058), b: b[1], thick: 0.075 }));
      const holdX = (kp.bits.at(-1)[0][0] + kp.bits.at(-2)[0][0]) / 2;
      B(post('key-stand-post', [holdX, kp.shaft[0][1] - 0.074, 0], s, { channel: 3 }));
    }
    if (key === 'search') {
      B({ id: 'lock', kind: 'disc', material: 'iron', channel: 2, pos: [F.SLOCK[0], F.SLOCK[1], -0.15], radius: F.SLOCK_R, thick: 0.3 });
      B(post('search-lock-post', [F.SLOCK[0], F.SLOCK[1] - F.SLOCK_R + 0.004, -0.15], s));
      const ring = Array.from({ length: 17 }, (_, k) => { const u = (k / 16) * Math.PI * 2; return [F.SRING[0] + 0.3 * Math.cos(u), F.SRING[1] + 0.3 * Math.sin(u), F.SRING[2]]; });
      B({ id: 'ring', kind: 'tubes', material: 'iron', channel: 3, paths: [ring], thick: 0.05 });
      const turn = Math.max(0, local - 5) / 1.6; const active = Math.floor(turn) % F.SKEYS; const lift = Math.sin(Math.PI * (turn % 1)) * span(local, 5, 5.4);
      for (let k = 0; k < F.SKEYS; k += 1) {
        const side = k < (F.SKEYS - 1) / 2 ? -1 : 1; const [a0, b0] = F.searchKey(k, 0.04 * Math.sin(1.1 * t + k) + (k === active ? -side * 0.9 * lift : 0));
        const fwd = k === active ? 0.13 * Math.sin((Math.min(1, 3 * lift) * Math.PI) / 2) : 0; const a = trim(a0, b0, 0.1);
        B({ id: `skey${k}`, kind: 'bar', material: 'iron', channel: 3, a: [a[0], a[1], a[2] + fwd], b: [b0[0], b0[1], b0[2] + fwd], thick: 0.055 });
      }
    }
    if (key === 'quipu') {
      const paths = [[[-3.6, F.QUIPU_TOP, 0], [3.6, F.QUIPU_TOP, 0]]];
      F.PEND_X.forEach((x) => paths.push([[x, F.QUIPU_TOP, 0], [x, F.PLACE_Y(0) - 0.25, 0]]));
      B({ id: 'cords', kind: 'tubes', material: 'thread', channel: 2, paths, thick: 0.035, straight: true });
    }
    return out;
  }

  // ---- the hold: the card punched for whatever the learner spells ------------------------------------------------
  const HOLD_CAMERA = { pos: [0, 0.6, 9.4], look: [0, -0.1, 0], fov: 42, span: 8, phone: { look: [0, -0.1, 0], span: 7 } }; // the phone frames a card of up to eight columns with its number
  function holdFrame(s, prev, mix, time) {
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'sand', size: 'md', alpha: 1, lang: 'zxx', ...o });
    if (s) cardLabels(s, L, 1);
    return {
      from: F.get(`card:${prev ?? ''}`), to: F.get(`card:${s}`), fromKey: `card:${prev ?? ''}`, toKey: `card:${s}`,
      mix, lift: 0.5, stagger: 0.3, jitter: 1, time, size: 6, glow: 1,
      camera: { ...drift(HOLD_CAMERA, time, 0.5), phone: { ...HOLD_CAMERA.phone, weight: 1, hold: true } }, labels: out,
      bodies: F.lettersOf(`card:${s}`).map((l, i) => ({ id: `glyph${i}`, kind: 'text', text: l.ch, pos: l.pos, height: l.h, font: 'mono', material: 'gold', channel: 2, solid: mix })),
    };
  }

  const film = makeFilm({ play, forms: F, labelsAt, bodiesAt, credit, index });
  return play === PLAY ? { ...film, hold: { ...HOLD, start: HOLD.start }, holdFrame } : film;
}
