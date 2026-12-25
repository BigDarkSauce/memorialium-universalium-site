// Textbook glyphs as lists of primitive specs in local coordinates (membrane mid-plane is y = 0,
// lumen is up (negative y), stroma is down). The figures and the concept map both draw from these.
import { P } from './engine.js';

const INK = P.ink;
const dark = { verdigris: '#1f4e51', indigo: '#343e66', ochre: '#8f6c1c', sap: '#48542a', madder: '#7f3120' };

// A bilayer strip of width w centred on x = 0, with gaps [[x0, x1], ...] where proteins sit.
export function membrane(w, gaps = [], pitch = 15) {
  const out = [{ kind: 'rect', x: -w / 2, y: -20, w, h: 40, fill: '#f0dcae', opacity: 0.55 }];
  const n = Math.floor(w / pitch);
  for (let i = 0; i <= n; i++) {
    const x = -w / 2 + (w - n * pitch) / 2 + i * pitch;
    if (gaps.some(([a, b]) => x > a - 5 && x < b + 5)) continue;
    for (const s of [-1, 1]) {
      out.push({ kind: 'path', d: `M${x - 2.5} ${s * 20} q-2 ${-s * 6} 0 ${-s * 10} t0 ${-s * 8}`, stroke: P.tail, sw: 1.6, cap: 'round' });
      out.push({ kind: 'path', d: `M${x + 2.5} ${s * 20} q2 ${-s * 6} 0 ${-s * 10} t0 ${-s * 8}`, stroke: P.tail, sw: 1.6, cap: 'round' });
      out.push({ kind: 'circle', x, y: s * 26, r: 6.2, fill: P.lipid, stroke: dark.ochre, sw: 1 });
    }
  }
  return out;
}

// Proton pump: two lobes of transmembrane helices around an open channel with a gate. Occupies x -36..36.
export function pump(open = true) {
  const lobe = (s) => ({ kind: 'path', d: `M${s * 8} -46 C${s * 30} -52 ${s * 40} -30 ${s * 36} -8 C${s * 34} 6 ${s * 40} 24 ${s * 34} 40 C${s * 28} 52 ${s * 12} 50 ${s * 8} 44 L${s * 8} 9 L${s * 3.2} 0 L${s * 8} -9 Z`,
    fill: P.verdigris, stroke: dark.verdigris, sw: 1.6, join: 'round' });
  const helix = (x) => ({ kind: 'path', d: `M${x} -36 q5 9 0 18 t0 18 t0 18 t0 18`, stroke: '#7fb0b1', sw: 2.2, cap: 'round' });
  const out = [
    { kind: 'rect', x: -8, y: -46, w: 16, h: 90, fill: P.water },
    lobe(-1), lobe(1), helix(-22), helix(22),
  ];
  if (!open) out.push({ kind: 'rect', x: -8, y: -3, w: 16, h: 6, fill: dark.verdigris });
  for (const y of [30, -22]) out.push({ kind: 'path', d: `M-4 ${y + 4} L0 ${y - 2} L4 ${y + 4}`, stroke: dark.verdigris, sw: 1.6, cap: 'round', join: 'round' });
  return out;
}

// ATP synthase, fixed parts: stator a-subunit with its two half-channels, peripheral stalk, head of three
// visible subunits. The rotor ring and the central stalk turn, so they are drawn by ring().
export function synthaseStator() {
  return [
    { kind: 'path', d: 'M-52 34 L-52 104 Q-52 116 -40 118', stroke: P.sap, sw: 7, cap: 'round' },
    { kind: 'rect', x: -66, y: -36, w: 26, h: 72, rx: 9, fill: P.sap, stroke: dark.sap, sw: 1.6 },
    { kind: 'path', d: 'M-44 -36 L-44 -7 L-40 -7', stroke: P.water, sw: 5, cap: 'round', join: 'round' },
    { kind: 'path', d: 'M-40 9 L-48 9 L-48 36', stroke: P.water, sw: 5, cap: 'round', join: 'round' },
    { kind: 'rect', x: -44, y: 94, w: 30, h: 58, rx: 13, fill: P.ochre, stroke: dark.ochre, sw: 1.6 },
    { kind: 'rect', x: 14, y: 94, w: 30, h: 58, rx: 13, fill: P.ochre, stroke: dark.ochre, sw: 1.6 },
    { kind: 'rect', x: -17, y: 90, w: 34, h: 66, rx: 14, fill: '#e2c069', stroke: dark.ochre, sw: 1.6 },
  ];
}

// Rotor: c-ring of `n` subunits seen from the side (front half drawn), and the central stalk with its bump.
export function ring(turn = 0, n = 14) {
  const out = [{ kind: 'rect', x: -6, y: 28, w: 12, h: 66, fill: P.indigo, stroke: dark.indigo, sw: 1.4 },
    { kind: 'circle', x: 7 * Math.sin(turn), y: 84, r: 6, fill: P.indigo, stroke: dark.indigo, sw: 1.4 }];
  const subs = [];
  for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI) / n + turn; const c = Math.cos(a); if (c > 0.05) subs.push({ x: 36 * Math.sin(a), c, k }); }
  subs.sort((p, q) => p.c - q.c);
  for (const s of subs) {
    const w = 4 + 11 * s.c;
    out.push({ kind: 'rect', x: s.x - w / 2, y: -31, w, h: 62, rx: Math.min(5, w / 2), fill: s.k % 2 ? '#6a76a6' : '#8490bd', stroke: dark.indigo, sw: 1.2 });
  }
  out.push({ kind: 'rect', x: -38, y: 28, w: 76, h: 5, rx: 2, fill: dark.indigo });
  return out;
}

export function proton(r = 7) {
  return [{ kind: 'circle', x: 0, y: 0, r, fill: P.madder, stroke: dark.madder, sw: 1 },
    { kind: 'path', d: `M${-r * 0.5} 0 H${r * 0.5} M0 ${-r * 0.5} V${r * 0.5}`, stroke: P.lit, sw: 1.5, cap: 'round' }];
}

export function atp() {
  const out = [{ kind: 'path', d: 'M-22 -8 L-12 -12 L-4 -4 L-10 6 L-22 4 Z', fill: P.sap, stroke: dark.sap, sw: 1.2, join: 'round' }];
  for (let i = 0; i < 3; i++) out.push({ kind: 'circle', x: 5 + i * 11, y: 0, r: 5.5, fill: P.ochre, stroke: dark.ochre, sw: 1.2 });
  return out;
}

export function photon(len = 56) {
  let d = 'M0 0';
  for (let i = 0; i < 4; i++) d += ` q${len / 16} -8 ${len / 8} 0 t${len / 8} 0`;
  return [{ kind: 'path', d, stroke: P.ochre, sw: 2.6, cap: 'round' },
    { kind: 'path', d: `M${len - 2} -7 L${len + 9} 0 L${len - 2} 7 Z`, fill: P.ochre }];
}

// Photosystem: two lobes with antenna pigments around a reaction-centre pair; an electron leaves.
export function photosystem(tag = 'P680') {
  const out = [];
  for (const s of [-1, 1]) {
    out.push({ kind: 'path', d: `M${s * 3} -34 C${s * 34} -42 ${s * 40} -12 ${s * 34} 12 C${s * 30} 34 ${s * 10} 38 ${s * 3} 32 Z`, fill: P.sap, stroke: dark.sap, sw: 1.6, join: 'round' });
    for (const [x, y] of [[14, -22], [26, -8], [24, 12], [12, 22]]) out.push({ kind: 'circle', x: s * x, y, r: 3.2, fill: '#a9b96f' });
  }
  out.push({ kind: 'path', d: 'M0 -12 L9 0 L0 12 L-9 0 Z', fill: P.ochre, stroke: dark.ochre, sw: 1.4, join: 'round' });
  out.push({ kind: 'text', x: 0, y: 54, text: tag, anchor: 'middle', size: 12, fill: P.ink3 });
  return out;
}

export function electronCarriers() {
  const hex = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
  return [
    { kind: 'path', d: 'M-34 14 C-20 -26 20 -26 34 14', stroke: P.indigo, sw: 2, dash: '5 4' },
    { kind: 'path', d: 'M28 4 L35 16 L22 15 Z', fill: P.indigo },
    { kind: 'path', d: hex(-34, 16, 10), fill: '#cfd6ea', stroke: dark.indigo, sw: 1.4 },
    { kind: 'path', d: hex(0, -14, 10), fill: '#cfd6ea', stroke: dark.indigo, sw: 1.4 },
    { kind: 'path', d: hex(34, 16, 10), fill: '#cfd6ea', stroke: dark.indigo, sw: 1.4 },
    { kind: 'circle', x: 0, y: -14, r: 4, fill: P.indigo },
    { kind: 'text', x: 0, y: 42, text: 'e⁻', anchor: 'middle', size: 13, fill: P.indigo, weight: 600 },
  ];
}

export function water() {
  return [{ kind: 'circle', x: -17, y: 12, r: 8, fill: P.lit, stroke: INK, sw: 1.4 }, { kind: 'circle', x: 17, y: 12, r: 8, fill: P.lit, stroke: INK, sw: 1.4 },
    { kind: 'circle', x: 0, y: -4, r: 15, fill: '#7fa6c9', stroke: '#3d5f80', sw: 1.6 },
    { kind: 'text', x: 0, y: 1, text: 'O', anchor: 'middle', size: 13, fill: P.lit, weight: 700 }];
}

export function oxygen() {
  return [{ kind: 'circle', x: -11, y: 0, r: 15, fill: '#7fa6c9', stroke: '#3d5f80', sw: 1.6 }, { kind: 'circle', x: 11, y: 0, r: 15, fill: '#7fa6c9', stroke: '#3d5f80', sw: 1.6 },
    { kind: 'path', d: 'M-2 -5 H2 M-2 5 H2', stroke: P.lit, sw: 2, cap: 'round' }];
}

export function nadph() {
  const hex = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
  return [{ kind: 'path', d: hex(-8, 0, 17), fill: '#cfd6ea', stroke: dark.indigo, sw: 1.6, join: 'round' },
    { kind: 'path', d: 'M7 -8 L22 -14', stroke: dark.indigo, sw: 1.6 },
    { kind: 'circle', x: 28, y: -16, r: 8, fill: P.lit, stroke: INK, sw: 1.4 },
    { kind: 'text', x: 28, y: -12, text: 'H', anchor: 'middle', size: 11, fill: INK, weight: 700 },
    { kind: 'circle', x: -12, y: 0, r: 3, fill: P.indigo }, { kind: 'circle', x: -4, y: 0, r: 3, fill: P.indigo }];
}

// A membrane with a crowd above and few below: the gradient itself.
export function gradient() {
  const out = membrane(110, [], 15).map((o) => ({ ...o }));
  const up = [[-44, -44], [-30, -58], [-16, -42], [-2, -60], [10, -44], [24, -56], [38, -42], [-38, -72], [-8, -76], [18, -74], [44, -68]];
  for (const [x, y] of up) out.push({ kind: 'circle', x, y, r: 5, fill: P.madder });
  for (const [x, y] of [[-24, 48], [22, 52]]) out.push({ kind: 'circle', x, y, r: 5, fill: P.madder });
  return out;
}

export function synthase(turn = 0.3) { return [...synthaseStator(), ...ring(turn)]; }
