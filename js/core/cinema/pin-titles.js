/**
 * Where the titles of a palace's stations go (pure): the number stands over its station, and the title runs to whichever
 * side is free, so titles do not run over one another, over the list, or off the screen. The choice made last time is
 * tried first, so a title does not jump from side to side while the board drifts.
 *
 *   placeTitles(pins, { width, blocks, last }) -> Map id -> { side: 'right'|'left', up }
 *     pins: [{ id, x, y, w }] the foot of the number on the screen and the title's full width, nearest first
 *     blocks: [{ x0, y0, x1, y1 }] places already taken; last: the Map returned the time before
 */
export const NUMBER = 28; const HIGH = 28; const GAP = 3; const EDGE = 10;
const LIFTS = [0, 30, 60, 90];

const box = (p, side, up) => ({ x0: side === 'right' ? p.x - NUMBER / 2 : p.x + NUMBER / 2 - p.w, x1: side === 'right' ? p.x - NUMBER / 2 + p.w : p.x + NUMBER / 2, y0: p.y - up - HIGH, y1: p.y - up });
const shared = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + GAP) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + GAP);

export function placeTitles(pins, { width, blocks = [], last = new Map() }) {
  const out = new Map(); const taken = [...blocks];
  for (const p of pins) {
    const before = last.get(p.id); const ways = LIFTS.flatMap((up) => ['right', 'left'].map((side) => ({ side, up })));
    const tries = before ? [before, ...ways] : ways; let best = null; let least = Infinity;
    for (const t of tries) {
      const b = box(p, t.side, t.up); const off = (Math.max(0, EDGE - b.x0) + Math.max(0, b.x1 - (width - EDGE))) * HIGH;
      const cost = off + taken.reduce((s, q) => s + shared(b, q), 0);
      if (cost < least) { least = cost; best = t; if (cost === 0) break; }
    }
    taken.push(box(p, best.side, best.up)); out.set(p.id, { side: best.side, up: best.up });
  }
  return out;
}
