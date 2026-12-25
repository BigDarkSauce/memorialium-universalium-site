/**
 * Set for plates of kind `godel-code` (js/arche/c1-plates/kinds/godel-code.js), on the forms of episode 12: symbols are
 * brass type with crisp gold faces, each code a stack of gold spheres over the brass plate of its prime, the product a
 * gold ingot that rises with its number cut above it; a number is factored back prime by prime (its spheres hang under
 * each iron plate, the ingot's number shrinks to what is left); ASCII letters get three-digit tags joined by threads into
 * one string on a stone bar. Every number comes from js/core/geb/godel.js. An open act never shows its answer: the ingot
 * reads "?", a factored number keeps its plates empty.
 *
 * Also exports `craft(kit)`, the small toolkit the sets of godel-code, quine, tribar, tnt and truth-table share: a set is
 * a list of parts (bodies of js/core/cinema/bodies.js, or grain-only rings), and the form (grains), the bodies (by local
 * time) and the frame on a box all follow from that one list, so grains and bodies never disagree.
 */
import { godel } from '../../core/geb/index.js';

const BODY_KINDS = new Set(['gear', 'bar', 'bowl', 'spheres', 'slab', 'disc', 'water', 'tubes', 'grid', 'band', 'lens', 'text']);
const BODY_KEYS = ['id', 'kind', 'material', 'pos', 'rot', 'size', 'text', 'height', 'font', 'align', 'radius', 'thick', 'points', 'a', 'b', 'paths', 'path', 'width', 'twist', 'closed', 'tint', 'teeth', 'angle', 'straight', 'depth'];
const ADV = { mono: 0.6, serif: 0.47 };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]);
export const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * craft(kit) -> { form(parts), bodies(parts, local), frameOn(x0, y0, x1, y1, o), widthOf(text, h, font), L(...) }
 * A part: { id, kind, material, channel? (2), appear? (s after the gather), alpha?, tone?, glow?, grains?, move?(local, t0)
 *   -> overrides, ...the body kind's params }. kind 'ring' { c, r } and 'dots' { points } are grains only (embers, light).
 */
export function craft(kit) {
  const { fresh, put, letter, TONE, GATHER, grain, markBody, solidity } = kit;
  const N = kit.n;
  const widthOf = (text, h, font = 'mono') => [...String(text)].length * h * ADV[font];
  const toneOf = (p) => p.tone ?? TONE[p.material] ?? TONE.chalk;
  const glyphs = (p) => [...String(p.text)].filter((c) => c !== ' ').length;
  function count(p) {
    if (p.grains) return p.grains;
    switch (p.kind) {
      case 'slab': return 70; case 'disc': return 46; case 'spheres': return 22 * p.points.length; case 'bar': return 26;
      case 'tubes': return 30 * p.paths.length; case 'band': return 90; case 'ring': return 70; case 'dots': return 16 * p.points.length;
      case 'lens': return 50; case 'bowl': return 60; default: return 30;
    }
  }
  const surf = (i, c, [w, h, d]) => { const u = [grain(i, 61) - 0.5, grain(i, 62) - 0.5, grain(i, 63) - 0.5]; const ax = i % 3; u[ax] = u[ax] < 0 ? -0.5 : 0.5; return [c[0] + u[0] * w, c[1] + u[1] * h, c[2] + u[2] * d]; };
  const ball = (i, c, r) => { const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(0.3 + 0.7 * grain(i, 13)); return [c[0] + u * q * Math.cos(a), c[1] + u * z, c[2] + u * q * Math.sin(a)]; };
  const along = (pts, u) => { const m = pts.length - 1; const s = Math.min(m - 1e-9, u * m); const k = Math.floor(s); const v = s - k; return pts[k].map((x, d) => x + (pts[k + 1][d] - x) * v); };

  /** The whole cloud of a set: every part's grains in its tone, body grains marked with the part's channel. */
  function form(parts) {
    const f = fresh(); let at = 0;
    const chars = parts.filter((p) => p.kind === 'text').reduce((s, p) => s + glyphs(p), 0);
    const fixed = parts.filter((p) => p.kind !== 'text').reduce((s, p) => s + count(p), 0);
    const per = chars ? Math.max(30, Math.min(180, Math.floor((N * 0.9 - fixed) / chars))) : 0;
    for (const p of parts) {
      if (at >= N) break;
      const start = at; const tone = toneOf(p); const k = p.glow ?? 1.1; const mat = p.grainMat ?? (p.kind === 'ring' || p.kind === 'dots' ? (p.material ?? 'ember') : p.material);
      const n = p.kind === 'text' ? 0 : Math.min(count(p), N - at);
      switch (p.kind) {
        case 'text': {
          const chs = [...String(p.text)]; const h = p.height; const adv = h * ADV[p.font ?? 'mono'];
          const x0 = p.align === 'left' ? p.pos[0] + 0.2 * h + adv / 2 : p.align === 'right' ? p.pos[0] - 0.2 * h - (chs.length - 0.5) * adv : p.pos[0] - ((chs.length - 1) * adv) / 2;
          chs.forEach((ch, j) => {
            if (ch === ' ' || at + per > N) return;
            const q = letter(ch, per, h * 0.9, 3 + j);
            for (let g = 0; g < per; g += 1) put(f, at + g, [x0 + j * adv + q[g * 3], p.pos[1] + q[g * 3 + 1], p.pos[2] + q[g * 3 + 2] * 0.15], tone, k * 1.2, mat);
            at += per;
          });
          break;
        }
        case 'slab': for (let j = 0; j < n; j += 1) put(f, at + j, surf(at + j, p.pos, p.size), tone, k * 0.55, mat); at += n; break;
        case 'disc': case 'lens': for (let j = 0; j < n; j += 1) { const r = p.radius * (j % 4 === 0 ? 0.97 : Math.sqrt(grain(at + j, 51))); const a = grain(at + j, 52) * Math.PI * 2; put(f, at + j, [p.pos[0] + r * Math.cos(a), p.pos[1] + r * Math.sin(a), p.pos[2]], tone, k * 0.6, mat); } at += n; break;
        case 'spheres': { const each = Math.max(1, Math.floor(n / p.points.length)); p.points.forEach((c) => { for (let j = 0; j < each; j += 1) put(f, at + j, ball(at + j, c, p.radius), tone, k * 0.9, mat); at += each; }); break; }
        case 'dots': { const each = Math.max(1, Math.floor(n / p.points.length)); p.points.forEach((c) => { for (let j = 0; j < each; j += 1) put(f, at + j, ball(at + j, c, p.radius ?? 0.08), tone, k, mat); at += each; }); break; }
        case 'bar': for (let j = 0; j < n; j += 1) put(f, at + j, along([p.a, p.b], (j + grain(at + j, 41)) / n), tone, k * 0.7, mat); at += n; break;
        case 'tubes': { const each = Math.floor(n / p.paths.length); p.paths.forEach((path) => { for (let j = 0; j < each; j += 1) put(f, at + j, along(path, (j + grain(at + j, 41)) / each), tone, k * 0.7, mat); at += each; }); break; }
        case 'band': for (let j = 0; j < n; j += 1) put(f, at + j, along(p.closed ? [...p.path, p.path[0]] : p.path, (j + grain(at + j, 41)) / n), tone, k * 0.8, mat); at += n; break;
        case 'ring': for (let j = 0; j < n; j += 1) { const a = (j / n) * Math.PI * 2; put(f, at + j, [p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a), p.c[2]], tone, k, mat); } at += n; break;
        default: for (let j = 0; j < n; j += 1) put(f, at + j, ball(at + j, p.pos ?? [0, 0, 0], p.radius ?? 0.3), tone, k * 0.6, mat); at += n;
      }
      if (BODY_KINDS.has(p.kind) && at > start) markBody(f, start, at - start, p.channel ?? 2);
    }
    return f;
  }

  /** The bodies of a set at local time: each appears after the gather (plus its own delay) and acts through `move`. */
  function bodies(parts, local) {
    const out = [];
    for (const p of parts) {
      if (!BODY_KINDS.has(p.kind)) continue;
      const t0 = GATHER + 0.2 + (p.appear ?? 0);
      const spec = {}; for (const key of BODY_KEYS) if (p[key] !== undefined) spec[key] = p[key];
      spec.channel = p.channel ?? 2; spec.solid = solidity(local, t0) * (p.alpha ?? 1);
      const mv = p.move ? p.move(local, t0) : null;
      const b = mv ? { ...spec, ...mv } : spec;
      b.solid = Math.max(0, Math.min(1, b.solid));
      out.push(b);
    }
    return out;
  }

  /** A camera on a box of the set (z the depth it stands at): framed so the box fills the stage, seen a little from above. */
  function frameOn(x0, y0, x1, y1, { z = 0, tilt = 0.35, side = 0.25, pad = 0.5, fov } = {}) {
    const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const w = x1 - x0 + 2 * pad; const h = y1 - y0 + 2 * pad;
    const dist = Math.max(3.4, (h / 2) / Math.tan((21 * Math.PI) / 180));
    return { pos: [cx + side, cy + tilt, z + dist], look: [cx, cy, z], span: w, ...(fov ? { fov } : {}) };
  }
  /** A label (DOM, always crisp): words in serif by default; formal strings pass lang 'zxx' and size 'md' (sm hides on phones). */
  const L = (id, text, at, o = {}) => ({ id, text, at, tone: 'dim', size: 'sm', alpha: 1, ...o });
  const fade = (local, a, b) => Math.max(0, Math.min(1, (local - a) / (b - a)));
  return { form, bodies, frameOn, widthOf, L, fade, GATHER };
}

// ---------------------------------------------------------------------------------------------------------------------
const modeOf = (p) => (Array.isArray(p.symbols) ? 'encode' : typeof p.number === 'string' ? 'decode' : typeof p.text === 'string' ? 'ascii' : null);
const codesOf = (p) => (p.codes === 'tnt' ? godel.TNT_CODES : p.codes ?? {});
const COL = 1.25; const TYPE_R = 0.42; const SPH = 0.16; const RISE = 0.31;

export default function make(kit) {
  const C = craft(kit); const { settle, sway, span, GATHER } = kit;

  // ---- encode: type, codes, prime stacks, the ingot, factored back ----
  const encGeo = (plate) => { const m = plate.symbols.length; const cx = -1.9; const x = (i) => cx + (i - (m - 1) / 2) * COL; return { m, x, l: x(0), r: x(m - 1), ingot: [3.55, -0.1, 0] }; };
  function encodeParts(plate, step, hide) {
    const g = encGeo(plate); const codes = codesOf(plate); const ps = godel.primes(g.m); const parts = [];
    const n = godel.encode(plate.symbols, codes); const away = hide?.what === 'number';
    plate.symbols.forEach((s, i) => {
      parts.push({ id: `face${i}`, kind: 'disc', material: 'stone', pos: [g.x(i), 1.9, -0.16], radius: TYPE_R, thick: 0.22 });
      parts.push({ id: `sym${i}`, kind: 'text', text: s, pos: [g.x(i), 1.9, 0.04], height: 0.56, font: 'mono', material: 'gold' });
      if (step >= 1) parts.push({ id: `code${i}`, kind: 'text', text: String(codes[s]), pos: [g.x(i), 1.0, 0], height: 0.44, font: 'mono', material: 'gold', channel: 3, appear: 0.3 + 0.15 * i });
      if (step >= 2) {
        parts.push({ id: `plate${i}`, kind: 'disc', material: 'iron', pos: [g.x(i), -1.95, -0.1], radius: 0.36, thick: 0.18 });
        parts.push({ id: `prime${i}`, kind: 'text', text: String(ps[i]), pos: [g.x(i), -1.95, 0.05], height: 0.38, font: 'mono', material: 'gold' });
        parts.push({ id: `pow${i}`, kind: 'text', text: `${ps[i]}${sup(codes[s])}`, pos: [g.x(i), -2.68, 0], height: 0.36, font: 'mono', material: 'chalk', channel: 3, appear: 0.6 });
        const pts = Array.from({ length: codes[s] }, (_, k) => [g.x(i), -1.95 + 0.52 + k * RISE, 0]);
        // The stack builds: each sphere drops onto the one below, one place after another.
        parts.push({ id: `stack${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: SPH, points: pts, appear: 0.2,
          move: (local, t0) => ({ points: pts.map((p, k) => [p[0], p[1] + settle(2.4, 0, local - t0 - 0.25 * i - 0.12 * k, 3.2), p[2]]) }) });
        if (i > 0) parts.push({ id: `times${i}`, kind: 'text', text: '×', pos: [(g.x(i) + g.x(i - 1)) / 2, -1.95, 0], height: 0.34, font: 'mono', material: 'chalk' });
      }
    });
    if (step >= 3) {
      const [ix, iy] = g.ingot; const text = away ? '?' : group(n); const w = Math.max(2.2, C.widthOf(text, 0.46) + 0.7);
      parts.push({ id: 'eq', kind: 'text', text: '=', pos: [g.r + 0.95, iy, 0], height: 0.5, font: 'mono', material: 'chalk' });
      parts.push({ id: 'ingot', kind: 'slab', material: 'gold', channel: 3, pos: [ix, iy, 0], size: [w, 0.8, 0.55], appear: 0.4,
        move: (local, t0) => ({ pos: [ix, iy + settle(-1.1, 0, local - t0, 1.8), 0], rot: [sway(0, local - t0 - 1.2, 0.04), 0, 0] }) });
      parts.push({ id: 'num', kind: 'text', text, pos: [ix, iy + 0.82, 0.1], height: 0.46, font: 'mono', material: 'gold', channel: 3, appear: 1.0 });
      if (step >= 4 && !away) {
        const ex = godel.exponents(n); const back = `${ex.join(' ')} → ${godel.decode(n, codes).join(' ')}`;
        parts.push({ id: 'back', kind: 'text', text: back, pos: [ix, iy - 1.25, 0], height: 0.36, font: 'mono', material: 'gold', channel: 3, appear: 0.8 });
      }
    }
    return parts;
  }
  function encodeLabels(plate, step, local, hide) {
    const g = encGeo(plate); const a = C.fade(local, GATHER + 0.4, GATHER + 1.2); const x = g.l - 1.35; const out = [];
    out.push(C.L('l-sym', 'symbol', [x, 1.9, 0], { alpha: a }));
    if (step >= 1) out.push(C.L('l-code', 'its code', [x, 1.0, 0], { alpha: a }));
    if (step >= 2) out.push(C.L('l-pow', 'prime, raised to the code', [g.l + 0.2, -3.25, 0], { alpha: a }));
    if (step >= 3) out.push(C.L('l-num', hide?.what === 'number' ? 'the number: yours to find' : 'the formula\u2019s number', [g.ingot[0], g.ingot[1] + 1.45, 0], { tone: 'gold', alpha: C.fade(local, GATHER + 1.4, GATHER + 2.2) }));
    if (step >= 4 && hide?.what !== 'number') out.push(C.L('l-back', 'factored back: the exponents spell it', [g.ingot[0], g.ingot[1] - 1.85, 0], { alpha: C.fade(local, GATHER + 1.2, GATHER + 2) }));
    return out;
  }
  function encodeFocus(plate, step) {
    const g = encGeo(plate);
    if (step === 0) return C.frameOn(g.l - 2.2, 1.3, g.r + 0.6, 2.5);
    if (step === 1) return C.frameOn(g.l - 2.2, 0.6, g.r + 0.6, 2.5);
    if (step === 2) return C.frameOn(g.l - 1.0, -3.3, g.r + 0.6, 1.5);
    if (step === 3) return C.frameOn(g.r + 0.5, -1.0, g.ingot[0] + 1.6, 1.5);
    return C.frameOn(g.ingot[0] - 2.0, -2.5, g.ingot[0] + 2.0, 1.1);
  }
  function encodeCamera(plate, step) {
    const g = encGeo(plate);
    if (step <= 1) return C.frameOn(g.l - 2.3, step ? -0.2 : 0.4, g.r + 0.8, 2.6);
    if (step === 2) return C.frameOn(g.l - 2.3, -3.3, g.r + 0.8, 2.5);
    return C.frameOn(g.l - 2.3, -3.3, g.ingot[0] + 1.7, 2.5);
  }

  // ---- decode: the ingot's number, prime by prime divided out ----
  const decGeo = (len) => { const x = (i) => (i - (len - 1) / 2) * 1.0; return { x, l: x(0), r: x(len - 1), ingot: [0, 2.0, 0], plateY: 0.15, expY: -1.75, symY: -2.75 }; };
  function decodeAll(plate) { const n = BigInt(plate.number); const ex = godel.exponents(n); const ps = godel.primes(ex.length); let q = n; const qs = ex.map((e, i) => { q /= BigInt(ps[i]) ** BigInt(e); return q; }); return { n, ex, ps, qs, syms: godel.decode(n, codesOf(plate)) }; }
  const decodeStep = (step, hide) => (hide?.what === 'exponent' || hide?.what === 'decode' ? 0 : step);
  function decodeParts(plate, step0, hide) {
    const d = decodeAll(plate); const len = d.ex.length; const g = decGeo(len); const step = decodeStep(step0, hide); const parts = [];
    const done = Math.min(step, len); const left = done ? d.qs[done - 1] : d.n; const text = group(left);
    const w = Math.max(1.4, C.widthOf(text, 0.5) + 0.8);
    parts.push({ id: 'ingot', kind: 'slab', material: 'gold', pos: [0, g.ingot[1], 0], size: [w, 0.75, 0.5], move: (local, t0) => ({ rot: [sway(0, local - t0, 0.05), 0, 0] }) });
    parts.push({ id: 'num', kind: 'text', text, pos: [0, g.ingot[1] + 0.78, 0.1], height: 0.5, font: 'mono', material: 'gold' });
    d.ps.forEach((p, i) => {
      const x = g.x(i); const on = i < done;
      parts.push({ id: `plate${i}`, kind: 'disc', material: on ? 'brass' : 'iron', pos: [x, g.plateY, -0.1], radius: 0.36, thick: 0.18 });
      // While the learner divides it out, the plates wait blank: even a prime's name would hint at what is left.
      if (!hide) parts.push({ id: `prime${i}`, kind: 'text', text: String(p), pos: [x, g.plateY, 0.05], height: 0.34, font: 'mono', material: 'gold' });
      if (on) {
        const pts = Array.from({ length: d.ex[i] }, (_, k) => [x, g.plateY - 0.52 - k * 0.3, 0]);
        // The spheres a prime takes out drop from the ingot into the plate's column.
        const fresh = i === done - 1 && step <= len;
        parts.push({ id: `out${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.14, points: pts, appear: fresh ? 0.3 : 0,
          move: (local, t0) => ({ points: pts.map((q, k) => (fresh ? [q[0] * span(local, t0 + 0.1 * k, t0 + 1.4 + 0.1 * k), q[1] + (g.ingot[1] - q[1]) * (1 - span(local, t0 + 0.1 * k, t0 + 1.4 + 0.1 * k)), q[2]] : q)) }) });
        if (step >= len + 1) parts.push({ id: `exp${i}`, kind: 'text', text: String(d.ex[i]), pos: [x, g.expY, 0], height: 0.4, font: 'mono', material: 'chalk', channel: 3, appear: 0.2 + 0.1 * i });
        if (step >= len + 2) {
          parts.push({ id: `face${i}`, kind: 'disc', material: 'stone', channel: 3, pos: [x, g.symY, -0.16], radius: 0.38, thick: 0.2, appear: 0.2 + 0.12 * i });
          parts.push({ id: `sym${i}`, kind: 'text', text: d.syms[i], pos: [x, g.symY, 0.04], height: 0.5, font: 'mono', material: 'gold', channel: 3, appear: 0.4 + 0.12 * i });
        }
      }
    });
    if (done && step <= len) parts.push({ id: 'cut', kind: 'ring', material: 'ember', c: [g.x(done - 1), g.plateY, 0.12], r: 0.5 });
    return parts;
  }
  function decodeLabels(plate, step0, local, hide) {
    const d = decodeAll(plate); const len = d.ex.length; const g = decGeo(len); const step = decodeStep(step0, hide); const a = C.fade(local, GATHER + 0.5, GATHER + 1.3); const out = [];
    const done = Math.min(step, len);
    out.push(C.L('l-left', done ? 'what is left' : 'the number', [0, g.ingot[1] + 1.45, 0], { tone: 'gold', alpha: a }));
    out.push(C.L('l-primes', hide ? 'divide out each prime: yours to do' : 'the primes, in turn', hide ? [0, g.plateY + 0.75, 0] : [g.l - 1.35, g.plateY, 0], { tone: hide ? 'gold' : 'dim', alpha: a }));
    if (done && step <= len) out.push(C.L('l-div', `÷ ${d.ps[done - 1]}${sup(d.ex[done - 1])}`, [g.x(done - 1), g.plateY + 0.75, 0], { tone: 'ember', size: 'md', lang: 'zxx', alpha: C.fade(local, GATHER + 1.2, GATHER + 2) }));
    if (step >= len + 1) out.push(C.L('l-exp', 'exponents, so codes', [g.l - 1.35, g.expY, 0], { alpha: a }));
    if (step >= len + 2) out.push(C.L('l-sym', 'the formula', [g.l - 1.35, g.symY, 0], { tone: 'gold', alpha: a }));
    return out;
  }
  function decodeFocus(plate, step0, hide) {
    const len = godel.exponents(BigInt(plate.number)).length; const g = decGeo(len); const step = decodeStep(step0, hide);
    if (step === 0) return C.frameOn(g.l - 2.2, -0.4, g.r + 0.6, 3.6);
    if (step <= len) { const x = g.x(step - 1); return C.frameOn(Math.min(x - 1.6, -1.8), -1.6, Math.max(x + 1.6, 1.8), 3.0); }
    if (step === len + 1) return C.frameOn(g.l - 2.2, -2.1, g.r + 0.6, 0.6);
    return C.frameOn(g.l - 2.2, -3.2, g.r + 0.6, -1.3);
  }
  function decodeCamera(plate, step0, hide) {
    const len = godel.exponents(BigInt(plate.number)).length; const g = decGeo(len); const step = decodeStep(step0, hide);
    return C.frameOn(g.l - 2.2, step >= len + 2 ? -3.3 : step >= 1 ? -2.1 : -0.4, g.r + 0.7, 3.6);
  }

  // ---- ascii: letters, three-digit tags, joined on a stone bar ----
  const ascGeo = (len) => ({ x: (i) => (i - (len - 1) / 2) * 1.45 });
  function asciiParts(plate, step) {
    const chars = [...plate.text]; const g = ascGeo(chars.length); const parts = []; const joined = godel.ascii(plate.text);
    chars.forEach((c, i) => {
      parts.push({ id: `face${i}`, kind: 'disc', material: 'stone', pos: [g.x(i), 1.5, -0.16], radius: TYPE_R, thick: 0.22 });
      parts.push({ id: `sym${i}`, kind: 'text', text: c, pos: [g.x(i), 1.5, 0.04], height: 0.56, font: 'mono', material: 'gold' });
      if (step >= 1) {
        parts.push({ id: `tag${i}`, kind: 'slab', material: 'stone', channel: 3, pos: [g.x(i), 0.25, -0.2], size: [1.15, 0.55, 0.14], appear: 0.15 * i });
        parts.push({ id: `code${i}`, kind: 'text', text: String(c.charCodeAt(0)).padStart(3, '0'), pos: [g.x(i), 0.25, 0.03], height: 0.38, font: 'mono', material: 'gold', channel: 3, appear: 0.3 + 0.15 * i });
      }
    });
    if (step >= 2) {
      const w = C.widthOf(joined, 0.44) + 0.9; const x0 = -C.widthOf(joined, 0.44) / 2;
      parts.push({ id: 'bar', kind: 'slab', material: 'stone', channel: 3, pos: [0, -1.3, -0.22], size: [w, 0.72, 0.16], appear: 0.3 });
      parts.push({ id: 'joined', kind: 'text', text: joined, pos: [0, -1.3, 0.03], height: 0.44, font: 'mono', material: 'gold', channel: 3, appear: 0.6 });
      const paths = chars.map((_, i) => [[g.x(i), -0.05, 0], [g.x(i) * 0.7 + (x0 + (i * 3 + 1) * 0.264) * 0.3, -0.6, 0.05], [x0 + (i * 3 + 1) * 0.264, -0.98, 0]]);
      parts.push({ id: 'threads', kind: 'tubes', material: 'thread', channel: 3, paths, thick: 0.025, appear: 0.2 });
    }
    return parts;
  }
  function asciiLabels(plate, step, local) {
    const g = ascGeo(plate.text.length); const a = C.fade(local, GATHER + 0.4, GATHER + 1.2); const x = g.x(0) - 1.5; const out = [C.L('l-l', 'letter', [x, 1.5, 0], { alpha: a })];
    if (step >= 1) out.push(C.L('l-c', 'three digits', [x, 0.25, 0], { alpha: a }));
    if (step >= 2) out.push(C.L('l-j', 'joined: one number', [0, -2.0, 0], { tone: 'gold', alpha: a }));
    return out;
  }
  const asciiFocus = (plate, step) => { const g = ascGeo(plate.text.length); const l = g.x(0) - 2.0; const r = -l; return step === 0 ? C.frameOn(l, 0.8, r, 2.2) : step === 1 ? C.frameOn(l, -0.3, r, 2.2) : C.frameOn(l + 0.5, -2.2, r - 0.5, 0.8); };
  const asciiCamera = (plate) => { const g = ascGeo(plate.text.length); return C.frameOn(g.x(0) - 2.1, -2.3, -g.x(0) + 1.2, 2.2); };

  const by = (plate, enc, dec, asc) => (modeOf(plate) === 'encode' ? enc : modeOf(plate) === 'decode' ? dec : asc);
  const partsOf = (plate, step, hide) => by(plate, encodeParts, decodeParts, asciiParts)(plate, step, hide);
  return {
    form: (plate, step, hide) => C.form(partsOf(plate, step, hide)),
    bodies: (plate, step, local, hide) => C.bodies(partsOf(plate, step, hide), local),
    labels: (plate, step, local, lang, hide) => by(plate, (p, s, l) => encodeLabels(p, s, l, hide), (p, s, l) => decodeLabels(p, s, l, hide), asciiLabels)(plate, step, local),
    camera: (plate, step, hide) => by(plate, encodeCamera, decodeCamera, asciiCamera)(plate, step, hide),
    focus: (plate, step, hide) => by(plate, encodeFocus, decodeFocus, asciiFocus)(plate, step, hide),
    cue(plate, step, hide, ask) {
      const mode = modeOf(plate);
      if (mode === 'ascii') { const codes = [...plate.text].map((c) => String(c.charCodeAt(0)).padStart(3, '0')); return step === 0 ? `${plate.text.length} letters` : step === 1 ? codes.join(' ') : godel.ascii(plate.text); }
      if (mode === 'decode') {
        const d = decodeAll(plate); const s = decodeStep(step, hide);
        if (hide) return ask?.what === 'exponent' ? `exponent of ${ask.prime}: ?` : `${group(d.n)}: divide it out`;
        if (s === 0) return group(d.n);
        if (s <= d.ex.length) return `÷ ${d.ps[s - 1]}${sup(d.ex[s - 1])} leaves ${group(d.qs[s - 1])}`;
        return s === d.ex.length + 1 ? `exponents ${d.ex.join(' ')}` : d.syms.join(' ');
      }
      const codes = codesOf(plate); const ps = godel.primes(plate.symbols.length);
      if (step === 0) return plate.symbols.join(' ');
      if (step === 1) return `codes ${plate.symbols.map((s) => codes[s]).join(' ')}`;
      if (step === 2) return plate.symbols.map((s, i) => `${ps[i]}${sup(codes[s])}`).join(' × ');
      const n = godel.encode(plate.symbols, codes);
      return hide?.what === 'number' ? 'the number: ?' : step === 3 ? `= ${group(n)}` : `${group(n)} → ${godel.decode(n, codes).join(' ')}`;
    },
  };
}
