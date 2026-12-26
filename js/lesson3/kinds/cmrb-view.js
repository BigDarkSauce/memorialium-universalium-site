/**
 * The sets of the cmrb plate kinds (book Conscious Mind, Resonant Brain; docs/rebuild/lesson3/00-DESIGN.md "Lessons of a later
 * book"). Every cmrb kind (js/arche/c1-plates/kinds/<kind>.js) computes one view of its plate from js/core/cmrb; this module
 * builds that view on the cinema stage with the films' own families of metaphor (docs/rebuild/cmrb-study/01-PALACE-PLAN.md):
 *   mercury  beads of mercury in a glass jar (the shunting columns)      water  a cistern's water and its surface (the gate)
 *   sand     a heap of sand on a stone plinth (errors, learned traces)   gold   a gold block (a computed result)
 *   ice      an ice block below the floor (a value below zero: relief)   ember  a column of embers (an unbounded value)
 * The formal lines stand as gold letters on a stone slate; values and names are labels; the ceiling (B) is a brass rod.
 * Grains gather, the vessels and letters solidify, the liquid rises to its computed level as a pure function of local time.
 *
 *   makeViewSet(kit, kind) -> { form, bodies, labels, camera, focus, cue }   (kind: a cmrb C1 kind with view and askBar)
 */
import { fmt } from '../../core/cmrb/round.js';

const TEXT_H = 0.24; const LINE_GAP = 0.42; const CHARS = 58;
const say = (v, lang) => (typeof v === 'string' ? v : v?.[lang] ?? v?.en ?? '');

function wrapFormal(text, chars = CHARS) {
  const t = String(text); if ([...t].length <= chars) return [t];
  const rows = []; let line = '';
  for (const w of t.split(' ')) { if (line && [...line].length + 1 + [...w].length > chars) { rows.push(line); line = `  ${w}`; } else line = line ? `${line} ${w}` : w; }
  if (line) rows.push(line);
  return rows;
}

/** Where everything of a view stands: the lines on the slate, each bar's column, the floor, the ceiling. */
export function layoutOf(view) {
  const rows = (view.lines ?? []).flatMap((l) => wrapFormal(l.text).map((text, j) => ({ id: `${l.id}.${j}`, text })));
  const top = 2.45;
  const lines = rows.map((r, k) => ({ ...r, pos: [0, top - k * LINE_GAP, 0.12] }));
  const slate = rows.length ? { pos: [0, top - ((rows.length - 1) * LINE_GAP) / 2, -0.02], size: [Math.min(9.4, Math.max(3, ...rows.map((r) => [...r.text].length * TEXT_H * 0.6)) + 0.7), rows.length * LINE_GAP + 0.32, 0.12] } : null;
  const bars = view.bars ?? [];
  const yTop = rows.length ? top - rows.length * LINE_GAP - 0.55 : 2.0; const yBot = -2.0;
  const vals = bars.map((b) => (Number.isFinite(b.value) ? b.value : 0));
  const lo = Math.min(0, view.min ?? 0, ...vals); const hi = Math.max(view.max ?? 1, view.ceiling?.value ?? 0, ...vals, 1e-9);
  const H = Math.max(0.8, yTop - yBot - 0.45);
  const yOf = (v) => yBot + ((v - lo) / (hi - lo || 1)) * H;
  const seps = bars.filter((b) => b.sep).length; const n = bars.length + seps * 0.5;
  const slot = Math.min(1.2, 8.2 / Math.max(1, n)); const width = slot * n;
  let x = -width / 2;
  const cols = bars.map((b) => { if (b.sep) x += slot * 0.5; const cx = x + slot / 2; x += slot; return { b, x: cx, w: Math.min(0.62, slot * 0.55), y0: yOf(0), y: Number.isFinite(b.value) ? yOf(b.value) : null }; });
  return { lines, slate, cols, yOf, yBot, yTop, zero: yOf(0), width: Math.max(width, slate?.size[0] ?? 0), lo, hi, ceiling: view.ceiling ? { y: yOf(view.ceiling.value), label: view.ceiling.label } : null };
}

function captionRows(text, chars = 44) {
  const rows = []; let line = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) { if (line && line.length + 1 + w.length > chars) { rows.push(line); line = w; } else line = line ? `${line} ${w}` : w; }
  if (line) rows.push(line);
  return rows;
}

/** The vertical extent of everything a view puts on the stage (slate top to the last caption row). */
function extentOf(L, v) {
  const top = L.slate ? L.slate.pos[1] + L.slate.size[1] / 2 : L.yTop;
  const base = L.cols.length ? Math.min(L.zero, ...L.cols.map((c) => c.y ?? L.zero)) - 1.05 : (L.lines.at(-1)?.pos[1] ?? 0) - 0.75;
  const rows = v.caption ? captionRows(typeof v.caption === 'string' ? v.caption : v.caption.en ?? '').length : 0;
  return { top, bottom: base - Math.max(0, rows - 1) * 0.3 - 0.2 };
}

export function makeViewSet(kit, kind) {
  const { fresh, put, TONE, GATHER, grain, markBody, solidity, settle, span, hex, MATERIALS } = kit;
  const MERC = hex(MATERIALS.mercury.color);
  const viewOf = (plate, step, hide, lang = 'en') => kind.view(plate, { step, hide, lang });
  // The liquid rises over two seconds once the vessels stand: a level is a pure function of local time.
  const rise = (local) => settle(0, 1, local - GATHER - 0.4, 2.0);

  function form(plate, step, hide) {
    const L = layoutOf(viewOf(plate, step, hide)); const f = fresh(); let at = 0;
    // letters: grains spread over each line's box, replaced by the gold letters once they solidify
    for (const l of L.lines) {
      const w = [...l.text].length * TEXT_H * 0.6; const k = Math.min(900, 22 * [...l.text].length);
      for (let j = 0; j < k; j += 1) put(f, at + j, [l.pos[0] + (grain(at + j, 51) - 0.5) * w, l.pos[1] + (grain(at + j, 52) - 0.5) * TEXT_H, l.pos[2]], TONE.gold, 1.1, 'brass');
      markBody(f, at, k, 3); at += k;
    }
    if (L.slate) { const k = 500; for (let j = 0; j < k; j += 1) put(f, at + j, [L.slate.pos[0] + (grain(at + j, 53) - 0.5) * L.slate.size[0], L.slate.pos[1] + (grain(at + j, 54) - 0.5) * L.slate.size[1], -0.05], TONE.stone, 0.45, 'stone'); markBody(f, at, k, 2); at += k; }
    for (const c of L.cols) {
      const tone = c.b.tone; const hidden = c.y === null;
      // the vessel (a jar, a plinth) as grains to be replaced
      { const k = 120; const h = Math.max(0.3, (L.yOf(L.hi) - c.y0)); for (let j = 0; j < k; j += 1) put(f, at + j, [c.x + (grain(at + j, 55) - 0.5) * c.w, c.y0 + grain(at + j, 56) * h, (grain(at + j, 57) - 0.5) * c.w], TONE.glass, 0.35, 'glass'); markBody(f, at, k, 2); at += k; }
      if (hidden) continue;
      const lo = Math.min(c.y0, c.y); const hi = Math.max(c.y0, c.y); const k = Math.round(160 + 900 * Math.min(1, (hi - lo) / 3));
      for (let j = 0; j < k; j += 1) {
        const u = grain(at + j, 58); const a = grain(at + j, 59) * Math.PI * 2; const r = (tone === 'sand' ? 0.75 * (1 - u) : 0.42) * c.w * Math.sqrt(grain(at + j, 60));
        const p = [c.x + r * Math.cos(a), lo + u * (hi - lo), r * Math.sin(a)];
        if (tone === 'mercury') put(f, at + j, p, MERC, 0.5, 'mercury');
        else if (tone === 'water') put(f, at + j, p, TONE.water, 0.9, 'water');
        else if (tone === 'ember') put(f, at + j, p, TONE.ember, 1.2, 'ember');
        else if (tone === 'sand') put(f, at + j, p, TONE.sand, 0.9, 'sand');
        else put(f, at + j, p, tone === 'ice' ? TONE.ice : TONE.gold, 0.8, tone === 'ice' ? 'ice' : 'gold');
      }
      if (tone !== 'water' && tone !== 'sand' && tone !== 'ember') markBody(f, at, k, 1);
      at += k;
    }
    return f;
  }

  function bodies(plate, step, local, hide) {
    const L = layoutOf(viewOf(plate, step, hide)); const out = []; const r = rise(local);
    const solid = solidity(local, GATHER + 0.2);
    if (L.cols.length) out.push({ id: 'floor', kind: 'slab', material: 'stone', channel: 2, solid: solid * 0.9, pos: [0, L.zero - 0.05, -0.1], size: [L.width + 0.8, 0.08, 1.4] });
    if (L.slate) out.push({ id: 'slate', kind: 'slab', material: 'stone', channel: 2, solid: solid * 0.95, pos: L.slate.pos, size: L.slate.size });
    L.lines.forEach((l, k) => out.push({ id: `ln${l.id}:${l.text}`, kind: 'text', text: l.text, pos: l.pos, height: TEXT_H, font: 'mono', material: l.text.includes('?') ? 'chalk' : 'gold', channel: 3, solid: solidity(local, GATHER + 0.5 + 0.08 * k) }));
    if (L.ceiling) out.push({ id: 'ceiling', kind: 'bar', material: 'brass', channel: 2, solid, a: [-L.width / 2 - 0.3, L.ceiling.y, 0.35], b: [L.width / 2 + 0.3, L.ceiling.y, 0.35], thick: 0.025 });
    L.cols.forEach((c, i) => {
      const tone = c.b.tone; const top = L.yOf(L.hi);
      const level = c.y === null ? c.y0 : c.y0 + (c.y - c.y0) * r;
      if (tone === 'mercury' || tone === 'water' || c.y === null) {
        out.push({ id: `jar${i}`, kind: 'slab', material: 'glass', channel: 2, solid: solid * (c.y === null ? 0.5 : 0.6), pos: [c.x, (c.y0 + top) / 2 + 0.05, 0], size: [c.w + 0.06, Math.max(0.3, top - c.y0 + 0.1), c.w + 0.06] });
      } else out.push({ id: `plinth${i}`, kind: 'slab', material: 'stone', channel: 2, solid, pos: [c.x, c.y0 - 0.12, 0], size: [c.w + 0.12, 0.14, c.w + 0.12] });
      if (c.y === null) return;
      const h = level - c.y0;
      if (tone === 'mercury' && Math.abs(h) > 0.02) {
        const nb = Math.max(2, Math.min(12, Math.round(Math.abs(h) / 0.16))); const rad = Math.min(c.w * 0.4, 0.13);
        out.push({ id: `hg${i}`, kind: 'spheres', material: 'mercury', channel: 1, solid, radius: rad, points: Array.from({ length: nb }, (_, k) => [c.x, c.y0 + rad + ((Math.max(rad, h - rad) - rad) * k) / (nb - 1), 0]) });
      }
      if (tone === 'water' && Math.abs(h) > 0.02) out.push({ id: `wt${i}`, kind: 'water', material: 'water', channel: 1, solid, pos: [c.x, level, 0], radius: c.w * 0.45, ripples: 0.3 });
      if ((tone === 'gold' || tone === 'ice' || tone === 'glass') && Math.abs(h) > 0.01) out.push({ id: `blk${i}`, kind: 'slab', material: tone === 'gold' ? 'gold' : 'ice', channel: 1, solid, pos: [c.x, c.y0 + h / 2, 0], size: [c.w * 0.8, Math.abs(h), c.w * 0.8] });
    });
    return out;
  }

  function labels(plate, step, local, lang, hide) {
    const v = viewOf(plate, step, hide, lang); const L = layoutOf(v); const out = []; const a = span(local, GATHER + 0.6, GATHER + 1.4);
    L.cols.forEach((c, i) => {
      const y = c.y === null ? L.yOf(L.hi * 0.5) : Math.max(c.y, c.y0);
      out.push({ id: `n${i}`, text: c.b.shown, at: [c.x, y + 0.32, 0.3], tone: c.b.shown === '?' ? 'ember' : 'gold', size: 'md', alpha: a });
      out.push({ id: `t${i}`, text: say(c.b.label, lang), at: [c.x, Math.min(L.zero, c.y ?? L.zero) - 0.32, 0.3], tone: 'dim', size: 'sm', alpha: a });
    });
    if (L.ceiling) out.push({ id: 'ceil', text: say(L.ceiling.label, lang), at: [L.width / 2 - 0.45, L.ceiling.y + 0.24, 0.35], tone: 'thread', size: 'sm', alpha: a });
    if (v.caption) {
      // A caption a phone can hold: cut at a space into rows of about 44 characters, one label of rows. It is pinned at the
      // lowest column-name row and hung below it by a fixed pixel gap (css/lesson3.css, data-size "cap"), so the names and
      // the caption never overlap at any size the stage draws the set.
      const y0 = L.cols.length ? Math.min(L.zero, ...L.cols.map((c) => c.y ?? L.zero)) - 0.32 : (L.lines.at(-1)?.pos[1] ?? 0) - 0.45;
      out.push({ id: 'cap', text: captionRows(say(v.caption, lang)).join('\n'), at: [0, y0, 0.3], tone: 'dim', size: 'cap', alpha: span(local, GATHER + 1.2, GATHER + 2) });
    }
    return out;
  }

  const camera = (plate, step, hide) => { const L = layoutOf(viewOf(plate, step, hide)); return { pos: [0, 0.2, 10.5], look: [0, 0.15, 0], span: Math.max(7.5, L.width + 1.6, (L.slate?.size[0] ?? 0) + 0.8) }; };

  return {
    form, bodies, labels, camera,
    /** On a phone, or for the map: the bar a step asks about (or its view's focus), else the whole set. */
    focus(plate, step, hide, ask) {
      const v = viewOf(plate, step, hide); const L = layoutOf(v);
      const id = (ask && kind.askBar(plate, ask)) ?? v.focus ?? null; const c = L.cols.find((x) => x.b.id === id);
      // A phone's stage is about 1.4 times as wide as it is tall: frame the whole set, slate to caption, a little toward the asked column.
      const e = extentOf(L, v); const mid = (e.top + e.bottom) / 2; const x = c ? c.x * 0.25 : 0;
      return { pos: [x, mid + 0.1, 9.5], look: [x, mid, 0], span: Math.max(L.width + 0.4, (e.top - e.bottom) * 1.45, 5) };
    },
    cue: (plate, step, hide) => { const v = viewOf(plate, step, hide); return hide ? (v.cueHidden ?? v.cue ?? '') : (v.cue ?? ''); },
  };
}

export { fmt };
