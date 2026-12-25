// Small numeric helpers for segmentation. Loops instead of Math.max(...array): large arrays overflow the stack.

/** @param {number[]} values @returns {number} 0 for an empty list */
export function median(values) {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

/** @param {number[]} values @returns {[number, number]} mean and population standard deviation */
export function meanSd(values) {
  if (!values.length) return [0, 0];
  let sum = 0;
  for (const v of values) sum += v;
  const mean = sum / values.length;
  let sq = 0;
  for (const v of values) sq += (v - mean) ** 2;
  return [mean, Math.sqrt(sq / values.length)];
}

/** @param {number} x @returns {number} x limited to 0..1 */
export function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** @param {number[]} values @returns {number} */
export function sum(values) {
  let total = 0;
  for (const v of values) total += v;
  return total;
}

/** @param {number} x @returns {number} rounded to two decimals */
export function round2(x) {
  return Math.round(x * 100) / 100;
}
