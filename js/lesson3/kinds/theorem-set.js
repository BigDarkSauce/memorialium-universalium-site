/**
 * Set for plates of kind `theorem-set` (js/arche/c1-plates/kinds/theorem-set.js): every MIU string up to a length as a
 * field of granite tablets, one band per length. Step 0: the strings alone, all alike. Step 1: figure and ground part
 * (episode 3): the theorems come forward into the light, their letters turning gold with starlight behind them, and the
 * rest sink back into shadow with dull iron letters. Step 2: each tablet is stamped with a seal carrying its count of I
 * modulo 3: brass with 1 or 2 on the figure, rust with 0 on the ground, the line the decidable test draws. While an act
 * asks about a band (or about the whole field), that band stays undivided and unsealed. Membership comes from the
 * plate's own isFigure (js/core/geb miu.derivable).
 */
import { miu } from '../../core/geb/index.js';
import { stringsOf, isFigure } from '../../arche/c1-plates/kinds/theorem-set.js';
import { makeCraft, frameOn, boxOf, corners, ADV, CH, FACE, SLAB_D } from './miu-tree.js';

const H = 0.4; const PAD = 0.5; const COLS = 6; const ROW = 0.95; const BAND = 0.35; const TAB_H = H * 1.8; const GAPX = 0.34;
const FORE = 0.3; const BACK = -0.3;

/** Strings by length, each with its place: bands of at most COLS tablets a row, centred. */
function layoutOf(plate) {
  const all = stringsOf(plate); const lens = [...new Set(all.map((s) => s.length))];
  const pitch = Math.max(...all.map((s) => s.length)) * ADV * H + PAD + GAPX;
  const out = []; let y = 0; const bands = [];
  for (const n of lens) {
    const ss = all.filter((s) => s.length === n); const top = y;
    for (let k = 0; k < ss.length; k += COLS) {
      const row = ss.slice(k, k + COLS);
      row.forEach((s, j) => out.push({ s, n, c: [(j - (row.length - 1) / 2) * pitch, y, 0], fig: isFigure(s) }));
      y -= ROW;
    }
    bands.push({ n, top, bottom: y + ROW });
    y -= BAND;
  }
  const mid = (bands[0].top + bands.at(-1).bottom) / 2;
  out.forEach((x) => { x.c = [x.c[0], x.c[1] - mid, 0]; });
  bands.forEach((b) => { b.top -= mid; b.bottom -= mid; });
  return { items: out.map((x, i) => ({ ...x, i })), bands, pitch, half: (COLS * pitch) / 2 };
}

export default function make(kit) {
  const { fresh, TONE, GATHER, solidity, settle, span } = kit;
  const craft = makeCraft(kit);
  const layouts = new Map();
  const geo = (plate) => { if (!layouts.has(plate.length)) layouts.set(plate.length, layoutOf(plate)); return layouts.get(plate.length); };
  const w = (s) => [...s].length * ADV * H + PAD;
  /** The bands kept undivided while an act asks (as the plate's own hiddenRows). */
  const away = (plate, hide) => {
    const ns = geo(plate).bands.map((b) => b.n);
    if (hide?.what === 'count' || hide?.what === 'ground-count') return new Set([hide.length]);
    if (hide?.what === 'upto') return new Set(ns.filter((n) => n <= hide.length));
    if (hide?.what === 'ground' || hide?.what === 'figure') return new Set(ns);
    return new Set();
  };
  /** 'figure', 'ground' or 'plain' for a tablet at a step under an act. */
  const side = (plate, step, hide, x) => (step < 1 || away(plate, hide).has(x.n) ? 'plain' : x.fig ? 'figure' : 'ground');
  const sealed = (plate, step, hide, x) => step >= 2 && side(plate, step, hide, x) !== 'plain';
  const depth = (sd) => (sd === 'figure' ? FORE : sd === 'ground' ? BACK : 0);
  const sealAt = (x, z) => [x.c[0] + w(x.s) / 2 - 0.08, x.c[1] + TAB_H / 2 - 0.04, z + FACE + 0.04];
  const letterMat = { figure: 'gold', ground: 'iron', plain: 'chalk' };

  function form(plate, step, hide) {
    const f = fresh(); const g = geo(plate); let at = 0;
    const k = craft.perLetter(g.items.reduce((a, x) => a + x.s.length, 0), 4400);
    for (const x of g.items) {
      const sd = side(plate, step, hide, x); const c = [x.c[0], x.c[1], depth(sd)];
      at = craft.slab(f, at, c, w(x.s), TAB_H, { count: 30, k: sd === 'ground' ? 0.25 : 0.42 });
      at = craft.letters(f, at, x.s, c, H, k, () => TONE[letterMat[sd]], { bright: sd === 'ground' ? 0.8 : 1.35 });
    }
    // The figure stands in light, the ground in shadow: grains that stay and glow, or veil.
    for (const x of g.items) {
      const sd = side(plate, step, hide, x);
      if (sd === 'figure') at = craft.puff(f, at, [x.c[0], x.c[1], FORE - 0.35], 0.75, 70, TONE.starlight, 0.7, 'starlight', [1.4, 0.7, 0.3]);
      if (sd === 'ground') at = craft.puff(f, at, [x.c[0], x.c[1], BACK - 0.2], 0.7, 50, TONE.ink, 0.45, 'shadow', [1.4, 0.7, 0.3]);
      if (sealed(plate, step, hide, x)) at = craft.ring(f, at, sealAt(x, depth(sd)), 0.2, 20, sd === 'figure' ? TONE.fire : TONE.rust, 0.9, sd === 'figure' ? 'ember' : 'rust');
    }
    return f;
  }

  function bodies(plate, step, local, hide) {
    const out = []; const g = geo(plate); const slab = solidity(local, GATHER + 0.1); const text = solidity(local, GATHER + 0.4);
    g.items.forEach((x) => {
      const sd = side(plate, step, hide, x);
      // Figure and ground part as the step arrives: forward into the light, back into the shadow.
      const z = settle(0, depth(sd), local - GATHER - 0.04 * (x.i % COLS), 2.4); const y = x.c[1] + craft.bob(local, x.i);
      out.push({ id: `t${x.i}`, kind: 'slab', material: 'stone', channel: CH.slab, solid: slab * (sd === 'ground' ? 0.8 : 1), pos: [x.c[0], y, z], size: [w(x.s), TAB_H, SLAB_D] });
      out.push(...craft.texts(`s${x.i}`, x.s, [x.c[0], y, z], H, () => letterMat[sd], text));
      if (sealed(plate, step, hide, x)) {
        const p = sealAt({ ...x, c: [x.c[0], y, 0] }, z); const s = solidity(local, GATHER + 0.9);
        out.push({ id: `m${x.i}`, kind: 'disc', material: sd === 'figure' ? 'brass' : 'rust', channel: CH.slab, solid: s, pos: p, radius: 0.18, thick: 0.05 });
        out.push(craft.line(`mn${x.i}`, String(miu.countI(x.s) % 3), [p[0], p[1], p[2] + 0.05], 0.24, sd === 'figure' ? 'chalk' : 'rust', s, 'center'));
      }
    });
    return out;
  }

  const LEN = { en: (n) => `${n} letters`, ru: (n) => `${n} букв${n < 5 ? 'ы' : ''}` };
  function labels(plate, step, local, lang, hide) {
    const g = geo(plate); const a = span(local, GATHER + 0.4, GATHER + 1.2); const ask = away(plate, hide);
    const out = g.bands.map((b) => ({ id: `b${b.n}`, text: `${(LEN[lang] ?? LEN.en)(b.n)}${ask.has(b.n) && step >= 1 ? ' ?' : ''}`, at: [-g.half - 0.5, b.top, 0], tone: ask.has(b.n) && step >= 1 ? 'gold' : 'dim', size: 'sm', alpha: a }));
    if (step >= 1 && ask.size < g.bands.length) {
      out.push({ id: 'fig', text: lang === 'ru' ? 'фигура: теоремы' : 'figure: the theorems', at: [g.half - 1.2, g.bands[0].top + 0.95, FORE], tone: 'gold', size: 'sm', alpha: span(local, GATHER + 1, GATHER + 1.8) });
      out.push({ id: 'gnd', text: lang === 'ru' ? 'фон: всё остальное' : 'ground: all the rest', at: [g.half - 1.2, g.bands.at(-1).bottom - 0.85, BACK], tone: 'dim', size: 'sm', alpha: span(local, GATHER + 1, GATHER + 1.8) });
    }
    return out;
  }

  const bandBox = (plate, list) => boxOf(list.flatMap((x) => corners(x.c, w(x.s), TAB_H)));
  function camera(plate) { const b = bandBox(plate, geo(plate).items); return frameOn([b[0] - 1.3, b[1] + 0.6, b[2] - 0.5, b[3] + 0.6, 0], { tilt: 0.5, min: 6, pad: 1.4 }); }
  /** The camera on what a step adds: the whole field, its two sides, the seals close up, or the asked band. */
  function focus(plate, step, hide, ask) {
    const g = geo(plate);
    const n = ['count', 'ground-count'].includes(ask?.what) ? ask.length : step >= 2 && !away(plate, hide).size ? g.bands[Math.min(2, g.bands.length - 1)].n : null;
    if (n === null) return camera(plate);
    const sel = g.items.filter((x) => x.n === n || (step >= 2 && !ask && x.n === n - 1));
    return frameOn(bandBox(plate, sel), { tilt: 0.3, min: 5 });
  }
  function cue(plate, step, hide, ask) {
    const all = stringsOf(plate); const fig = all.filter(isFigure).length; const ns = geo(plate).bands.map((b) => b.n);
    const row = (n) => all.filter((s) => s.length === n);
    if (ask?.what === 'count') return `${ask.length} letters: ${hide ? '?' : row(ask.length).filter(isFigure).length} theorems`;
    if (ask?.what === 'ground-count') return `${ask.length} letters: ${hide ? '?' : row(ask.length).filter((s) => !isFigure(s)).length} in the ground`;
    if (ask?.what === 'upto') return `up to ${ask.length} letters: ${hide ? '?' : all.filter((s) => s.length <= ask.length && isFigure(s)).length} theorems`;
    if (ask?.what === 'ground' || ask?.what === 'figure') return hide ? `which string is in the ${ask.what}?` : `${fig} in the figure, ${all.length - fig} in the ground`;
    if (step <= 0) return `${all.length} strings of ${ns[0]} to ${ns.at(-1)} letters`;
    if (step === 1) return `${fig} theorems, ${all.length - fig} in the ground`;
    return 'I mod 3: 1 or 2 is figure, 0 is ground';
  }
  return { form, bodies, labels, camera, focus, cue };
}
