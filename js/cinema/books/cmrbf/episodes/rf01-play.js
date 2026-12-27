/**
 * Film rf01 of the CMRB foundations (book cmrbf), "Functions and the shapes a brain uses": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf01) and coverage/s1.json; the
 * narration is in our own words from phase3/ch01.md. Every number in a caption is computed (./rf01-values.js).
 *
 *   canals   a function: one output per input; domain, range; a fork refused; 8 maps 3 → 2, none one-to-one   (ch01.A.1)
 *   compose  f∘g against g∘f: 9 and 5; 9 of 10 integers differ; the inverse of 2x + 1; a shared trough      (ch01.A.2)
 *   reading  B I/(A + I) read off a jar and a graph: start 0, slope B/A, ceiling B                          (ch01.A.3)
 *   stones   (1 + 1/n)ⁿ heaped on stepping stones: 2.0000 … 2.7169 → e; the laws of exponents             (ch01.B.1)
 *   halves   the half-life 6.9315 s derived line by line; x(0) cancels                                      (ch01.B.1)
 *   race     eᵗ against t⁵ on a log scale: crossings 1.296 and 12.713; nothing real doubles forever       (ch01.B.1)
 *   logs     ln as the inverse of exp; ln(ab) = ln a + ln b proved; a chain link per doubling             (ch01.B.2)
 *   powers   wᵖ through (0, 0) and (1, 1); g = f/w falling for √w, rising for w²                       (ch01.B.3)
 *   weir     [w − Γ]⁺ at a stone weir: 0, 0, 0.1, 0.4; three thresholded signals                           (ch01.C.1)
 *   fates    c03's loop on a shelf of jars: kept, flattened, chosen, three stored; the hold               (ch01.C.2)
 *   gate     a sluice gate on a float: Hill 0.200, 0.500, 0.800; logistic; Hill is logistic in ln w       (ch01.D.1, D.2)
 *   peak     g = w/(K² + w²) derived: its summit at K is 2.500; slope n/(4K)                               (ch01.D.1, D.2)
 *   bucket   B I/(A + I) in a pail: g falls everywhere, no slow start: saturating is not sigmoid          (ch01.D.3)
 *   shelf    the shapes on one shelf; the Gaussian and the hat; the two dives                              (bridge)
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './rf01-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const lerp3 = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
/** Camera keys with phone framings (as gf06): a key at each framing time; each carries the framing in force. */
export const phoned = (keys, frames) => [...new Set([...keys.map((k) => k.at), ...frames.map(([t]) => t)])].sort((a, b) => a - b).map((t) => {
  let k = keys.find((x) => x.at === t);
  if (!k) { const i = keys.findIndex((x) => x.at > t); const a = keys[i - 1]; const b = keys[i]; const u = (t - a.at) / (b.at - a.at); k = { at: t, pos: lerp3(a.pos, b.pos, u), look: lerp3(a.look, b.look, u), span: a.span + (b.span - a.span) * u }; }
  const fr = frames.filter(([ft]) => ft <= t).pop(); return fr?.[1] ? { ...k, phone: fr[1] } : k;
});
/** Phone framings that change between captions, each change eased over the 0.8 s before t. */
export const cuts = (fr) => fr.flatMap(([t, v], i) => (i ? [[Math.round((t - 0.8) * 100) / 100, fr[i - 1][1]], [t, v]] : [[t, v]]));
export const fr = (look, span) => ({ look, span });
export const SLATE = fr([3.5, -0.35, 0], 4.5);
/**
 * What a phone frames at each caption: the object (o) or the slate (s), one letter per beat. A change of framing is eased
 * over the 0.8 s before 0.7 s into the caption that needs it, so no caption sits halfway between two framings.
 */
export const OBJ = Object.freeze({
  canals: fr([-2.8, -1.0, 0], 6.6), compose: fr([-3.0, -1.0, 0], 6.0), reading: fr([-2.2, -0.6, 0], 5.0), stones: fr([-2.95, -0.8, 0], 6.2),
  halves: fr([-2.9, -0.9, 0], 6.0), race: fr([-3.05, -0.7, 0], 6.5), logs: fr([-2.9, -0.9, 0], 6.0), powers: fr([-2.3, -0.4, 0], 4.6),
  weir: fr([-3.1, -0.6, 0], 5.0), fates: fr([-4.1, -0.4, 0], 4.3), gate: fr([-1.95, -0.3, 0], 5.4), peak: fr([-3.25, -0.8, 0], 5.0),
  bucket: fr([-2.1, -0.6, 0], 4.9), shelf: fr([0.0, -0.5, 0], 7.0), coda: fr([0.0, -0.5, 0], 7.0),
});
export const PAT = Object.freeze({
  canals: 'ooos', compose: 'sooso', reading: 'oso', stones: 'soos', halves: 'ssso', race: 'osoo', logs: 'ssso', powers: 'ooss',
  weir: 'osoos', fates: 'ssooooo', gate: 'ososs', peak: 'ssoos', bucket: 'oso', shelf: 'oooo', coda: 'ooo',
});
/** The framing times of a scene: [[t, framing], ...], one entry per change. */
export function framesOf(s, obj = OBJ[s.id], pat = PAT[s.id], slate = SLATE) {
  const out = [];
  s.beats.forEach((b, i) => { const v = pat[i] === 's' ? slate : obj; if (!out.length) out.push([0, v]); else if (out.at(-1)[1] !== v) out.push([Math.round((b.at + 0.7) * 100) / 100, v]); });
  return out;
}
/** 1 while a phone frames the object, 0 while it frames the slate, eased like the camera (labels beside objects use it). */
export function objAt(fs, slate = SLATE) {
  return (l) => { const i = fs.findIndex(([t]) => t > l); const cur = (i < 0 ? fs.at(-1) : fs[i - 1])[1] === slate ? 0 : 1; if (i < 0) return cur; const nxt = fs[i][1] === slate ? 0 : 1; const u = Math.min(1, Math.max(0, (l - (fs[i][0] - 0.8)) / 0.8)); return cur + (nxt - cur) * u * u * (3 - 2 * u); };
}
/** Labels beside objects show only while a phone frames the object (desktop shows them at the same moments). */
export function gateLabels(sets, play, obj = OBJ, pat = PAT) {
  return Object.fromEntries(Object.entries(sets).map(([id, st]) => {
    const sc = play.scenes.find((x) => x.id === id); if (!st.labels || !sc || !pat[id]) return [id, st];
    const oa = objAt(framesOf(sc, obj[id], pat[id]));
    return [id, { ...st, labels: (l, end) => st.labels(l, end).map((x) => (x ? { ...x, alpha: (x.alpha ?? 1) * oa(l) } : x)) }];
  }));
}
export const keyed = (play, obj = OBJ, pat = PAT) => ({ ...play, scenes: play.scenes.map((s) => {
  const keys = s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c));
  return { ...s, camera: pat[s.id] ? phoned(keys, cuts(framesOf(s, obj[s.id], pat[s.id]))) : keys, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) };
}) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
/** A camera looking down on the floor, and one looking at things that stand. */
const low = (dur) => [at(0, [-0.6, 3.1, 9.6], [-0.3, -0.9, 0]), at(dur, [-0.3, 3.2, 9.3], [-0.2, -0.9, 0])];
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const F = V.fmt;
const S = V.SIGNALS;

export const PLAY = Object.freeze(keyed({
  id: 'rf01',
  title: 'Functions and the shapes a brain uses',
  scenes: [
    {
      id: 'canals', dur: 17, title: 'One canal from every inlet',
      beats: [
        { at: 0.4, say: 'A function sends every input to exactly one output.', concept: 'function' },
        { at: 4.4, say: 'Inlets a, b, c are the domain; the troughs reached, the range.', concept: 'domain and range' },
        { at: 8.6, say: 'Two canals may share a trough. A canal may never fork.' },
        { at: 12.8, say: `Three inlets, two troughs: 2·2·2 = ${V.MAPS.total} maps, ${V.MAPS.oneToOne} one-to-one.` },
      ],
      camera: low(17),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'compose', dur: 21, title: 'Order matters',
      beats: [
        { at: 0.4, say: 'Composition: f∘g means apply g first, then f.', concept: 'composition' },
        { at: 4.4, say: `g adds one, f squares: 2 → ${V.MID.fg} → ${V.FG2}.` },
        { at: 8.4, say: `Other order: 2 → ${V.MID.gf} → ${V.GF2}; they differ at ${V.DIFFER} of 10 integers.` },
        { at: 12.4, say: 'Inverse of 2x + 1: subtract one, then halve: (y − 1)/2.', concept: 'inverse' },
        { at: 16.6, say: 'Run backwards, a shared trough cannot choose its canal: no inverse.' },
      ],
      camera: low(21),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.6)],
    },
    {
      id: 'reading', dur: 13, title: 'Reading a graph', model: 'our numbers: A = B = 1',
      beats: [
        { at: 0.4, say: `x = B I/(A + I) starts at 0 with slope B/A = ${V.SAT_SLOPE}.` },
        { at: 4.4, say: `Half the ceiling at I = A; ${V.SAT_PTS[2].v} at 9, ${V.SAT_PTS[3].v} at 99.` },
        { at: 8.6, say: 'Bounded by B: the jar fills toward its rim, never past.' },
      ],
      camera: level(13),
      shots: [{ at: 0.4, ...first }, step(4.4)],
    },
    {
      id: 'stones', dur: 17, title: 'Sand that compounds',
      beats: [
        { at: 0.4, say: 'Interest paid n times a year at rate 1/n: (1 + 1/n)ⁿ.' },
        { at: 4.4, say: `n = 1, 10, 100, 1000: ${V.E_SHOW.join(', ')}.` },
        { at: 8.6, say: `The heaps level off at e = ${V.E_LIMIT}: growth compounded continuously.`, concept: 'exponential' },
        { at: 12.8, say: 'Growing by a fixed fraction each step is exponential: x(0)qᵗ = x(0)eᵏᵗ.' },
      ],
      camera: low(17),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'halves', dur: 17, title: 'Half, and half again',
      beats: [
        { at: 0.4, say: 'Decay at rate 0.1: x(t) = x(0) e^(−0.1 t).' },
        { at: 4.4, say: 'Half remains at time T when e^(−0.1 T) = 1/2.' },
        { at: 8.4, say: `Take logs: −0.1 T = −ln 2, so T = ${V.HALF_SHOW} s.` },
        { at: 12.6, say: `x(0) cancelled: whatever is there halves every ${V.HALF_SHOW} s.` },
      ],
      camera: low(17),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'race', dur: 17, title: 'Every exponential wins', model: 'heaps drawn at the height of ln(value)',
      beats: [
        { at: 0.4, say: 'Every exponential beats every power, eventually: eᵗ against t⁵.' },
        { at: 4.4, say: `eᵗ wins exactly where t > 5 ln t; that gap dips to ${V.minus(V.DIPMIN)}.` },
        { at: 8.4, say: `Two crossings: ${V.CROSS_SHOW[0]}, then for good at ${V.CROSS_SHOW[1]}.` },
        { at: 12.6, say: 'Real heaps would collapse first: nothing real doubles forever.' },
      ],
      camera: low(17),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
    {
      id: 'logs', dur: 17, title: 'A chain that counts doublings',
      beats: [
        { at: 0.4, say: 'The logarithm undoes the exponential: ln y is the x with eˣ = y.', concept: 'logarithm' },
        { at: 4.4, say: 'Proof: put u = ln a, v = ln b; so eᵘ = a.' },
        { at: 8.4, say: 'Then eᵘ⁺ᵛ = eᵘeᵛ = ab, so ln(ab) = ln a + ln b.' },
        { at: 12.6, say: `Each doubling adds one link: ln 2 = ${V.LN2}. Ratios become distances.` },
      ],
      camera: low(17),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'powers', dur: 17, title: 'Signal per unit',
      beats: [
        { at: 0.4, say: 'Power laws f = wᵖ all pass through (0, 0) and (1, 1).', concept: 'power law' },
        { at: 4.4, say: 'Per-unit signal g = f/w: what each unit of activity sends.' },
        { at: 8.4, say: `√w: g = ${V.G_SLOW.join(', ')} at w = 0.25, 1, 4: falling.` },
        { at: 12.6, say: `w²: g = ${V.G_FAST.join(', ')}: rising. In a loop, g decides.` },
      ],
      camera: level(17),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4)],
    },
    {
      id: 'weir', dur: 21, title: 'Nothing below the crest',
      beats: [
        { at: 0.4, say: 'A threshold: below the crest Γ of the weir, nothing passes.', concept: 'threshold' },
        { at: 4.4, say: 'Rectify: [x]⁺ = max(x, 0), so the spill is [w − Γ]⁺.', concept: 'rectification' },
        { at: 8.4, say: `w = 0.4, 0.5, 0.6, 0.9 pass ${V.WEIR.map((x) => x.out).join(', ')} (Γ = 0.5).` },
        { at: 12.6, say: 'Below the crest a wobble is lost; above, it passes whole.' },
        { at: 16.8, say: 'Threshold-linear, -square, -sigmoid: zero below Γ, and never decreasing.' },
      ],
      camera: level(21),
      shots: [{ at: 0.4, ...first }, step(8.4), step(16.8)],
    },
    {
      id: 'fates', dur: 29, title: 'Four fates of one pattern', model: 'our run: A = 0.1, B = 1, RK4 dt = 0.01',
      hold: { at: 24.4, id: 'shape' },
      beats: [
        { at: 0.4, say: 'c03\'s loop: five cells, each feeds itself and inhibits the others.' },
        { at: 4.4, say: `Start ${V.X0.map((v) => F(v, 2)).join(' ')}; run the loop to t = 400.` },
        { at: 8.6, say: `Linear keeps the pattern: ${V.FATE_SHOW(S[0]).join(' ')}.` },
        { at: 12.8, say: `√w flattens all five to ${V.FATE_SHOW(S[1])[0]}; w² keeps one, ${V.FATE_SHOW(S[2])[0]}.` },
        { at: 17.0, say: `Sigmoid K = 0.2 keeps three at ${V.FATE_SHOW(S[3])[0]}; the two smallest die.` },
        { at: 21.2, say: 'Your turn: make the sigmoid store three and the power one.' },
        { at: 25.4, say: 'Unlike pools, a cell keeps its activity as it signals. Numerical: rf05.' },
      ],
      camera: level(29),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8), step(17.0)],
    },
    {
      id: 'gate', dur: 21, title: 'A gate on a float',
      beats: [
        { at: 0.4, say: 'A sigmoid: bounded and increasing, with a slow start, steep middle, ceiling.', concept: 'sigmoid' },
        { at: 4.4, say: 'Hill: f = wⁿ/(Kⁿ + wⁿ), half-point K = 0.2, exponent n = 2.', concept: 'Hill exponent' },
        { at: 8.4, say: `At w = 0.1, 0.2, 0.4 the gate stands ${V.HILL.join(', ')} open.` },
        { at: 12.6, say: `Logistic 1/(1 + e⁻ˣ) at −2, 0, 2: ${V.LOGI.join(', ')}.` },
        { at: 16.8, say: 'The Hill curve in w is the logistic in ln w.' },
      ],
      camera: level(21),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6), step(16.8)],
    },
    {
      id: 'peak', dur: 21, title: 'The summit of g',
      beats: [
        { at: 0.4, say: 'Why the S matters: its per-unit signal is g = w/(K² + w²).' },
        { at: 4.4, say: 'Quotient rule: g′ = (K² − w²)/(K² + w²)².' },
        { at: 8.4, say: 'g′ > 0 below K, < 0 above: faster, then slower than linear.' },
        { at: 12.6, say: `So g peaks at w = K: g(K) = 1/(2K) = ${V.G_PEAK}.` },
        { at: 16.8, say: `Midpoint slope n/(4K) = ${V.SLOPE}. Exact for n = 2 only.` },
      ],
      camera: level(21),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6), step(16.8)],
    },
    {
      id: 'bucket', dur: 13, title: 'Saturating is not sigmoid',
      beats: [
        { at: 0.4, say: 'A pail fills as B I/(A + I): it saturates too.' },
        { at: 4.4, say: `But g = B/(A + I) falls everywhere: ${V.BUCKET_G.join(', ')}.` },
        { at: 8.6, say: 'No slow start, so in a loop it flattens like √w.' },
      ],
      camera: level(13),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
    {
      id: 'shelf', dur: 13, title: 'Six shapes on one shelf',
      beats: [
        { at: 0.4, say: 'Line, power, exponential, logarithm, threshold, sigmoid: shapes enough for every cell.' },
        { at: 3.0, say: 'A Gaussian: a smooth bump, one summit, no edges.', concept: 'Gaussian' },
        { at: 5.6, say: 'A balanced difference of Gaussians: a bump in a trench, blind to uniform light.', concept: 'difference of Gaussians' },
        { at: 8.2, say: 'Two dives: bumps and hats; which curve may be a signal.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.0], [0.0, -0.3, 0]), at(13, [0.2, 1.1, 9.7], [0.1, -0.3, 0])],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 13, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so what a cell remembers is decided by one curve?' },
        { at: 4.4, say: 'Ground: by whether its signal per unit rises, falls, or both.' },
        { at: 8.6, say: 'Next: rf02, slopes. Prepares CMRB c02, c03, c04, c06, c12.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.0], [0.0, -0.3, 0]), at(13, [0.0, 1.1, 10.3], [0.0, -0.25, 0])],
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: functions, composition and inverses, e and the logarithm, thresholds, Hill and logistic sigmoids; on Wikipedia, Function (mathematics), E (mathematical constant), Hill equation (biochemistry) and Sluice (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Function_(mathematics)',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by js/core/cmrbf/functions.js, rf01-film.js and the cmrb cores signal.js and gauss.js; the loop\'s parameters and runs are our model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('a function', 'canal', 'water', 'canals',
    'each inlet has exactly one canal, so each input has exactly one output; two canals may share a trough', 'stone canals running water from three basins to two wooden tubs',
    'rf01.canals', 'Water can split and mix and takes time to flow, while a function is a timeless rule that never splits an input.'),
  part('composition and its inverse', 'trough', 'wood', 'compose',
    'a tub that feeds a second canal is f∘g; swapping the two systems sends the water elsewhere (9 against 5)', 'two chains of tubs, adding one then squaring, and squaring then adding one',
    'rf01.compose', 'A tub fed by two canals cannot send its water back: the picture runs backwards only where no trough is shared.'),
  part('compounding toward e', 'stepping stones', 'stone', 'stones',
    'stone n carries the heap (1 + 1/n)ⁿ; the heaps level off at e', 'four stepping stones carrying heaps of 2.0000, 2.5937, 2.7048 and 2.7169',
    'rf01.stones', 'Stones are discrete while e needs the continuous limit; a real heap is grains, not a number.'),
  part('exponential decay', 'sand', 'sand', 'halves',
    'each stone, one half-life later, holds half the sand of the one before', 'heaps of sand halving from stone to stone',
    'rf01.halves', 'Real sand comes in grains and stops at one grain, while an exponential halves forever without reaching zero.'),
  part('the logarithm', 'measuring chain', 'brass', 'logs',
    'one more link of chain for every doubling of the heap: ln 2 = 0.6931 added each time', 'a brass measuring chain laid beside heaps of 1, 2, 4, 8 and 16',
    'rf01.logs', 'A chain counts whole doublings in steps, while ln y is defined for every positive y, fractions of a link included.'),
  part('the threshold', 'weir', 'stone', 'weir',
    'the crest of the weir is Γ; what spills over is [w − Γ]⁺', 'a stone overflow cistern whose water spills only above its crest',
    'rf01.weir', 'Spilled water leaves the cistern, while a cell\'s signal does not lower the activity that sends it.'),
  part('the four fates', 'ledge', 'wood', 'fates',
    'each ledge holds five jars, one loop with one signal shape; the levels are the stored activities at t = 400', 'four wooden ledges of glass jars filling and draining as the loop runs',
    'rf01.fates', 'A jar loses what it spills; the runs are numerical (RK4, dt = 0.01), checked at rf05.'),
  part('the sigmoid', 'sluice gate', 'iron', 'gate',
    'the gate stands f(w) = w²/(0.2² + w²) open as the water w rises: slowly, then fast, then against its stop', 'an iron sluice gate lifted by a chain from a brass float in a glass tank',
    'rf01.gate', 'A real linkage has friction and its curve is forced by the mechanism; a model chooses its curve.'),
  part('the summit of g', 'sand dune', 'sand', 'peak',
    'the dune\'s height over w is g = w/(K² + w²); its summit stands at w = K with height 2.500', 'a ridge of sand with a brass marble resting on its summit',
    'rf01.peak', 'Real sand settles at its angle of repose, so a dune is only roughly this curve.'),
]);
