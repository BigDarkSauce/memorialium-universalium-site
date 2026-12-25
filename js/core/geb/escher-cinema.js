/**
 * Loops you can walk around, computed for the deep dive "Loops you can walk around" (js/cinema/episodes/ep16-d4.js;
 * docs/rebuild/geb-study/coverage/s1.json, s1.dv2). Pure.
 *
 *   penrose(L, origin) -> { ends: [P0, P1, P2, P3], eye(dist) }   three glass bars along x, z and y whose chain closes
 *     only for an eye on the line through P0 and P3 (the impossible triangle as an object)
 *   LOOP_STEPS: the four loops by their step counts · loopRises(k) -> the rise of each step of a k-step loop
 *   canonRound(n) -> { key, semitones, octaves }   the rising canon: a whole tone each round, six rounds an octave
 *   KEYS · hasTop(k, closed) -> whether a chain of k levels (closed into a loop or not) has a top level
 *   LETTERS (5×5) · solidOf(front, side, top) · shadowsOf(vox) -> { front, side, top } · sameShadows(a, b)
 *   leaner(vox) -> a different solid with the same three shadows (one voxel fewer), or null
 */
export function penrose(L = 2.4, origin = [0, 0, 0]) {
  const P0 = [...origin]; const P1 = [P0[0] + L, P0[1], P0[2]]; const P2 = [P1[0], P1[1], P1[2] + L]; const P3 = [P2[0], P2[1] + L, P2[2]];
  const d = [1, 1, 1].map((x) => x / Math.sqrt(3));
  return { ends: [P0, P1, P2, P3], eye: (dist) => P0.map((x, i) => x + d[i] * dist), L };
}

/** The four loops of the introduction by step count: a monastery stair (45 stairs, or 4 flights), a fall (6), two hands (2), a gallery (1). */
export const LOOP_STEPS = Object.freeze([
  Object.freeze({ name: 'Ascending and Descending', steps: 45, alt: 4, what: 'stairs' }),
  Object.freeze({ name: 'Waterfall', steps: 6, what: 'steps of the fall' }),
  Object.freeze({ name: 'Drawing Hands', steps: 2, what: 'hands' }),
  Object.freeze({ name: 'Print Gallery', steps: 1, what: 'level' }),
]);
/** Each step of a k-step loop rises one level locally. */
export const loopRises = (k) => Array.from({ length: k }, () => 1);

export const KEYS = Object.freeze(['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']);
export function canonRound(n) { const semitones = 2 * n; return { key: KEYS[semitones % 12], semitones, octaves: Math.floor(semitones / 12), pitchClass: semitones % 12 }; }

/** Levels 0..k-1, each pictured in the one above; closed, the last is pictured in the first and no level is on top. */
export function hasTop(k, closed) {
  const above = (i) => (i + 1 < k ? i + 1 : closed ? 0 : null);
  return Array.from({ length: k }, (_, i) => i).some((i) => above(i) === null);
}

const bm = (rows) => Object.freeze(rows.map((r) => Object.freeze([...r].map((c) => c === 'X'))));
export const LETTERS = Object.freeze({
  U: bm(['X...X', 'X...X', 'X...X', 'X...X', 'XXXXX']),
  I: bm(['XXXXX', '..X..', '..X..', '..X..', 'XXXXX']),
  M: bm(['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X']),
});
const N = 5;
/** The largest solid within three shadows: voxel (x, y, z) when front[y][x], side[y][z] and top[z][x]. */
export function solidOf(front, side, top) {
  const out = [];
  for (let x = 0; x < N; x += 1) for (let y = 0; y < N; y += 1) for (let z = 0; z < N; z += 1) if (front[y][x] && side[y][z] && top[z][x]) out.push([x, y, z]);
  return out;
}
export function shadowsOf(vox) {
  const g = () => Array.from({ length: N }, () => new Array(N).fill(false));
  const front = g(); const side = g(); const top = g();
  for (const [x, y, z] of vox) { front[y][x] = true; side[y][z] = true; top[z][x] = true; }
  return { front, side, top };
}
const eq = (a, b) => a.every((r, i) => r.every((v, j) => v === b[i][j]));
export function sameShadows(a, b) { const s = shadowsOf(a); const t = shadowsOf(b); return eq(s.front, t.front) && eq(s.side, t.side) && eq(s.top, t.top); }
export function leaner(vox) {
  for (let i = 0; i < vox.length; i += 1) { const w = vox.filter((_, j) => j !== i); if (sameShadows(vox, w)) return w; }
  return null;
}
