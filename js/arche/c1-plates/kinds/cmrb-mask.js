/**
 * Shared by the cmrb plate kinds of the Seeing and Resonance boards (boundary-surface, bipole, art-search, shroud): while a
 * typed act waits, every column whose printed value would give its key away is drawn empty with "?" (not only the asked
 * column: a mirror value, a minus-signed twin or the same number at another step would tell it too).
 *
 *   masked(bars, key) -> bars, each printing what the key prints (sign ignored) replaced by "?"
 * A non-integer key is compared at three decimals (the acts of these kinds ask three digits); an integer key hides every
 * column whose printed value starts with that integer (4 hides "4" and "4.615"), as the lesson test reads a stage.
 */
import { halfUp } from '../../../core/cmrb/round.js';

const gives = (b, key) => {
  if (!Number.isFinite(b.value) || b.shown === '?') return false;
  if (Number.isInteger(key)) return new RegExp(`^${Math.abs(key)}0*($|[^0-9])`).test(String(b.shown).replace(/^[−-]/, ''));
  return halfUp(Math.abs(b.value), 3) === halfUp(Math.abs(key), 3);
};

export function masked(bars, key) {
  if (typeof key !== 'number' || !Number.isFinite(key)) return bars;
  return bars.map((b) => (gives(b, key) ? { ...b, value: NaN, shown: '?', hi: true } : b));
}
