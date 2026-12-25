/**
 * Set for plates of kind `miu-arith` (js/arche/c1-plates/kinds/miu-arith.js): an MIU derivation read as arithmetic.
 * Each string is a granite tablet; beside it, joined by a thread, its number on a pane of glass in gold digits (M, I, U
 * become 3, 1, 0: the key hangs above, each letter tied to its digit). Between two rows an iron coin names the rule, and
 * beside the lower number the arithmetic that made it is cut in brass. When a row stands alone every letter is tied to
 * its own digit, so the isomorphism is seen letter by letter. While an act is open: the asked number and its string show
 * "?" (and the sums that would give it away), the sums hide while the learner looks for the rule that multiplies by ten,
 * and numbers to be ordered lie loose. Numbers and sums come from the plate's rowsOf (js/core/geb miu).
 */
import { rowsOf, test as ruleTest } from '../../arche/c1-plates/kinds/miu-arith.js';
import { miu } from '../../core/geb/index.js';
import { makeCraft, frameOn, boxOf, corners, ADV, CH, FACE, SLAB_D } from './miu-tree.js';
import { looseOrder, looseSpots } from './miu-chain.js';

const H = 0.42; const HS = 0.27; const P = 1.12; const PAD = 0.55; const TAB_H = H * 1.8; const Y0 = 2.6;
const XS = -4.6; const COIN_X = XS - 0.95; const GAP = 1.5;

export default function make(kit) {
  const { fresh, TONE, GATHER, solidity, settle, span } = kit;
  const craft = makeCraft(kit);
  const w = (s) => [...String(s)].length * ADV * H + PAD;
  const geo = (plate) => {
    const rows = rowsOf(plate); const sw = Math.max(...rows.map((r) => w(r.string)), w('MUI'));
    const xn = XS + sw + GAP; const nw = Math.max(...rows.map((r) => w(r.number)), w('301'));
    return { rows, sw, xn, nw, xsum: xn + nw + 0.35 };
  };
  const rowY = (i) => Y0 - i * P;
  const loose = (hide) => hide?.what === 'chain';
  const asked = (hide) => (hide?.what === 'step' && Number.isInteger(hide.index) ? hide.index : null);
  const extra = (hide) => (hide?.what === 'number' && /^M[IU]*$/.test(String(hide.string)) ? hide.string : null);
  const shown = (plate, step) => geo(plate).rows.map((r, i) => ({ ...r, i })).filter((r) => r.i <= Math.max(0, step));
  const strC = (plate, i, s) => [XS - 0.3 + w(s) / 2, rowY(i), 0];
  const numC = (plate, i, n) => [geo(plate).xn - 0.3 + w(n) / 2, rowY(i), 0];
  const hidN = (hide, r) => asked(hide) === r.i || extra(hide) === r.string;
  const sumHidden = (hide, i) => hide?.what === 'times-ten' || asked(hide) === i || asked(hide) === i - 1;
  /** A sum in at most two lines: the old number's parts, then what they become. */
  const sumLines = (text) => { const m = /^(.*?) (↦|=) (.*)$/.exec(text); return m && text.length > 18 ? [m[1], `${m[2]} ${m[3]}`] : [text]; };
  const KEY = [['M', 3], ['I', 1], ['U', 0]];
  const keyAt = (k) => [XS + 0.2 + k * 1.7, Y0 + 1.3, 0];
  const keyPaths = () => KEY.map((_, k) => { const a = keyAt(k); return [[a[0] + 0.2, a[1], FACE], [a[0] + 0.5, a[1] + 0.12, FACE + 0.1], [a[0] + 0.8, a[1], FACE]]; });
  const looseItems = (plate) => { const ns = geo(plate).rows.map((r) => r.number); const o = looseOrder(ns); const spots = looseSpots(ns.length, Math.max(...ns.map(w)) + 0.7); return o.map((v, k) => ({ n: ns[v], i: v, ...spots[k], c: [spots[k].c[0], spots[k].c[1] + 1.2, spots[k].c[2]] })); };
  /** Per-letter threads of a lone row: letter j of the string to digit j of its number, hanging below. */
  const letterPaths = (plate, r, n) => {
    const a = craft.xsOf(r.string, [XS, 0, 0], H, 'left'); const b = craft.xsOf(n, [geo(plate).xn, 0, 0], H, 'left'); const y = rowY(r.i) - TAB_H / 2 - 0.02;
    return a.map((x, j) => [[x, y, FACE], [(x + b[j]) / 2, y - 0.6, FACE + 0.2 + 0.05 * j], [b[j], y, FACE]]);
  };
  const tie = (plate, i, s) => { const a = strC(plate, i, s); const xa = a[0] + w(s) / 2; const xb = geo(plate).xn - 0.3; return [[xa, rowY(i), 0], [(xa + xb) / 2, rowY(i) + 0.08, 0.15], [xb, rowY(i), 0]]; };
  const coinAt = (i) => [COIN_X, (rowY(i - 1) + rowY(i)) / 2, 0.12];
  const lone = (plate, step, hide) => !loose(hide) && shown(plate, step).length === 1;

  function form(plate, step, hide) {
    const f = fresh(); let at = 0; const g = geo(plate);
    KEY.forEach(([ch, d], k) => { const c = keyAt(k); at = craft.letters(f, at, ch, c, H * 0.8, 120, () => TONE.chalk); at = craft.letters(f, at, String(d), [c[0] + 1, c[1], c[2]], H * 0.8, 120, () => TONE.gold); at = craft.along(f, at, keyPaths()[k], 30, TONE.thread, 0.9, 'thread', CH.roots, 0.02); });
    if (loose(hide)) {
      const xs = looseItems(plate);
      for (const x of xs) { at = craft.slab(f, at, x.c, w(x.n), TAB_H, { tone: TONE.glass }); at = craft.letters(f, at, String(x.n), x.c, H, 130, () => TONE.gold); }
      return f;
    }
    const rows = shown(plate, step); const k = craft.perLetter(rows.reduce((a, r) => a + r.string.length * 2, 0), 4400);
    const put = (r, i, s, n, hideN) => {
      at = craft.slab(f, at, strC(plate, i, s), w(s), TAB_H); at = craft.letters(f, at, hideN ? '?' : s, [XS, rowY(i), 0], H, k, () => TONE.chalk, { align: 'left' });
      at = craft.slab(f, at, numC(plate, i, n), w(n), TAB_H, { tone: TONE.glass }); at = craft.letters(f, at, hideN ? '?' : String(n), [g.xn, rowY(i), 0], H, k, () => TONE.gold, { align: 'left' });
      at = craft.along(f, at, tie(plate, i, s), 40, TONE.thread, 1, 'thread', CH.roots, 0.02);
    };
    for (const r of rows) {
      put(r, r.i, r.string, r.number, hidN(hide, r));
      if (r.i > 0) at = craft.ring(f, at, coinAt(r.i), 0.22, 26, TONE.iron, 0.6, 'iron');
    }
    if (lone(plate, step, hide) && !hidN(hide, rows[0])) for (const p of letterPaths(plate, rows[0], rows[0].number)) at = craft.along(f, at, p, 50, TONE.thread, 1, 'thread', CH.roots, 0.02);
    const x = extra(hide); if (x) put(null, rows.length + 0.35, x, '?', false);
    return f;
  }

  function bodies(plate, step, local, hide) {
    const out = []; const g = geo(plate); const slab = solidity(local, GATHER + 0.1); const text = solidity(local, GATHER + 0.4); const thread = solidity(local, GATHER + 0.3);
    KEY.forEach(([ch, d], k) => { const c = keyAt(k); out.push(craft.line(`k${ch}`, ch, [c[0], c[1], FACE], H * 0.8, 'chalk', text, 'center'), craft.line(`kd${ch}`, String(d), [c[0] + 1, c[1], FACE], H * 0.8, 'gold', text, 'center')); });
    const paths = keyPaths();
    if (loose(hide)) {
      looseItems(plate).forEach((x, n) => {
        const c = [x.c[0], x.c[1] + craft.bob(local, n), x.c[2]];
        out.push({ id: `n${x.i}`, kind: 'slab', material: 'glass', channel: CH.slab, solid: slab, pos: c, size: [w(x.n), TAB_H, SLAB_D], rot: x.rot });
        out.push({ id: `nd${x.i}`, kind: 'text', text: String(x.n), pos: [c[0], c[1], c[2] + FACE], height: H, font: 'mono', material: 'gold', channel: CH.text, solid: text, rot: x.rot });
      });
      out.push({ id: 'threads', kind: 'tubes', material: 'thread', channel: CH.roots, solid: thread, paths, thick: 0.018 });
      return out;
    }
    const rows = shown(plate, step); const coinPaths = [];
    const row = (id, i, s, n, hideN, fresh) => {
      const y = (fresh ? settle(0.8, 0, local - GATHER, 2.6) : 0) + craft.bob(local, Math.round(i * 2));
      const cs = strC(plate, i, s); const cn = numC(plate, i, n);
      out.push({ id: `t${id}`, kind: 'slab', material: 'stone', channel: CH.slab, solid: slab, pos: [cs[0], cs[1] + y, 0], size: [w(s), TAB_H, SLAB_D] });
      out.push(...craft.texts(`s${id}`, hideN ? '?' : s, [XS, rowY(i) + y, 0], H, () => 'chalk', text, { align: 'left' }));
      out.push({ id: `p${id}`, kind: 'slab', material: 'glass', channel: CH.slab, solid: slab, pos: [cn[0], cn[1] + y, 0], size: [w(n), TAB_H, SLAB_D] });
      out.push(...craft.texts(`d${id}`, hideN ? '?' : String(n), [g.xn, rowY(i) + y, 0], H, () => 'gold', text, { align: 'left' }));
      paths.push(tie(plate, i, s));
    };
    for (const r of rows) {
      row(r.i, r.i, r.string, r.number, hidN(hide, r), step > 0 && r.i === step);
      if (r.i > 0) {
        const p = coinAt(r.i); coinPaths.push([[COIN_X, rowY(r.i - 1), 0.05], [COIN_X, rowY(r.i), 0.05]]);
        out.push({ id: `c${r.i}`, kind: 'disc', material: 'iron', channel: CH.slab, solid: slab, pos: p, radius: 0.22, thick: 0.05 });
        out.push(craft.line(`r${r.i}`, String(r.rule), [p[0], p[1], p[2] + 0.05], 0.3, 'gold', text, 'center'));
        const lines = sumHidden(hide, r.i) ? ['?'] : sumLines(r.sum.text); const s = solidity(local, GATHER + 0.9);
        lines.forEach((t, k) => out.push(craft.line(`sum${r.i}.${k}`, t, [g.xsum, rowY(r.i) + (lines.length > 1 ? (0.5 - k) * HS * 1.35 : 0), 0.05], HS, 'brass', s, 'left')));
      }
    }
    if (lone(plate, step, hide) && !hidN(hide, rows[0])) paths.push(...letterPaths(plate, rows[0], rows[0].number));
    const x = extra(hide); if (x) row('x', rows.length + 0.35, x, '?', false, false);
    out.push({ id: 'threads', kind: 'tubes', material: 'thread', channel: CH.roots, solid: thread, paths, thick: 0.018 });
    if (coinPaths.length) out.push({ id: 'spine', kind: 'tubes', material: 'iron', channel: CH.roots, solid: thread, paths: coinPaths, thick: 0.022, straight: true });
    return out;
  }

  function labels(plate, step, local, lang, hide) {
    const a = span(local, GATHER + 0.5, GATHER + 1.3); const g = geo(plate); const ru = lang === 'ru';
    if (loose(hide)) return [];
    const out = [{ id: 'hs', text: ru ? 'строка' : 'string', at: [XS + g.sw / 2 - 0.3, rowY(0) + TAB_H * 0.95, 0], tone: 'dim', size: 'sm', alpha: a }, { id: 'hn', text: ru ? 'число' : 'number', at: [g.xn + g.nw / 2 - 0.3, rowY(0) + TAB_H * 0.95, 0], tone: 'gold', size: 'sm', alpha: a }];
    if (extra(hide)) out.push({ id: 'hx', text: ru ? 'переведите' : 'translate', at: [g.xsum + 0.9, rowY(shown(plate, step).length + 0.35), 0], tone: 'gold', size: 'sm', alpha: a });
    return out;
  }

  const box = (plate, list, sums) => { const g = geo(plate); const pts = list.flatMap((r) => [...corners(strC(plate, r.i, r.string), w(r.string), TAB_H), ...corners(numC(plate, r.i, r.number), w(r.number), TAB_H)]); if (sums) pts.push([g.xsum + 4.6, rowY(list[0].i), 0]); if (list.some((r) => r.i > 0)) pts.push([COIN_X - 0.3, rowY(list[0].i), 0]); return boxOf(pts); };
  function camera(plate, step, hide) {
    if (loose(hide)) { const xs = looseItems(plate); return frameOn(boxOf([...xs.flatMap((x) => corners(x.c, w(x.n), TAB_H)), keyAt(0), keyAt(2).map((v, d) => (d === 0 ? v + 1.3 : v))]), { tilt: 0.6, min: 5 }); }
    const rows = shown(plate, step); const x = extra(hide);
    const list = x ? [...rows, { i: rows.length + 0.35, string: x, number: '?' }] : rows;
    const b = box(plate, list, rows.length > 1 && hide?.what !== 'times-ten');
    return frameOn([b[0], Math.max(b[1], keyAt(2)[0] + 1.4), b[2], Math.max(b[3], keyAt(0)[1] + 0.3), b[4]], { tilt: 0.4, min: 5 });
  }
  /** The camera on what a step adds: a lone row with its letter threads, the newest row and its sum, the asked row. */
  function focus(plate, step, hide, ask) {
    if (loose(hide)) return camera(plate, step, hide);
    const rows = shown(plate, step); const x = extra(hide);
    if (x || rows.length === 1) return camera(plate, step, hide);
    const i = ask?.what === 'step' && Number.isInteger(ask.index) ? Math.min(ask.index, rows.length - 1) : rows.length - 1;
    if (ask?.what === 'times-ten') return camera(plate, step, hide);
    return frameOn(box(plate, rows.filter((r) => r.i === i || r.i === i - 1), true), { tilt: 0.2, min: 4 });
  }
  function cue(plate, step, hide, ask) {
    const rows = geo(plate).rows;
    if (ask?.what === 'number') return `${ask.string} ↦ ${hide ? '?' : Number(miu.toNumber(ask.string))}`;
    if (ask?.what === 'step' && Number.isInteger(ask.index)) return `row ${ask.index}, rule ${rows[ask.index]?.rule}: ${hide ? '?' : rows[ask.index]?.number}`;
    if (ask?.what === 'times-ten') return hide ? 'which rule multiplies by ten?' : `rule ${miu.RULES.find((r) => ruleTest(plate, ask, r))} multiplies by ten`;
    if (ask?.what === 'chain' || loose(hide)) return `${rows.length} numbers to put in order`;
    const shownRows = shown(plate, step);
    if (shownRows.length === 1) return `${rows[0].string} ↦ ${rows[0].number}`;
    const last = shownRows.at(-1); return `rule ${last.rule}: ${rows[last.i - 1].number} ↦ ${last.number}`;
  }
  return { form, bodies, labels, camera, focus, cue };
}
