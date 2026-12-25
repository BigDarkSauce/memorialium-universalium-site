/**
 * Canvas-painted textures: albedo, roughness and bump from one per-pixel function. Deterministic: every
 * texture is a pure function of its arguments and a seed (js/look/noise.js). Browser only (needs a canvas).
 */
import * as THREE from '../../vendor/three/three.module.js';
import { fbm2 } from './noise.js';

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));

function toTexture(canvas, srgb, repeat = [1, 1]) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}

/** Fill three canvases from f(u, v) -> { c:[r,g,b], r:0..1, h:0..1 }. */
function paint(size, f, { repeat } = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  const canvases = [0, 1, 2].map(() => makeCanvas(w, h));
  const images = canvases.map((c) => c.getContext('2d').createImageData(w, h));
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const o = f(x / w, y / h);
      const i = (y * w + x) * 4;
      const grey = [clampByte((o.r ?? 0.5) * 255), clampByte((o.h ?? 0.5) * 255)];
      images[0].data.set([o.c[0], o.c[1], o.c[2], 255], i);
      images[1].data.set([grey[0], grey[0], grey[0], 255], i);
      images[2].data.set([grey[1], grey[1], grey[1], 255], i);
    }
  }
  canvases.forEach((c, k) => c.getContext('2d').putImageData(images[k], 0, 0));
  return { map: toTexture(canvases[0], true, repeat), roughnessMap: toTexture(canvases[1], false, repeat), bumpMap: toTexture(canvases[2], false, repeat) };
}

/** Wood: grain along u, rings warped by noise. */
export function wood(base, dark, strength = 1, seed = 3) {
  const n = fbm2(seed);
  const B = rgb(base);
  const D = rgb(dark);
  return paint([512, 256], (u, v) => {
    const warp = n(u, v, 2, 4) * 2.2;
    const ring = 0.5 + 0.5 * Math.sin((v * 34 + warp * 1.2 + n(u * 0.25, v, 3, 2) * 2) * Math.PI);
    const fine = n(u * 0.125, v, 32, 3);
    const t = 0.5 + (ring ** 4 * 0.45 + fine * 0.55 - 0.5) * strength;
    return { c: mix(B, D, t), r: 0.55 + 0.25 * t, h: 0.5 + 0.35 * (ring - 0.5) + 0.15 * (fine - 0.5) };
  });
}

/** Mottled solid: slate, porcelain, organic matter. */
export function mottle(base, amplitude = 0.08, frequency = 4, rough = [0.5, 0.6], seed = 7) {
  const n = fbm2(seed);
  const B = rgb(base);
  return paint(256, (u, v) => {
    const t = n(u, v, frequency, 5);
    const k = 1 + (t - 0.5) * 2 * amplitude;
    return { c: B.map((x) => clampByte(x * k)), r: rough[0] + (rough[1] - rough[0]) * t, h: t };
  });
}

/** Brushed metal: fine streaks along u. */
export function brushed(base, seed = 11, amplitude = 0.06) {
  const n = fbm2(seed);
  const B = rgb(base);
  return paint(256, (u, v) => {
    const s = n(u * 0.05, v, 64, 3);
    return { c: B.map((x) => clampByte(x * (1 + (s - 0.5) * 2 * amplitude))), r: 0.28 + 0.18 * s, h: s };
  });
}

/** Paper ground: low-contrast fibre. */
export function paper(base, seed = 21, amplitude = 0.05) {
  const n = fbm2(seed);
  const B = rgb(base);
  return paint(512, (u, v) => {
    const t = n(u, v, 8, 5) * 0.7 + n(u, v * 0.1, 64, 2) * 0.3;
    return { c: B.map((x) => clampByte(x * (1 + (t - 0.5) * 2 * amplitude))), r: 0.9, h: t };
  }, { repeat: [3, 3] });
}

function grain(ctx, w, h, seed, amount = 0.25) {
  const n = fbm2(seed);
  const image = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < image.data.length; i += 4) {
    const p = i / 4;
    const k = 1 + (n((p % w) / w, Math.floor(p / w) / h, 6, 4) - 0.5) * amount;
    for (let j = 0; j < 3; j += 1) image.data[i + j] = clampByte(image.data[i + j] * k);
  }
  ctx.putImageData(image, 0, 0);
}

/** Bands round a turned body: bands = [{ at: 0..1 along the body, colour, width? }] over a base colour. */
export function banded(base, bands, { seed = 9, size = [64, 512] } = {}) {
  const [w, h] = size;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (const band of bands) {
    const half = ((band.width ?? 0.05) * h) / 2;
    ctx.fillStyle = band.colour;
    ctx.fillRect(0, h * (1 - band.at) - half, w, half * 2);
  }
  grain(ctx, w, h, seed);
  const t = toTexture(canvas, true);
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** A printed wrap for a cylinder: fields = [{ from, to, colour }], marks = [{ at, text, colour, px }]. */
export function wrapLabel(fields, marks, { seed = 5, size = [256, 512] } = {}) {
  const [w, h] = size;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  for (const f of fields) { ctx.fillStyle = f.colour; ctx.fillRect(0, h * f.from, w, h * (f.to - f.from)); }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const m of marks) {
    for (const x of [0, w / 4, w / 2, (3 * w) / 4, w]) {
      ctx.save();
      ctx.translate(x, h * m.at);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = m.colour;
      ctx.font = `bold ${m.px}px Georgia, serif`;
      ctx.fillText(m.text, 0, 0);
      ctx.restore();
    }
  }
  grain(ctx, w, h, seed);
  const t = toTexture(canvas, true);
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Soft round falloff: glow sprites and the ground island. */
export function radial(inner = 0, outer = 1, size = 128) {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, (inner * size) / 2, size / 2, size / 2, (outer * size) / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}
