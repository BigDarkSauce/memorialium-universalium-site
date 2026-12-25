// The drawing kit: small isometric scenes, one for each kind of thing a category can be about.
//
// Every glyph is drawn in a 100 by 100 box and returns SVG markup. Faces are flat: a light top, a
// middle left, a darker right, with a thin ink edge, the way a plate engraves a solid. Nothing
// here is random, so the same glyph is the same drawing on every machine.

const NS = 'http://www.w3.org/2000/svg';

/**
 * A stable number for a name: the same enzyme always gets the same drawing, and two enzymes
 * never get the same one.
 * @param {string} text
 * @returns {number}
 */
function hashOf(text) {
  let h = 2166136261;
  for (const ch of String(text ?? '')) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * A small set of numbers taken from a name, for drawings that vary with their subject.
 * @param {string} seed
 * @param {number} count
 * @returns {number[]}
 */
function spread(seed, count) {
  const h = hashOf(seed);
  const out = [];
  let x = h;
  for (let i = 0; i < count; i += 1) {
    x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0;
    out.push(x / 0xffffffff);
  }
  return out;
}

/**
 * The isometric projection: a point in cube space becomes a point on the page.
 * @param {number} x to the right
 * @param {number} y into the depth
 * @param {number} z up
 * @returns {[number, number]}
 */
function iso(x, y, z) {
  return [(x - y) * 0.866, (x + y) * 0.5 - z];
}

/**
 * A path from a list of cube-space points.
 * @param {number[][]} points
 * @param {{ x?: number, y?: number, s?: number }} [o]
 * @returns {string}
 */
function poly(points, o = {}) {
  const s = o.s ?? 1;
  const ox = o.x ?? 50;
  const oy = o.y ?? 52;
  return points.map((p) => iso(p[0], p[1], p[2] ?? 0)).map(([px, py]) => `${(ox + px * s).toFixed(1)} ${(oy + py * s).toFixed(1)}`).join('L');
}

const path = (points, o = {}) => `M${poly(points, o)}Z`;
const line = (points, o = {}) => poly(points, o);

/**
 * The three faces of a box in cube space.
 * @param {number[]} lo corner
 * @param {number[]} size w, d, h
 */
function boxFaces(lo, size, o = {}) {
  const [x, y, z] = lo;
  const [w, d, h] = size;
  const top = [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]];
  const left = [[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]];
  const right = [[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]];
  return {
    top: path(top, o),
    left: path(left, o),
    right: path(right, o),
    edge: line(top, o),
  };
}

/**
 * A flat slab: the ground a thing stands on.
 */
function slab(o = {}, w = 44, d = 26) {
  const top = [[-w / 2, -d / 2, 0], [w / 2, -d / 2, 0], [w / 2, d / 2, 0], [-w / 2, d / 2, 0]];
  const front = [[-w / 2, d / 2, 0], [w / 2, d / 2, 0], [w / 2, d / 2, -5], [-w / 2, d / 2, -5]];
  const side = [[w / 2, -d / 2, 0], [w / 2, d / 2, 0], [w / 2, d / 2, -5], [w / 2, -d / 2, -5]];
  return `<path class="top" d="${path(top, o)}"/><path class="left" d="${path(front, o)}"/><path class="right" d="${path(side, o)}"/>`;
}

/**
 * A path through a list of points, with the numbers written one by one: a path with two numbers
 * glued together is not a path.
 * @param {number[][]} points
 * @param {boolean} [closed]
 * @returns {string}
 */
function ptsPath(points, closed = true) {
  const body = points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  return `M${body}${closed ? 'Z' : ''}`;
}

/**
 * The drawings. Each returns the markup of one scene, drawn inside a 100 by 100 box.
 */
export const GLYPHS = Object.freeze({
  /** An organelle with its folds: the mitochondrion. */
  mitochondrion: () => `<path class="top" d="M14 56C14 38 34 26 52 30c16 4 26 16 24 28-2 12-18 20-34 18C24 74 14 66 14 56Z"/>
    <path class="left" d="M20 50c6-10 18-14 28-12 8 2 12 8 10 14-2 6-10 10-20 9-10-1-18-6-18-11Z"/>
    <path class="ink" d="M26 46c8-4 18-4 24 1M28 58c8-3 18-2 24 3M38 34c-3 6-3 12 0 18M50 32c-3 6-2 12 2 18"/>
    <ellipse class="dot" cx="66" cy="72" rx="7" ry="4"/>`,

  /** A slab of membrane seen edge on, with beads in two rows. */
  membrane: () => `${slab({ x: 50, y: 66, s: 0.92 }, 50, 20)}
    <g class="beads">${[0, 1, 2, 3, 4].map((i) => `<ellipse class="dot" cx="${18 + i * 16}" cy="${44 - i * 3}" rx="6.4" ry="4.4"/><ellipse class="dot" cx="${18 + i * 16}" cy="${56 - i * 3}" rx="6.4" ry="4.4"/>`).join('')}</g>
    <path class="ink" d="M14 38l6 6M74 26l6 6"/>`,

  /** A blob with a cleft for the substrate: an enzyme and its active site. */
  enzyme: (seed = '') => {
    const [n, m, k] = spread(seed || 'enzyme', 3);
    const cx = 48 + n * 6;
    const cy = 48 + m * 6;
    const rx = 21 + k * 7;
    const ry = 15 + n * 7;
    // The cleft: a mouth on the lower left, where the substrate sits.
    const mouth = [cx - rx * 0.52, cy + ry * 0.72];
    const reach = 12 + k * 5;
    const pts = [];
    for (let i = 0; i <= 30; i += 1) {
      const a = (i / 30) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      const d = Math.hypot(x - mouth[0], y - mouth[1]);
      if (d < reach) {
        // Inside the reach: fold the outline in to make the cleft.
        const pull = 0.62 - 0.34 * (1 - d / reach);
        pts.push([mouth[0] + (x - mouth[0]) * pull, mouth[1] + (y - mouth[1]) * pull]);
      } else pts.push([x, y]);
    }
    const substrate = [[mouth[0] - 5, mouth[1] + 3], [mouth[0] + 3, mouth[1] - 1], [mouth[0] - 1, mouth[1] + 9]];
    return `<path class="top" d="${ptsPath(pts)}"/>
    <path class="left" d="${ptsPath(pts.map(([x, y]) => [x - 2, y + 2]))}"/>
    <path class="fill-dot" d="${ptsPath(substrate)}"/>
    <circle class="dot" cx="${(cx + rx * 0.25).toFixed(1)}" cy="${(cy - ry * 0.35).toFixed(1)}" r="4"/>
    <circle class="dot" cx="${(cx - rx * 0.3).toFixed(1)}" cy="${(cy + ry * 0.1).toFixed(1)}" r="3"/>`;
  },

  /** Three platforms in a row with an arrow over them: a pathway. */
  pathway: () => `<g>${[0, 1, 2].map((i) => `<g transform="translate(${16 + i * 26},${60 - i * 6})">${slab({ x: 0, y: 0, s: 0.42 }, 34, 22)}</g>`).join('')}</g>
    <path class="ink arrow" d="M22 34c14-10 34-12 52-4"/>
    <path class="fill-dot" d="M74 30l8-3-3 8-1-4Z"/>`,

  /** A ring of arrows seen flat: a cycle. */
  cycle: () => `<path class="top" d="M50 20c18 0 32 12 32 26 0 12-10 20-24 23l-2-8c11-3 18-8 18-15 0-9-11-16-24-16-10 0-18 4-22 10l8 1-1 8-16-2 2-16 7 5c5-9 15-16 30-16Z"/>
    <path class="left" d="M18 54c2 12 14 22 32 22v-9c-12 0-21-7-24-15l-8 2Z"/>
    <path class="ink" d="M50 26v14M50 66V52"/>`,

  /** A stack of discs with a bolt: energy currency. */
  energy: (seed = '') => {
    const [n] = spread(seed || 'energy', 1);
    const layers = 2 + Math.round(n * 2);
    return `<g>${Array.from({ length: layers }, (_, i) => `<g transform="translate(0,${i * 7})">${slab({ x: 50, y: 62, s: 0.62 }, 38, 26)}</g>`).join('')}</g>
    <path class="ink bolt" d="M52 24l-9 14h7l-3 12 11-15h-7l3-11Z"/>`;
  },

  /** A ring of atoms with bonds and a side group: a molecule. */
  molecule: (seed = '') => {
    const [n, m] = spread(seed || 'molecule', 2);
    const side = 22 + n * 18;
    const up = 40 - m * 10;
    return `<path class="top" d="M38 34l14-8 14 8v16l-14 8-14-8Z"/>
    <path class="left" d="M38 34l14 8v16l-14-8Z"/>
    <path class="right" d="M66 34l-14 8v16l14-8Z"/>
    <path class="ink" d="M52 42v16M${(24 + n * 6).toFixed(1)} 60l${(side - 12).toFixed(1)}-8M${(80 - n * 6).toFixed(1)} 60l${(10 - side * 0.1).toFixed(1)}-8"/>
    <circle class="dot" cx="${(24 + n * 6).toFixed(1)}" cy="${(60 + m * 4).toFixed(1)}" r="3.4"/>
    <circle class="dot" cx="${(80 - n * 6).toFixed(1)}" cy="${(60 + m * 4).toFixed(1)}" r="3.4"/>`;
  },

  /** Blocks of different sizes stacked: a complex of subunits. */
  structure: (seed = '') => {
    const [n, m] = spread(seed || 'structure', 2);
    const w = 20 + n * 6;
    const h = 14 + m * 6;
    return `<g transform="translate(0,4)">${boxFaces([-24, -10, 0], [22, 18, 16], { x: 50, y: 60, s: 0.78 })}</g>
    <g transform="translate(0,-10)">${boxFaces([2, 0, 0], [w, 16, h], { x: 50, y: 60, s: 0.78 })}</g>
    <path class="ink" d="M30 44l-6-4M70 30l6-4"/>`;
  },

  /** A lever on a base: a switch that is thrown. */
  switch: () => `${slab({ x: 50, y: 72, s: 0.8 }, 40, 24)}
    <path class="ink lever" d="M34 66l22-26"/>
    <circle class="dot" cx="56" cy="40" r="5"/>
    <path class="left" d="M28 62c0-6 4-10 10-10h4v10Z"/>`,

  /** A cell with a nucleus and a few organelles. */
  cell: () => `<path class="top" d="M50 20c20 0 34 13 34 28 0 14-14 26-34 26S16 62 16 48c0-15 14-28 34-28Z"/>
    <path class="left" d="M22 52c0 12 12 20 28 20 4 0 8 0 11-1-4 6-12 9-21 9-14 0-24-9-24-20 0-3 1-6 2-8-1 3-1 6 4 0Z"/>
    <ellipse class="dot" cx="46" cy="44" rx="12" ry="9"/>
    <ellipse class="outline" cx="70" cy="56" rx="7" ry="5"/>
    <ellipse class="outline" cx="30" cy="62" rx="6" ry="4"/>`,

  /** A flame over a slab: heat, thermogenesis. */
  heat: () => `${slab({ x: 50, y: 74, s: 0.78 }, 40, 22)}
    <path class="left" d="M50 22c10 8 14 16 10 24-3 6-9 7-9 13 0 4 3 7 7 8-1-6 3-9 6-13 3-4 4-8 2-13 7 6 9 14 6 21-2 7-9 12-17 12-11 0-19-8-19-18 0-13 10-19 14-34Z"/>
    <path class="top" d="M50 44c4 4 6 8 4 12-1 3-4 4-4 7 0 2 1 4 3 5 0-3 2-5 3-7 1-2 2-4 1-6 4 3 5 7 4 11-1 4-5 7-9 7-7 0-11-5-11-10 0-8 6-12 9-19Z"/>`,

  /** A signal arriving at a receptor on a membrane. */
  signal: () => `${slab({ x: 50, y: 76, s: 0.86 }, 46, 18)}
    <path class="left" d="M38 52c0-8 5-13 12-13s12 5 12 13v6H38Z"/>
    <path class="top" d="M42 50c0-5 3-8 8-8s8 3 8 8v4H42Z"/>
    <path class="ink arrow" d="M50 18c6 6 8 12 8 18"/>`,

  /** A zigzag chain with a head: a polymer. */
  chain: () => `<path class="ink" d="M20 60l12-14 12 14 12-14 12 14 12-14"/>
    <circle class="dot" cx="20" cy="60" r="5"/>
    <circle class="dot" cx="44" cy="60" r="4"/>
    <circle class="dot" cx="68" cy="60" r="4"/>
    <circle class="dot" cx="80" cy="46" r="3"/>`,

  /** A prism with three arms: a triglyceride. */
  fat: () => `<g transform="translate(0,6)">${boxFaces([-12, -8, 0], [24, 16, 12], { x: 50, y: 62, s: 0.8 })}</g>
    <path class="ink" d="M42 52l-14-14M58 52l14-14M50 48V30"/>
    <circle class="dot" cx="28" cy="38" r="3.4"/>
    <circle class="dot" cx="72" cy="38" r="3.4"/>
    <circle class="dot" cx="50" cy="30" r="3.4"/>`,

  /** Bubbles rising: a gas. */
  gas: () => `<circle class="dot" cx="38" cy="46" r="7"/>
    <circle class="dot" cx="56" cy="32" r="5"/>
    <circle class="dot" cx="62" cy="52" r="4"/>
    <circle class="outline" cx="44" cy="62" r="3"/>`,

  /** Two figures at a bench: people at work. */
  people: () => `${slab({ x: 50, y: 78, s: 0.7 }, 46, 20)}
    <path class="left" d="M32 70c0-8 5-14 11-14s11 6 11 14Z"/>
    <circle class="dot" cx="43" cy="48" r="6"/>
    <path class="left" d="M58 72c0-7 4-12 9-12s9 5 9 12Z"/>
    <circle class="dot" cx="67" cy="54" r="5"/>`,

  /** A stack of machines: a system. */
  machine: () => `<g transform="translate(0,10)">${boxFaces([-22, -8, 0], [44, 16, 10], { x: 50, y: 58, s: 0.8 })}</g>
    <g transform="translate(0,0)">${boxFaces([-14, -6, 0], [28, 12, 8], { x: 50, y: 58, s: 0.8 })}</g>
    <path class="ink" d="M34 40h8M58 40h8"/>`,

  /** Buildings on a base: a society. */
  society: () => `${slab({ x: 50, y: 76, s: 0.76 }, 48, 22)}
    <g transform="translate(0,6)">${boxFaces([-26, -8, 0], [16, 14, 22], { x: 50, y: 58, s: 0.7 })}</g>
    <g transform="translate(0,-4)">${boxFaces([-4, -6, 0], [14, 12, 30], { x: 50, y: 58, s: 0.7 })}</g>
    <g transform="translate(0,12)">${boxFaces([14, -8, 0], [14, 14, 14], { x: 50, y: 58, s: 0.7 })}</g>`,

  /** A clock on a stand: time and history. */
  clock: () => `<circle class="top" cx="50" cy="46" r="22"/>
    <path class="left" d="M28 46a22 22 0 0 0 44 0 22 22 0 0 1-44 0Z"/>
    <path class="ink" d="M50 32v14l10 6M42 76h16"/>`,

  /** A flask on a bench: a study. */
  study: () => `${slab({ x: 50, y: 78, s: 0.78 }, 40, 20)}
    <path class="left" d="M42 30h16v14l12 22c2 5-2 10-8 10H38c-6 0-10-5-8-10l12-22Z"/>
    <path class="top" d="M35 58h30l5 9c1 3-2 5-5 5H35c-3 0-6-2-5-5Z"/>
    <path class="ink" d="M46 30h8"/>`,

  /** A stack of cards: an idea that can be taken apart. */
  concept: () => `<g transform="translate(0,14)">${boxFaces([-20, -10, 0], [40, 22, 4], { x: 50, y: 62, s: 0.78 })}</g>
    <g transform="translate(0,6)">${boxFaces([-20, -10, 0], [40, 22, 4], { x: 50, y: 62, s: 0.78 })}</g>
    <g transform="translate(0,-2)">${boxFaces([-20, -10, 0], [40, 22, 4], { x: 50, y: 62, s: 0.78 })}</g>
    <path class="ink" d="M38 44l-4-8M62 44l4-8"/>`,

  /** A lens over a card: a question. */
  question: (seed = '') => {
    const [n, m] = spread(seed || 'question', 2);
    const cx = 48 + n * 8;
    const cy = 40 + m * 6;
    const r = 15 + m * 3;
    return `<path class="top" d="${ptsPath([[22, 70], [66, 70], [66, 78], [22, 78]])}"/>
    <path class="left" d="${ptsPath([[26, 40], [62, 40], [62, 70], [26, 70]])}"/>
    <circle class="outline" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>
    <path class="ink" d="M${(cx + r * 0.7).toFixed(1)} ${(cy + r * 0.7).toFixed(1)}l12 12M${(cx - r * 0.4).toFixed(1)} ${cy.toFixed(1)}h${(r * 0.8).toFixed(1)}M${cx.toFixed(1)} ${(cy - r * 0.4).toFixed(1)}v${(r * 0.8).toFixed(1)}"/>`;
  },

  /** A book: a source. */
  book: () => `<path class="left" d="M22 34h26c4 0 8 2 8 5v32c0-3-4-5-8-5H22Z"/>
    <path class="top" d="M22 34c0-3 3-5 7-5h25c3 0 5 2 5 5v32c0-3-2-5-5-5H29c-4 0-7 2-7 5Z"/>
    <path class="ink" d="M56 39v27"/>`,

  /** A padlock: a step that cannot be run backwards. */
  lock: (seed = '') => {
    const [n, m] = spread(seed || 'lock', 2);
    const w = 26 + n * 12;
    const x = 50 - w / 2;
    const shackle = 8 + m * 5;
    return `${slab({ x: 50, y: 76, s: 0.7 }, 34, 20)}
    <path class="ink" d="M${(x + 4).toFixed(1)} 44v-8a${((w - 8) / 2).toFixed(1)} ${((w - 8) / 2).toFixed(1)} 0 0 1 ${(w - 8).toFixed(1)} 0v8"/>
    <path class="left" d="${ptsPath([[x, 44], [x + w, 44], [x + w, 66], [x, 66]])}"/>
    <path class="top" d="${ptsPath([[x, 44], [x + 3, 41], [x + w + 3, 41], [x + w, 44]])}"/>
    <circle class="dot" cx="50" cy="53" r="3"/>
    <path class="ink" d="M50 55v5"/>`;
  },

  /** A carboxyl group: the carbon that leaves. */
  carbon: (seed = '') => {
    const [n, m] = spread(seed || 'carbon', 2);
    const rx = 13 + n * 5;
    const ry = 16 + m * 5;
    const ring = [[50, 30], [50 + rx, 38], [50 + rx, 38 + ry], [50, 38 + ry * 2], [50 - rx, 38 + ry], [50 - rx, 38]];
    const ox = 20 + n * 8;
    const oy = 48 + m * 8;
    return `<path class="top" d="${ptsPath(ring)}"/>
    <path class="left" d="${ptsPath([[50 - rx, 38], [50, 46], [50, 38 + ry * 2], [50 - rx, 38 + ry]])}"/>
    <path class="right" d="${ptsPath([[50 + rx, 38], [50, 46], [50, 38 + ry * 2], [50 + rx, 38 + ry]])}"/>
    <circle class="dot" cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="8"/>
    <circle class="dot" cx="${(100 - ox).toFixed(1)}" cy="${(oy + 4).toFixed(1)}" r="8"/>
    <path class="ink" d="M${(ox + 9).toFixed(1)} ${(oy - 2).toFixed(1)}l8 4M${(100 - ox - 9).toFixed(1)} ${(oy + 6).toFixed(1)}l-8 4"/>`;
  },

  /** An electron on its orbit: the hydrogen that moves. */
  electron: (seed = '') => {
    const [n, m] = spread(seed || 'electron', 2);
    const cx = 48 + n * 6;
    const cy = 48 + m * 6;
    const r = 24 + n * 4;
    const a = m * Math.PI * 2;
    return `<circle class="top" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>
    <path class="ink" d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)}c0-${(r * 0.55).toFixed(1)} ${(r * 0.55).toFixed(1)}-${r.toFixed(1)} ${r.toFixed(1)}-${r.toFixed(1)}"/>
    <circle class="dot" cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.6).toFixed(1)}" r="6"/>
    <circle class="dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7"/>`;
  },

  /** A droplet: water added, water taken away. */
  water: (seed = '') => {
    const [n, m] = spread(seed || 'water', 2);
    const w = 15 + n * 5;
    const h = 30 + m * 8;
    const cx = 48 + n * 6;
    const top = 74 - h;
    return `<path class="left" d="${ptsPath([[cx, top], [cx + w, 56 + m * 6], [cx + w * 0.7, 74], [cx - w * 0.7, 74], [cx - w, 56 + m * 6]])}"/>
    <path class="top" d="${ptsPath([[cx, top], [cx - w * 0.35, top + h * 0.55], [cx - w * 0.2, 70], [cx - w * 0.55, 70], [cx - w * 0.6, top + h * 0.45]])}"/>
    <ellipse class="outline" cx="${(cx - w * 0.3).toFixed(1)}" cy="${(62 + m * 4).toFixed(1)}" rx="5" ry="3"/>`;
  },

  /** A cluster of spheres: the iron and sulfur of an Fe-S enzyme. */
  cluster: (seed = '') => {
    const [n, m] = spread(seed || 'cluster', 2);
    const a = 22 + n * 8;
    const b = 24 + m * 6;
    return `<ellipse class="dot" cx="${(50 - a).toFixed(1)}" cy="${(42 - m * 4).toFixed(1)}" rx="10" ry="8"/>
    <ellipse class="dot" cx="${(50 + a).toFixed(1)}" cy="${(42 - m * 4).toFixed(1)}" rx="10" ry="8"/>
    <ellipse class="dot" cx="${(50 + n * 6).toFixed(1)}" cy="${(60 + m * 4).toFixed(1)}" rx="10" ry="8"/>
    <path class="ink" d="M${(50 - a + 7).toFixed(1)} ${(44 - m * 4).toFixed(1)}l${(a + n * 6).toFixed(1)} ${(16 + m * 4).toFixed(1)}M${(50 + a - 7).toFixed(1)} ${(44 - m * 4).toFixed(1)}l${(a - n * 6).toFixed(1)} ${(16 + m * 4).toFixed(1)}"/>`;
  },

  /** A ring of blocks: a complex of several parts. */
  complex: (seed = '') => {
    const [n, m] = spread(seed || 'complex', 2);
    const count = 5 + Math.round(n * 2);
    const radius = 20 + m * 8;
    return `<g>${Array.from({ length: count }, (_, i) => {
      const a = (i * 2 * Math.PI) / count + n;
      const x = 50 + Math.cos(a) * radius;
      const y = 52 + Math.sin(a) * radius * 0.7;
      return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(0.42)">${boxFaces([-12, -8, 0], [24, 16, 10], { x: 0, y: 0, s: 1 })}</g>`;
    }).join('')}</g>
    <ellipse class="dot" cx="50" cy="52" rx="9" ry="7"/>`;
  },

  /** A curve with its peak: the rate of a reaction. */
  kinetic: () => `<path class="ink" d="M18 74c14 0 18-42 32-42s18 42 32 42"/>
    <path class="left" d="M42 32h16v6H42Z"/>
    <circle class="dot" cx="50" cy="30" r="5"/>
    <path class="ink" d="M18 74h64"/>`,

  /** Two enzymes bound: a complex of two parts. */
  'enzyme-complex': () => `<path class="top" d="M18 62c-2-14 10-24 24-24 11 0 19 6 22 14 3-6 10-9 17-7 10 2 14 11 11 19-2 7-9 10-16 9-5 0-8 3-10 5-3 4-11 4-16 1-4-3-7-5-11-5-7 0-14 4-21-2Z"/>
    <path class="left" d="M30 64c-3-4 0-8 5-8 4 0 6 4 4 7-2 3-7 3-9 1Z"/>
    <circle class="dot" cx="64" cy="42" r="4"/>`,
});

/**
 * The names of every drawing in the kit.
 * @returns {string[]}
 */
export function glyphNames() {
  return Object.keys(GLYPHS);
}

/**
 * The markup of one drawing, wrapped in a group that carries its tone.
 * @param {string} name
 * @param {{ tone?: string, size?: number, title?: string, seed?: string }} [opts]
 * @returns {string}
 */
export function glyphMarkup(name, opts = {}) {
  const draw = GLYPHS[name] ?? GLYPHS.concept;
  const tone = opts.tone ?? 'c';
  const size = opts.size ?? 100;
  const seed = opts.seed ?? opts.title ?? name;
  return `<g class="mu-carto-iso" data-tone="${tone}" data-glyph="${name}" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${(opts.title ?? name).replace(/"/g, '')}">${draw(seed)}</g>`;
}

/**
 * The markup of one drawing as a standalone SVG element string.
 * @param {string} name
 * @param {{ tone?: string, size?: number, title?: string }} [opts]
 * @returns {string}
 */
export function glyphSvg(name, opts = {}) {
  return `<svg xmlns="${NS}" viewBox="0 0 100 100" class="mu-carto-iso-svg" aria-hidden="true" focusable="false">${glyphMarkup(name, opts)}</svg>`;
}
