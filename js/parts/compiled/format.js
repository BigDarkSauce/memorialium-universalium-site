/**
 * The compact part format shared by the authoring pipeline (tools/parts) and the page. Pure.
 * See tools/parts/pack.mjs for the writer.
 */

export const QUANTUM_NM = 0.01;
export const FORMAT = 'mu-part/1';

/** Typed-array views of one group's blocks inside the part's ArrayBuffer. */
export function unpackGroup(group, buffer) {
  const s = group.surface;
  const Index = s.wide ? Uint32Array : Uint16Array;
  const total = group.cartoon.lengths.reduce((a, b) => a + b, 0);
  return {
    positions: new Int16Array(buffer, s.positions, s.vertices * 3),
    indices: new Index(buffer, s.indices, s.count),
    points: new Int16Array(buffer, group.cartoon.points, total * 3),
  };
}

/** Cartoon segments of one group as [{ kind, points: [[x,y,z], ...] }] in nanometres. */
export function segmentsOf(group, buffer) {
  const { points } = unpackGroup(group, buffer);
  const out = [];
  let at = 0;
  group.cartoon.lengths.forEach((count, i) => {
    const pts = [];
    for (let k = 0; k < count; k += 1, at += 3) {
      pts.push([points[at] * QUANTUM_NM, points[at + 1] * QUANTUM_NM, points[at + 2] * QUANTUM_NM]);
    }
    out.push({ kind: group.cartoon.kinds[i], points: pts });
  });
  return out;
}
