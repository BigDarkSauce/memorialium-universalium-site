/**
 * Film c12, deep dive 5: "Reference frames, Johansson's dots and probabilistic decisions" (plan: coverage/s4.json c12d5,
 * clusters ch08.S, T, U). It branches from the scene "tuning-forks".
 *   object-reference  a ring of glass bins: gold sand poured on the part's direction, scooped off at the frame's; the peak
 *                     shifts (directional peak shift), but only part way to the vector answer
 *   johanssons-dots   two embers on two layers of glass: common and relative motion; Duncker's rolling wheel
 *   motion-action-1..4  a ribbon of sand arrows feeding a ring of mercury wells behind an iron gate (MODE), our accumulator
 *                     at five coherences, why a line circuit decides about dots, and why Bayes' rule alone explains nothing
 * Every number is computed (js/core/cmrb/motion.js, signal.js) and rounded half up; the peak-shift widths, MODE inputs,
 * accumulator constants and the priors are ours; the task facts are stated by the book.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { floor, FY, lab, win, every, grid, clamp01, mix, hash, arrow, arrows, gauge, curve, ownSet as set, slateUp as slate, rod, easel, FT, cam, phonedAt } from './c12-kit.js';
import { balance } from '../../../../core/cinema/props.js';

const { f1, f2, f3, vec } = V;
const M = V.M;
const at = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
const MODEL = { up: 0.86 };
const SH = V.SHIFTS; const J = V.JOHANSSON; const DK = V.DUNCKER; const RT = V.RT; const B = V.BAYES;
const pct = (c) => `${f1(100 * c)}%`;

// Phone frames [arrives at, look, span]: the ribbon board, the slate, the ring of wells, the gate and eye, the balance.
// (labels of parts out of frame are pinned at the edge by the stage, so frames keep the labelled parts in, or keep them clear)
const ALL_F = [-1.6, 0.2, 0.1]; const SLATE_F = [-2.4, 2.45, -0.8]; const WELL_F = [1.5, -0.6, 0]; const GATE_F = [2.2, 0.0, 0];
const ACT_PHONE = {
  1: [[0, ALL_F, 7.0], [9.6, SLATE_F, 4.4], [13.0, WELL_F, 4.2], [19.0, SLATE_F, 4.4], [21.4, WELL_F, 4.2], [23.2, SLATE_F, 4.4], [25.6, GATE_F, 5.6]],
  2: [[0, ALL_F, 7.0], [4.6, WELL_F, 4.2], [9.6, SLATE_F, 4.4], [17.2, WELL_F, 4.2]],
  3: [[0, ALL_F, 7.0], [9.6, SLATE_F, 4.4], [13.0, WELL_F, 4.2], [17.2, GATE_F, 5.6], [21.4, ALL_F, 7.0]],
  4: [[0, SLATE_F, 4.4], [17.2, ALL_F, 7.0]],
};
/** One step of the MODE scene (the set is shared). */
const actScene = (k, title, beats, model) => ({
  id: `motion-action-${k}`, dur: k === 3 ? 28 : 30, title, beats,
  camera: phonedAt([cam(0, [0.0, 1.2, 10.2], [0.0, 0.1, 0], 10), cam(k === 3 ? 28 : 30, [0.4, 1.3, 10.4], [0.2, 0.1, 0], 10)], ACT_PHONE[k]),
  shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.3 }],
  model: { text: model, ...MODEL },
});

export const PLAY = Object.freeze({
  id: 'c12d5',
  title: 'Reference frames, Johansson\'s dots and probabilistic decisions',
  scenes: [
    {
      id: 'object-reference', dur: 32, title: 'Gold sand on a ring of bins',
      beats: [
        { at: 0.4, say: 'A car moves right; a hand inside it waves up and down.' },
        { at: 4.6, say: 'On the retina the hand moves (5, Aω cos ωt); the car, (5, 0).' },
        { at: 8.8, say: 'Subtract the frame: (0, Aω cos ωt), the hand in its car.' },
        { at: 13.0, say: 'In the brain: excite the part\'s direction, inhibit the frame\'s.' },
        { at: 17.2, say: `Part at 180°, frame at 225°: the peak shifts to ${f1(SH[0].peak)}°.` },
        { at: 21.4, say: `Equal, wider bells: ${f1(SH[1].peak)}°. Wider excitation: ${f1(SH[2].peak)}°.` },
        { at: 25.6, say: 'The exact vector answer is 135°: subtraction alone shifts only part way.' },
        { at: 29.0, say: 'Recurrent shunting competition sharpens the shifted peak.' },
      ],
      camera: phonedAt([cam(0, [0.0, 3.4, 8.6], [0.2, -0.9, 0], 9.5), cam(26, [0.6, 3.2, 8.8], [0.3, -0.9, 0], 9.5), cam(32, [0.4, 1.8, 9.2], [0.2, -0.1, 0], 9)],
        [[0, [-3.6, -1.1, 0], 3.4], [10.6, [3.2, 2.2, -0.9], 3.6], [13.4, [0.4, -0.9, -0.2], 5.6], [19.0, [3.2, 2.15, -0.9], 4.1], [21.4, [0.4, -0.9, -0.2], 5.6], [26.8, [3.2, 2.15, -0.9], 4.1], [29.0, [0.4, -0.9, -0.2], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our bells: σ = 30, 45, 60 / 40; B = 0.6 or 1', ...MODEL },
    },
    {
      id: 'johanssons-dots', dur: 34, title: 'Two embers on two layers of glass',
      beats: [
        { at: 0.4, say: 'Johansson: one dot moves up and down, another left and right.' },
        { at: 4.6, say: 'We see them approach and recede along a diagonal that slides as a whole.' },
        { at: 8.8, say: 'Split each motion: a common part along 45°, a relative part across it.' },
        { at: 13.0, say: `(−1, 0) = ${vec(J.common, 1)} at ${f0(J.commonDeg)}° + ${vec(J.relative, 1)} at ${f0(J.relativeDeg)}°.` },
        { at: 17.2, say: 'The common part rides a big scale; the rest stays at a small one.' },
        { at: 21.4, say: 'Duncker: a light on a rolling wheel\'s rim traces cycloids.' },
        { at: 25.6, say: 'Add a light at the hub: the rim light now circles it, clockwise.' },
        { at: 29.8, say: `A quarter turn: rim ${vec(DK.rimVel, 0)}, hub ${vec(DK.hubVel, 0)}, relative ${vec(DK.relVel, 0)}.` },
      ],
      camera: phonedAt([cam(0, [0.0, 1.0, 9.6], [0.0, 0.1, 0]), cam(20, [1.4, 1.6, 9.2], [0.0, 0.1, 0]), cam(34, [0.0, 1.2, 9.8], [0.6, 0.1, 0])],
        [[0, [-1.4, 0.4, 0.3], 3.6], [21.8, [2.75, -0.7, 0.25], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our dots: amplitude 1, unit speeds; wheel radius 1', ...MODEL, right: 0.1, up: 0.7 },
    },
    actScene(1, 'A ring of mercury wells', [
      { at: 0.4, say: 'How does MODE turn seen motion into an eye movement?' },
      { at: 4.6, say: '3D FORMOTION captures the motion; MST hands its directions to LIP.' },
      { at: 8.8, say: 'LIP is a recurrent on-centre off-surround field of direction cells.' },
      { at: 13.0, say: 'Shunting keeps every activity between 0 and B.' },
      { at: 17.2, say: 'A faster-than-linear signal leaves one winner, stored after the dots vanish.' },
      { at: 21.4, say: `Our run at 51.2%: stored at ${f2(V.MODE_STORED[0][0])}, the rest near ${f2(V.MODE_STORED[0][1])}.` },
      { at: 25.6, say: 'The basal ganglia open their gate: the stored winner commands the saccade.' },
    ], 'our LIP: 8 cells, A = 0.1, B = 1, sigmoid K = 0.3'),
    actScene(2, 'Three coherences', [
      { at: 0.4, say: 'Random dots: a fraction, the coherence, steps together; the rest jumps anywhere.' },
      { at: 4.6, say: 'More coherence: more accuracy, faster reactions, steeper ramps in LIP.' },
      { at: 8.8, say: `Our accumulator: ${pct(0.512)} → ${f3(RT[0])} s; ${pct(0.256)} → ${f3(RT[1])}; ${pct(0.128)} → ${f3(RT[2])}.` },
      { at: 13.0, say: `${pct(0.064)} → ${f3(RT[3])} s; at ${pct(0.032)} it never reaches threshold.` },
      { at: 17.2, say: `MODE at 2 s: winner ${V.MODE_END.slice(0, 3).map((x) => f2(x[0])).join(', ')} for 51.2, 12.8, 3.2%.` },
      { at: 21.4, say: 'Monkeys waited 800 or 1200 ms at least; fixed views lasted 1 s.' },
      { at: 25.6, say: 'Accuracy, time and ramps emerge; nothing was fitted to make them.' },
    ], 'our accumulator: a = 1/s, k = 10, threshold 0.5'),
    actScene(3, 'Dots without an aperture', [
      { at: 0.4, say: 'Each dot alone has no aperture problem: why use this circuit?' },
      { at: 4.6, say: 'Short-range filters pool many dots: local direction becomes ambiguous evidence.' },
      { at: 8.8, say: 'Capture and competition resolve it, just as for a long line.' },
      { at: 13.0, say: `At zero coherence the wells stay level, ${f2(V.MODE_STORED[3][0])} each: no winner.` },
      { at: 17.2, say: 'With no winner the gate stays shut: no saccade.' },
      { at: 21.4, say: 'One circuit, from apertures to choices.' },
    ], 'our LIP at zero coherence: equal inputs 0.05'),
    actScene(4, 'A balance that explains nothing', [
      { at: 0.4, say: 'Bayes: write p(I, S) two ways, then divide by p(I).' },
      { at: 4.6, say: 'p(S | I) = p(I | S) p(S) / p(I).' },
      { at: 8.8, say: `Priors 0.7 and 0.3, likelihoods 0.4 and 0.6: evidence ${f2(B.evidence)}.` },
      { at: 13.0, say: `Posteriors ${f3(B.posterior[0])} and ${f3(B.posterior[1])}: arithmetic, true of anything.` },
      { at: 17.2, say: 'A truism names no circuit that computes it, nor how.' },
      { at: 21.4, say: 'Priors and likelihoods must come from somewhere: learning, attention, resonance.' },
      { at: 25.6, say: 'MODE computes its choice; a Bayesian reading is an interpretation.' },
    ], 'our priors and likelihoods'),
  ],
});
function f0(x) { return V.f0(x); }

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8 (MODE, Grossberg and Pilly 2008); on Wikipedia, Biological motion, Two-alternative forced choice and Bayes\' theorem (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Biological_motion',
  note: 'Our own drawings of Johansson\'s and Duncker\'s displays. Peak-shift widths, the LIP run, the accumulator and the priors are our toy values; the task facts are quoted as the book states them.',
});

export const ANCHORS = Object.freeze({
  domain: 'Ring, gate and balance',
  anchors: Object.freeze([
    Object.freeze({ noun: 'gold', shares: 'heaps up where it is poured' }),
    Object.freeze({ noun: 'gate', shares: 'opens only for the tallest claim' }),
    Object.freeze({ noun: 'balance', shares: 'weighs two pans and reports a ratio' }),
  ]),
});

export const CAST = Object.freeze([
  part('directional peak shift', 'gold', 'gold', 'object-reference',
    'f(θ) = A G(θ − θ_part; σ_e) − B G(θ − θ_frame; σ_i): the peak moves away from the frame, toward but not to the vector answer', 'gold sand poured on the part\'s direction and scooped off at the frame\'s, the tallest bin sliding away from the scoop',
    'c12d5.shift', 'A dashed arrow at 135° stays visible: linear subtraction shifts only part way; recurrent competition finishes it.'),
  part('common and relative motion', 'ember', 'ember', 'johanssons-dots',
    'each dot\'s velocity = its projection on the shared diagonal + the remainder across it', 'two embers joined by a smoke thread on an upper glass layer, each keeping only its own glow below',
    'c12d5.johansson', 'The two layers nearly coincide in depth: only a hairline gap marks the predicted small depth difference.'),
  part('the stored choice', 'mercury', 'mercury', 'motion-action-1',
    'dx_i/dt = −Ax_i + (B − x_i)(f(x_i) + I_i) − x_i Σ_k≠i (f(x_k) + I_k): bounded in [0, B], one winner stored', 'a ring of mercury wells sharing their metal, the tallest freezing into a pillar',
    'c12d5.mode', 'The real network bounds its total rather than conserving it: the wells\' total drifts below the brim.'),
  part('the gate of action', 'gate', 'iron', 'motion-action-2',
    'reaction time t* = −(1/a) ln(1 − aθ/(kc)), finite only when kc > aθ, shorter at higher coherence', 'an iron gate that lifts when the tallest well passes its mark',
    'c12d5.accumulator', 'The basal ganglia disinhibit a target; no gate is pushed open by mercury.'),
  part('Bayes as a truism', 'balance', 'brass', 'motion-action-4',
    'p(S | I) = p(I | S) p(S) / p(I), from p(I, S) written two ways', 'a brass balance whose beam tips by the posterior, whatever is placed in its pans',
    'c12d5.bayes', 'A balance computes nothing about where its weights came from: priors and likelihoods need a mechanism.'),
]);

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Velocity by a central difference of a position function. */
const velOf = (pos, t, h = 1e-6) => { const a = pos(t - h); const b = pos(t + h); return [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h)]; };
/** A population of 4000 counted by state and by evidence [ours]: posterior = the share of the evidence-bearing that are in each state. */
function countedPosterior(pr, lk) {
  const N = 4000; const inState = pr.map((p) => p * N); const withEvidence = inState.map((n, i) => n * lk[i]);
  if ([...inState, ...withEvidence].some((n) => Math.abs(n - Math.round(n)) > 1e-6)) return null;
  const counts = withEvidence.map(Math.round); const tot = counts.reduce((a, b) => a + b, 0);
  return { posterior: counts.map((c) => c / tot), evidence: tot / N };
}
/** Bayes' posterior against the counted one: '' when they agree. */
function bayesFault(pr, lk, rule = (p, l) => M.bayes(p, l)) {
  const r = rule(pr, lk); const c = countedPosterior(pr, lk); if (!c) return 'counts are not whole';
  if (!near(r.posterior[0] + r.posterior[1], 1)) return 'posteriors do not sum to 1';
  if (r.posterior.some((p, i) => !near(p, c.posterior[i], 1e-12))) return `posterior ${r.posterior} against the count ${c.posterior}`;
  return near(r.evidence, c.evidence, 1e-12) ? '' : 'evidence';
}
export const PROOFS = Object.freeze({
  'c12d5.shift': P('Scooping at the frame pushes the tallest bin away from it, part way: with the part at 180° and the frame at 225°, the peak stays at 180° with no inhibition, moves strictly below 180° for every B > 0, never passes the vector answer 135°, and moves further as B grows.',
    () => every(grid([20, 30, 45, 60], [20, 30, 45], [0, 0.3, 0.6, 1]), ([sE, sI, Bi]) => {
      const r = M.directionalPeakShift({ thetaP: 180, thetaC: 225, A: 1, sigmaE: sE, B: Bi, sigmaI: sI });
      if (Bi === 0 && !near(r.peak, 180, 1e-4)) return 'shifted with no scoop';
      if (Bi > 0 && !(r.peak < 180 - 1e-6)) return 'did not shift away';
      if (r.peak < 135 - 1e-6) return 'passed the vector answer';
      if (Bi > 0) { const more = M.directionalPeakShift({ thetaP: 180, thetaC: 225, A: 1, sigmaE: sE, B: Bi + 0.2, sigmaI: sI }); if (more.peak > r.peak + 1e-6) return 'a deeper scoop shifted less'; }
      return true;
    })),
  'c12d5.johansson': P('Common plus relative is the whole: the two dots\' velocities, measured by central differences of their computed paths at three moments, have their mean on the 45° diagonal, and splitting either dot\'s velocity gives exactly that mean as the common part, a relative part perpendicular to the diagonal, and the two relative parts cancel; for seven other velocities the split equals the projection onto the unit diagonal plus the rest; and Duncker\'s rim measured from the hub (rim − hub positions) stays on the unit circle, matching the printed relative path, and turns clockwise by the differenced velocity. Negative control: the rim measured from a fixed point (the hub\'s start) leaves the unit circle, which the same check rejects.',
    () => control(every(grid([[-1, 0], [0, 1], [1, 0], [0, -1], [0.6, -0.2], [-0.3, 0.9], [2, 1]], [0, 0.7, 1.9]), ([v, t]) => {
      const J = (u) => M.johansson(u, { a: 1, omega: 1 }); const d1 = velOf((u) => J(u).dots[0], t); const d2 = velOf((u) => J(u).dots[1], t);
      const mean = [(d1[0] + d2[0]) / 2, (d1[1] + d2[1]) / 2]; if (!near(mean[0], mean[1], 1e-8)) return 'the common motion is off the diagonal';
      const s1 = J(t).splitVelocity(d1); const s2 = J(t).splitVelocity(d2);
      if (!near(s1.common[0], mean[0], 1e-8) || !near(s2.common[1], mean[1], 1e-8)) return 'the common part is not the shared motion';
      if (!near(s1.relative[0] + s2.relative[0], 0, 1e-8) || !near(s1.relative[1] + s1.relative[0], 0, 1e-8)) return 'relative parts do not cancel across the diagonal';
      const s = J(t).splitVelocity(v); const u = Math.SQRT1_2; const proj = (v[0] * u + v[1] * u) * u;
      if (!near(s.common[0], proj) || !near(s.common[1], proj) || !near(s.relative[0], v[0] - proj) || !near(s.relative[1], v[1] - proj)) return 'not the projection plus the rest';
      const dk = (w) => { const q = M.duncker(w); return [q.rim[0] - q.hub[0], q.rim[1] - q.hub[1]]; }; const rel = dk(t); const rv = velOf(dk, t);
      if (!near(Math.hypot(...rel), 1, 1e-12) || !near(rel[0], M.duncker(t).relative[0], 1e-12) || !near(rel[1], M.duncker(t).relative[1], 1e-12)) return 'rim left the circle';
      return rel[0] * rv[1] - rel[1] * rv[0] < 0 ? true : 'not clockwise';
    }), () => { const q = M.duncker(1.9); return !near(Math.hypot(q.rim[0] - 0, q.rim[1] - 1), 1, 1e-12); }, 'the rim from a fixed point'),
  ),
  'c12d5.mode': P('The wells share and store: in our LIP field every activity stays within [0, B] throughout the run; for every positive coherence the coherent direction wins and is still the winner after the input stops; at zero coherence all wells stay equal.',
    () => every(grid([0, 0.016, 0.032, 0.064, 0.128, 0.256, 0.512], [0.1, 0.2], [0.3, 0.2], [2]), ([c, A, K, until]) => {
      const I = Array.from({ length: 8 }, (_, i) => 0.05 + (i === 0 ? c : 0));
      const r = M.modeRun({ I, A, B: 1, f: V.Sg.sigmoid(K), dt: 0.01, T: 6, inputUntil: until });
      if (r.min < -1e-9 || r.max > 1 + 1e-9) return 'left [0, B]';
      if (c > 0 && !(r.winner === 0 && r.x[0] > Math.max(...r.x.slice(1)) + 1e-6)) return 'the coherent direction did not stay the winner';
      if (c === 0 && Math.max(...r.x) - Math.min(...r.x) > 1e-9) return 'a winner from nothing';
      return true;
    })),
  'c12d5.accumulator': P('The gate lifts sooner for stronger motion: the threshold time −(1/a) ln(1 − aθ/(kc)) is finite exactly when kc > aθ, falls as the coherence rises, and matches a direct integration of dx/dt = −ax + kc to within 1 ms.',
    () => every(grid([0.032, 0.05, 0.064, 0.1, 0.128, 0.2, 0.256, 0.512], [1, 2], [0.4, 0.5]), ([c, a, theta]) => {
      const k = 10; const t = M.accumulatorTime({ a, k, theta, c });
      if (Number.isFinite(t) !== (k * c > a * theta)) return 'finiteness';
      if (Number.isFinite(t)) {
        let x = 0; let s = 0; const dt = 1e-4; while (x < theta && s < 10) { x += dt * (-a * x + k * c); s += dt; }
        if (Math.abs(s - t) > 1e-3) return `integration ${s} against ${t}`;
        if (!(M.accumulatorTime({ a, k, theta, c: c * 1.5 }) < t)) return 'stronger motion was slower';
      }
      return true;
    })),
  'c12d5.bayes': P('The balance is arithmetic, and counting agrees: for every prior and likelihood pair, a population of 4000 sorted by state (prior × 4000) and then by evidence (likelihood × each state\'s count, all whole numbers) gives, as the share of the evidence-bearing in each state, exactly bayes\' posteriors (to 1e-12), which sum to 1, and its evidence share is bayes\' evidence. Negative control: likelihoods normalized without the prior disagree with the count when the prior is uneven, which the same check rejects.',
    () => control(every(grid([[0.7, 0.3], [0.5, 0.5], [0.9, 0.1], [0.2, 0.8], [0.35, 0.65]], [[0.4, 0.6], [0.1, 0.9], [0.5, 0.5], [0.8, 0.3]]), ([pr, lk]) => bayesFault(pr, lk) || true),
      () => bayesFault([0.7, 0.3], [0.4, 0.6], (p, l) => { const s = l[0] + l[1]; return { posterior: [l[0] / s, l[1] / s], evidence: s / 2 }; }) !== '', 'a posterior without the prior'),
  ),
});

// =============================================== object reference ========================================================
const RING = [0.4, FY + 0.05, -0.2]; const RR = 2.1; const NB = 16;
const binDeg = (i) => (i * 360) / NB;
const toXZ = (d, r) => [RING[0] + r * Math.cos((d * Math.PI) / 180), RING[2] - r * Math.sin((d * Math.PI) / 180)];
const shiftAt = (l) => (l < 13.0 ? null : l < 21.4 ? SH[0] : l < 25.6 ? SH[1] : SH[1]);
const refSet = set('or', (l) => {
  const s = shiftAt(l); const scoop = s ? clamp01((l - 13.4) / 1.5) : 0;
  const f = (d) => (s ? Math.max(0, M.directionalPeakShift({ thetaP: 180, thetaC: 225, A: s.A, sigmaE: s.sigmaE, B: s.B * scoop, sigmaI: s.sigmaI }).f(d)) : Math.exp(-0.5 * (((d - 180 + 540) % 360 - 180) / 30) ** 2));
  const peak = s ? M.directionalPeakShift({ thetaP: 180, thetaC: 225, A: s.A, sigmaE: s.sigmaE, B: s.B * scoop, sigmaI: s.sigmaI }).peak : 180;
  const pk = toXZ(peak, RR + 0.6); const ex = toXZ(135, RR + 0.6); const sc = toXZ(225, RR + 0.2);
  const carX = -3.6 + 0.2 * ((l * 0.5) % 2); const roof = FT + 0.6; const hand = [carX, roof + 0.45 + 0.25 * Math.sin(l * 3), 0];
  return [
    floor('or-floor', { size: [12, 0.06, 5] }),
    ...Array.from({ length: NB }, (_, i) => { const [x, z] = toXZ(binDeg(i), RR); const h = Math.max(0.03, f(binDeg(i)) * 1.4); return [
      { id: `or-bin${i}-glass`, kind: 'slab', material: 'glass', channel: 1, pos: [x, RING[1] + 0.75, z], size: [0.3, 1.5, 0.3], g: 40, k: 0.3 },
      { id: `or-bin${i}-sand`, kind: 'bar', material: 'gold', channel: 2, a: [x, RING[1] + 0.02, z], b: [x, RING[1] + h, z], thick: 0.12, g: 30 },
    ]; }).flat(),
    { id: 'or-scoop', kind: 'bowl', material: 'brass', channel: 2, pos: [sc[0], RING[1] + 2.0 - 0.36 * scoop, sc[1]], radius: 0.35, depth: 0.15, g: 60, from: 1 },
    // the pointer turns on a brass post at the ring's centre
    ...rod('or-post', [RING[0], RING[1] + 1.6, RING[2]], { mat: 'brass', thick: 0.035, from: 1 }),
    { id: 'or-arrow', kind: 'bar', material: 'gold', channel: 3, a: [RING[0], RING[1] + 1.6, RING[2]], b: [pk[0], RING[1] + 1.6, pk[1]], thick: 0.04, g: 40, from: 1 },
    { id: 'or-exact', kind: 'bar', material: 'chalk', channel: 3, a: [RING[0], RING[1] + 1.55, RING[2]], b: [ex[0], RING[1] + 1.55, ex[1]], thick: 0.015, g: 30, from: 2 },
    // the car and the waving hand
    { id: 'or-car-body', kind: 'slab', material: 'iron', channel: 1, tint: '#4a4f5a', pos: [carX, roof - 0.2, 0], size: [1.0, 0.4, 0.4], g: 60, to: 1 },
    ...[-0.32, 0.32].map((dx, i) => ({ id: `or-car-wheel${i}`, kind: 'disc', material: 'iron', channel: 1, tint: '#222228', pos: [carX + dx, FT + 0.12, 0.23], radius: 0.12, thick: 0.05, g: 20, to: 1 })),
    { id: 'or-hand-arm', kind: 'bar', material: 'wood', channel: 1, a: [carX, roof, 0], b: hand, thick: 0.03, g: 12, to: 1 },
    { id: 'or-hand-palm', kind: 'spheres', material: 'gold', channel: 2, radius: 0.1, points: [hand], g: 16, to: 1 },
    ...slate('or-slate', [3.2, 2.2, -1.2], [
      { text: 'retina − frame = (0, Aω cos ωt)', from: 0 },
      { text: 'f = A G(θ − 180) − B G(θ − 225)', from: 1 },
      { text: `peaks: ${SH.map((x) => f1(x.peak)).join(', ')}°;  vector: 135°`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const s = shiftAt(l); const scoop = s ? clamp01((l - 13.4) / 1.5) : 0;
  const peak = s ? M.directionalPeakShift({ thetaP: 180, thetaC: 225, A: s.A, sigmaE: s.sigmaE, B: s.B * scoop, sigmaI: s.sigmaI }).peak : 180;
  return [
    lab('pk', `tallest bin: ${f1(peak)}°`, [RING[0], RING[1] + 2.25, RING[2]], { tone: 'gold', size: 'sm', alpha: end(13.4) }),
    lab('fr', 'frame 225°: the scoop', [toXZ(225, RR + 0.2)[0], RING[1] + 2.4, toXZ(225, RR + 0.2)[1]], { tone: 'light', size: 'xs', alpha: end(13.8) }),
    lab('ex', 'exact vector answer: 135°', [toXZ(135, RR + 0.9)[0], RING[1] + 1.8, toXZ(135, RR + 0.9)[1]], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
  ];
});

// =============================================== Johansson's dots ========================================================
const UPL = [-1.4, 0.9, 0.3]; const LOL = [-1.4, -0.7, -0.3]; const WH = { x0: 1.4, y: -1.2, r: 0.5 };
const jdSet = set('jd', (l) => {
  const t = l * 1.6; const s = Math.sin(t); const d1 = [0, s * 0.8]; const d2 = [s * 0.8, 0]; const c = [s * 0.4, s * 0.4];
  const wt = Math.max(0, l - 21.4) * 1.2; const dk = M.duncker(wt % (2 * Math.PI)); const ox = WH.x0 + ((dk.hub[0] * WH.r) % 2.6);
  const hubOn = l >= 25.6;
  return [
    floor('jd-floor', { size: [12, 0.06, 5] }),
    { id: 'jd-up', kind: 'slab', material: 'glass', channel: 1, pos: UPL, size: [2.8, 2.0, 0.04], g: 120, k: 0.3 },
    ...easel('jd-up-ez', { x: [UPL[0] - 1.4, UPL[0] + 1.4], y: [UPL[1] - 1.0, UPL[1] + 1.0], z: UPL[2], d: 0.04, floorY: FT }),
    { id: 'jd-lo', kind: 'slab', material: 'glass', channel: 1, pos: LOL, size: [2.0, 1.4, 0.04], g: 100, k: 0.3, from: 1 },
    ...easel('jd-lo-ez', { x: [LOL[0] - 1.0, LOL[0] + 1.0], y: [LOL[1] - 0.7, LOL[1] + 0.7], z: LOL[2], d: 0.04, floorY: FT, from: 1 }),
    { id: 'jd-e1', kind: 'cloud', material: 'ember', body: false, g: 260, k: 1.3, points: (j) => [UPL[0] - 0.5 + (hash(j, 3) - 0.5) * 0.12, UPL[1] + (hash(j, 5) - 0.5) * 1.6, UPL[2] + 0.04] },
    { id: 'jd-e2', kind: 'cloud', material: 'ember', body: false, g: 260, k: 1.3, points: (j) => [UPL[0] + (hash(j, 3) - 0.5) * 1.6, UPL[1] - 0.5 + (hash(j, 5) - 0.5) * 0.12, UPL[2] + 0.04] },
    { id: 'jd-d', kind: 'spheres', material: 'gold', channel: 2, tint: '#ff9a4a', radius: 0.09, points: [[UPL[0] - 0.5 + d1[0], UPL[1] + d1[1], UPL[2] + 0.08], [UPL[0] + d2[0], UPL[1] - 0.5 + d2[1], UPL[2] + 0.08]], g: 30 },
    { id: 'jd-thread', kind: 'tubes', material: 'thread', channel: 2, paths: [[[UPL[0] - 0.5 + d1[0], UPL[1] + d1[1], UPL[2] + 0.06], [UPL[0] + d2[0], UPL[1] - 0.5 + d2[1], UPL[2] + 0.06]]], thick: 0.012, g: 40 },
    // the lower layer: each dot relative to the common motion, along the other diagonal
    { id: 'jd-rel', kind: 'spheres', material: 'gold', channel: 2, tint: '#ffcf6a', radius: 0.07, points: [[LOL[0] - 0.25 + d1[0] - c[0], LOL[1] + 0.25 + d1[1] - c[1], LOL[2] + 0.06], [LOL[0] + 0.25 + d2[0] - c[0], LOL[1] - 0.25 + d2[1] - c[1], LOL[2] + 0.06]], g: 20, from: 1 },
    // Duncker's wheel: the rim's cycloid, the hub light when it is added
    curve('jd-cyc', (u) => 1 - Math.cos(u), { x0: 0, x1: 4 * Math.PI, n: 80, map: (u, y) => [WH.x0 + (u - Math.sin(u)) * WH.r * 0.4, WH.y + y * WH.r * 0.4 * 2, 0.2], material: 'chalk', thick: 0.01, from: 2 }),
    // the wheel rolls on a stone bench: rim, four spokes turning with it, an iron hub
    { id: 'jd-bench-top', kind: 'slab', material: 'stone', channel: 1, tint: '#4a443d', pos: [2.75, (WH.y + FT) / 2, 0.25], size: [3.7, WH.y - FT, 0.7], g: 120, k: 0.4 },
    { id: 'jd-wheel-rim', kind: 'tubes', material: 'brass', channel: 1, paths: [Array.from({ length: 33 }, (_, k) => [ox + WH.r * Math.cos((k / 32) * 2 * Math.PI), WH.y + WH.r + WH.r * Math.sin((k / 32) * 2 * Math.PI), 0.25])], thick: 0.025, g: 60, from: 2 },
    ...[0, 1].map((k) => { const a = Math.atan2(dk.rim[1] - dk.hub[1], dk.rim[0] - dk.hub[0]) + (k * Math.PI) / 2; const u = [WH.r * Math.cos(a), WH.r * Math.sin(a)];
      return { id: `jd-wheel-spoke${k}`, kind: 'bar', material: 'brass', channel: 1, a: [ox - u[0], WH.y + WH.r - u[1], 0.22], b: [ox + u[0], WH.y + WH.r + u[1], 0.22], thick: 0.015, g: 16, from: 2 }; }),
    { id: 'jd-wheel-hub', kind: 'disc', material: 'iron', channel: 1, pos: [ox, WH.y + WH.r, 0.22], radius: 0.06, thick: 0.05, g: 12, from: 2 },
    { id: 'jd-rim', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd27a', radius: 0.07, points: [[ox + (dk.rim[0] - dk.hub[0]) * WH.r, WH.y + dk.rim[1] * WH.r, 0.25]], g: 16, from: 2 },
    { id: 'jd-hub', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd27a', radius: 0.07, points: [[ox, WH.y + WH.r, 0.25]], g: 16, from: 2, alpha: hubOn ? 1 : 0.02 },
    ...slate('jd-slate', [2.4, 1.8, -0.8], [
      { text: 'dots (0, a sin ωt), (a sin ωt, 0)', from: 0 },
      { text: `common ${vec(J.common, 1)} · relative ${vec(J.relative, 1)}`, from: 1 },
      { text: 'rim − hub = (−sin t, −cos t)', from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('up', 'upper layer: the common motion (big scale)', [UPL[0], UPL[1] + 1.2, UPL[2]], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 21.0, 21.6) }),
  lab('lo', 'lower layer: what remains, relative', [LOL[0], LOL[1] - 0.9, LOL[2]], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 21.0, 21.6) }),
  lab('wh', l >= 25.6 ? 'with the hub light: a circle' : 'rim light alone: a cycloid', [2.75, 0.05, 0.4], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('brk', 'the layers almost coincide: a hairline depth difference is predicted', [-1.4, -1.75, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
]);

// =============================================== motion and action (four steps share one set) ===========================
const WELL = [0.6, -1.0, 0]; const WR = 0.95; const GATE = [3.1, 0.2, 0]; const EYE = [4.2, 0.2, 0];
const cohOf = (step, l) => (step === 3 ? 0 : step === 2 ? [0.512, 0.128, 0.032][Math.min(2, Math.floor(Math.max(0, l - 4.6) / 8.6))] : 0.512);
const tmOf = (l) => V.MODE.T * clamp01((l - 4.6) / 20);
const actSet = (step) => set(`ma${step}`, (l) => {
  const c = cohOf(step, l); const tm = step === 4 ? V.MODE.T : (step === 2 ? 2.0 * clamp01(((l - 4.6) % 8.6) / 7) : tmOf(l)); const x = V.modeAt(c, tm);
  const open = Math.max(...x) > 0.5 && Math.max(...x) - Math.min(...x) > 0.2;
  const nCoh = Math.round(16 * c * 1.5);
  const tilt = step === 4 ? (B.posterior[0] - B.posterior[1]) * 0.6 : 0;
  return [
    floor(`ma${step}-floor`, { size: [12, 0.06, 5] }),
    // the ribbon of sand arrows: coherent ones point right, the rest anywhere
    { id: `ma${step}-rib`, kind: 'band', material: 'chalk', channel: 1, tint: '#e9e1cf', path: [[-4.4, 0.9, 0], [-1.6, 0.9, 0]], width: 1.0, g: 120 },
    ...easel(`ma${step}-rib-ez`, { x: [-4.4, -1.6], y: [0.4, 1.4], z: 0, d: 0.02, floorY: FT }),
    ...arrows(`ma${step}-co`, Array.from({ length: Math.min(16, nCoh) }, (_, i) => ({ p: [-4.2 + (i % 8) * 0.34, 0.75 + Math.floor(i / 8) * 0.3, 0.05], deg: 0, len: 0.22 })), { mat: 'brass', g: 40 }),
    ...arrows(`ma${step}-rn`, Array.from({ length: 16 - Math.min(16, nCoh) }, (_, i) => ({ p: [-4.1 + (i % 8) * 0.34, 1.05 - Math.floor(i / 8) * 0.3, 0.05], deg: (i * 137 + Math.floor(l * 3) * 61) % 360, len: 0.2 })), { mat: 'chalk', tint: '#9a9080', g: 40 }),
    // the ring of mercury wells: each a column of beads as tall as its activity
    ...x.map((v, i) => { const a = (i / 8) * Math.PI * 2; const cx = WELL[0] + WR * Math.cos(a); const cz = WELL[2] + WR * Math.sin(a) * 0.6; const n = Math.max(1, Math.round(v * 12));
      return { id: `ma${step}-w${i}`, kind: 'spheres', material: 'mercury', channel: 2, radius: 0.07, points: Array.from({ length: n }, (_, k) => [cx, WELL[1] + 0.08 + k * 0.12, cz]), g: 30 }; }),
    // the wells stand on a round stone table: a top and a turned pillar
    { id: `ma${step}-table-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a443d', pos: [WELL[0], WELL[1] - 0.04, WELL[2]], size: [2.5, 0.06, 1.5], g: 90, k: 0.4 },
    ...rod(`ma${step}-table`, [WELL[0], WELL[1] - 0.07, WELL[2]], { mat: 'stone', thick: 0.14 }),
    { id: `ma${step}-rim`, kind: 'tubes', material: 'iron', channel: 1, paths: [Array.from({ length: 33 }, (_, k) => [WELL[0] + (WR + 0.2) * Math.cos((k / 32) * 2 * Math.PI), WELL[1], WELL[2] + (WR + 0.2) * Math.sin((k / 32) * 2 * Math.PI) * 0.6])], thick: 0.02, g: 60 },
    { id: `ma${step}-gate-door`, kind: 'slab', material: 'iron', channel: 1, tint: '#3f4248', pos: [GATE[0], GATE[1] + (open ? 1.1 : 0), GATE[2]], size: [0.12, 1.4, 0.8], g: 120 },
    ...[-1, 1].map((sd, i) => ({ id: `ma${step}-gate-post${'BF'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [GATE[0], FT, sd * 0.46], b: [GATE[0], 2.25, sd * 0.46], thick: 0.04, g: 20 })),
    { id: `ma${step}-gate-lintel`, kind: 'bar', material: 'iron', channel: 1, a: [GATE[0], 2.25, -0.5], b: [GATE[0], 2.25, 0.5], thick: 0.04, g: 12 },
    { id: `ma${step}-eye`, kind: 'spheres', material: 'glass', channel: 2, radius: 0.35, points: [EYE], g: 40 },
    ...rod(`ma${step}-eyestand`, [EYE[0], EYE[1] - 0.34, EYE[2]], { thick: 0.03 }),
    { id: `ma${step}-pupil`, kind: 'disc', material: 'iron', channel: 2, tint: '#101014', pos: [EYE[0] + (open ? 0.12 : 0), EYE[1], EYE[2] + 0.33], radius: 0.12, thick: 0.03, g: 20 },
    // a brass balance under the ribbon: the heavier posterior (state 1, left pan) goes down
    ...(step === 4 ? balance('ma4-bal', { pivot: [-3.0, -0.2, 0.4], arm: 1.0, tilt: tilt, floorY: FT, from: 1 }).pieces : []),
    ...slate(`ma${step}-slate`, [-2.4, 2.45, -0.8], step === 1 ? [
      { text: 'dxᵢ/dt = −A xᵢ + (B − xᵢ)(f(xᵢ) + Iᵢ)', from: 1 },
      { text: '        − xᵢ Σₖ≠ᵢ (f(xₖ) + Iₖ)', from: 1 },
      { text: `stored: ${V.MODE_STORED[0].slice(0, 3).map(f2).join(', ')}, …`, from: 2 },
    ] : step === 2 ? [
      { text: 't* = −(1/a) ln(1 − aθ/(k c))', from: 1 },
      { text: `c: ${V.COHERENCES.map((q) => f1(100 * q)).join(', ')} %`, from: 1 },
      { text: `t*: ${RT.map((t) => (Number.isFinite(t) ? f3(t) : 'never')).join(', ')} s`, from: 1 },
    ] : step === 3 ? [
      { text: 'many dots → short-range filters → ambiguous', from: 1 },
      { text: `c = 0: wells ${f2(V.MODE_STORED[3][0])} each, no winner`, from: 2 },
    ] : [
      { text: 'p(I, S) = p(S | I) p(I) = p(I | S) p(S)', from: 0 },
      { text: `p(I) = 0.28 + 0.18 = ${f2(B.evidence)}`, from: 0 },
      { text: `p(S | I) = ${f3(B.posterior[0])}, ${f3(B.posterior[1])}`, from: 1 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const c = cohOf(step, l); const tm = step === 4 ? V.MODE.T : (step === 2 ? 2.0 * clamp01(((l - 4.6) % 8.6) / 7) : tmOf(l)); const x = V.modeAt(c, tm);
  return [
    lab('c', `coherence ${pct(c)} · model t = ${f1(tm)} · tallest ${f2(Math.max(...x))}`, [WELL[0] + 0.6, -1.72, 1.5], { tone: 'gold', size: 'sm', alpha: end(4.8) }),
    lab('lip', 'LIP: eight direction wells', [WELL[0], WELL[1] + 1.65, 0.3], { tone: 'light', size: 'xs', alpha: end(1.2) }),
    lab('bg', 'basal ganglia (SNr): the gate', [GATE[0], GATE[1] + 1.05, 0.3], { tone: 'light', size: 'xs', alpha: end(1.6) }),
    lab('brk', step === 4 ? 'the balance never asks where its weights came from' : 'the real field bounds its total; it does not conserve it', [1.8, 1.75, 0.6], { end: 'foot', tone: 'dim', size: 'xs', alpha: end(step === 4 ? 17.4 : 25.8) }),
  ];
});

const SETS = Object.freeze({ 'object-reference': refSet, 'johanssons-dots': jdSet, 'motion-action-1': actSet(1), 'motion-action-2': actSet(2), 'motion-action-3': actSet(3), 'motion-action-4': actSet(4) });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
