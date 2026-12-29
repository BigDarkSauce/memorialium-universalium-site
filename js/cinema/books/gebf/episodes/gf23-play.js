/**
 * Film gf23 of the GEB foundations (book gebf), "Isometries, tilings and the seventeen wallpaper groups": the screenplay (pure
 * data), its index, credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4
 * (gf23) and coverage/s6.json; the narration is in our own words from phase3/ch23.md. Every number in a caption is computed
 * (./gf23-values.js).
 *
 *   mirrors   isometry; three points fix it; one mirror; parallel mirrors slide by twice the gap, crossing ones turn by twice the angle  (ch23.A.1)
 *   glide     the glide; three mirrors; at most three reflections (proof); the four kinds; our run of 40 products                    (A.1)
 *   matrix    x ↦ Mx + v, det ±1; composition; two half turns slide by 2; translations a normal subgroup                           (A.2)
 *   lattice   rosette, frieze, wallpaper; discreteness; the lattice m·a + n·b; symmetries carry it to itself                      (A.3)
 *   pins      the crystallographic restriction by the trace, n = 1..12; n = 8 trace √2; kites at the edge (break)  [dive 2 here]     (B.1)
 *   hold      the pin plates: the learner tries every n and marks where all pins land                                            (hold)
 *   shortest  the shortest-vector proof for n = 5 and n ≥ 7; three pentagons leave 36°                                            (B.1, B.2)
 *   fold      the orbifold: a cloth folded on its mirrors into hems and corners; Conway's symbols                  [dive 1 here]     (C.1)
 *   budget    feature prices; the magic theorem (stated); our search finds 17 of cost 2; *532 a sphere, 6322 hyperbolic           (C.2)
 *   solve     cost 2 solved by hand: the orders 2, 3, 4, 6 fall out                                                                (C.2)
 *   identify  the order of questions; chessboard *442, honeycomb *632, brick 2*22; Fedorov 1891, Pólya 1924                        (C.3)
 *   return    figure and ground; aperiodic tiling; friezes; episode 24; GEB's episodes 3 and 4                                      (bridge)
 *
 * Staging (taking turns, as gf17-gf22): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate (w). Scenes on the sand, the table and the cloth are seen from higher up (HIGH), so the plane reads as a plane; the
 * upright plates and walls are seen nearly level (UP). A phone frames the thing at a caption marked t, the slate at f.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, T6, beats } from './gf18-play.js';
import { phoned, cuts } from './gf17-play.js';
import * as V from './gf23-values.js';

export { fr, keyed, T6, beats };
export const T5 = Object.freeze(T6.slice(0, 5));
export const T4 = Object.freeze(T6.slice(0, 4));
export const T3 = Object.freeze(T6.slice(0, 3));
const r1 = (x) => Math.round(x * 100) / 100;
const unit = (d) => { const n = Math.hypot(...d); return d.map((x) => x / n); };
/** Camera directions (from the thing towards the camera): nearly level, and high over the plane. */
export const UP = Object.freeze(unit([0, 1.45, 8.7])); export const HIGH = Object.freeze(unit([0, 0.95, 1.0]));
/** A view of the thing at `look`, `w` units across a 16:10 frame, from direction `dir`. */
export const view = (look, w, dir = UP) => { const dist = (w / 2) / (Math.tan((21 * Math.PI) / 180) * 1.6); return { pos: look.map((x, i) => r1(x + dir[i] * dist)), look, span: w }; };
/** The whole set with the slate, from each direction. */
export const WIDES = Object.freeze({ up: Object.freeze({ pos: [-0.3, 0.35, 8.7], look: [-0.3, -1.1, 0], span: 10.4 }), high: Object.freeze(view([0.3, -1.1, -0.2], 12.0, HIGH)) });
export const SLATEP = fr([2.95, -0.3, 0], 4.6);
/** Desktop keys: close on o, the whole set on w; a change flies over 0.8 s. */
export function deskCam(bs, dur, pat, look, w, dir) {
  const wide = WIDES.up; const v = (k) => (pat[k] === 'o' ? view(look, w, dir) : wide);
  const keys = [{ at: 0, ...v(0) }];
  for (let k = 1; k < bs.length; k += 1) if (pat[k] !== pat[k - 1]) { const t = bs[k].at; keys.push({ at: r1(t - 0.3), ...v(k - 1) }, { at: r1(t + 0.5), ...v(k) }); }
  keys.push({ at: dur, ...v(bs.length - 1) });
  return keys;
}
/** The phone's frames: the thing at t, the slate at f, each change arriving 0.7 s into its caption. */
export const phoneFrames = (bs, mark, thing) => { const of = (k) => (mark[k] === 'f' ? SLATEP : Array.isArray(thing) ? thing[k] ?? thing.at(-1) : thing); return cuts(bs.map((b, k) => [k ? r1(b.at + 0.7) : 0, of(k)]).filter((x, k) => !k || of(k) !== of(k - 1))); };
/** Shots: the opening settles in 1.4 s with a stagger of 0.3; later captions in 1.0 s. */
export const shots = (ts) => [{ at: ts[0], dur: 1.4, stagger: 0.3 }, ...ts.slice(1).map((t) => ({ at: t, dur: 1.0, stagger: 0.2 }))];
/** A scene staged by its letters (desktop), its marks (phone) and its thing: [look, width, phone frame(s), direction]. */
export const staged = (o, pat, mark, [look, w, thing, dir = UP]) => ({ ...o, camera: phoned(deskCam(o.beats, o.dur, pat, look, w, dir), phoneFrames(o.beats, mark, thing)), shots: shots(o.beats.map((b) => b.at)) });

export const PAT = Object.freeze({
  mirrors: 'ooooow', glide: 'oowwwo', matrix: 'owwoow', lattice: 'ooooo', pins: 'owwwwo', hold: 'ooo', shortest: 'owwoo',
  fold: 'ooowwo', budget: 'ooowoo', solve: 'wwwwo', identify: 'wooooo', return: 'oooo',
});
/** What a phone shows at each caption: t the thing, f the slate (a line that is pure formula). */
export const MARK = Object.freeze({
  mirrors: 'tttttf', glide: 'ttfftt', matrix: 'tffttf', lattice: 'ttttt', pins: 'tfffft', hold: 'ttt', shortest: 'ttftt',
  fold: 'ttttft', budget: 'tttftt', solve: 'ftfft', identify: 'fttttt', return: 'tttt',
});
const SANDV = [-2.0, -1.65, 0.1];
export const THING = Object.freeze({
  mirrors: [[-2.0, -1.8, 0.6], 5.4, [fr([-2.4, -1.4, 0.4], 3.4), fr([-2.4, -1.4, 0.4], 3.4), fr([-2.0, -1.4, 0.2], 4.4), fr([-1.3, -1.4, 0.1], 5.9), fr([-2.4, -1.4, 0.0], 3.8)], HIGH],
  glide: [[-2.1, -1.8, 0.2], 5.2, [fr([-2.1, -1.4, 0.3], 4.6), fr([-2.1, -1.4, 0.3], 4.6), fr([-2.1, -1.4, 0.3], 4.6), fr([-2.1, -1.4, 0.3], 4.6), fr([-1.6, -0.7, -1.6], 3.2), fr([-2.1, -1.4, 0.3], 4.6)], HIGH],
  matrix: [[-2.2, -1.75, 0.3], 5.0, fr([-2.2, -1.4, 0.4], 3.6), HIGH],
  lattice: [[-1.6, -1.8, 0.0], 6.6, [fr([-1.7, -1.6, 0.0], 7.2), fr([-1.7, -1.6, 0.0], 7.2), fr([-0.6, -1.4, 0.2], 3.6), fr([-0.6, -1.4, 0.2], 3.6), fr([-4.4, -1.7, 1.0], 2.4)], HIGH],
  pins: [[-2.5, -0.55, 0], 6.4, [fr([-2.5, -0.5, 0], 6.2), fr([-2.5, -0.5, 0], 6.2), fr([-2.5, -0.5, 0], 6.2), fr([-2.5, -0.5, 0], 6.2), fr([-2.5, -0.5, 0], 6.2), fr([-2.5, -0.5, 0], 6.2)]],
  hold: [[-2.5, -0.55, 0], 6.4, fr([-2.5, -0.5, 0], 6.2)],
  shortest: [[-3.0, -0.55, 0], 5.6, [fr([-4.0, -0.3, 0], 2.8), fr([-4.0, -0.3, 0], 2.8), fr([-4.0, -0.3, 0], 2.8), fr([-1.4, -0.5, 0], 2.6), fr([-1.4, -0.5, 0], 2.6)]],
  fold: [[-2.7, -1.0, 0.1], 3.8, fr([-2.7, -0.7, 0.2], 3.2), HIGH],
  budget: [[-2.3, -0.4, -0.6], 5.2, fr([-2.3, -0.3, -0.6], 4.8)],
  solve: [[-2.3, -0.4, -0.6], 5.2, fr([-2.3, -0.3, -0.6], 4.8)],
  identify: [[-2.4, -0.6, -0.4], 6.2, [fr([-2.4, -0.5, -0.4], 6.0), fr([-4.3, -0.5, -0.4], 2.2), fr([-2.4, -0.5, -0.4], 2.2), fr([-0.5, -0.5, -0.4], 2.2), fr([-0.5, -0.5, -0.4], 2.2), fr([-2.4, -0.5, -0.4], 6.0)]],
  return: [[-2.5, -0.6, 0], 4.6, [fr([-2.5, -0.5, 0], 3.4), fr([-1.25, -0.5, 0], 4.6), fr([-2.5, -0.5, 0], 3.4)]],
});
const scene = (o) => staged(o, PAT[o.id], MARK[o.id], THING[o.id]);
const T = V.TALLY;

export const PLAY = Object.freeze(keyed({
  id: 'gf23',
  title: 'Isometries, tilings and the seventeen wallpaper groups',
  scenes: [
    scene({
      id: 'mirrors', dur: 24, title: 'Mirrors on the sand',
      beats: beats(T6, [
        { say: 'An isometry moves the whole plane and keeps every distance between points.', concept: 'isometry' },
        'Three points not on one line fix it: their images decide all others.',
        'One mirror reflects: the cast of a left foot lands as a right foot.',
        `Two parallel mirrors ${V.PAR_GAP} apart: the cast slides ${V.SLIDE_V[0]}, twice the gap.`,
        `Two mirrors crossing at ${V.CROSS_DEG}°: the cast turns ${V.TURN_DEG}°, twice the angle.`,
        'Every isometry is at most three reflections: fix three points one by one.',
      ]),
    }),
    scene({
      id: 'glide', dur: 24, title: 'Footprints: the glide',
      beats: beats(T6, [
        { say: 'A glide reflection: reflect in a line, then slide along it.', concept: 'glide reflection' },
        'Three mirrors make a reflection or a glide; a glide fixes no point.',
        'Proof on the slate: turning two mirrors together, angle kept, keeps their product.',
        'Besides doing nothing: translation, rotation, reflection, glide; hand and fixed points tell them apart.',
        `Our run of 40 random products: ${T['2 rotation']} pairs turned, ${T['3 glide']} triples glided.`,
        `Footprints walk by glides: two steps make one slide of ${V.GLIDE2.v[0]}.`,
      ]),
    }),
    scene({
      id: 'matrix', dur: 24, title: 'Moves as matrices',
      beats: beats(T6, [
        'In coordinates every isometry is x ↦ Mx + v, with M orthogonal.',
        'With det M = 1 a left foot stays left; with −1, right.',
        'Composing: (M, v) after (N, w) is (MN, Mw + v).',
        `Half turns about two pegs 1 apart make a slide of ${V.HALF2_V[0]}.`,
        `90° about one point, then 90° the same way about another: a ${V.R90R90_DEG}° turn.`,
        'g∘(slide by u)∘g⁻¹ = slide by Mu: translations are a normal subgroup.',
      ]),
    }),
    scene({
      id: 'lattice', dur: 20, title: 'One way, two ways, no way',
      beats: beats(T5, [
        'A rosette has no slides; a frieze slides one way; wallpaper two ways.',
        'Discrete: there is a shortest slide, so the pattern has a definite repeat.',
        { say: 'A wallpaper\'s slides form a lattice: all m·a + n·b, m and n whole.', concept: 'lattice' },
        'Each symmetry g sends slide u to slide Mu: it keeps the lattice.',
        'Stripes that slide by any small amount are not discrete: no wallpaper group.',
      ]),
    }),
    scene({
      id: 'pins', dur: 24, title: 'A plate of pins',
      beats: beats(T6, [
        { say: 'Crystallographic restriction: only turns of order 1, 2, 3, 4, 6 keep a lattice.', concept: 'crystallographic restriction' },
        'In the lattice\'s own basis, a turn keeping it has whole-number entries.',
        'Its trace, the sum down the diagonal, is the same in every basis.',
        'In perpendicular unit axes the trace is 2cos(360°/n), so that must be whole.',
        `Checked n = 1–12: whole traces only for ${V.ALLOWED.join(', ')}.`,
        `n = 8: trace ${V.TRACE8}, not a whole number: eightfold turns never fit.`,
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 14, title: 'Turn the plates yourself',
        beats: beats(T3, [
          'Your turn: set the order n from 2 to 12 and watch the pins.',
          'Mark each n where every pin lands on a pin, on either plate.',
          'Released when you have tried them all and marked exactly the right ones.',
        ]),
      }),
      hold: { at: 11.0, id: 'plates' },
    },
    scene({
      id: 'shortest', dur: 20, title: 'Nothing shorter than the shortest',
      beats: beats(T5, [
        'A second proof: take v, a shortest step between two pins.',
        'n ≥ 7: v − Rv has length 2|v|·sin(π/n), less than |v|.',
        `n = 5: v + R²v has length ${V.SHRINK5}|v|: shorter again, a contradiction.`,
        `Regular pentagons cannot close round a point: 3 × 108° = ${V.PENT3}° leaves ${V.PENT_GAP}°.`,
        'A periodic tiling, of pentagons or anything, never has a fivefold turn.',
      ]),
    }),
    scene({
      id: 'fold', dur: 24, title: 'Folding the cloth',
      beats: beats(T6, [
        { say: 'Glue together every two points a symmetry matches: the orbifold.', concept: 'orbifold' },
        'A mirror folds the cloth onto itself; its line becomes a hem.',
        'Where two mirrors cross at 180°/n there is a corner of order n.',
        { say: 'Conway\'s notation: * for a hem, then the corners\' orders: here *2222.', concept: 'Conway notation' },
        'A digit before the star: a turn centre on no mirror, a cone point.',
        'x: a glide no mirror explains; o alone: a torus, slides only.',
      ]),
    }),
    scene({
      id: 'budget', dur: 24, title: 'Two coins',
      beats: beats(T6, [
        'Prices: o costs 2; a star or a cross costs 1.',
        'A cone point of order n costs (n−1)/n; a corner costs half that.',
        { say: 'Conway\'s magic theorem, stated: every wallpaper signature costs exactly 2.', concept: 'the magic theorem' },
        { say: `Within our limits, our search prices ${V.SEARCHED} signatures; exactly ${V.SIGS.length} cost 2.`, concept: 'seventeen wallpaper groups' },
        `${V.SPHERE.sig} costs ${V.SPHERE.cost}: too little, a sphere, the icosahedron's ${V.SPHERE.order} symmetries.`,
        `${V.HYPER.sig} costs ${V.HYPER.cost}: too much for the flat plane; it is hyperbolic.`,
      ]),
    }),
    scene({
      id: 'solve', dur: 20, title: 'Solving for two',
      beats: beats(T5, [
        'By hand: cone points alone must satisfy Σ(1 − 1/nᵢ) = 2.',
        'Each costs at least ½ and under 1: four half turns fit, 2222.',
        `Three need Σ 1/nᵢ = 1: only ${V.THREE_GYR.map((x) => `(${[...x].reverse().join(',')})`).join(', ')}.`,
        `So orders ${V.ORDERS_FOUND.join(', ')} fall out of the sum; none was assumed.`,
        'A star with corners alone obeys the same sum: *2222, *333, *442, *632.',
      ]),
    }),
    scene({
      id: 'identify', dur: 24, title: 'Naming a wall',
      beats: beats(T6, [
        'To name a pattern ask: smallest turn? mirrors? centres off mirrors? glides?',
        `Chessboard: fourfold centres, all on mirrors: ${V.CHESS}.`,
        `Honeycomb: sixfold centres on mirrors: ${V.HONEY}.`,
        'Running-bond brick: half turns on the mortar lines, off every mirror.',
        `So brick is ${V.BRICK}: ½ + 1 + ¼ + ¼ = ${V.BRICK_COST}.`,
        'Fedorov (1891), Pólya (1924): 17 groups, up to affine change of axes.',
      ]),
    }),
    scene({
      id: 'return', dur: 16, title: 'Figure and Ground',
      beats: beats(T4, [
        { say: 'Figure and ground: a half turn swaps this tile and its ground: colour-reversing symmetry.', concept: 'colour-reversing symmetry' },
        { say: 'Aperiodic tiling: some tile sets cover the plane, but never periodically.', concept: 'aperiodic tiling' },
        { say: 'Frieze groups: along one line, the same bookkeeping gives seven.', concept: 'frieze groups' },
        'Next: episode 24. In GEB: episodes 3 and 4.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: isometries of the plane as products of reflections, x ↦ Mx + v, lattices, the crystallographic restriction by the trace and by the shortest vector, Conway\'s orbifold notation and the magic theorem, the seventeen wallpaper groups; read before the design: T. W. Judson, "Abstract Algebra: Theory and Applications" (open textbook, GFDL, LibreTexts edition), section 12.2, Symmetry (an isometry fixing the origin is linear with an orthogonal matrix, so every isometry is x ↦ Ax + b; lattices as integer combinations of a basis; point groups of wallpaper groups of order 1, 2, 3, 4, 6; exactly 17 wallpaper groups); Wikipedia, "Crystallographic restriction theorem" (the trace proof; a turn may fit one lattice and not another: 60° fails on a square lattice; the shrinking-polygon proof), "Orbifold notation" (the costs, the magic theorem, *532 of order 120) and "Wallpaper group" (Fedorov 1891, Pólya 1924; brickwork as cmm; the identification guide that starts from the smallest rotation); on how the things shown are built: Wikipedia, "Kaleidoscope" (mirrors of silvered glass set at angles; Brewster\'s patent of 1817) and "Geoboard" (a board of pegs in a square lattice, once plywood with brass pegs)',
  href: 'https://math.libretexts.org/Bookshelves/Abstract_and_Geometric_Algebra/Abstract_Algebra%3A_Theory_and_Applications_(Judson)/12%3A_Matrix_Groups_and_Symmetry/12.02%3A_Symmetry',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced, and none of Escher\'s tilings. Every number on screen is computed by js/core/gebf/wallpaper.js and gf23-cinema.js. The classification of isometries, the crystallographic restriction and the hand solution of cost 2 are proved on paper with their steps on screen; our runs (40 random mirror products, the turn orders n = 1 to 12, the search of 236 signatures with at most one o, two x, two stars, four cone points and four corners of order at most 12) test finite cases. The magic theorem and the fact that the 17 signatures are all the wallpaper groups are stated (Conway, Thurston; Fedorov 1891, Pólya 1924), not proved by our search; 17 counts groups up to affine equivalence of the pattern\'s symmetry group.',
});

export const CAST = Object.freeze([
  part('reflections composing', 'mirror', 'glass', 'mirrors',
    'each upright pane is one reflection of the plane; two panes compose into a slide by twice their gap or a turn by twice their angle', 'upright glass panes in wooden sills standing on a bed of sand, a plaster cast of a footprint moved between them',
    'gf23.mirrors', 'A real mirror makes an image behind the glass and leaves the foot where it is; a reflection moves every point of the plane.'),
  part('composition by matrices', 'ruler', 'brass', 'matrix',
    'the brass rule measures the slide that two half turns about the pegs leave: twice the pegs\' distance', 'a brass rule with unit ticks lying on the sand between two brass pegs',
    'gf23.matrix', 'A rule measures one distance on the sand; the composite moves every point by the same vector, which no single measurement shows.'),
  part('the lattice and its turns', 'pin', 'brass', 'pins',
    'the pins are the lattice; a turn of the disc keeps the lattice exactly when every gold copy sits on a pin', 'two upright brass plates of pins, square and hexagonal, with turning glass discs',
    'gf23.pins', 'A mosaic of kites has fivefold order with no slides at all: no lattice, so the theorem says nothing about it.'),
  part('the orbifold', 'cloth', 'thread', 'fold',
    'folding the cloth along its mirrors glues each point to the points a symmetry matches: what is left is the orbifold, hems and corners', 'a woven cloth printed with gold marks, folded twice on the stone table',
    'gf23.fold', 'Cloth folds only along mirrors; a cone point or a handle (a torus) cannot be folded from a flat cloth.'),
  part('the budget of two', 'gold', 'gold', 'budget',
    'each feature lays a gold strip as long as its price on a rail two coins long; a wallpaper fills the rail exactly', 'a wooden ledger board with brass rails and gold strips',
    'gf23.budget', 'The price is a theorem about curvature, not a cost anyone pays: a row that overspends is a real group, of the hyperbolic plane.'),
]);
