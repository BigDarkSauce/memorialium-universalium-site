/**
 * Set for plates of kind `miu-tree` (js/arche/c1-plates/kinds/miu-tree.js): everything MIU yields from a start, grown as
 * the mycelium of episode 1. Each string is a granite tablet whose letters solidify into crisp cut letters; root threads
 * run from a tablet to the tablets it yields, an iron coin on each thread naming the rule. The layer a step adds arrives
 * in gold and drops into place. At full depth every tablet carries its count of I modulo 3 on a coin (never 0, so the
 * fire never goes out), and the goal waits apart in glass, a shadow, never reached. Strings, layers, rules and remainders
 * come from js/core/geb (miu) through the plate's own tree (treeOf).
 *
 * Also exports the craft the other MIU sets share (makeCraft): letters as grains that hand over to text bodies, tablets,
 * threads and the camera framed on a box.
 */
import { miu } from '../../core/geb/index.js';
import { treeOf } from '../../arche/c1-plates/kinds/miu-tree.js';

export const ADV = 0.62;   // the advance of a mono letter, in letter heights
export const CH = { slab: 2, roots: 1, text: 3 };
/** Letters stand just in front of a tablet's face (a slab of depth 0.16 with its 0.05 bevel). */
export const FACE = 0.17;
export const SLAB_D = 0.16;

/** The camera on a box [x0, x1, y0, y1, z]: the whole box in view at a stage of aspect about 1.45, a little from above. */
export function frameOn([x0, x1, y0, y1, z = 0], { tilt = 0.45, side = 0.25, pad = 0.9, min = 3.2 } = {}) {
  const W = Math.max(x1 - x0, min); const H = Math.max(y1 - y0, min * 0.5);
  const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2;
  const d = Math.max((H + pad) / 0.768, (W + pad) / 1.1, 3.6);
  return { pos: [cx + side, cy + tilt, z + d], look: [cx, cy, z], span: W + pad };
}
export const boxOf = (pts) => {
  const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]); const zs = pts.map((p) => p[2] ?? 0);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), zs.reduce((a, b) => a + b, 0) / Math.max(1, zs.length)];
};
/** Corners of a tablet centred at c of width w and height h, for boxes. */
export const corners = (c, w, h) => [[c[0] - w / 2, c[1] - h / 2, c[2]], [c[0] + w / 2, c[1] + h / 2, c[2]]];

export function makeCraft(kit) {
  const { put, letter, TONE, markBody, grain } = kit;
  const xsOf = (s, c, h, align = 'center') => {
    const n = [...String(s)].length; const a = ADV * h;
    const x0 = align === 'left' ? c[0] + a / 2 : c[0] - ((n - 1) * a) / 2;
    return Array.from({ length: n }, (_, j) => x0 + j * a);
  };
  const widthOf = (s, h) => [...String(s)].length * ADV * h;
  const perLetter = (total, budget = 5400) => Math.max(26, Math.min(150, Math.floor(budget / Math.max(1, total))));
  /** Grains of a string's letters (each letter its own grains, marked to hand over to its text body). Returns the next grain. */
  function letters(f, at, s, c, h, k, toneOf, { align = 'center', seed = 3, bright = 1.35 } = {}) {
    const xs = xsOf(s, c, h, align); const start = at;
    [...String(s)].forEach((ch, j) => {
      if (ch === ' ' || at + k > kit.n) return;
      const p = letter(ch, k, h * 0.92, seed + j);
      const tone = toneOf(j);
      for (let q = 0; q < k; q += 1) put(f, at + q, [xs[j] + p[q * 3], c[1] + p[q * 3 + 1], c[2] + FACE + p[q * 3 + 2] * 0.1], tone, bright, 'brass');
      at += k;
    });
    markBody(f, start, at - start, CH.text);
    return at;
  }
  /** Crisp letters: one text body per letter, so a letter can be cast in the material of the rule that made it. */
  function texts(id, s, c, h, matOf, solid, { align = 'center', z = FACE } = {}) {
    const xs = xsOf(s, c, h, align);
    return [...String(s)].map((ch, j) => (ch === ' ' ? null : { id: `${id}.${j}`, kind: 'text', text: ch, pos: [xs[j], c[1], c[2] + z], height: h, font: 'mono', material: matOf(j), channel: CH.text, solid })).filter(Boolean);
  }
  /** One crisp line (a sum, a key) as a single text body. */
  const line = (id, text, pos, h, material, solid, align = 'left') => ({ id, kind: 'text', text, pos, height: h, font: 'mono', align, material, channel: CH.text, solid });
  /** The grains of a tablet's face: its rim and a little of its face, handed over to the slab body. */
  function slab(f, at, c, w, h, { tone = TONE.stone, count = 46, k = 0.42 } = {}) {
    const rim = Math.round(count * 0.6);
    for (let j = 0; j < count && at + j < kit.n; j += 1) {
      let x; let y;
      if (j < rim) { const u = j / rim; const side = Math.floor(u * 4); const v = (u * 4) % 1; x = side === 0 ? -w / 2 + w * v : side === 1 ? w / 2 : side === 2 ? w / 2 - w * v : -w / 2; y = side === 0 ? -h / 2 : side === 1 ? -h / 2 + h * v : side === 2 ? h / 2 : h / 2 - h * v; }
      else { x = (grain(at + j, 61) - 0.5) * w; y = (grain(at + j, 62) - 0.5) * h; }
      put(f, at + j, [c[0] + x, c[1] + y, c[2] - 0.02], tone, k, 'stone');
    }
    const end = Math.min(kit.n, at + count); markBody(f, at, end - at, CH.slab); return end;
  }
  /** Grains along a path of points (quadratic through the middle point), marked for a body channel, or left as grains. */
  function along(f, at, path, count, tone, k, mat, channel = 0, jitter = 0.02) {
    const [a, m, b] = path.length === 3 ? path : [path[0], path[0].map((x, d) => (x + path.at(-1)[d]) / 2), path.at(-1)];
    for (let j = 0; j < count && at + j < kit.n; j += 1) {
      const u = (j + grain(at + j, 71)) / count; const v = 1 - u;
      const p = [0, 1, 2].map((d) => v * v * a[d] + 2 * u * v * m[d] + u * u * b[d] + (grain(at + j, 72 + d) - 0.5) * jitter);
      put(f, at + j, p, tone, k, mat);
    }
    const end = Math.min(kit.n, at + count); if (channel) markBody(f, at, end - at, channel); return end;
  }
  /** A ring of grains round c in the picture plane (embers, starlight): they stay grains and glow. */
  function ring(f, at, c, r, count, tone, k, mat) {
    for (let j = 0; j < count && at + j < kit.n; j += 1) { const a = (j / count) * Math.PI * 2 + grain(at + j, 81) * 0.3; const rr = r * (0.85 + 0.3 * grain(at + j, 82)); put(f, at + j, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + (grain(at + j, 83) - 0.5) * 0.08], tone, k, mat); }
    return Math.min(kit.n, at + count);
  }
  /** A small cloud of grains round c (fire, ash, shadow). */
  function puff(f, at, c, r, count, tone, k, mat, squash = [1, 1, 0.6]) {
    for (let j = 0; j < count && at + j < kit.n; j += 1) { const u = Math.cbrt(grain(at + j, 91)) * r; const a = grain(at + j, 92) * Math.PI * 2; const z = grain(at + j, 93) * 2 - 1; const q = Math.sqrt(1 - z * z); put(f, at + j, [c[0] + u * q * Math.cos(a) * squash[0], c[1] + u * z * squash[1], c[2] + u * q * Math.sin(a) * squash[2]], tone, k, mat); }
    return Math.min(kit.n, at + count);
  }
  const bob = (local, i) => 0.022 * Math.sin(local * 0.8 + i * 1.7);
  return { xsOf, widthOf, perLetter, letters, texts, line, slab, along, ring, puff, bob };
}

// ---- the tree -----------------------------------------------------------------------------------------------------
const H = 0.42; const ROW = 1.75; const PAD = 0.5; const GAP = 0.45; const Y0 = 2.6; const SINK = 0.4;
const tabletW = (s) => [...s].length * ADV * H + PAD;
const TAB_H = H * 1.75;

/** Where each node of the whole tree stands: leaves side by side, a parent over the middle of what it yields. */
function layoutOf(plate) {
  const rows = treeOf(plate);
  const nodes = rows.flatMap((row, r) => row.map((x, i) => ({ ...x, r, i, key: `${r}.${i}`, w: tabletW(x.s) })));
  const at = (r, i) => nodes.find((x) => x.r === r && x.i === i);
  nodes.forEach((x) => { x.kids = x.r + 1 < rows.length ? nodes.filter((c) => c.r === x.r + 1 && c.parent === x.i) : []; });
  let cursor = 0;
  const place = (x) => {
    if (!x.kids.length) { x.x = cursor + x.w / 2; cursor += x.w + GAP; return; }
    x.kids.forEach(place); x.x = (x.kids[0].x + x.kids.at(-1).x) / 2;
  };
  place(at(0, 0));
  // Keep each layer apart (a parent may sit over children that are narrower than itself).
  rows.forEach((row, r) => { const xs = nodes.filter((x) => x.r === r); for (let k = 1; k < xs.length; k += 1) { const need = xs[k - 1].x + xs[k - 1].w / 2 + GAP + xs[k].w / 2; if (xs[k].x < need) xs[k].x = need; } });
  const lo = Math.min(...nodes.map((x) => x.x - x.w / 2)); const hi = Math.max(...nodes.map((x) => x.x + x.w / 2)); const mid = (lo + hi) / 2;
  nodes.forEach((x) => { x.c = [x.x - mid, Y0 - x.r * ROW, -SINK * x.r]; });
  return { rows, nodes, at, lo: lo - mid, hi: hi - mid };
}

export default function make(kit) {
  const { fresh, TONE, GATHER, solidity, settle, span } = kit;
  const craft = makeCraft(kit);
  const layouts = new Map();
  const geo = (plate) => { const k = `${plate.start}|${plate.depth}`; if (!layouts.has(k)) layouts.set(k, layoutOf(plate)); return layouts.get(k); };
  const shownRows = (plate, step) => Math.max(1, Math.min(plate.depth, step));
  /** The layer kept off the set while an act asks about it (and every layer after it): null when nothing is asked. */
  const awayOf = (plate, hide) => (hide?.what === 'layer' && Number.isInteger(hide.layer) ? hide.layer : hide?.what === 'reached' ? 1 : null);
  const full = (plate, step) => shownRows(plate, step) >= plate.depth;
  const visible = (plate, step, hide) => { const g = geo(plate); const away = awayOf(plate, hide); return g.nodes.filter((x) => x.r < shownRows(plate, step) && (away === null || x.r < away)); };
  const asked = (plate, hide, x) => hide?.what === 'rule' && x.s === hide.to && geo(plate).at(x.r - 1, x.parent)?.s === hide.from;
  const isNew = (plate, step, x) => step > 1 && x.r === shownRows(plate, step) - 1;
  /** The '?' that stands for a hidden layer, in the middle of where that layer would be. */
  const question = (plate, step, hide) => {
    const away = awayOf(plate, hide); if (away === null || away >= shownRows(plate, step)) return null;
    const row = geo(plate).nodes.filter((x) => x.r === away); const x = row.reduce((a, b) => a + b.c[0], 0) / row.length;
    return { c: [x, row[0].c[1], row[0].c[2]], r: away };
  };
  const goalAt = (plate) => { const g = geo(plate); const last = g.nodes.filter((x) => x.r === plate.depth - 1); return [g.hi - tabletW(plate.goal) / 2 - 0.2, last[0].c[1] - ROW * 0.95, last[0].c[2] + SINK * 0.5]; };
  const showGoal = (plate, step) => Boolean(plate.goal) && full(plate, step);
  const coinAt = (plate, x) => { const p = geo(plate).at(x.r - 1, x.parent).c; return [(p[0] + x.c[0]) / 2, (p[1] - TAB_H / 2 + x.c[1] + TAB_H / 2) / 2, (p[2] + x.c[2]) / 2 + 0.18]; };
  const rootPath = (plate, x) => { const p = geo(plate).at(x.r - 1, x.parent).c; const a = [p[0], p[1] - TAB_H / 2, p[2]]; const b = [x.c[0], x.c[1] + TAB_H / 2, x.c[2]]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.18], b]; };
  const modAt = (x) => [x.c[0] + x.w / 2 + 0.3, x.c[1], x.c[2] + 0.05];

  function form(plate, step, hide) {
    const f = fresh(); const shown = visible(plate, step, hide); const q = question(plate, step, hide);
    const letters = shown.reduce((a, x) => a + x.s.length, 0) + (showGoal(plate, step) ? plate.goal.length : 0) + 1;
    const k = craft.perLetter(letters, 4600); let at = 0;
    for (const x of shown) {
      at = craft.slab(f, at, x.c, x.w, TAB_H);
      at = craft.letters(f, at, x.s, x.c, H, k, () => (isNew(plate, step, x) || (step <= 1 && x.r === 0) ? TONE.gold : TONE.chalk));
    }
    // The roots, then a fine glow of hyphae along each (grains that stay, so the mycelium shimmers when the roots are solid).
    for (const x of shown) if (x.r > 0) { const p = rootPath(plate, x); at = craft.along(f, at, p, 60, TONE.root, 0.9, 'root', CH.roots, 0.03); at = craft.along(f, at, p, 40, TONE.thread, 0.45, 'light', 0, 0.12); }
    for (const x of shown) if (x.r > 0) at = craft.ring(f, at, coinAt(plate, x), 0.2, 26, TONE.iron, 0.6, 'iron');
    // The seed glows: starlight round the start.
    at = craft.ring(f, at, geo(plate).at(0, 0).c, 0.95, 90, TONE.starlight, 0.55, 'starlight');
    if (q) { at = craft.slab(f, at, q.c, 1.6, TAB_H); at = craft.letters(f, at, '?', q.c, H * 1.3, 200, () => TONE.gold); at = craft.puff(f, at, q.c, 1.4, 500, TONE.sand, 0.35, 'sand', [1.6, 0.5, 0.6]); }
    if (full(plate, step)) for (const x of shown) {
      const m = miu.countI(x.s) % 3;
      at = craft.ring(f, at, modAt(x), 0.24, 34, m === 1 ? TONE.fire : TONE.light, 1.0, m === 1 ? 'ember' : 'light');
    }
    if (showGoal(plate, step)) {
      const c = goalAt(plate); at = craft.slab(f, at, c, tabletW(plate.goal), TAB_H, { tone: TONE.glass });
      at = craft.letters(f, at, plate.goal, c, H, Math.max(k, 120), () => TONE.glass);
      at = craft.puff(f, at, c, 1.1, 420, TONE.ink, 0.5, 'shadow', [1.5, 0.6, 0.5]);
    }
    return f;
  }

  function bodies(plate, step, local, hide) {
    const out = []; const shown = visible(plate, step, hide); const q = question(plate, step, hide);
    const slab = solidity(local, GATHER + 0.1); const text = solidity(local, GATHER + 0.4); const roots = solidity(local, GATHER + 0.3);
    shown.forEach((x, n) => {
      const fresh = isNew(plate, step, x); const drop = fresh ? settle(0.7, 0, local - GATHER - 0.12 * x.i, 2.6) : 0;
      const c = [x.c[0], x.c[1] + drop + craft.bob(local, n), x.c[2]];
      out.push({ id: `t${x.key}`, kind: 'slab', material: 'stone', channel: CH.slab, solid: slab, pos: c, size: [x.w, TAB_H, 0.16], rot: [0, 0, 0] });
      out.push(...craft.texts(`s${x.key}`, x.s, c, H, () => (fresh || (step <= 1 && x.r === 0) ? 'gold' : 'chalk'), text));
      if (x.r > 0) {
        const p = coinAt(plate, x); const away = asked(plate, hide, x);
        out.push({ id: `c${x.key}`, kind: 'disc', material: 'iron', channel: CH.slab, solid: slab, pos: p, radius: 0.19, thick: 0.05 });
        out.push(craft.line(`r${x.key}`, away ? '?' : String(x.rule), [p[0], p[1], p[2] + 0.05], 0.26, 'gold', text, 'center'));
      }
      if (full(plate, step)) {
        const m = miu.countI(x.s) % 3; const p = modAt(x);
        out.push({ id: `m${x.key}`, kind: 'disc', material: 'stone', channel: CH.slab, solid: solidity(local, GATHER + 0.8), pos: [p[0], p[1] + craft.bob(local, n), p[2]], radius: 0.2, thick: 0.05 });
        out.push(craft.line(`mn${x.key}`, String(m), [p[0], p[1] + craft.bob(local, n), p[2] + 0.05], 0.26, m === 1 ? 'gold' : 'ice', solidity(local, GATHER + 1.0), 'center'));
      }
    });
    const paths = shown.filter((x) => x.r > 0).map((x) => rootPath(plate, x));
    if (paths.length) out.push({ id: 'roots', kind: 'tubes', material: 'root', channel: CH.roots, solid: roots, paths, thick: 0.04 });
    if (q) {
      out.push({ id: 'q', kind: 'slab', material: 'stone', channel: CH.slab, solid: slab, pos: q.c, size: [1.6, TAB_H, 0.16] });
      out.push(craft.line('qs', '?', [q.c[0], q.c[1], q.c[2] + FACE], H * 1.3, 'gold', text, 'center'));
    }
    if (showGoal(plate, step)) {
      const c = goalAt(plate); const s = solidity(local, GATHER + 1.2) * 0.7;
      out.push({ id: 'goal', kind: 'slab', material: 'glass', channel: CH.slab, solid: s, pos: c, size: [tabletW(plate.goal), TAB_H, 0.16] });
      out.push(...craft.texts('g', plate.goal, c, H, () => 'glass', s));
      const p = [c[0] + tabletW(plate.goal) / 2 + 0.3, c[1], c[2] + 0.05];
      out.push({ id: 'gm', kind: 'disc', material: 'rust', channel: CH.slab, solid: s, pos: p, radius: 0.2, thick: 0.05 });
      out.push(craft.line('gmn', String(miu.countI(plate.goal) % 3), [p[0], p[1], p[2] + 0.05], 0.26, 'rust', s, 'center'));
    }
    return out;
  }

  const STEPS = { en: (r) => `${r} step${r === 1 ? '' : 's'}`, ru: (r) => `${r} ${r % 10 === 1 && r % 100 !== 11 ? 'шаг' : [2, 3, 4].includes(r % 10) && ![12, 13, 14].includes(r % 100) ? 'шага' : 'шагов'}` };
  function labels(plate, step, local, lang, hide) {
    const g = geo(plate); const a = span(local, GATHER + 0.4, GATHER + 1.2); const out = [];
    const n = Math.min(shownRows(plate, step), awayOf(plate, hide) === null ? Infinity : awayOf(plate, hide) + 1);
    for (let r = 0; r < n; r += 1) { const x = g.nodes.find((y) => y.r === r); out.push({ id: `l${r}`, text: (STEPS[lang] ?? STEPS.en)(r), at: [g.lo - 0.7, x.c[1], x.c[2]], tone: r === shownRows(plate, step) - 1 && step > 1 ? 'gold' : 'dim', size: 'sm', alpha: a }); }
    if (showGoal(plate, step)) { const c = goalAt(plate); out.push({ id: 'goal', text: lang === 'ru' ? 'цель: не появляется' : 'the goal: never appears', at: [c[0], c[1] - TAB_H * 0.95, c[2]], tone: 'dim', size: 'sm', alpha: span(local, GATHER + 1.2, GATHER + 2) }); }
    return out;
  }

  const tabletBox = (xs) => boxOf(xs.flatMap((x) => corners(x.c, x.w + (x.mod ? 0.9 : 0), TAB_H)));
  function camera(plate, step, hide) {
    const xs = visible(plate, step, hide).map((x) => ({ c: x.c, w: x.w, mod: full(plate, step) })); const q = question(plate, step, hide);
    if (q) xs.push({ c: q.c, w: 1.6 });
    if (showGoal(plate, step)) xs.push({ c: goalAt(plate), w: tabletW(plate.goal), mod: true });
    const b = tabletBox(xs); return frameOn([b[0] - 1.1, b[1], b[2], b[3], b[4]], { tilt: 0.6 });
  }
  /** The camera on what a step adds: the new layer under the one it grew from, the hidden layer, the asked rule, the goal. */
  function focus(plate, step, hide, ask) {
    const g = geo(plate); const shown = visible(plate, step, hide); const q = question(plate, step, hide);
    if (ask?.what === 'rule') { const x = shown.find((y) => asked(plate, ask, y)); if (x) { const p = g.at(x.r - 1, x.parent); return frameOn(tabletBox([{ c: p.c, w: p.w }, { c: x.c, w: x.w }]), { min: 3.6 }); } }
    if (q) return frameOn(tabletBox([...shown.filter((x) => x.r === q.r - 1).map((x) => ({ c: x.c, w: x.w })), { c: q.c, w: 1.6 }]), { min: 4 });
    if (ask?.what === 'count-i') {
      // Doubling: the string with the most I and the one it was doubled from, each with its remainder.
      const x = shown.reduce((a, b) => (miu.countI(b.s) > miu.countI(a.s) ? b : a)); const p = x.r ? g.at(x.r - 1, x.parent) : x;
      return frameOn(tabletBox([{ c: p.c, w: p.w, mod: true }, { c: x.c, w: x.w, mod: true }]), { min: 4 });
    }
    if (full(plate, step) && plate.goal) {
      // The remainders of the last layer and the goal apart from them, the one remainder that is 0.
      const gx = goalAt(plate)[0]; const last = shown.filter((x) => x.r === shownRows(plate, step) - 1 && x.c[0] > gx - 6).map((x) => ({ c: x.c, w: x.w, mod: true }));
      return frameOn(tabletBox([...last, { c: goalAt(plate), w: tabletW(plate.goal), mod: true }]), { min: 4 });
    }
    const r = shownRows(plate, step) - 1;
    const sel = shown.filter((x) => x.r === r || (x.r === r - 1 && x.kids.some((c) => c.r === r)));
    return frameOn(tabletBox(sel.map((x) => ({ c: x.c, w: x.w }))), { min: 3.4 });
  }
  /** A short cue computed from the plate; an open act's answer shows as "?". */
  function cue(plate, step, hide, ask) {
    const rows = geo(plate).rows; const r = shownRows(plate, step) - 1;
    if (ask?.what === 'layer') return `after ${ask.layer} steps: ${hide ? '?' : rows[ask.layer]?.length ?? '?'} new strings`;
    if (ask?.what === 'count-i') return `I in ${ask.string.length > 8 ? `${ask.string.slice(0, 6)}…` : ask.string}: ${hide ? '?' : miu.countI(ask.string)}`;
    if (ask?.what === 'reached') return `within ${ask.steps} steps: ${hide ? '?' : miu.layers(plate.start, ask.steps + 1).flat().length} strings`;
    if (ask?.what === 'rule') return `${ask.from} to ${ask.to}: rule ${hide ? '?' : (miu.successors(ask.from).find((s) => s.result === ask.to)?.rule ?? '?')}`;
    if (r === 0) return `the start: ${plate.start}`;
    if (full(plate, step) && plate.goal) return `I mod 3 is never 0; ${plate.goal} has 0`;
    return `${rows[r].length} new strings after ${r} step${r === 1 ? '' : 's'}`;
  }
  return { form, bodies, labels, camera, focus, cue };
}
