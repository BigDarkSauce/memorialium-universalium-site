/**
 * Set for plates of kind `miu-chain` (js/arche/c1-plates/kinds/miu-chain.js): a stated MIU derivation as a hanging chain
 * of granite tablets, one string each, left aligned so what a rule changes stands out under what it came from. An iron
 * chain runs down the left, a coin at each link names the rule, and the letters each rule makes are cast in that rule's
 * matter (episode 1): rule one sets a gold U at the end, rule two's copy is glass, rule three forges III into a glowing
 * U, rule four's UU crumbles to ash between the rows. The tablet a step adds drops into place. While the learner is
 * asked for a rule, that row's coin is "?" and its letters are plain (their matter would name the rule); while the
 * learner orders the chain, the tablets lie loose and unlinked in an order that is not the answer.
 * Every step is checked by js/core/geb miu (apply).
 */
import { miu } from '../../core/geb/index.js';
import { makeCraft, frameOn, boxOf, corners, ADV, CH, FACE, SLAB_D } from './miu-tree.js';

const H = 0.4; const P = 0.98; const PAD = 0.55; const X0 = -2.2; const Y0 = 4.4; const TAB_H = H * 1.8;
const CHAIN_X = X0 - 0.85; const COIN_X = X0 - 1.55;
export const MATTER = Object.freeze({ 1: 'gold', 2: 'glass', 3: 'rust' });

const stringsOf = (plate) => plate.chain.filter((_, i) => i % 2 === 0);
const rulesOf = (plate) => plate.chain.filter((_, i) => i % 2 === 1);
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** An order of the items that is neither the right one nor its reverse (the key is never on the set). */
export function looseOrder(items, key = items) {
  let o = items.map((v, i) => i).sort((a, b) => hash(`${items[a]}#${a}`) - hash(`${items[b]}#${b}`));
  const same = (p) => p.every((v, i) => key[i] === items[v]); const rev = (p) => p.every((v, i) => key[p.length - 1 - i] === items[v]);
  for (let t = 0; t < o.length && (same(o) || rev(o)); t += 1) o = [...o.slice(1), o[0]];
  return o;
}
/** Where loose tablets lie: a scatter of columns, each a little turned and nearer or further. */
export function looseSpots(m, colW) {
  const cols = m <= 4 ? 2 : m <= 6 ? 2 : 3; const rows = Math.ceil(m / cols);
  return Array.from({ length: m }, (_, k) => {
    const c = k % cols; const r = Math.floor(k / cols); const j = (salt) => ((hash(`${k}:${salt}`) % 1000) / 1000 - 0.5);
    return { c: [(c - (cols - 1) / 2) * colW + j(1) * 0.5 + (r % 2 ? 0.35 : -0.15), ((rows - 1) / 2 - r) * 1.25 + j(2) * 0.25, j(3) * 0.9], rot: [0.08 * j(4), 0.25 * j(5), 0.16 * j(6)] };
  });
}

export default function make(kit) {
  const { fresh, TONE, GATHER, solidity, settle, span } = kit;
  const craft = makeCraft(kit);
  const widthOf = (s) => [...s].length * ADV * H + PAD;
  const rowAt = (plate, i) => { const m = (stringsOf(plate).length - 1) / 2; return [X0, Y0 - i * P, -0.03 * (i - m) * (i - m)]; };
  const tabletC = (plate, i, s) => { const r = rowAt(plate, i); return [X0 - 0.3 + widthOf(s) / 2, r[1], r[2]]; };
  const shown = (plate, step, hide) => (hide?.what === 'chain' ? [] : stringsOf(plate).map((s, i) => ({ s, i })).filter((x) => x.i <= Math.max(0, step)));
  const loose = (hide) => hide?.what === 'chain';
  const askedRow = (hide) => (hide?.what === 'rule' && Number.isInteger(hide.index) ? hide.index : null);
  /** What row i's rule did: which letters it made (index set), and where rule four took UU away from the row above. */
  function change(plate, i) {
    const ss = stringsOf(plate); const r = rulesOf(plate)[i - 1]; const step = miu.apply(ss[i - 1], r).find((x) => x.result === ss[i]);
    if (!step) return { rule: r, made: new Set(), ash: null };
    if (r === 1) return { rule: r, made: new Set([ss[i].length - 1]), ash: null };
    if (r === 2) return { rule: r, made: new Set(Array.from({ length: ss[i].length - ss[i - 1].length }, (_, k) => ss[i - 1].length + k)), ash: null };
    if (r === 3) return { rule: r, made: new Set([step.at]), ash: null };
    return { rule: r, made: new Set(), ash: step.at };
  }
  const matOf = (plate, x, step, hide) => {
    if (x.i === 0 || askedRow(hide) === x.i) return () => (x.i === 0 ? 'gold' : 'chalk');
    const ch = change(plate, x.i); return (j) => (ch.made.has(j) ? MATTER[ch.rule] : 'chalk');
  };
  const looseItems = (plate) => { const ss = stringsOf(plate); const o = looseOrder(ss); const colW = Math.max(...ss.map(widthOf)) + 0.6; const spots = looseSpots(ss.length, colW); return o.map((v, k) => ({ s: ss[v], i: v, ...spots[k] })); };
  const linkPaths = (plate, i) => {
    const a = rowAt(plate, i - 1); const b = rowAt(plate, i); const out = [];
    for (let k = 0; k < 3; k += 1) {
      const u = (k + 0.5) / 3; const cy = a[1] + (b[1] - a[1]) * u; const cz = a[2] + (b[2] - a[2]) * u + 0.05; const turn = k % 2 === 1;
      out.push(Array.from({ length: 17 }, (_, q) => { const t = (q / 16) * Math.PI * 2; return turn ? [CHAIN_X, cy + 0.2 * Math.sin(t), cz + 0.09 * Math.cos(t)] : [CHAIN_X + 0.09 * Math.cos(t), cy + 0.2 * Math.sin(t), cz]; }));
    }
    return out;
  };
  const coinAt = (plate, i) => { const a = rowAt(plate, i - 1); const b = rowAt(plate, i); return [COIN_X, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.1]; };

  function form(plate, step, hide) {
    const f = fresh(); let at = 0;
    if (loose(hide)) {
      const xs = looseItems(plate); const k = craft.perLetter(xs.reduce((a, x) => a + x.s.length, 0), 5600);
      for (const x of xs) { at = craft.slab(f, at, x.c, widthOf(x.s), TAB_H); at = craft.letters(f, at, x.s, x.c, H, k, () => TONE.chalk); }
      return f;
    }
    const xs = shown(plate, step, hide); const k = craft.perLetter(xs.reduce((a, x) => a + x.s.length, 0), 5200);
    for (const x of xs) {
      const c = tabletC(plate, x.i, x.s); const r = rowAt(plate, x.i); const mat = matOf(plate, x, step, hide);
      at = craft.slab(f, at, c, widthOf(x.s), TAB_H);
      at = craft.letters(f, at, x.s, r, H, k, (j) => TONE[mat(j)] ?? TONE.chalk, { align: 'left' });
      if (x.i > 0) {
        for (const p of linkPaths(plate, x.i)) at = craft.along(f, at, [p[0], p[8], p[16]], 22, TONE.iron, 0.7, 'iron', CH.roots, 0.06);
        at = craft.ring(f, at, coinAt(plate, x.i), 0.2, 22, TONE.iron, 0.6, 'iron');
        if (askedRow(hide) !== x.i) {
          const ch = change(plate, x.i); const xsL = craft.xsOf(x.s, r, H, 'left');
          if (ch.rule === 3) at = craft.puff(f, at, [xsL[ch.made.values().next().value], r[1] + TAB_H * 0.62, r[2] + FACE - 0.05], 0.22, 120, TONE.fire, 0.9, 'fire', [0.8, 0.6, 0.4]);
          if (ch.ash !== null) { const up = rowAt(plate, x.i - 1); const xa = craft.xsOf(stringsOf(plate)[x.i - 1], up, H, 'left'); at = craft.puff(f, at, [(xa[ch.ash] + xa[ch.ash + 1]) / 2, (up[1] + r[1]) / 2, r[2] + FACE], 0.3, 200, TONE.ash ?? TONE.stone, 0.8, 'ash', [0.9, 1.3, 0.6]); }
        }
      }
    }
    return f;
  }

  function bodies(plate, step, local, hide) {
    const out = []; const slab = solidity(local, GATHER + 0.1); const text = solidity(local, GATHER + 0.4);
    if (loose(hide)) {
      looseItems(plate).forEach((x, n) => {
        const c = [x.c[0], x.c[1] + craft.bob(local, n), x.c[2]];
        out.push({ id: `t${x.i}`, kind: 'slab', material: 'stone', channel: CH.slab, solid: slab, pos: c, size: [widthOf(x.s), TAB_H, SLAB_D], rot: x.rot });
        out.push({ id: `s${x.i}`, kind: 'text', text: x.s, pos: [c[0], c[1], c[2] + FACE], height: H, font: 'mono', material: 'chalk', channel: CH.text, solid: text, rot: x.rot });
      });
      return out;
    }
    const xs = shown(plate, step, hide); const links = [];
    xs.forEach((x) => {
      const fresh = step > 0 && x.i === step; const drop = fresh ? settle(0.8, 0, local - GATHER, 2.6) : 0;
      const c = tabletC(plate, x.i, x.s); const r = rowAt(plate, x.i); const y = drop + craft.bob(local, x.i);
      out.push({ id: `t${x.i}`, kind: 'slab', material: 'stone', channel: CH.slab, solid: slab, pos: [c[0], c[1] + y, c[2]], size: [widthOf(x.s), TAB_H, SLAB_D] });
      out.push(...craft.texts(`s${x.i}`, x.s, [r[0], r[1] + y, r[2]], H, matOf(plate, x, step, hide), text, { align: 'left' }));
      if (x.i > 0) {
        links.push(...linkPaths(plate, x.i));
        const p = coinAt(plate, x.i);
        out.push({ id: `c${x.i}`, kind: 'disc', material: 'stone', channel: CH.slab, solid: slab, pos: p, radius: 0.22, thick: 0.05 });
        out.push(craft.line(`r${x.i}`, askedRow(hide) === x.i ? '?' : String(rulesOf(plate)[x.i - 1]), [p[0], p[1], p[2] + 0.05], 0.3, 'gold', text, 'center'));
      }
    });
    if (links.length) out.push({ id: 'chain', kind: 'tubes', material: 'iron', channel: CH.roots, solid: solidity(local, GATHER + 0.3), paths: links, thick: 0.025, straight: true });
    return out;
  }

  /** One legend beside the chain: the matter of each rule that acts in it (never while a rule is asked). */
  function labels(plate, step, local, lang, hide) {
    if (loose(hide) || askedRow(hide) !== null || step < 1) return [];
    const used = [...new Set(rulesOf(plate).slice(0, step))].sort();
    const say = lang === 'ru' ? { 1: 'правило 1: золотое U', 2: 'правило 2: копия в стекле', 3: 'правило 3: III сплавлены в U', 4: 'правило 4: UU в пепел' } : { 1: 'rule 1: a gold U', 2: 'rule 2: the copy in glass', 3: 'rule 3: III forged into U', 4: 'rule 4: UU to ash' };
    const tone = { 1: 'gold', 2: 'light', 3: 'ember', 4: 'dim' }; const top = rowAt(plate, 0); const x = X0 + Math.max(...stringsOf(plate).slice(0, step + 1).map(widthOf)) + 0.6;
    return used.map((r, k) => ({ id: `leg${r}`, text: say[r], at: [x + 1.6, top[1] - k * 0.55, 0], tone: tone[r], size: 'sm', alpha: span(local, GATHER + 0.8 + 0.2 * k, GATHER + 1.6 + 0.2 * k) }));
  }

  const rowsBox = (plate, rows) => boxOf(rows.flatMap((x) => corners(tabletC(plate, x.i, x.s), widthOf(x.s), TAB_H)).concat(rows.some((x) => x.i > 0) ? [[COIN_X - 0.3, rowAt(plate, rows[0].i)[1], 0]] : []));
  function camera(plate, step, hide) {
    if (loose(hide)) { const xs = looseItems(plate); return frameOn(boxOf(xs.flatMap((x) => corners(x.c, widthOf(x.s), TAB_H))), { tilt: 0.8, min: 5 }); }
    const xs = shown(plate, step, hide); const i = askedRow(hide);
    // While a link is asked, the stage stands close on it, with two links of context above.
    if (i !== null && xs.some((x) => x.i === i)) return frameOn(rowsBox(plate, xs.filter((x) => x.i >= i - 3 && x.i <= i + 1)), { tilt: 0.4, min: 5 });
    const b = rowsBox(plate, xs); const legend = step >= 1 && i === null ? X0 + Math.max(...xs.map((x) => widthOf(x.s))) + 3.6 : b[1];
    return frameOn([b[0], Math.max(b[1], legend), b[2], b[3], b[4]], { tilt: 0.5, min: 5.5 });
  }
  /** The camera on what a step adds: the new link (the row above and the row made), or the asked link, or the loose pile. */
  function focus(plate, step, hide, ask) {
    if (loose(hide)) return camera(plate, step, hide);
    const ss = stringsOf(plate); const i = ask?.what === 'rule' && Number.isInteger(ask.index) ? ask.index : Math.min(step, ss.length - 1);
    const rows = [i - 1, i].filter((k) => k >= 0 && k <= step).map((k) => ({ s: ss[k], i: k }));
    if (!rows.length) return camera(plate, step, hide);
    return frameOn(rowsBox(plate, rows), { tilt: 0.25, min: 3.6 });
  }
  function cue(plate, step, hide, ask) {
    const ss = stringsOf(plate); const rs = rulesOf(plate);
    if (ask?.what === 'chain' || loose(hide)) return `${ss.length} links to put back in order`;
    if (ask?.what === 'rule' && Number.isInteger(ask.index)) return `link ${ask.index}: rule ${hide ? '?' : rs[ask.index - 1]}`;
    if (ask?.what === 'steps') return `${hide ? '?' : rs.length} steps`;
    if (ask?.what === 'count-i') return `I in row ${ask.index}: ${hide ? '?' : miu.countI(ss[ask.index] ?? '')}`;
    if (step <= 0) return `starts at ${ss[0]}`;
    if (step >= rs.length) return `${rs.length} steps, ${ss[0]} to ${ss.at(-1)}`;
    return `link ${step}: rule ${rs[step - 1]}`;
  }
  return { form, bodies, labels, camera, focus, cue };
}
