/**
 * The grains of a palace's boards. The shape of each board comes from the book's own palace (book.PALACE, made in
 * js/core/cinema/palaces/; docs/rebuild/cinema/05-PALACE-SHAPES.md); this module adds what every palace shares: a gold
 * ring and a core of light at each station, the board's tone, and the dust and stars round it.
 *
 *   shapesOf(book) -> { [boardId]: shape } · palaceForm(book, shapes, n, boardId, watched) -> { pos, col, used }
 */
import { TONE, grain } from './episodes/ep01-forms.js';

const RING = 200; const CORE = 110; const FLOOR = -2.8;
export const STATION_GRAINS = RING + CORE;

/** The palette of a board by its tone: gold (a warm board) or light (a cool one). */
const PALETTE = {
  gold: { step: TONE.sand, strand0: TONE.gold, strand1: TONE.sand, strand2: TONE.ember, ring: TONE.sand, core: TONE.light },
  light: { step: TONE.light, strand0: TONE.light, strand1: TONE.thread, strand2: TONE.shadow.map((x) => x * 2.4), ring: TONE.light, core: TONE.thread },
};

/** Every board's shape, for as many stations as stand on it (one when none stands yet, so the place is still drawn). */
export function shapesOf(book) {
  return Object.fromEntries(book.BOARDS.map((b) => {
    const make = book.PALACE?.boards?.[b.id];
    if (!make) throw new Error(`board ${b.id} has no palace shape of its own (docs/rebuild/cinema/05-PALACE-SHAPES.md)`);
    return [b.id, make(Math.max(1, book.STATIONS.filter((s) => s.board === b.id).length))];
  }));
}

export function palaceForm(book, shapes, n, boardId, watched) {
  const shape = shapes[boardId]; const pal = PALETTE[book.BOARDS.find((b) => b.id === boardId)?.tone] ?? PALETTE.gold;
  const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3); let i = 0;
  const put = (p, tone, k) => {
    if (i >= n) return;
    pos.set(p, i * 3); const b = k * (0.75 + 0.4 * grain(i, 61)); for (let c = 0; c < 3; c += 1) col[i * 3 + c] = tone[c] * b; i += 1;
  };
  shape.draw({ put: (p, role, k) => put(p, pal[role] ?? TONE[role], k), r: (salt) => grain(i, salt) });
  book.STATIONS.filter((s) => s.board === boardId).forEach((st, k) => {
    const p = shape.stations[k].p; const seen = watched.has(st.id); const live = Boolean(st.episode);
    const ringTone = seen || live ? TONE.gold : pal.ring; const ringK = seen ? 1.25 : live ? 1.0 : 0.55;
    for (let j = 0; j < RING; j += 1) { const a = (j / RING) * Math.PI * 2; const rr = 0.78 + (grain(i, 65) - 0.5) * 0.07; put([p[0] + rr * Math.cos(a), p[1] - 0.3, p[2] + rr * Math.sin(a)], ringTone, ringK); }
    for (let j = 0; j < CORE; j += 1) {
      const z = grain(i, 66) * 2 - 1; const a = grain(i, 67) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const rr = 0.24 * grain(i, 68) ** 0.5;
      put([p[0] + rr * q * Math.cos(a), p[1] + 0.25 + rr * z, p[2] + rr * q * Math.sin(a)], seen ? TONE.gold : pal.core, seen ? 1.3 : live ? 1.0 : 0.6);
    }
  });
  const used = i;
  while (i < n) {
    const r = 3 + 21 * Math.sqrt(grain(i, 71)); const a = grain(i, 72) * Math.PI * 2;
    const high = grain(i, 73) < 0.25;
    put(high ? [r * Math.cos(a), 6 + grain(i, 74) * 14, r * Math.sin(a) - 4] : [r * Math.cos(a), FLOOR + (grain(i, 74) - 0.5) * 0.5, r * Math.sin(a)], grain(i, 75) < 0.5 ? TONE.sand : TONE.light, high ? 0.12 : 0.13);
  }
  return { pos, col, used };
}
