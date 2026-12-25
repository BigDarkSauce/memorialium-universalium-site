// Procedural textures painted at runtime on a canvas: albedo, roughness, bump. Deterministic.
import * as THREE from './vendor/three/three.module.js';

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// tileable 2D value noise on a lattice of `p` cells
function makeNoise(seed) {
  const r = rng(seed);
  const N = 256; const tab = new Float32Array(N * N);
  for (let i = 0; i < tab.length; i++) tab[i] = r();
  return (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y); const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const m = (a) => ((a % p) + p) % p;
    const g = (i, j) => tab[(m(j) % N) * N + (m(i) % N)];
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
export function fbm2(seed) {
  const n = makeNoise(seed);
  return (x, y, base = 4, oct = 4) => { let s = 0, amp = 0.5, f = base, tot = 0; for (let o = 0; o < oct; o++) { s += amp * n(x * f, y * f, f); tot += amp; amp *= 0.5; f *= 2; } return s / tot; };
}

// 3D value noise for displacing geometry (not tileable, not needed)
export function noise3(seed) {
  const r = rng(seed); const P = new Uint8Array(512); const perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) P[i] = perm[i & 255];
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = r() * 2 - 1;
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); const fx = x - X, fy = y - Y, fz = z - Z;
    const h = (i, j, k) => V[P[(P[(P[(X + i) & 255] + Y + j) & 255] + Z + k) & 255]];
    const u = s(fx), v = s(fy), w = s(fz); const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
  };
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTex(c, srgb, repeat = [1, 1]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** Fill albedo / roughness / height canvases from a per-pixel function f(u, v) -> { c: [r,g,b], r: 0..1, h: 0..1 }. */
function paint(size, f, opts = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  const ca = canvas(w, h), cr = canvas(w, h), ch = canvas(w, h);
  const A = ca.getContext('2d').createImageData(w, h), R = cr.getContext('2d').createImageData(w, h), H = ch.getContext('2d').createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = f(x / w, y / h); const i = (y * w + x) * 4;
    A.data[i] = o.c[0]; A.data[i + 1] = o.c[1]; A.data[i + 2] = o.c[2]; A.data[i + 3] = 255;
    const rv = Math.round((o.r ?? 0.5) * 255); R.data[i] = R.data[i + 1] = R.data[i + 2] = rv; R.data[i + 3] = 255;
    const hv = Math.round((o.h ?? 0.5) * 255); H.data[i] = H.data[i + 1] = H.data[i + 2] = hv; H.data[i + 3] = 255;
  }
  ca.getContext('2d').putImageData(A, 0, 0); cr.getContext('2d').putImageData(R, 0, 0); ch.getContext('2d').putImageData(H, 0, 0);
  return { map: toTex(ca, true, opts.repeat), roughnessMap: toTex(cr, false, opts.repeat), bumpMap: toTex(ch, false, opts.repeat), canvas: ca };
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Wood: grain along u, rings distorted by fbm. strength 0..1 = how painted (contrast). */
export function wood(base = 0x9a6a3e, dark = 0x5e3a1e, strength = 1, seed = 3) {
  const n = fbm2(seed); const B = hex(base), D = hex(dark);
  return paint([512, 256], (u, v) => {
    const warp = n(u, v, 2, 4) * 2.2;
    const ring = 0.5 + 0.5 * Math.sin((v * 34 + warp * 1.2 + n(u * 0.25, v, 3, 2) * 2.0) * Math.PI);
    const fine = n(u * 0.125, v, 32, 3);
    let t = Math.pow(ring, 4) * 0.45 + fine * 0.55;
    t = 0.5 + (t - 0.5) * strength;
    return { c: mix(B, D, t), r: 0.55 + 0.25 * t, h: 0.5 + 0.35 * (ring - 0.5) + 0.15 * (fine - 0.5) };
  });
}

/** Mottled solid: stone, slate, porcelain, plastic, painted wash. amp = value variation, freq = blotch scale. */
export function mottle(base = 0x777777, amp = 0.08, freq = 4, rough = [0.5, 0.6], seed = 7, size = 256, alt = null) {
  const n = fbm2(seed); const B = hex(base); const A2 = alt ? hex(alt) : null;
  return paint(size, (u, v) => {
    const t = n(u, v, freq, 5); const k = 1 + (t - 0.5) * 2 * amp;
    let c = B.map((x) => Math.max(0, Math.min(255, Math.round(x * k))));
    if (A2) c = mix(c, A2, Math.max(0, (n(u + 0.3, v + 0.7, freq * 0.5, 3) - 0.55) * 2.2));
    return { c, r: rough[0] + (rough[1] - rough[0]) * t, h: t };
  });
}

/** Brushed metal: fine streaks along u in the roughness and a faint value streak in albedo. */
export function brushed(base = 0xb08a3c, seed = 11, amp = 0.06) {
  const n = fbm2(seed); const B = hex(base);
  return paint(256, (u, v) => {
    const s = n(u * 0.05, v, 64, 3); const k = 1 + (s - 0.5) * 2 * amp;
    return { c: B.map((x) => Math.min(255, Math.round(x * k))), r: 0.28 + 0.18 * s, h: s };
  });
}

/** A label wrapped round a cylinder (CylinderGeometry UVs): u around (canvas x), v along the axis (canvas y, top = +axis end). */
export function batteryLabel(painted = 0) {
  const w = 256, h = 512; const c = canvas(w, h); const g = c.getContext('2d');
  g.fillStyle = '#1d1c1b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c9862a'; g.fillRect(0, 0, w, h * 0.36);
  g.fillStyle = '#e8b65a'; g.fillRect(0, h * 0.36 - 5, w, 5);
  for (const x of [0, w * 0.5, w]) {
    g.save(); g.translate(x, h * 0.66); g.rotate(Math.PI / 2); g.fillStyle = '#efe7d6'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1.5 V', 0, 0); g.restore();
    g.save(); g.translate(x, h * 0.17); g.rotate(Math.PI / 2); g.fillStyle = '#1d1c1b'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', 0, 0); g.restore();
  }
  grain(g, w, h, painted, 5);
  const t = toTex(c, true); t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Resistor bands on a lathe (u around = canvas x, v along the body = canvas y, bottom = v 0). at = band centres in v. */
export function resistorBands(painted = 0, bands = ['#6b3a1e', '#151515', '#c0392b', '#c9a640'], at = [0.27, 0.38, 0.49, 0.72]) {
  const w = 64, h = 512; const c = canvas(w, h); const g = c.getContext('2d');
  g.fillStyle = '#d6bf94'; g.fillRect(0, 0, w, h);
  bands.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, h * (1 - at[i]) - 13, w, 26); });
  grain(g, w, h, painted, 9);
  const t = toTex(c, true); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

function grain(g, w, h, painted, seed) {
  if (!painted) return;
  const n = fbm2(seed); const im = g.getImageData(0, 0, w, h);
  for (let i = 0; i < im.data.length; i += 4) { const p = i / 4; const k = 1 + (n((p % w) / w, Math.floor(p / w) / h, 6, 4) - 0.5) * 0.25 * painted; for (let j = 0; j < 3; j++) im.data[i + j] = Math.min(255, im.data[i + j] * k); }
  g.putImageData(im, 0, 0);
}

/** Soft round blob for contact shadows (white centre alpha) and the ground island. */
export function radial(inner = 0.0, outer = 1.0, size = 128) {
  const c = canvas(size, size); const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, inner * size / 2, size / 2, size / 2, outer * size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); return t;
}

/** Paper / ground: low-contrast fibre. */
export function paper(base = 0xe8e0cf, seed = 21, amp = 0.05) {
  const n = fbm2(seed); const B = hex(base);
  return paint(512, (u, v) => { const t = n(u, v, 8, 5) * 0.7 + n(u, v * 0.1, 64, 2) * 0.3; const k = 1 + (t - 0.5) * 2 * amp; return { c: B.map((x) => Math.min(255, Math.round(x * k))), r: 0.9, h: t }; }, { repeat: [3, 3] });
}
