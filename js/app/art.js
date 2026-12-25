/**
 * Engraved figures the shell draws for itself: the armillary sphere of the title page, the
 * emblem of a volume, the compass of the map. All are static SVG built from numbers, inked with
 * the classes in css/app.css (mu-ink-*), and seeded, so they are the same on every load and cost
 * nothing once drawn.
 */
import { s } from './dom.js';
import { stream } from '../core/util/rng.js';
import { emblem } from './model/emblem.js';

const rad = (deg) => (deg * Math.PI) / 180;
const r1 = (n) => Math.round(n * 10) / 10;

let uid = 0;
const nextId = (prefix) => `${prefix}-${(uid += 1)}`;

/** A hatch pattern in a tone, at the tone's own angle unless one is given. */
function hatchDef(id, tone, angle, gap = 4) {
  return s('pattern', { id, width: gap, height: gap, patternUnits: 'userSpaceOnUse', patternTransform: `rotate(${angle})` },
    s('line', { x1: 0, y1: 0, x2: 0, y2: gap, class: `mu-ink-hatch mu-ink-hatch--${tone}` }));
}

/** An ellipse as two arcs: the far half (hairline, broken) and the near half (full line). */
function ring(cx, cy, rx, ry, tilt, cls = '') {
  const g = s('g', { transform: `rotate(${tilt} ${cx} ${cy})` });
  g.append(
    s('path', { d: `M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`, class: 'mu-ink-far' }),
    s('path', { d: `M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`, class: `mu-ink-line ${cls}` }),
  );
  return g;
}

function limbTicks(cx, cy, inner, outer, step) {
  let d = '';
  for (let a = 0; a < 360; a += step) {
    const long = a % 30 === 0;
    const from = long ? inner - 5 : a % 10 === 0 ? inner : inner + 3;
    d += `M${r1(cx + from * Math.cos(rad(a)))} ${r1(cy + from * Math.sin(rad(a)))}L${r1(cx + outer * Math.cos(rad(a)))} ${r1(cy + outer * Math.sin(rad(a)))}`;
  }
  return d;
}

function stand(cx, top, hatch) {
  const y = top;
  const d = `M${cx - 9} ${y}c-2 14-16 16-16 30c0 12 12 14 12 26c0 16-8 22-8 40c0 10 6 14 6 20l-58 16v10h146v-10l-58-16c0-6 6-10 6-20c0-18-8-24-8-40c0-12 12-14 12-26c0-14-14-16-16-30z`;
  const shade = `M${cx + 2} ${y + 6}c6 12 14 14 14 24c0 12-10 16-10 26c0 16 8 22 8 40c0 10-6 14-6 20l52 16v8h-60z`;
  return [
    s('path', { d: `M${cx - 190} ${y + 152}h420`, class: 'mu-ink-hair' }),
    s('path', { d: `M${cx - 60} ${y + 152}l30 13h196l-40-13z`, fill: `url(#${hatch})`, class: 'mu-ink-fillonly mu-ink-faint' }),
    s('path', { d, class: 'mu-ink-body' }),
    s('path', { d: shade, class: 'mu-ink-shade' }),
    s('path', { d: shade, fill: `url(#${hatch})`, class: 'mu-ink-fillonly' }),
    s('path', { d, class: 'mu-ink-line' }),
    s('path', { d: `M${cx - 25} ${y + 30}h50M${cx - 13} ${y + 56}h26M${cx - 21} ${y + 96}h42M${cx - 15} ${y + 116}h30M${cx - 73} ${y + 142}h146`, class: 'mu-ink-hair' }),
  ];
}

/**
 * The frontispiece: an armillary sphere on a turned stand, lit from the upper left.
 * @returns {SVGElement}
 */
export function armillary() {
  const [cx, cy, R] = [260, 232, 168];
  const tilt = -23.4;
  const hInk = nextId('h-ink');
  const hSoft = nextId('h-soft');
  const hB = nextId('h-b');
  const hC = nextId('h-c');
  const clip = nextId('clip');
  const rng = stream('art/armillary');
  const stars = Array.from({ length: 34 }, () => {
    const a = rng.range(0, Math.PI * 2);
    const d = rng.range(R + 40, R + 150);
    const [x, y, size] = [cx + d * Math.cos(a), cy - 20 + d * 0.86 * Math.sin(a), rng.pick([1, 1, 1.4, 2.2])];
    return y < cy + R + 20 && x > 8 && x < 512 && y > 8 ? s('path', { d: size > 2 ? `M${r1(x - 4)} ${r1(y)}h8M${r1(x)} ${r1(y - 4)}v8M${r1(x - 2.5)} ${r1(y - 2.5)}l5 5M${r1(x + 2.5)} ${r1(y - 2.5)}l-5 5` : `M${r1(x)} ${r1(y)}h0.01`, class: size > 2 ? 'mu-ink-hair' : 'mu-ink-dot', 'stroke-width': size > 2 ? undefined : size * 1.6 }) : null;
  }).filter(Boolean);
  const axisDx = Math.cos(rad(tilt - 90));
  const axisDy = Math.sin(rad(tilt - 90));
  const along = (k) => [r1(cx + axisDx * k), r1(cy + axisDy * k)];
  const parallel = (k, cls) => { const [x, y] = along(k); const rx = Math.sqrt(Math.max(1, (R - 14) ** 2 - k * k)); return ring(x, y, r1(rx), r1(rx * 0.3), tilt, cls); };

  return s('svg', { viewBox: '34 6 452 598', role: 'img', 'aria-label': 'An engraved armillary sphere on a turned stand', preserveAspectRatio: 'xMidYMid meet', class: 'mu-art' },
    s('defs', null, hatchDef(hInk, 'ink', 112, 3.2), hatchDef(hSoft, 'ink', 112, 6.5), hatchDef(hB, 'b', 135, 3.6), hatchDef(hC, 'c', 0, 3.6),
      s('clipPath', { id: clip }, s('circle', { cx, cy, r: R }))),
    s('g', null, stars),
    s('path', { d: [0, 30, 60, 90, 120, 150].map((a) => `M${r1(cx - (R + 26) * Math.cos(rad(a)))} ${r1(cy - (R + 26) * Math.sin(rad(a)))}L${r1(cx + (R + 26) * Math.cos(rad(a)))} ${r1(cy + (R + 26) * Math.sin(rad(a)))}`).join(''), class: 'mu-ink-guide' }),
    stand(cx, cy + R + 6, hInk),
    // the meridian limb: a graduated double ring, shaded on the side away from the light
    s('circle', { cx, cy, r: R, class: 'mu-ink-plate' }),
    s('path', { d: `M${cx + R * Math.cos(rad(-38))} ${cy + R * Math.sin(rad(-38))}A${R} ${R} 0 0 1 ${cx + R * Math.cos(rad(128))} ${cy + R * Math.sin(rad(128))}A${R * 1.22} ${R * 1.22} 0 0 0 ${cx + R * Math.cos(rad(-38))} ${cy + R * Math.sin(rad(-38))}Z`, fill: `url(#${hInk})`, class: 'mu-ink-fillonly', 'clip-path': `url(#${clip})` }),
    s('circle', { cx, cy, r: R - 14, class: 'mu-ink-hole' }),
    // the hollow of the sphere falls into shade on the side away from the light
    s('path', { d: `M${r1(cx + (R - 14) * Math.cos(rad(-52)))} ${r1(cy + (R - 14) * Math.sin(rad(-52)))}A${R - 14} ${R - 14} 0 0 1 ${r1(cx + (R - 14) * Math.cos(rad(142)))} ${r1(cy + (R - 14) * Math.sin(rad(142)))}A${r1(R * 1.08)} ${r1(R * 1.08)} 0 0 0 ${r1(cx + (R - 14) * Math.cos(rad(-52)))} ${r1(cy + (R - 14) * Math.sin(rad(-52)))}Z`, fill: `url(#${hSoft})`, class: 'mu-ink-fillonly mu-ink-faint' }),
    s('path', { d: limbTicks(cx, cy, R - 10, R, 5), class: 'mu-ink-hair' }),
    s('circle', { cx, cy, r: R, class: 'mu-ink-bold' }),
    s('circle', { cx, cy, r: R - 14, class: 'mu-ink-line' }),
    // the ecliptic: a broad band, washed and hatched
    s('g', { transform: `rotate(${tilt + 23.4 * 2} ${cx} ${cy})` },
      s('path', { d: `M${cx - (R - 16)} ${cy}A${R - 16} 58 0 0 0 ${cx + R - 16} ${cy}A${R - 16} 40 0 0 1 ${cx - (R - 16)} ${cy}Z`, class: 'mu-ink-wash mu-ink-wash--c' }),
      s('path', { d: `M${cx - (R - 16)} ${cy}A${R - 16} 58 0 0 0 ${cx + R - 16} ${cy}A${R - 16} 40 0 0 1 ${cx - (R - 16)} ${cy}Z`, fill: `url(#${hC})`, class: 'mu-ink-fillonly mu-ink-faint' }),
      s('path', { d: `M${cx - (R - 16)} ${cy}A${R - 16} 58 0 0 1 ${cx + R - 16} ${cy}`, class: 'mu-ink-far' }),
      s('path', { d: `M${cx - (R - 16)} ${cy}A${R - 16} 58 0 0 0 ${cx + R - 16} ${cy}M${cx - (R - 16)} ${cy}A${R - 16} 40 0 0 0 ${cx + R - 16} ${cy}`, class: 'mu-ink-line' })),
    // equator, tropics and polar circles on the tilted axis
    parallel(0, 'mu-ink-line--bold'), parallel(64), parallel(-64), parallel(128), parallel(-128),
    // the axis with its finials
    s('path', { d: `M${along(-(R + 34)).join(' ')}L${along(R + 34).join(' ')}`, class: 'mu-ink-line' }),
    s('circle', { cx: along(R + 34)[0], cy: along(R + 34)[1], r: 5, class: 'mu-ink-body' }),
    s('circle', { cx: along(-(R + 34))[0], cy: along(-(R + 34))[1], r: 5, class: 'mu-ink-body' }),
    // the globe at the centre: wash, a hatched terminator, a highlight left bare
    s('circle', { cx, cy, r: 30, class: 'mu-ink-wash mu-ink-wash--b' }),
    s('path', { d: `M${cx + 13} ${cy - 27}a30 30 0 0 1 -6 56a36 36 0 0 0 6 -56z`, fill: `url(#${hB})`, class: 'mu-ink-fillonly' }),
    s('circle', { cx, cy, r: 30, class: 'mu-ink-line' }),
    s('path', { d: `M${cx - 30} ${cy}a30 9 0 0 0 60 0`, class: 'mu-ink-hair', transform: `rotate(${tilt} ${cx} ${cy})` }),
    // the horizon band: fixed, level, in front of everything
    s('path', { d: `M${cx - R - 26} ${cy + 4}a${R + 26} 30 0 0 0 ${2 * (R + 26)} 0v10a${R + 26} 30 0 0 1 ${-2 * (R + 26)} 0z`, class: 'mu-ink-body' }),
    s('path', { d: Array.from({ length: 23 }, (_, i) => { const a = rad(8 + i * 7.45); const x = cx - (R + 26) * Math.cos(a); const y = cy + 4 + 30 * Math.sin(a); return `M${r1(x)} ${r1(y)}v${i % 3 === 0 ? 9 : 5}`; }).join(''), class: 'mu-ink-hair' }),
  );
}

const EMBLEM_CLASS = Object.freeze({ frame: 'mu-ink-line', line: 'mu-ink-line', hair: 'mu-ink-hair', solid: 'mu-ink-solid', 'solid-inverse': 'mu-ink-paper', 'line-inverse': 'mu-ink-paperline' });

/**
 * The emblem of a volume.
 * @param {string} id course id
 * @param {{ label?: string }} [o]
 * @returns {SVGElement} carries data-tone, so the tone classes resolve
 */
export function emblemSvg(id, o = {}) {
  const spec = emblem(id);
  const hatch = nextId('h-em');
  return s('svg', { viewBox: '0 0 100 100', class: 'mu-emblem', role: 'img', 'aria-label': o.label ?? 'Emblem of the volume', dataset: { tone: spec.tone, motif: spec.motif } },
    s('defs', null, s('pattern', { id: hatch, width: 3, height: 3, patternUnits: 'userSpaceOnUse', patternTransform: `rotate(${spec.hatchAngle})` }, s('line', { x1: 0, y1: 0, x2: 0, y2: 3, class: 'mu-ink-hatch mu-ink-hatch--tone' }))),
    spec.paths.map((p) => {
      if (p.as === 'wash') return s('path', { d: p.d, class: 'mu-ink-wash mu-ink-wash--tone' });
      if (p.as === 'hatch') return s('path', { d: p.d, fill: `url(#${hatch})`, class: 'mu-ink-fillonly' });
      return s('path', { d: p.d, class: EMBLEM_CLASS[p.as] ?? 'mu-ink-line' });
    }));
}

/**
 * A compass rose for the map.
 * @param {number} x centre
 * @param {number} y centre
 * @param {number} [r] radius
 * @returns {SVGElement}
 */
export function compass(x, y, r = 38) {
  const point = (a, len, half) => `M${r1(x + len * Math.cos(rad(a)))} ${r1(y + len * Math.sin(rad(a)))}L${r1(x + half * Math.cos(rad(a + 90)))} ${r1(y + half * Math.sin(rad(a + 90)))}L${r1(x + half * Math.cos(rad(a - 90)))} ${r1(y + half * Math.sin(rad(a - 90)))}Z`;
  const half = (a, len, w) => `M${r1(x + len * Math.cos(rad(a)))} ${r1(y + len * Math.sin(rad(a)))}L${r1(x + w * Math.cos(rad(a + 90)))} ${r1(y + w * Math.sin(rad(a + 90)))}L${x} ${y}Z`;
  return s('g', { class: 'mu-compass', 'aria-hidden': 'true' },
    s('circle', { cx: x, cy: y, r, class: 'mu-ink-hair' }),
    s('circle', { cx: x, cy: y, r: r - 5, class: 'mu-ink-hair' }),
    s('path', { d: limbTicks(x, y, r - 4, r, 15), class: 'mu-ink-hair' }),
    s('path', { d: [45, 135, 225, 315].map((a) => point(a, r * 0.62, 4)).join(''), class: 'mu-ink-paperfill' }),
    s('path', { d: [0, 90, 180, 270].map((a) => point(a, r * 1.12, 6)).join(''), class: 'mu-ink-paperfill' }),
    s('path', { d: [0, 90, 180, 270].map((a) => half(a, r * 1.12, 6)).join(''), class: 'mu-ink-solid' }),
    s('text', { x, y: r1(y - r * 1.12 - 5), class: 'mu-chart__n', 'text-anchor': 'middle' }, 'N'));
}
