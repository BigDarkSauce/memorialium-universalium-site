// Chooses the view direction about the membrane normal that overlaps the named subunits least in the side view.
// The compiled parts' frame (azimuth 0) is kept as the reference; this prints the overlap metric for every 5 degrees.
//   node azimuth.mjs [id ...]
import { framed, IDS } from './common.mjs';

const HALF = 1.55;
const SETS = {
  psii: ['A', 'D', 'B', 'C', 'O', 'U', 'V'],
  cytb6f: ['A', 'B', 'C', 'D', 'I', 'J', 'K', 'L'],
  psi: ['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4'],
  'atp-synthase': ['A', 'B', 'C', 'D', 'E', 'F', 'a', 'b', 'p', 'g', 'd', 'e'],
};
const pc = (arr, t) => arr[Math.min(arr.length - 1, Math.max(0, Math.round(t * (arr.length - 1))))];
const span = (xs) => { if (xs.length < 40) return null; const s = [...xs].sort((a, b) => a - b); return [pc(s, 0.1), pc(s, 0.9)]; };

export function overlapAt(f, chains, theta) {
  const c = Math.cos(theta); const s = Math.sin(theta);
  const per = chains.map((ch) => {
    const pts = f.struct.atoms.filter((a) => a.chain === ch).map((a) => { const p = f.toFrame(a.p); return [p[0] * c + p[2] * s, p[1]]; });
    return { lumen: span(pts.filter((p) => p[1] > HALF).map((p) => p[0])), mem: span(pts.filter((p) => Math.abs(p[1]) <= HALF).map((p) => p[0])), stroma: span(pts.filter((p) => p[1] < -HALF).map((p) => p[0])) };
  });
  let total = 0;
  for (let i = 0; i < per.length; i += 1) for (let j = i + 1; j < per.length; j += 1) {
    for (const k of ['lumen', 'mem', 'stroma']) { const a = per[i][k]; const b = per[j][k]; if (a && b) total += Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])); }
  }
  return total;
}

if (process.argv[1].endsWith('azimuth.mjs')) {
  for (const id of process.argv.slice(2).length ? process.argv.slice(2) : IDS) {
    const f = framed(id); const row = [];
    for (let d = 0; d < 180; d += 5) row.push([d, Math.round(overlapAt(f, SETS[id], (d * Math.PI) / 180) * 10) / 10]);
    const best = row.reduce((a, b) => (b[1] < a[1] ? b : a));
    console.log(id, 'azimuth 0:', row[0][1], 'best', best.join(' deg: '), '|', row.map((r) => `${r[0]}:${r[1]}`).join(' '));
  }
}
