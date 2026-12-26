/**
 * Station c15 of Conscious Mind, Resonant Brain (book `cmrb`), "Seeing in depth" (Chapter 11): computations its films need
 * beyond js/core/cmrb/stereo.js. Pure: no DOM, no clock, no Math.random (a seeded generator makes the random dots).
 *
 *   angularDisparity({ I, Z, dZ })   the convergence angles 2 atan(I/2Z) and their difference, beside the small-angle form
 *                                    I/Z - I/(Z + dZ) of stereo.js disparity [ext, standard geometry]
 *   rectifiedDifference(L, R)        the Phase 1 binocular toy y = [L + R - beta |L - R| - theta]+ [ours]
 *   gillam({ b, f })                 the Gillam display through four stages [ours toy]: binocular matches and monocular
 *                                    copies on five planes, the disparity filter, fixation-plane bias b, and surface-contour
 *                                    feedback f from regions that close and fill consistently in both eyes
 *   rivalryTrace(p)                  stereo.js rivalryRun's toy (same equations, same RK4 step) with its traces sampled, so
 *                                    a film can draw the fires and gauges; its switches equal rivalryRun's
 *   logPolar(x, y), lineImage(th)    the log-polar cortical map w = log r + i theta; the straight line x = 1 maps to
 *                                    log r = -log cos theta [ext]
 *   rds({ w, h, region, shift, seed }) a random-dot stereogram built by Julesz's recipe (lift, shift, copy, refill)
 *   matchRow(L, R, { dmax, win })    line-of-sight winner-take-all matching of one row (smallest summed difference in a
 *                                    window; ties to the smaller |d|) [ours]
 *   stereoToy({ seed })              a terraced scene of three depths rendered to two eyes and reconstructed by matchRow;
 *                                    accuracy against the ground truth [ours, a stand-in beside the book's 96.2%]
 */

const pos = (v) => (v > 0 ? v : 0);
const eq = (a, b) => Math.abs(a - b) < 1e-9;

// --- Disparity as two convergence angles (ch11.C) ------------------------------------------------------------------------

/**
 * @param {{ I: number, Z: number, dZ: number }} p metres
 * @returns {{ gammaNear: number, gammaFar: number, delta: number, small: number }} radians: the angle between the two lines
 *   of sight to a point at Z and at Z + dZ, their difference, and the small-angle difference I/Z - I/(Z + dZ)
 */
export function angularDisparity({ I, Z, dZ }) {
  if (!(I > 0 && Z > 0 && Z + dZ > 0)) throw new RangeError('I, Z and Z + dZ must be positive');
  const gammaNear = 2 * Math.atan(I / (2 * Z));
  const gammaFar = 2 * Math.atan(I / (2 * (Z + dZ)));
  return { gammaNear, gammaFar, delta: gammaNear - gammaFar, small: I / Z - I / (Z + dZ) };
}

// --- The Phase 1 binocular toy (ch11.D) ----------------------------------------------------------------------------------

/** y = [L + R - beta |L - R| - theta]+ [ours]. @param {number} L @param {number} R @param {{ beta?: number, theta?: number }} [p] */
export function rectifiedDifference(L, R, { beta = 2, theta = 0.5 } = {}) {
  const raw = L + R - beta * Math.abs(L - R) - theta;
  return { raw, y: pos(raw) };
}

// --- The Gillam display: bias and surface contours (ch11.H) ------------------------------------------------------------

/** Our Gillam geometry: the left eye sees one thick bar, the right eye two thin bars whose outer edges match its edges. */
export const GILLAM = Object.freeze({
  left: Object.freeze({ edges: Object.freeze([{ x: 0, pol: -1 }, { x: 4, pol: 1 }]), spans: Object.freeze([[0, 4]]) }),
  right: Object.freeze({ edges: Object.freeze([{ x: -1, pol: -1 }, { x: 0.5, pol: 1 }, { x: 3.5, pol: -1 }, { x: 5, pol: 1 }]), spans: Object.freeze([[-1, 0.5], [3.5, 5]]) }),
});

const inSpans = (spans, x) => spans.some(([a, b]) => x > a + 1e-9 && x < b - 1e-9);

/**
 * One pass of the 3D boundary stages [ours]: like-polarity binocular matches (|d| <= dmax), every monocular edge copied to every
 * plane along its line of sight (left copy at x_L - d/2, right at x_R + d/2), strengths adding where they coincide; plus
 * `bias` on every fixation-plane (d = 0) boundary and `boost(d, x)` (surface-contour feedback). The disparity filter keeps a
 * boundary unless a stronger one shares either of its lines of sight. A region closes between consecutive kept verticals of a
 * plane whose gap the copied horizontals cover; it fills when, at its middle, both eyes' images shifted into that plane are
 * inside a figure (the two eyes agree on the surface there).
 * @param {{ left, right }} display @param {{ planes?: number[], dmax?: number, bias?: number, boost?: (d: number, x: number) => number }} [o]
 */
export function depthStage({ left, right }, { planes = [-2, -1, 0, 1, 2], dmax = 2, bias = 0, boost = () => 0 } = {}) {
  const matches = [];
  left.edges.forEach((l) => right.edges.forEach((r) => {
    const d = l.x - r.x;
    if (l.pol === r.pol && Math.abs(d) <= dmax + 1e-12) matches.push({ xL: l.x, xR: r.x, x: (l.x + r.x) / 2, d });
  }));
  const bs = [];
  const add = (d, x, s, binocular) => {
    const b = bs.find((o) => eq(o.d, d) && eq(o.x, x));
    if (b) { b.strength += s; b.binocular ||= binocular; } else bs.push({ d, x, strength: s, binocular });
  };
  for (const d of planes) {
    for (const m of matches) if (eq(m.d, d)) add(d, m.x, 1, true);
    for (const e of left.edges) add(d, e.x - d / 2, 1, false);
    for (const e of right.edges) add(d, e.x + d / 2, 1, false);
  }
  for (const b of bs) b.strength += (eq(b.d, 0) ? bias : 0) + boost(b.d, b.x);
  const lLos = (b) => b.x + b.d / 2; const rLos = (b) => b.x - b.d / 2;
  const kept = bs.map((b) => !bs.some((o) => o !== b && o.strength > b.strength + 1e-12 && (eq(lLos(o), lLos(b)) || eq(rLos(o), rLos(b)))));
  const closed = [];
  for (const d of planes) {
    const spans = [...left.spans.map(([a, c]) => [a - d / 2, c - d / 2]), ...right.spans.map(([a, c]) => [a + d / 2, c + d / 2])].sort((p, q) => p[0] - q[0]);
    const covered = (a, c) => { let reach = a; for (const [s, e] of spans) if (s <= reach + 1e-9 && e > reach) reach = e; return reach >= c - 1e-9; };
    const xs = bs.filter((b, k) => kept[k] && eq(b.d, d)).map((b) => b.x).sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 1) {
      if (!covered(xs[k], xs[k + 1])) continue;
      const mid = (xs[k] + xs[k + 1]) / 2;
      closed.push({ d, from: xs[k], to: xs[k + 1], fills: inSpans(left.spans, mid + d / 2) && inSpans(right.spans, mid - d / 2) });
    }
  }
  return { matches, boundaries: bs.map((b, k) => Object.freeze({ ...b, kept: kept[k] })), closed };
}

/**
 * The Gillam display [ours toy] in three readings: the first pass (no bias, no feedback); fixation-plane bias alone; and bias
 * with surface-contour feedback f added to the edges of every region the first pass closed and filled.
 * @param {{ b?: number, f?: number, display?: typeof GILLAM, shift?: number }} [p]
 */
export function gillam({ b = 0.5, f = 1, display = GILLAM, shift = 0 } = {}) {
  const mv = (eye) => ({ edges: eye.edges.map((e) => ({ x: e.x + shift, pol: e.pol })), spans: eye.spans.map(([a, c]) => [a + shift, c + shift]) });
  const disp = { left: mv(display.left), right: mv(display.right) };
  const first = depthStage(disp);
  const filled = first.closed.filter((c) => c.fills);
  const boost = (d, x) => (filled.some((c) => eq(c.d, d) && (eq(c.from, x) || eq(c.to, x))) ? f : 0);
  return { display: disp, first, biasOnly: depthStage(disp, { bias: b }), final: depthStage(disp, { bias: b, boost }) };
}

// --- Rivalry traces (ch11.O, P) -----------------------------------------------------------------------------------------

const traceCache = new Map();

/**
 * stereo.js rivalryRun's toy, sampled: every `every` seconds the six state values. Same equations, step and dominance windows,
 * so `switches` equals rivalryRun's (tested).
 * @param {{ contrast?: number, swapMs?: number|null, T?: number, dt?: number, every?: number, bias?: number, lambda?: number }} [p]
 * @returns {{ t: Float64Array, bV: Float64Array, bH: Float64Array, zV: Float64Array, zH: Float64Array, mL: Float64Array, mR: Float64Array, switches: number[] }}
 */
export function rivalryTrace({
  contrast = 1, swapMs = null, T = 30, dt = 0.0005, every = 0.05, flickerHz = 18, tauM = 0.2, tauB = 0.03, K = 0.8, F = 0.25,
  C = 1.6, A = 0.4, lambda = 3, window = 0.1, bias = 0.01,
} = {}) {
  const key = JSON.stringify([contrast, swapMs, T, dt, every, flickerHz, tauM, tauB, K, F, C, A, lambda, window, bias]);
  const hit = traceCache.get(key); if (hit) return hit;
  const orient = (eye, t) => { const swapped = swapMs ? Math.floor((t * 1000) / swapMs + 1e-9) % 2 === 1 : false; return (eye === 0) !== swapped ? 0 : 1; };
  const input = (t) => (Math.floor(t * flickerHz * 2 + 1e-9) % 2 === 0 ? contrast : 0);
  const f = (s, t) => {
    const [mL, mR, bV, bH, zV, zH] = s; const oL = orient(0, t); const oR = orient(1, t); const I = input(t); const b = [bV, bH];
    const dmL = (-mL + pos(I * (1 + F * b[oL]) - K * mR)) / tauM;
    const dmR = (-mR + pos(I * (1 + F * b[oR]) - K * mL)) / tauM;
    const uV = (oL === 0 ? mL : 0) + (oR === 0 ? mR : 0); const uH = (oL === 1 ? mL : 0) + (oR === 1 ? mR : 0);
    const dbV = (-bV + pos(zV * uV - C * bH)) / tauB; const dbH = (-bH + pos(zH * uH - C * bV)) / tauB;
    return [dmL, dmR, dbV, dbH, A * (1 - zV) - lambda * bV * zV, A * (1 - zH) - lambda * bH * zH];
  };
  let s = [0, 0, bias, 0, 1, 1];
  const steps = Math.round(T / dt); const perWin = Math.max(1, Math.round(window / dt)); const perSample = Math.max(1, Math.round(every / dt));
  const m = Math.floor(steps / perSample) + 1;
  const out = { t: new Float64Array(m), mL: new Float64Array(m), mR: new Float64Array(m), bV: new Float64Array(m), bH: new Float64Array(m), zV: new Float64Array(m), zH: new Float64Array(m) };
  const put = (i, t) => { out.t[i] = t; [out.mL[i], out.mR[i], out.bV[i], out.bH[i], out.zV[i], out.zH[i]] = s; };
  put(0, 0);
  let accV = 0; let accH = 0; let dom = null; const switches = [];
  for (let k = 0; k < steps; k += 1) {
    const t = k * dt; const g = (st) => f(st, t);
    const k1 = g(s); const k2 = g(s.map((v, i) => v + (dt / 2) * k1[i])); const k3 = g(s.map((v, i) => v + (dt / 2) * k2[i])); const k4 = g(s.map((v, i) => v + dt * k3[i]));
    s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    accV += s[2]; accH += s[3];
    if ((k + 1) % perWin === 0) { const now = accV >= accH ? 'V' : 'H'; if (dom !== null && now !== dom) switches.push(Math.round((k + 1) * dt * 1e6) / 1e6); dom = now; accV = 0; accH = 0; }
    if ((k + 1) % perSample === 0) put((k + 1) / perSample, (k + 1) * dt);
  }
  const r = Object.freeze({ ...out, switches: Object.freeze(switches) });
  if (traceCache.size > 16) traceCache.delete(traceCache.keys().next().value);
  traceCache.set(key, r);
  return r;
}

/** Linear sample of a trace series at time t. */
export function traceAt(tr, key, t) {
  const n = tr.t.length; const step = n > 1 ? tr.t[1] - tr.t[0] : 1;
  const u = Math.min(n - 1, Math.max(0, t / step)); const i = Math.min(n - 2, Math.floor(u)); const v = u - i;
  return tr[key][i] + (tr[key][i + 1] - tr[key][i]) * v;
}

// --- The log-polar map (ch11.Q) -----------------------------------------------------------------------------------------

/** w = log r + i theta of a retinal point. @param {number} x @param {number} y */
export function logPolar(x, y) { return { u: Math.log(Math.hypot(x, y)), v: Math.atan2(y, x) }; }

/** The straight line x = 1 at angle theta lands at log r = -log cos theta (|theta| < pi/2). @param {number} theta */
export function lineImage(theta) { return -Math.log(Math.cos(theta)); }

// --- Random dots (ch11.J) and a terraced scene (ch11.R) ----------------------------------------------------------------

/** A seeded generator (mulberry32): the same seed, the same dots. @param {number} seed */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * Julesz's recipe: random dots on sheet 1; lift the region and shift it right by `shift` on sheet 2; copy the unmoved dots
 * except where the lifted region now covers them; refill the uncovered strip with new random dots.
 * @param {{ w?: number, h?: number, region?: [number, number, number, number], shift?: number, seed?: number }} [p]
 *   region [x0, x1, y0, y1) in dots
 * @returns {{ w: number, h: number, left: Uint8Array, right: Uint8Array, truth: Int8Array, moved: number, refilled: number, copied: number }}
 *   truth: the disparity d = x_L - x_R of each right-sheet dot (-shift on the lifted region: it is nearer, crossed)
 */
export function rds({ w = 32, h = 16, region = [10, 22, 4, 12], shift = 2, seed = 1 } = {}) {
  const r = rng(seed); const [x0, x1, y0, y1] = region;
  const left = new Uint8Array(w * h); for (let i = 0; i < w * h; i += 1) left[i] = r() < 0.5 ? 1 : 0;
  const right = new Uint8Array(w * h); const truth = new Int8Array(w * h);
  let moved = 0; let refilled = 0; let copied = 0;
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const inRow = y >= y0 && y < y1; const i = y * w + x;
    if (inRow && x >= x0 + shift && x < x1 + shift) { right[i] = left[y * w + x - shift]; truth[i] = -shift; moved += 1; }
    else if (inRow && x >= x0 && x < x0 + shift) { right[i] = r() < 0.5 ? 1 : 0; truth[i] = 0; refilled += 1; }
    else { right[i] = left[i]; truth[i] = 0; copied += 1; }
  }
  return { w, h, left, right, truth, moved, refilled, copied };
}

/**
 * Match one row: for each right-eye position x, the disparity d in [-dmax, dmax] whose left position x + d gives the smallest
 * summed absolute difference over a window of half-width `win` (positions outside the row are skipped); ties go to the smaller
 * |d|, then to the nearer (negative) one. One winner per line of sight [ours].
 * @param {ArrayLike<number>} L @param {ArrayLike<number>} R @param {{ dmax?: number, win?: number }} [o] @returns {Int8Array}
 */
export function matchRow(L, R, { dmax = 3, win = 3 } = {}) {
  const n = R.length; const out = new Int8Array(n);
  for (let x = 0; x < n; x += 1) {
    let best = Infinity; let bd = 0;
    for (let a = 0; a <= dmax; a += 1) for (const d of a ? [-a, a] : [0]) {
      let c = 0; let m = 0;
      for (let k = -win; k <= win; k += 1) { const xr = x + k; const xl = xr + d; if (xr < 0 || xr >= n || xl < 0 || xl >= n) continue; c += Math.abs(L[xl] - R[xr]); m += 1; }
      if (m < win + 1) continue;
      const cost = c / m;
      if (cost < best - 1e-12) { best = cost; bd = d; }
    }
    out[x] = bd;
  }
  return out;
}

/**
 * A terraced scene [ours]: a far wall (d = 0), a middle shelf (d = -2) and a near post (d = -4) with random texture, seen by two
 * eyes (the right eye sees each surface shifted by its disparity; nearer surfaces cover farther ones), reconstructed row by
 * row by matchRow and scored against the ground truth over the positions both eyes see.
 * @param {{ seed?: number, w?: number, rows?: number, dmax?: number, win?: number }} [p]
 * @returns {{ correct: number, total: number, accuracy: number, truth: Int8Array[], found: Int8Array[] }} accuracy in percent
 */
export function stereoToy({ seed = 1, w = 64, rows = 8, dmax = 5, win = 3 } = {}) {
  const r = rng(seed); const truth = []; const found = []; let correct = 0; let total = 0;
  const LAYERS = [{ d: 0, from: 0, to: w }, { d: -2, from: Math.round(w * 0.2), to: Math.round(w * 0.6) }, { d: -4, from: Math.round(w * 0.42), to: Math.round(w * 0.52) }];
  for (let y = 0; y < rows; y += 1) {
    const tex = LAYERS.map(() => Array.from({ length: w + 2 * dmax }, () => Math.floor(r() * 4)));
    const L = new Float64Array(w); const R = new Float64Array(w); const t = new Int8Array(w); const seenL = new Int8Array(w).fill(-1);
    // left eye: the scene as laid out; nearer layers drawn last
    LAYERS.forEach((ly, k) => { for (let x = ly.from; x < ly.to; x += 1) { L[x] = tex[k][x + dmax]; seenL[x] = k; } });
    // right eye: a surface of disparity d at left position xl appears at xr = xl - d
    const depthR = new Int8Array(w).fill(-1);
    LAYERS.forEach((ly, k) => { for (let xl = ly.from; xl < ly.to; xl += 1) { const xr = xl - ly.d; if (xr >= 0 && xr < w) { R[xr] = tex[k][xl + dmax]; depthR[xr] = k; } } });
    for (let xr = 0; xr < w; xr += 1) t[xr] = LAYERS[Math.max(0, depthR[xr])].d;
    const m = matchRow(L, R, { dmax, win });
    for (let xr = win; xr < w - win; xr += 1) {
      const xl = xr + t[xr];
      if (xl < 0 || xl >= w || seenL[xl] !== depthR[xr]) continue; // seen by the right eye only: a monocular point
      total += 1; if (m[xr] === t[xr]) correct += 1;
    }
    truth.push(t); found.push(m);
  }
  return { correct, total, accuracy: (100 * correct) / total, truth, found };
}
