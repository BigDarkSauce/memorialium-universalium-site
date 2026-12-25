/**
 * The emblem of a volume: a small engraved roundel computed from the course id. Pure: returns
 * path data in a 100 x 100 box; the hub inks it. The same id always gives the same emblem.
 */
import { stream } from '../../core/util/rng.js';

const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);
const MOTIFS = Object.freeze(['sun', 'star', 'eye', 'spiral', 'lozenge', 'knot']);
const C = 50;
const TAU = Math.PI * 2;
const r2 = (n) => Math.round(n * 100) / 100;

function polar(radius, angle) {
  return [r2(C + radius * Math.cos(angle)), r2(C + radius * Math.sin(angle))];
}

function closed(points) {
  return `M${points.map((p) => p.join(' ')).join('L')}Z`;
}

/** A rosette: r(theta) = base + swing * cos(folds * theta + turn), sampled finely enough to read as a curve. */
function rosette(base, swing, folds, turn) {
  const n = Math.max(48, folds * 14);
  return closed(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    return polar(base + swing * Math.cos(folds * a + turn), a);
  }));
}

function circle(radius) {
  return `M${r2(C - radius)} ${C}a${radius} ${radius} 0 1 0 ${r2(radius * 2)} 0a${radius} ${radius} 0 1 0 ${r2(-radius * 2)} 0Z`;
}

function ticks(inner, outer, count, turn) {
  return Array.from({ length: count }, (_, i) => {
    const a = turn + (i / count) * TAU;
    return `M${polar(inner, a).join(' ')}L${polar(outer, a).join(' ')}`;
  }).join('');
}

function motifPath(motif, folds, turn) {
  switch (motif) {
    case 'star': {
      const n = Math.max(5, folds);
      return closed(Array.from({ length: n * 2 }, (_, i) => polar(i % 2 ? 3.6 : 9, turn + (i / (n * 2)) * TAU)));
    }
    case 'eye':
      return `M${C - 9} ${C}Q${C} ${C - 9} ${C + 9} ${C}Q${C} ${C + 9} ${C - 9} ${C}Z${circle(2.6)}`;
    case 'spiral': {
      const pts = Array.from({ length: 40 }, (_, i) => polar(1 + (i / 39) * 8.5, turn + (i / 39) * TAU * 2.25));
      return `M${pts.map((p) => p.join(' ')).join('L')}`;
    }
    case 'lozenge':
      return [0, 1, 2, 3].map((k) => {
        const a = turn + (k / 4) * TAU;
        return closed([polar(2, a), polar(6, a - 0.32), polar(10, a), polar(6, a + 0.32)]);
      }).join('');
    case 'knot':
      return [0, 1, 2].map((k) => {
        const [x, y] = polar(3.4, turn + (k / 3) * TAU);
        return `M${r2(x - 4.6)} ${y}a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z`;
      }).join('');
    default:
      return `${circle(5.5)}${ticks(7.5, 10.5, 12, turn)}`;
  }
}

/**
 * @typedef {{ d: string, as: 'frame'|'line'|'hair'|'wash'|'hatch'|'solid'|'solid-inverse'|'line-inverse' }} EmblemPath
 *   solid is an ink disc; the -inverse kinds are drawn in paper on top of it
 */

/**
 * Compute an emblem.
 * @param {string} id the course id (any non-empty string)
 * @returns {{ id: string, tone: 'a'|'b'|'c'|'d'|'e', folds: number, motif: string, hatchAngle: number, paths: EmblemPath[] }}
 */
export function emblem(id) {
  const rng = stream(`emblem/${String(id)}`);
  const tone = rng.pick(TONES);
  const folds = rng.int(5, 12);
  const motif = rng.pick(MOTIFS);
  const turn = rng.range(0, TAU);
  const outerSwing = rng.range(4.5, 8.5);
  const innerFolds = rng.pick([folds, folds * 2, Math.max(3, Math.round(folds / 2))]);
  const innerSwing = rng.range(1.8, 4.2);
  const paths = [
    { d: circle(47), as: 'frame' },
    { d: circle(44), as: 'hair' },
    { d: ticks(40, 44, folds * 4, turn), as: 'hair' },
    { d: rosette(30, outerSwing, folds, turn), as: 'wash' },
    { d: rosette(30, outerSwing, folds, turn), as: 'line' },
    { d: rosette(19.5, innerSwing, innerFolds, turn + Math.PI / folds), as: 'hatch' },
    { d: rosette(19.5, innerSwing, innerFolds, turn + Math.PI / folds), as: 'line' },
    { d: ticks(12.5, 30 - outerSwing, folds, turn + Math.PI / folds), as: 'hair' },
    { d: circle(12.5), as: 'solid' },
    { d: motifPath(motif, folds, turn), as: motif === 'spiral' ? 'line-inverse' : 'solid-inverse' },
  ];
  return { id: String(id), tone, folds, motif, hatchAngle: Math.round(rng.range(20, 160)), paths };
}
