/**
 * Pattern A4: exact rational arithmetic, so a conservation check is an equality, never a tolerance. Pure.
 * A rational is a frozen { n: bigint, d: bigint } in lowest terms with d > 0.
 *
 *   rat(n, d = 1)        from integers         fromDecimal(x)   from a decimal number, exactly as written (0.99 = 99/100)
 *   add sub mul div      exact                 eq(a, b)         exact equality
 *   toNumber(a)          for drawing and display only
 */
const ZERO = 0n;
const abs = (x) => (x < ZERO ? -x : x);
function gcd(a, b) {
  let x = abs(a); let y = abs(b);
  while (y !== ZERO) [x, y] = [y, x % y];
  return x === ZERO ? 1n : x;
}

function make(n, d) {
  if (d === ZERO) throw new RangeError('A4: division by zero');
  const s = d < ZERO ? -1n : 1n;
  const g = gcd(n, d);
  return Object.freeze({ n: (s * n) / g, d: (s * d) / g });
}

export const rat = (n, d = 1) => make(BigInt(n), BigInt(d));

/** A finite decimal number, read from its shortest decimal form (no binary rounding enters). */
export function fromDecimal(x) {
  if (typeof x !== 'number' || !Number.isFinite(x)) throw new RangeError(`A4: ${String(x)} is not a finite number`);
  const s = String(x);
  if (/e/i.test(s)) throw new RangeError(`A4: ${s} is too large or too small to read exactly`);
  const [whole, frac = ''] = s.replace('-', '').split('.');
  const sign = s.startsWith('-') ? -1n : 1n;
  return make(sign * BigInt(whole + frac), 10n ** BigInt(frac.length));
}

export const add = (a, b) => make(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => make(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a, b) => make(a.n * b.n, a.d * b.d);
export const div = (a, b) => make(a.n * b.d, a.d * b.n);
export const eq = (a, b) => a.n === b.n && a.d === b.d;
export const toNumber = (a) => Number(a.n) / Number(a.d);
