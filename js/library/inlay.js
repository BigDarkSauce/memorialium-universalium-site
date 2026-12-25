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

const GOLD = Object.freeze({ light: '#fff0b8', mid: '#f0c766', deep: '#a87a26' });
/** A metal's gilt as a gradient: its light, its body, its shade (a wing's metal: gold, silver, copper...). */
function gold(g, x0, y0, x1, y1, m = GOLD) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, m.light); gr.addColorStop(0.35, m.mid); gr.addColorStop(0.6, m.deep); gr.addColorStop(0.85, m.mid); gr.addColorStop(1, m.deep);
  return gr;
}

function texture(THREE, canvas, aniso = 8) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export function inlayTexture(THREE, R, { metal = GOLD, names = PLANETS, signs = true, centre = null } = {}) {
  const size = 2048; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const s = size / (2 * R); const X = (x) => size / 2 + x * s; const Z = (z) => size / 2 + z * s;
  const G = gold(g, 0, 0, size, size, metal);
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
  if (centre) { g.save(); g.translate(size / 2, size / 2); g.font = `${Math.round(0.34 * s)}px "Segoe UI Symbol", "DejaVu Sans", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(20,14,8,0.85)'; g.beginPath(); g.arc(0, 0, 0.24 * s, 0, Math.PI * 2); g.fill(); g.fillStyle = G; g.fillText(`${centre}\uFE0E`, 0, 0.02 * s); g.restore(); }
  // a roundel at every point, with the planet's sign
  for (let k = 0; k < 7; k += 1) {
    const [x, z] = heptagram(Rs + 0.04, 2).points[k]; const rr = 0.13;
    g.beginPath(); g.arc(X(x), Z(z), rr * s, 0, Math.PI * 2); g.fillStyle = 'rgba(30,24,18,0.95)'; g.fill(); g.lineWidth = 0.022 * s; g.strokeStyle = G; g.stroke();
    g.save(); g.translate(X(x), Z(z)); g.rotate(h.angle(k) + (Math.abs(h.angle(k)) > Math.PI / 2 ? Math.PI : 0));
    g.font = `${Math.round(0.17 * s)}px "Segoe UI Symbol", "DejaVu Sans", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = G;
    g.fillText(signs ? `${SIGNS[PLANETS[k]]}\uFE0E` : ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][k], 0, 0.01 * s); g.restore();
  }
  // the names, cut round the ring at their points; on the near half they turn to read from the stage's front
  const px = Math.round((rOut - rIn - 0.09) * s * 0.78);
  g.font = `600 ${px}px ${SERIF()}`; g.textBaseline = 'middle'; g.fillStyle = G;
  for (let k = 0; k < 7; k += 1) {
    const word = String(names[k]).toUpperCase().slice(0, 14); const a = h.angle(k); const flip = Math.abs(a) > Math.PI / 2;
    // a long name is cut smaller, so that each keeps within its seventh of the ring
    let wpx = px; g.font = `600 ${wpx}px ${SERIF()}`;
    const fit = () => [...word].reduce((x, ch) => x + g.measureText(ch).width + wpx * 0.32, 0) - wpx * 0.32;
    while (fit() > rMid * s * ((2 * Math.PI) / 7) * 0.8 && wpx > px * 0.45) { wpx -= 2; g.font = `600 ${wpx}px ${SERIF()}`; }
    const track = wpx * 0.32; const widths = [...word].map((ch) => g.measureText(ch).width + track); const total = widths.reduce((x, y) => x + y, 0) - track;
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
export function giltText(THREE, text, { px = 96, plate = true, track = 0.12, caps = true, metal = GOLD } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const lines = (caps ? text.toUpperCase() : text).split('\n'); const font = `600 ${px}px ${SERIF()}`; g.font = font;
  const spacing = px * track; const lead = px * 1.12;
  const width = (line) => [...line].reduce((x, ch) => x + g.measureText(ch).width + spacing, 0) - spacing;
  const w = Math.ceil(Math.max(...lines.map(width)) + px * 1.1); const h = Math.ceil(px * 0.55 + lead * lines.length);
  c.width = Math.min(4096, w); c.height = h; g.font = font; g.textBaseline = 'middle';
  if (plate) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a14'); gr.addColorStop(0.5, '#22180b'); gr.addColorStop(1, '#3a2a14');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, h);
    g.strokeStyle = gold(g, 0, 0, c.width, h, metal); g.lineWidth = Math.max(2, px * 0.05); g.strokeRect(px * 0.08, px * 0.08, c.width - px * 0.16, h - px * 0.16);
  }
  const G = gold(g, 0, 0, 0, h, metal);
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

/**
 * A wing's escutcheon (docs/rebuild/library/00-DESIGN.md, Wings): a roundel of enamel in the wing's own colour, rimmed in
 * its metal, the planet's sign large in the middle and the numeral above it, and below a ribbon with the wing's name. It
 * stands on the parapet over the middle aisle, where the eye goes first, so a glance says which wing this is.
 *   escutcheon(THREE, { hue, metal, sign, numeral, name }) -> { texture, aspect }
 */
export function escutcheon(THREE, { hue, metal = GOLD, sign, numeral, name }) {
  const W = 1024; const H = 820; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cx = W / 2; const cy = 330; const R = 300; const G = gold(g, cx - R, cy - R, cx + R, cy + R, metal);
  // the field: enamel deepening to its rim, a faint ray of light across it
  const f = g.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.1, cx, cy, R);
  const dim = (k) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hue.slice(i, i + 2), 16) * k)).join(',')})`;
  f.addColorStop(0, dim(0.95)); f.addColorStop(0.55, dim(0.5)); f.addColorStop(1, dim(0.12));
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = f; g.fill();
  g.lineWidth = 30; g.strokeStyle = G; g.stroke();
  g.beginPath(); g.arc(cx, cy, R - 34, 0, Math.PI * 2); g.lineWidth = 5; g.stroke();
  // twelve studs round the rim, like the hours
  for (let k = 0; k < 12; k += 1) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.sin(a) * R, cy - Math.cos(a) * R, 11, 0, Math.PI * 2); g.fillStyle = metal.light; g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 78px ${SERIF()}`; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillText(numeral, cx + 3, cy - 182 + 4); g.fillStyle = G; g.fillText(numeral, cx, cy - 182);
  g.font = `330px "Segoe UI Symbol", "DejaVu Sans", serif`; g.fillStyle = 'rgba(0,0,0,0.65)'; g.fillText(`${sign}\uFE0E`, cx + 8, cy + 40 + 10);
  g.fillStyle = G; g.fillText(`${sign}\uFE0E`, cx, cy + 40);
  // the ribbon, with swallowtails, and the wing's name on it
  const y0 = 620; const y1 = 760; const x0 = 70; const x1 = W - 70;
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 - 46, (y0 + y1) / 2); g.lineTo(x1, y1); g.lineTo(x0, y1); g.lineTo(x0 + 46, (y0 + y1) / 2); g.closePath();
  const rb = g.createLinearGradient(0, y0, 0, y1); rb.addColorStop(0, '#2a1d10'); rb.addColorStop(0.5, '#120c06'); rb.addColorStop(1, '#2a1d10');
  g.fillStyle = rb; g.fill(); g.lineWidth = 7; g.strokeStyle = G; g.stroke();
  g.beginPath(); g.moveTo(cx - 60, y0); g.lineTo(cx, cy + R - 4); g.lineTo(cx + 60, y0); g.lineWidth = 10; g.stroke();
  let px = 72; const label = String(name).toUpperCase(); g.font = `600 ${px}px ${SERIF()}`;
  while (g.measureText(label).width > x1 - x0 - 150 && px > 30) { px -= 3; g.font = `600 ${px}px ${SERIF()}`; }
  g.fillStyle = 'rgba(0,0,0,0.8)'; g.fillText(label, cx + 3, (y0 + y1) / 2 + 5); g.fillStyle = G; g.fillText(label, cx, (y0 + y1) / 2 + 2);
  return { texture: texture(THREE, c, 8), aspect: W / H };
}
