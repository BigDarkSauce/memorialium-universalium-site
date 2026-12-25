/**
 * A formation for the whole cloud from parts (pure): { pos, col } of n grains. Parts take grains in order, so a part
 * that keeps its place in the list keeps its grains from one formation to the next (a letter that survives a move is
 * the same sand). The grains no part takes go to `rest` (a whole formation, read at their own indices) in its colour.
 *
 *   compose(n, parts: [{ pos: Float32Array, color: [r,g,b] | Float32Array }], rest: { pos, color }) -> { pos, col }
 *   hex(color) -> [r, g, b] in 0..1          dim([r,g,b], k) -> scaled colour (k = 0 hides a grain: it adds no light)
 *   slots(lengths) -> start index of each part when parts are laid one after another
 */
export function hex(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim());
  if (!m) throw new RangeError(`not a hex colour: ${h}`);
  const v = parseInt(m[1], 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export const dim = (c, k) => c.map((x) => x * k);

export function slots(lengths) {
  let at = 0;
  return lengths.map((len) => { const s = at; at += len; return s; });
}

export function compose(n, parts, rest) {
  const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3);
  let i = 0;
  for (const p of parts) {
    const k = Math.min(p.pos.length / 3, n - i);
    pos.set(p.pos.subarray(0, k * 3), i * 3);
    if (p.color instanceof Float32Array) col.set(p.color.subarray(0, k * 3), i * 3);
    else for (let j = 0; j < k; j += 1) col.set(p.color, (i + j) * 3);
    i += k;
  }
  if (i < n) {
    if (!rest || rest.pos.length < n * 3) throw new RangeError('the rest formation must cover every grain');
    pos.set(rest.pos.subarray(i * 3, n * 3), i * 3);
    for (let j = i; j < n; j += 1) col.set(rest.color, j * 3);
  }
  return { pos, col };
}
