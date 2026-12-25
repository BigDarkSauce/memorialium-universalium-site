/**
 * A memento's emblem and its reliquary (pure): the bell jar on its plinth, and the thing that floats inside it, made of
 * the book's own matter. An emblem is derived from the book's metaphor palettes (js/cinema/palettes.js, passed in):
 * for Gödel, Escher, Bach the strange-loop station casts "a tangled hierarchy" as a braid and the canons station says a
 * braid is "three strands, each the same, each delayed"; the loop closes on itself, so the braid follows a trefoil knot.
 *
 *   deriveEmblem(palettes, stations) -> emblem spec   (throws when the palettes hold no braid to derive it from)
 *   knot(u) -> [x, y, z]   the trefoil, unit size, u in 0..1 closes
 *   strand(emblem, s, samples) -> [[x, y, z]...]   strand s of the braid, in the jar's frame (y up from the plinth top)
 *   JAR · PLINTH · jarProfile(steps) -> [[r, y]...] (a lathe profile: the bell and its knob) · EMBLEM_Y
 */
export const PLINTH = Object.freeze({ r: 0.2, h: 0.2 });
export const JAR = Object.freeze({ r: 0.17, h: 0.5 });
export const EMBLEM_Y = PLINTH.h + 0.24;
const SIZE = 0.042;
const WINDS = 12;

/** The bell jar's outline from its rim up over the dome to the knob. */
export function jarProfile(steps = 24) {
  const pts = [];
  const body = JAR.h - JAR.r;
  for (let i = 0; i <= 4; i += 1) pts.push([JAR.r * (1 + 0.04 * (1 - i / 4)), (body * i) / 4]);
  for (let i = 1; i <= steps; i += 1) { const a = (i / steps) * (Math.PI / 2); pts.push([JAR.r * Math.cos(a) + 0.0005, body + JAR.r * Math.sin(a)]); }
  pts.push([0.025, JAR.h + 0.005], [0.03, JAR.h + 0.03], [0.001, JAR.h + 0.05]);
  return pts;
}

export function knot(u) {
  const t = u * Math.PI * 2;
  return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)];
}

const sub = (a, b) => a.map((x, i) => x - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

/** Strand s (0, 1, 2) of a three-strand braid wound round the trefoil: each strand the same, a third of a turn behind. */
export function strand(emblem, s, samples = 180) {
  const out = [];
  for (let i = 0; i < samples; i += 1) {
    const u = i / samples;
    const c = knot(u); const t = norm(sub(knot(u + 1e-3), knot(u - 1e-3)));
    const n = norm(cross(t, [0, 0, 1])); const b = cross(t, n);
    const ph = u * Math.PI * 2 * WINDS + (s * Math.PI * 2) / 3; const r = 0.3;
    const p = c.map((x, d) => x + r * (Math.cos(ph) * n[d] + Math.sin(ph) * b[d]));
    out.push([p[0] * SIZE, EMBLEM_Y + p[1] * SIZE, p[2] * SIZE]);
  }
  return out;
}

/** The emblem of a book whose palettes cast a braid (a tangled hierarchy) and a loop that rises and returns. */
export function deriveEmblem(palettes, stations) {
  const pals = stations.map((id) => palettes[id]).filter(Boolean);
  const anchors = pals.flatMap((p) => p.groups.flatMap((g) => g.anchors.map((a) => ({ ...a, station: p.station }))));
  const braid = anchors.find((a) => a.noun === 'braid' && /three strands/.test(a.shares));
  const loop = pals.find((p) => /rises and returns/.test(p.behaviour));
  if (!braid || !loop) throw new RangeError('these palettes cast no braided loop');
  const cast = pals.flatMap((p) => p.cast).find((c) => c.anchor === 'braid');
  return {
    kind: 'braid', knot: 'trefoil',
    // Gold for the loop the book is about, brass for the voice delayed against it (a canon in metal).
    strands: ['gold', 'brass', 'gold'], ground: 'sand', glow: '#ffd36b',
    from: [loop.station, braid.station], says: `${cast?.stands ?? 'a braid'}: ${braid.shares}`,
  };
}
