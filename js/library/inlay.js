/**
 * Gilt drawn into canvases (docs/rebuild/library/00-DESIGN.md, polish): the floor's inlay, a seven-pointed star {7/2} for
 * Camillo's seven planets, laid as a double fillet of gold with dark stone between, a heptagon and a rosette at its heart,
 * a roundel at every point, and the planets' names cut round a ring outside it; and gilt letters for the doors' lintels
 * and the proscenium's frieze. Textures are drawn once, at a size that stays crisp at the closest view.
 *
 *   inlayTexture(THREE, R) -> { texture, size }   (a disc of radius R metres, centred on the stage)
 *   giltText(THREE, text, { px, width?, plate? }) -> { texture, aspect }
 */
import { heptagram, PLANETS } from '../core/library/theatre.js';

const SIGNS = { Moon: '\u263D', Mercury: '\u263F', Venus: '\u2640', Sun: '\u2609', Mars: '\u2642', Jupiter: '\u2643', Saturn: '\u2644' };
const SERIF = () => getComputedStyle(document.documentElement).getPropertyValue('--mu-font-serif').trim() || 'serif';

function gold(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, '#fff0b8'); gr.addColorStop(0.35, '#f0c766'); gr.addColorStop(0.6, '#b98a2e'); gr.addColorStop(0.85, '#f7d98a'); gr.addColorStop(1, '#a87a26');
  return gr;
}

function texture(THREE, canvas, aniso = 8) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export function inlayTexture(THREE, R) {
  const size = 2048; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const s = size / (2 * R); const X = (x) => size / 2 + x * s; const Z = (z) => size / 2 + z * s;
  const G = gold(g, 0, 0, size, size);
  const ring = (r, w, style = G) => { g.beginPath(); g.arc(size / 2, size / 2, r * s, 0, Math.PI * 2); g.lineWidth = w * s; g.strokeStyle = style; g.stroke(); };
  // the name ring: two fillets, the names between them
  const rOut = R * 0.985; const rIn = R * 0.83; const rMid = (rOut + rIn) / 2;
  ring(rOut, 0.03); ring(rOut - 0.05, 0.008); ring(rIn, 0.03); ring(rIn + 0.05, 0.008);
  // the star {7/2}: a ribbon of gold fillets round dark stone, the points reaching the inner ring
  const Rs = rIn - 0.08; const h = heptagram(Rs, 2);
  const path = () => { g.beginPath(); let k = 0; g.moveTo(X(h.points[0][0]), Z(h.points[0][1])); for (let i = 0; i < 7; i += 1) { k = h.edges[k][1]; g.lineTo(X(h.points[k][0]), Z(h.points[k][1])); } g.closePath(); };
  g.lineJoin = 'miter'; g.miterLimit = 12;
  path(); g.lineWidth = 0.15 * s; g.strokeStyle = G; g.stroke();
  path(); g.lineWidth = 0.09 * s; g.strokeStyle = 'rgba(38,30,22,0.92)'; g.stroke();
  path(); g.lineWidth = 0.012 * s; g.strokeStyle = G; g.stroke();
  // the heptagon where the lines cross, a fine circle in it, and a seven-petalled rosette at the heart
  const hp = heptagram(h.inner * 0.94, 2);
  g.beginPath(); hp.points.forEach(([x, z], i) => { if (i === 0) g.moveTo(X(-x), Z(-z)); else g.lineTo(X(-x), Z(-z)); }); g.closePath(); g.lineWidth = 0.018 * s; g.strokeStyle = G; g.stroke();
  ring(h.inner * 0.62, 0.014);
  for (let k = 0; k < 7; k += 1) {
    const a = h.angle(k); const r0 = 0.08; const r1 = h.inner * 0.58;
    g.beginPath();
    g.moveTo(X(r0 * Math.sin(a)), Z(-r0 * Math.cos(a)));
    g.quadraticCurveTo(X((r1 * 0.55) * Math.sin(a + 0.32)), Z(-(r1 * 0.55) * Math.cos(a + 0.32)), X(r1 * Math.sin(a)), Z(-r1 * Math.cos(a)));
    g.quadraticCurveTo(X((r1 * 0.55) * Math.sin(a - 0.32)), Z(-(r1 * 0.55) * Math.cos(a - 0.32)), X(r0 * Math.sin(a)), Z(-r0 * Math.cos(a)));
    g.fillStyle = 'rgba(214,170,80,0.85)'; g.fill(); g.lineWidth = 0.006 * s; g.strokeStyle = G; g.stroke();
  }
  ring(0.07, 0.02);
  // a roundel at every point, with the planet's sign
  for (let k = 0; k < 7; k += 1) {
    const [x, z] = heptagram(Rs + 0.04, 2).points[k]; const rr = 0.13;
    g.beginPath(); g.arc(X(x), Z(z), rr * s, 0, Math.PI * 2); g.fillStyle = 'rgba(30,24,18,0.95)'; g.fill(); g.lineWidth = 0.022 * s; g.strokeStyle = G; g.stroke();
    g.save(); g.translate(X(x), Z(z)); g.rotate(h.angle(k) + (Math.abs(h.angle(k)) > Math.PI / 2 ? Math.PI : 0));
    g.font = `${Math.round(0.17 * s)}px "Segoe UI Symbol", "DejaVu Sans", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = G;
    g.fillText(`${SIGNS[PLANETS[k]]}\uFE0E`, 0, 0.01 * s); g.restore();
  }
  // the names, cut round the ring at their points; on the near half they turn to read from the stage's front
  const px = Math.round((rOut - rIn - 0.09) * s * 0.78);
  g.font = `600 ${px}px ${SERIF()}`; g.textBaseline = 'middle'; g.fillStyle = G;
  for (let k = 0; k < 7; k += 1) {
    const word = PLANETS[k].toUpperCase(); const a = h.angle(k); const flip = Math.abs(a) > Math.PI / 2;
    const track = px * 0.32; const widths = [...word].map((ch) => g.measureText(ch).width + track); const total = widths.reduce((x, y) => x + y, 0) - track;
    let along = -total / 2;
    for (let i = 0; i < word.length; i += 1) {
      const j = i; const w = widths[j] - track;
      const mid = along + w / 2; const da = mid / (rMid * s) * (flip ? -1 : 1);
      // canvas angles: x = sin(a), z = -cos(a) on the floor
      const aa = a + da;
      g.save(); g.translate(X(rMid * Math.sin(aa)), Z(-rMid * Math.cos(aa))); g.rotate(aa + (flip ? Math.PI : 0));
      g.fillStyle = 'rgba(20,14,8,0.7)'; g.fillText(word[j], -w / 2 + px * 0.03, px * 0.04);
      g.fillStyle = G; g.fillText(word[j], -w / 2, 0); g.restore();
      along += widths[j];
    }
    // a small lozenge between one name and the next
    const b = a + Math.PI / 7; g.save(); g.translate(X(rMid * Math.sin(b)), Z(-rMid * Math.cos(b))); g.rotate(b + Math.PI / 4);
    g.fillStyle = G; g.fillRect(-0.025 * s, -0.025 * s, 0.05 * s, 0.05 * s); g.restore();
  }
  return { texture: texture(THREE, c, 16), size };
}

/** Gilt capitals on a dark bronze plate (or on nothing), one line per '\n': crisp at the size they are seen. */
export function giltText(THREE, text, { px = 96, plate = true, track = 0.12, caps = true } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const lines = (caps ? text.toUpperCase() : text).split('\n'); const font = `600 ${px}px ${SERIF()}`; g.font = font;
  const spacing = px * track; const lead = px * 1.12;
  const width = (line) => [...line].reduce((x, ch) => x + g.measureText(ch).width + spacing, 0) - spacing;
  const w = Math.ceil(Math.max(...lines.map(width)) + px * 1.1); const h = Math.ceil(px * 0.55 + lead * lines.length);
  c.width = Math.min(4096, w); c.height = h; g.font = font; g.textBaseline = 'middle';
  if (plate) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a14'); gr.addColorStop(0.5, '#22180b'); gr.addColorStop(1, '#3a2a14');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, h);
    g.strokeStyle = gold(g, 0, 0, c.width, h); g.lineWidth = Math.max(2, px * 0.05); g.strokeRect(px * 0.08, px * 0.08, c.width - px * 0.16, h - px * 0.16);
  }
  const G = gold(g, 0, 0, 0, h);
  lines.forEach((line, i) => {
    let x = (c.width - width(line)) / 2; const y = px * 0.275 + lead * (i + 0.5);
    for (const ch of line) {
      g.fillStyle = 'rgba(12,8,3,0.85)'; g.fillText(ch, x + px * 0.03, y + px * 0.05);
      g.fillStyle = G; g.fillText(ch, x, y);
      x += g.measureText(ch).width + spacing;
    }
  });
  return { texture: texture(THREE, c, 8), aspect: c.width / h };
}
