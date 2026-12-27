/**
 * Brain systems: reward, gating and neuron counts (CMRB foundations, station rf26 `brainmap`). Pure: no DOM, no random source,
 * no clock. Target values: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md rf26 "Core" and phase3/ch26.md. js/core/cmrb (read-only)
 * supplies timing.weberTable, timing.sncFilter, grid.hexSpacing, grid.coactivationEnergy, grid.lcm, grid.placePeriod and
 * cogem.blockingShares.
 *
 *   td({ steps, alpha, gamma, trials, V0, omit })  temporal-difference learning on a chain cue -> s1 ... s_steps -> reward
 *   transferTrial(alpha, o)                         first trial whose cue error exceeds its reward error: alpha 0.2 -> 13
 *   gate(cortex, striatum, { w, g0 })               basal-ganglia disinhibition toy: g = [g0 - s]+, thalamus [E - w g]+ (AND)
 *   pathwaySign(links)                              product of link signs: direct (-)(-) = +, indirect (-)(-)(-) = -
 *   neuronShares(counts)                            each count over the total: cerebellum 69/86 = 0.802
 */

/**
 * @typedef {{ errors: number[], values: number[] }} TdTrial errors (cue, s1, ..., s_steps): the cue error is gamma V(s1) at the
 *   cue's arrival, then delta_i = r_i + gamma V(s_{i+1}) - V(s_i) with r = 1 only on leaving the last state (unless omitted);
 *   values V(s1..s_steps) after the trial
 */

/**
 * Temporal-difference learning on a chain (our toy of Schultz's experiment). Each trial walks the chain in time order and updates
 * V(s_i) += alpha delta_i right after computing delta_i, so delta_i sees V(s_{i+1}) from the previous trial. The background state
 * before the cue has value 0 and predicts nothing.
 * @param {{ steps?: number, alpha: number, gamma?: number, trials: number, V0?: number | number[], omit?: number[] }} o
 *   omit lists trial numbers (1-based) on which the reward is withheld
 * @returns {{ trials: TdTrial[], values: number[] }} alpha 0.2: trial 1 errors 0, 0, 0, 0, 0, 1; trial 3 0, 0, 0, 0.040, 0.320,
 *   0.640; after 200 trials V = 1 everywhere; an omission on trial 201 gives -1.00 at the last state
 */
export function td({ steps = 5, alpha, gamma = 1, trials, V0 = 0, omit = [] }) {
  if (!(Number.isInteger(steps) && steps >= 1)) throw new RangeError(`steps must be an integer >= 1, got ${steps}`);
  if (!(alpha >= 0 && alpha <= 1)) throw new RangeError(`alpha must be in [0, 1], got ${alpha}`);
  if (!(gamma >= 0 && gamma <= 1)) throw new RangeError(`gamma must be in [0, 1], got ${gamma}`);
  if (!(Number.isInteger(trials) && trials >= 0)) throw new RangeError(`trials must be an integer >= 0, got ${trials}`);
  let V = Array.isArray(V0) ? V0.slice() : new Array(steps).fill(V0);
  if (V.length !== steps) throw new RangeError(`V0 must have ${steps} values`);
  const skipped = new Set(omit);
  const out = [];
  for (let n = 1; n <= trials; n++) {
    const next = V.slice();
    const errors = [gamma * next[0]];
    for (let i = 0; i < steps; i++) {
      const last = i === steps - 1;
      const r = last && !skipped.has(n) ? 1 : 0;
      const ahead = last ? 0 : next[i + 1];
      const delta = r + gamma * ahead - next[i];
      next[i] += alpha * delta;
      errors.push(delta);
    }
    V = next;
    out.push(Object.freeze({ errors: Object.freeze(errors), values: Object.freeze(V.slice()) }));
  }
  return { trials: out, values: V.slice() };
}

const transferCache = new Map();

/**
 * The first trial on which the error at the cue exceeds the error at the reward (the burst has moved to the cue).
 * @param {number} alpha @param {{ steps?: number, gamma?: number, maxTrials?: number }} [o]
 * @returns {number | null} alpha 0.05: 49, 0.1: 25, 0.2: 13, 0.3: 9, 0.5: 7, 0.8: 6, 1: 6; null if it never happens
 */
export function transferTrial(alpha, { steps = 5, gamma = 1, maxTrials = 5000 } = {}) {
  const key = `${alpha}|${steps}|${gamma}|${maxTrials}`;
  if (transferCache.has(key)) return transferCache.get(key);
  const { trials } = td({ steps, alpha, gamma, trials: maxTrials });
  const i = trials.findIndex((t) => t.errors[0] > t.errors[steps]);
  const res = i < 0 ? null : i + 1;
  transferCache.set(key, res);
  return res;
}

/**
 * Disinhibition toy: the output nucleus fires at g = [g0 - s]+ and the thalamus at [E - w g]+ (weights ours).
 * @param {number} cortex cortical drive E @param {number} striatum striatal activity s @param {{ w?: number, g0?: number }} [p]
 * @returns {{ g: number, thalamus: number }} (0,0) 0, (0,1) 0, (1,0) 0, (1,1) 1: AND; E = 1, s = 0.5: 0; s = 0.75: 0.5
 */
export function gate(cortex, striatum, { w = 2, g0 = 1 } = {}) {
  if (![cortex, striatum, w, g0].every(Number.isFinite)) throw new RangeError('gate needs finite inputs');
  const g = Math.max(0, g0 - striatum);
  return { g, thalamus: Math.max(0, cortex - w * g) };
}

/**
 * Net sign of a chain of excitatory (+) and inhibitory (-) links.
 * @param {Array<number | '+' | '-'>} links signs as +1/-1 or '+'/'-' @returns {1 | -1}
 *   direct cortex -> striatum -| GPi -| thalamus: (+)(-)(-) = +1; indirect with GPe and STN: -1
 */
export function pathwaySign(links) {
  if (!Array.isArray(links) || links.length === 0) throw new RangeError('need a non-empty list of links');
  let s = 1;
  for (const l of links) {
    const v = l === '+' ? 1 : l === '-' ? -1 : l;
    if (v !== 1 && v !== -1) throw new RangeError(`a link is +1, -1, '+' or '-', got ${l}`);
    s *= v;
  }
  return /** @type {1 | -1} */ (s);
}

/**
 * Shares of a whole. @param {Record<string, number>} counts non-negative counts with a positive total
 * @returns {Record<string, number>} { cerebellum: 69, cortex: 16, rest: 1 }: 0.802, 0.186, 0.012
 */
export function neuronShares(counts) {
  const entries = Object.entries(counts);
  if (entries.length === 0 || entries.some(([, v]) => !(Number.isFinite(v) && v >= 0))) throw new RangeError('counts must be non-negative numbers');
  const total = entries.reduce((a, [, v]) => a + v, 0);
  if (!(total > 0)) throw new RangeError('the counts must have a positive total');
  return Object.freeze(Object.fromEntries(entries.map(([k, v]) => [k, v / total])));
}
