/**
 * Formations of episode 1 (pure given a glyph sampler; built once and cached by key). Every formation is the whole
 * cloud: { pos, col } of n grains. The grains keep their jobs across formations, so the sand that is an M stays that M:
 *   strings   letter slot i takes grains [i*k, (i+1)*k); the rest lie in the heap (or the dust, under the star field)
 *   stars     theorem j (breadth-first from MI) takes STAR grains at j*STAR; threads follow; then the dust
 *   embers    ember j takes EMBER grains at j*EMBER; the rest lie in the heap
 * A grain that is not shown sits where it will come from (or where it goes) and adds no light (its colour is black).
 * Every grain is also made of a material (js/core/cinema/materials.js), cast from the station's metaphor palette
 * (js/cinema/palettes.js, miu): the axiom is a granite tablet veined with gold, rule one rolls in a pebble, rule two's
 * copy is glass, rule three is a forge, rule four crumbles to ash, derivations grow as mycelium, theorems are
 * starlight, the count of I lies as embers in the mesh of an iron sieve, and MU is a shadow.
 *
 *   createForms({ glyph, n }) -> { get(key), stringKey(s), stringWidth(s), tree, emberAt(count, j), HEIGHT, LETTER_Y }
 * Keys: sky, heap, str:S, gold:S, rule1, rule2:ghost, rule2, rule3:hot, rule3:melt, rule3, rule4:dark, question,
 *       shadow, tree:k (k 0..4), field:k (k 5, 6), map:flat, map:mod, ember:c.
 */
import { forms } from '../../core/cinema/index.js';
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { miu } from '../../core/geb/index.js';

// The --mu-cine-* tokens of css/tokens.css, as colours for the grains (the shader cannot read CSS).
export const TONE = Object.freeze({
  sand: hex('#e9c58f'), ember: hex('#ff7438'), light: hex('#bfe3ff'), thread: hex('#7fe0cf'), gold: hex('#ffd36b'), shadow: hex('#4a3c63'), haze: hex('#121525'),
  stone: hex(MATERIALS.stone.color), glass: hex(MATERIALS.glass.color), ash: hex(MATERIALS.ash.color), iron: hex(MATERIALS.iron.color),
  root: hex(MATERIALS.root.color), star: hex(MATERIALS.starlight.color), fire: hex(MATERIALS.fire.color), emberGlow: hex(MATERIALS.ember.color),
});
/** The material each tone is made of, unless a paint says otherwise. */
const MAT_OF = Object.freeze({ sand: 'sand', ember: 'fire', light: 'light', thread: 'thread', gold: 'gold', shadow: 'shadow', haze: 'sand', stone: 'stone', glass: 'glass', ash: 'ash', iron: 'iron', root: 'root', star: 'starlight', fire: 'fire', emberGlow: 'ember' });
const toneName = new Map(Object.entries(TONE).map(([k, v]) => [v, k]));

export const HEIGHT = 1.7;          // a letter's height in world units
export const LETTER_Y = 0.35;       // the line the letters stand on (their middle)
const K = 360;                      // grains per letter
const STAR = 30; const THREAD = 70; const EMBER = 100;
const TREE_Z = 3.2;            // the tree's root stands this far towards the viewer
const TREE_DEPTH = 4; const FIELD_DEPTH = 6;

/** A fixed value in 0..1 for grain i (an integer hash): the texture of the sand. */
export const grain = (i, salt = 0) => { let x = Math.imul((i + 1) ^ (salt * 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

const blank = (n) => blankForm(n);

/** Grains [at, at+count) placed at pts (Float32Array of count*3, or one point) in a tone (brightness varied per grain),
 *  made of a material (by default the tone's own: MAT_OF). */
function paint(f, at, count, pts, tone, k = 1, vary = 0.35, mat = MAT_OF[toneName.get(tone)] ?? 'sand') {
  stamp(f, at, count, mat); f.body.fill(0, at, at + count);
  for (let j = 0; j < count; j += 1) {
    const i = at + j; const one = pts.length === 3;
    f.pos[i * 3] = one ? pts[0] : pts[j * 3]; f.pos[i * 3 + 1] = one ? pts[1] : pts[j * 3 + 1]; f.pos[i * 3 + 2] = one ? pts[2] : pts[j * 3 + 2];
    const b = k * (1 - vary / 2 + vary * grain(i, 3));
    f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  }
}

function copyRest(f, rest, from) { f.pos.set(rest.pos.subarray(from * 3), from * 3); f.col.set(rest.col.subarray(from * 3), from * 3); f.mat.set(rest.mat.subarray(from * 4), from * 4); f.glint.set(rest.glint.subarray(from), from); f.shape.set(rest.shape.subarray(from), from); f.body.set(rest.body.subarray(from), from); }

export function createForms({ glyph, n = 12000 }) {
  const cache = new Map();
  const glyphCache = new Map();

  // ---- the ground: sky, heap, dust ----------------------------------------------------------------------------
  const heap = (() => {
    const f = blank(n); const p = forms.heap(n, { r: 7.8, h: 1.45, y: -2.95, seed: 7 });
    f.pos.set(p);
    for (let i = 0; i < n; i += 1) {
      const d = Math.hypot(p[i * 3], p[i * 3 + 2]) / 7.8;
      const b = (0.2 + 0.36 * grain(i, 1)) * (1 - 0.5 * d);
      const warm = grain(i, 2) < 0.05 ? TONE.ember : TONE.sand;
      for (let c = 0; c < 3; c += 1) f.col[i * 3 + c] = warm[c] * b;
    }
    return f;
  })();
  const sky = (() => {
    const f = blank(n);
    for (let i = 0; i < n; i += 1) {
      f.pos[i * 3] = (grain(i, 11) * 2 - 1) * 14; f.pos[i * 3 + 1] = 4 + grain(i, 12) * 15; f.pos[i * 3 + 2] = (grain(i, 13) * 2 - 1) * 8 - 2;
      const b = 0.22 + 0.3 * grain(i, 14);
      for (let c = 0; c < 3; c += 1) f.col[i * 3 + c] = TONE.sand[c] * b;
    }
    return f;
  })();
  const dust = (() => {
    const f = blank(n);
    for (let i = 0; i < n; i += 1) {
      const r = 26 * Math.sqrt(grain(i, 21)); const a = grain(i, 22) * Math.PI * 2 + r * 0.18;
      f.pos[i * 3] = r * Math.cos(a); f.pos[i * 3 + 1] = -3.4 + (grain(i, 23) - 0.5) * 0.7; f.pos[i * 3 + 2] = r * Math.sin(a);
      const b = grain(i, 26) < 0.06 ? 0.5 + 0.4 * grain(i, 27) : 0.08 + 0.16 * grain(i, 24);
      const tone = grain(i, 25) < 0.3 ? TONE.light : TONE.sand;
      for (let c = 0; c < 3; c += 1) f.col[i * 3 + c] = tone[c] * b;
    }
    return f;
  })();

  // ---- letters -------------------------------------------------------------------------------------------------
  function letter(ch, k, slot) {
    const key = `${ch}|${k}|${slot}`;
    if (!glyphCache.has(key)) {
      const p = glyph(ch, k, { height: HEIGHT, seed: 17 + slot * 31 });
      let lo = Infinity; let hi = -Infinity;
      for (let j = 0; j < k; j += 1) { lo = Math.min(lo, p[j * 3]); hi = Math.max(hi, p[j * 3]); }
      glyphCache.set(key, { p, lo: Number.isFinite(lo) ? lo : 0, hi: Number.isFinite(hi) ? hi : 0 });
    }
    return glyphCache.get(key);
  }
  const kFor = (len) => Math.min(K, Math.floor(9000 / Math.max(1, len)));
  const GAP = HEIGHT * 0.2;

  /** Letter centres-and-points of a string laid out in proportion, centred at cx. */
  function layout(s, { cx = 0, k = kFor(s.length), y = LETTER_Y } = {}) {
    const ls = [...s].map((ch, i) => letter(ch, k, i));
    const width = ls.reduce((w, l) => w + (l.hi - l.lo), 0) + GAP * Math.max(0, ls.length - 1);
    let x = cx - width / 2;
    return {
      width, k,
      letters: ls.map((l) => {
        const dx = x - l.lo; x += l.hi - l.lo + GAP;
        const pts = new Float32Array(l.p.length);
        for (let j = 0; j < l.p.length; j += 3) { pts[j] = l.p[j] + dx; pts[j + 1] = l.p[j + 1] + y; pts[j + 2] = l.p[j + 2]; }
        return { pts, x: dx + (l.lo + l.hi) / 2 };
      }),
    };
  }

  /** A string over the heap: tones[i] colours letter i (sand by default). */
  function stringForm(s, tones = [], { cx = 0, onto = null, bright = 1 } = {}) {
    const f = onto ?? blank(n); const L = layout(s, { cx });
    // Letters are bright enough to read over the heap (owner, 2026-12-26: grain text must be readable).
    L.letters.forEach((l, i) => paint(f, (onto?.at ?? 0) + i * L.k, L.k, l.pts, TONE[tones[i] ?? 'sand'], (tones[i] === 'shadow' ? 2.2 : 1.55) * bright, 0.2));
    if (!onto) copyRest(f, heap, s.length * L.k);
    return f;
  }

  const fireball = (center, count, r, seed) => {
    const out = new Float32Array(count * 3); const rand = forms.rng(seed);
    for (let j = 0; j < count; j += 1) { const u = rand() ** 0.6 * r; const a = rand() * Math.PI * 2; const z = rand() * 2 - 1; const q = Math.sqrt(1 - z * z); out[j * 3] = center[0] + u * q * Math.cos(a); out[j * 3 + 1] = center[1] + u * z * 1.3; out[j * 3 + 2] = center[2] + u * q * Math.sin(a); }
    return out;
  };

  const special = {
    rule1: () => stringForm('MIU', ['sand', 'sand', 'stone'], { bright: 1 }),
    'rule2:ghost': () => {
      const f = stringForm('MIU'); const L = layout('MIU');
      paint(f, 3 * K, K, L.letters[1].pts, TONE.glass, 0.5); paint(f, 4 * K, K, L.letters[2].pts, TONE.glass, 0.5);
      return f;
    },
    rule2: () => stringForm('MIUIU', ['sand', 'sand', 'sand', 'glass', 'glass']),
    'rule3:hot': () => stringForm('MIIII', ['sand', 'ember', 'ember', 'ember', 'sand']),
    'rule3:melt': () => {
      const f = blank(n); const L = layout('MUI');
      paint(f, 0, K, L.letters[0].pts, TONE.sand);
      paint(f, K, 3 * K, fireball([L.letters[1].x, LETTER_Y, 0], 3 * K, 0.42, 5), TONE.ember, 1.25);
      paint(f, 4 * K, K, L.letters[2].pts, TONE.sand);
      copyRest(f, heap, 5 * K);
      return f;
    },
    rule3: () => {
      const f = blank(n); const L = layout('MUI'); const fat = letter('U', 3 * K, 1);
      paint(f, 0, K, L.letters[0].pts, TONE.sand);
      const pts = new Float32Array(fat.p.length); const dx = L.letters[1].x - (fat.lo + fat.hi) / 2;
      for (let j = 0; j < fat.p.length; j += 3) { pts[j] = fat.p[j] + dx; pts[j + 1] = fat.p[j + 1] + LETTER_Y; pts[j + 2] = fat.p[j + 2]; }
      paint(f, K, 3 * K, pts, TONE.emberGlow, 0.62, 0.35, 'ember');
      paint(f, 4 * K, K, L.letters[2].pts, TONE.sand);
      copyRest(f, heap, 5 * K);
      return f;
    },
    'rule4:dark': () => stringForm('MIUU', ['sand', 'sand', 'ash', 'ash']),
    question: () => {
      const f = blank(n);
      stringForm('MI', ['gold', 'gold'], { cx: -2.7, onto: Object.assign(f, { at: 0 }) });
      stringForm('MU', ['shadow', 'shadow'], { cx: 2.7, onto: Object.assign(f, { at: 2 * K }) });
      copyRest(f, heap, 4 * K);
      return { pos: f.pos, col: f.col, mat: f.mat, glint: f.glint, shape: f.shape, body: f.body };
    },
    shadow: () => stringForm('MU', ['shadow', 'shadow']),
  };

  // ---- the axiom: letters cut in granite, a vein of gold through them, on a slab of stone -------------------------
  const SLAB = 2200;
  function tablet(s) {
    const f = blank(n); const L = layout(s);
    L.letters.forEach((l, i) => {
      for (let j = 0; j < L.k; j += 1) {
        const g = i * L.k + j; const vein = grain(g, 91) < 0.16;
        paint(f, g, 1, [l.pts[j * 3], l.pts[j * 3 + 1], l.pts[j * 3 + 2]], vein ? TONE.gold : TONE.stone, vein ? 1.35 : 1.05, 0.4, vein ? 'gold' : 'stone');
      }
    });
    const at = s.length * L.k; const w = L.width + HEIGHT * 1.1; const h = HEIGHT * 1.75;
    const slab = new Float32Array(SLAB * 3);
    for (let j = 0; j < SLAB; j += 1) { slab[j * 3] = (grain(j, 92) - 0.5) * w; slab[j * 3 + 1] = LETTER_Y + (grain(j, 93) - 0.5) * h; slab[j * 3 + 2] = -0.35 - grain(j, 94) * 0.25; }
    paint(f, at, SLAB, slab, TONE.stone, 0.32, 0.6, 'stone'); markBody(f, at, SLAB, 2);
    markBody(f, 0, at, 2); // the letters' grains hand over to the cut letters (bodiesAt 'axiom-text')
    copyRest(f, heap, at + SLAB);
    return f;
  }

  // ---- the tree of theorems and the star field ----------------------------------------------------------------
  const tree = (() => {
    const nodes = [{ s: miu.AXIOM, parent: -1, rule: null, depth: 0 }]; const seen = new Set([miu.AXIOM]);
    let layerStart = 0;
    for (let d = 1; d <= FIELD_DEPTH; d += 1) {
      const end = nodes.length;
      for (let p = layerStart; p < end; p += 1) for (const st of miu.successors(nodes[p].s)) {
        if (seen.has(st.result)) continue;
        seen.add(st.result); nodes.push({ s: st.result, parent: p, rule: st.rule, depth: d });
      }
      layerStart = end;
    }
    const kids = nodes.map(() => []); nodes.forEach((x, i) => { if (x.parent >= 0) kids[x.parent].push(i); });
    const weights = (D) => {
      const w = new Array(nodes.length).fill(0);
      for (let i = nodes.length - 1; i >= 0; i -= 1) w[i] = nodes[i].depth >= D ? 1 : Math.max(1, kids[i].reduce((a, c) => a + w[c], 0));
      return w;
    };
    // Each node takes a wedge of its parent's in proportion to its descendants on the last ring, so threads never cross.
    const angles = (a0, a1, weight) => {
      const angle = new Array(nodes.length).fill(0); const span = new Array(nodes.length); span[0] = [a0, a1];
      for (let i = 0; i < nodes.length; i += 1) {
        const [b0, b1] = span[i]; angle[i] = (b0 + b1) / 2; let at = b0;
        for (const c of kids[i]) { const w = ((b1 - b0) * weight[c]) / weight[i]; span[c] = [at, at + w]; at += w; }
      }
      return angle;
    };
    const radius = (d) => 2.05 * d;
    // The tree: a fan growing away from the viewer, its root near the front. The field: the same tree opened to a disc.
    const fanA = angles(Math.PI * 1.04, Math.PI * 1.96, weights(TREE_DEPTH)); const discA = angles(-Math.PI * 0.5, Math.PI * 1.5, weights(FIELD_DEPTH));
    const flat = nodes.map((x, i) => [radius(x.depth) * Math.cos(fanA[i]), 0, TREE_Z + radius(x.depth) * Math.sin(fanA[i])]);
    const disc = nodes.map((x, i) => [radius(x.depth) * Math.cos(discA[i]), 0, radius(x.depth) * Math.sin(discA[i])]);
    const bowl = nodes.map((x, i) => [disc[i][0], 0.13 * x.depth * x.depth + (x.depth >= 5 ? (grain(i, 41) - 0.5) * 0.7 : 0), disc[i][2]]);
    const ancestor = (i, d) => { let j = i; while (nodes[j].depth > d) j = nodes[j].parent; return j; };
    const edges = nodes.map((x, i) => i).filter((i) => nodes[i].depth >= 1 && nodes[i].depth <= TREE_DEPTH);
    return { nodes, flat, disc, bowl, ancestor, edges, layers: Array.from({ length: FIELD_DEPTH + 1 }, (_, d) => nodes.filter((x) => x.depth === d).length) };
  })();
  const starBase = tree.nodes.length * STAR; const dustFrom = starBase + tree.edges.length * THREAD;
  if (dustFrom > n) throw new RangeError('the star field needs more grains than the cloud has');

  const starTone = (i) => (i === 0 ? TONE.gold : tree.nodes[i].s === 'MUI' ? TONE.thread : TONE.star);
  function starPts(c, i, r = 0.17) { return fireball(c, STAR, i === 0 ? r * 1.8 : r, 101 + i); }

  function starField({ upto, where, dimThreads = 1, toneOf = starTone, bright = (i) => 1 }) {
    const f = blank(n);
    tree.nodes.forEach((x, i) => {
      const shown = x.depth <= upto; const src = shown ? i : tree.ancestor(i, upto);
      paint(f, i * STAR, STAR, starPts(where[src], src), toneOf(i), shown ? bright(i) * (i === 0 ? 1.4 : 1.15) : 0, 0.5, i === 0 ? 'gold' : 'starlight');
    });
    tree.edges.forEach((c, e) => {
      const p = tree.nodes[c].parent; const shown = tree.nodes[c].depth <= upto;
      const pts = new Float32Array(THREAD * 3); const a = where[p]; const b = where[shown ? c : tree.ancestor(c, upto)];
      for (let j = 0; j < THREAD; j += 1) { const u = (j + grain(e * THREAD + j, 51)) / THREAD; const arc = Math.sin(Math.PI * u) * 0.28; for (let d = 0; d < 3; d += 1) pts[j * 3 + d] = a[d] + (b[d] - a[d]) * u + (d === 1 ? arc : 0) + (grain(e * THREAD + j, 52 + d) - 0.5) * 0.04; }
      paint(f, starBase + e * THREAD, THREAD, pts, TONE.root, shown ? 2.1 * dimThreads : 0, 0.5, 'root'); markBody(f, starBase + e * THREAD, THREAD, 3);
    });
    copyRest(f, dust, dustFrom);
    return f;
  }
  const modTone = (i) => (miu.countI(tree.nodes[i].s) % 3 === 1 ? TONE.ember : TONE.star);

  // ---- embers: the count of I, in rows of three -----------------------------------------------------------------
  const BURN = { 5: 8, 7: 10 };
  // The sieve: an iron mesh of three columns and four rows behind the embers (cells match emberAt), fixed in every form.
  const SIEVE = 1500;
  const sieve = (() => {
    const xs = [-3.45, -2.15, -0.85, 0.45]; const ys = [2.8, 1.6, 0.4, -0.8, -2.0];
    const segs = [...xs.map((x) => [[x, ys[0]], [x, ys[4]]]), ...ys.map((y) => [[xs[0], y], [xs[3], y]])];
    const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])); const total = lens.reduce((a, b) => a + b, 0);
    const out = new Float32Array(SIEVE * 3); let j = 0;
    segs.forEach(([a, b], k) => {
      const m = k === segs.length - 1 ? SIEVE - j : Math.round((SIEVE * lens[k]) / total);
      for (let q = 0; q < m && j < SIEVE; q += 1, j += 1) { const u = (q + grain(j, 81)) / m; out[j * 3] = a[0] + (b[0] - a[0]) * u + (grain(j, 82) - 0.5) * 0.03; out[j * 3 + 1] = a[1] + (b[1] - a[1]) * u + (grain(j, 83) - 0.5) * 0.03; out[j * 3 + 2] = -0.45; }
    });
    return out;
  })();
  const emberAt = (count, j) => { const c = j % 3; const r = Math.floor(j / 3); return [-1.5 + (c - 1) * 1.3, 2.2 - r * 1.2, 0]; };
  function emberForm(count) {
    const f = blank(n); const rows = Math.ceil(count / 3); const last = count % 3 ? rows - 1 : -1;
    for (let j = 0; j < 10; j += 1) {
      const shown = j < count; const burnt = !shown && BURN[count] && j < BURN[count];
      const c = shown ? emberAt(count, j) : burnt ? emberAt(BURN[count], j).map((x, d) => (d === 1 ? x + 2.8 : x)) : emberAt(count, j % Math.max(1, count));
      const pts = fireball(c, EMBER, 0.36, 300 + j);
      const hot = Math.floor(j / 3) === last;
      for (let q = 0; q < EMBER; q += 1) {
        const i = j * EMBER + q; const dx = pts[q * 3] - c[0]; const dy = pts[q * 3 + 1] - c[1]; const dz = pts[q * 3 + 2] - c[2];
        const core = 1 - Math.min(1, Math.hypot(dx, dy, dz) / 0.36);
        const tone = (hot ? TONE.gold : TONE.ember).map((v, d) => v * (1 - core * 0.4) + TONE.gold[d] * core * 0.4);
        paint(f, i, 1, [pts[q * 3], pts[q * 3 + 1] + Math.max(0, dy) * 0.6, pts[q * 3 + 2]], tone, shown ? 1.1 : 0, 0.4, 'ember');
      }
    }
    paint(f, 10 * EMBER, SIEVE, sieve, TONE.iron, 0.55, 0.5, 'iron'); markBody(f, 10 * EMBER, SIEVE, 2);
    copyRest(f, heap, 10 * EMBER + SIEVE);
    return f;
  }

  function make(key) {
    if (key === 'sky') return sky;
    if (key === 'heap') return heap;
    if (special[key]) return special[key]();
    let m = /^str:(M[IU]*)$/.exec(key); if (m) return stringForm(m[1]);
    m = /^gold:(M[IU]*)$/.exec(key); if (m) return tablet(m[1]);
    m = /^tree:(\d)$/.exec(key); if (m) return starField({ upto: Number(m[1]), where: tree.flat });
    m = /^field:(\d)$/.exec(key); if (m) return starField({ upto: Number(m[1]), where: tree.bowl, dimThreads: 0.6, bright: (i) => 1 - tree.nodes[i].depth * 0.06 });
    if (key === 'map:flat') return starField({ upto: FIELD_DEPTH, where: tree.disc, dimThreads: 0.35, bright: (i) => 1 - tree.nodes[i].depth * 0.06 });
    if (key === 'map:mod') return starField({ upto: FIELD_DEPTH, where: tree.disc, dimThreads: 0.2, toneOf: modTone, bright: () => 1.05 });
    m = /^ember:(\d+)$/.exec(key); if (m) return emberForm(Number(m[1]));
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    stringKey: (s) => `str:${s}`,
    stringWidth: (s) => layout(s).width,
    letterX: (s, i, cx = 0) => layout(s, { cx }).letters[i].x,
    tree, emberAt, HEIGHT, LETTER_Y, TREE_Z, SIEVE_XS: [-3.45, -2.15, -0.85, 0.45], SIEVE_YS: [2.8, 1.6, 0.4, -0.8, -2.0],
    /** The granite tablet behind a string: [w, h] and its centre. */
    slabOf: (s) => ({ size: [layout(s).width + HEIGHT * 1.1, HEIGHT * 1.75, 0.25], pos: [0, LETTER_Y, -0.48] }),
    /** Root paths of the tree's threads up to depth d (each a gentle arc from parent to child). */
    rootPaths: (d) => tree.edges.filter((c) => tree.nodes[c].depth <= d).map((c) => { const a = tree.flat[tree.nodes[c].parent]; const b = tree.flat[c]; return [a, [(a[0] + b[0]) / 2, 0.28, (a[2] + b[2]) / 2], b]; }),
  };
}
