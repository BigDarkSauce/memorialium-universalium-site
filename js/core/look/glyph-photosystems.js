/**
 * Photosystem II and photosystem I as schematics, each with a silhouette that follows what the structure shows and
 * stays inside the part's own footprint (the slider's blend registers with the real shape). Pure.
 *
 *   PSII (one monomer of the dimer, as the model is): a tall D1/D2 core with the CP47 and CP43 antenna proteins as low
 *     shoulders on either side, and the oxygen-evolving cap (PsbO, PsbU, PsbV) as a dome on the lumen side.
 *   PSI (core plus Lhca antenna): one broad PsaA/PsaB body, the Lhca antenna bulging at its sides, and the stromal
 *     ridge (PsaC, PsaD, PsaE) as three bumps on the stroma side, each measured from a third of the ridge's atoms.
 * Both halves of a body share a tone (they are one kind of protein); a different tone means a different kind.
 */
import { superellipse, diamond } from './contour.js';
import { pointsOf, boxOf, centroidOf } from './glyph-measure.js';
import { piece, mark, frontOf, reboxed, SEAT_NM, CAP_N } from './glyph-parts.js';

const byId = (...ids) => (g) => ids.includes(g.id);
const WING_ABOVE_NM = 0.8;
const RIDGE_BUMPS = 3;
const BELT_REACH_NM = 1.2;

function psiiGlyph(groups, sites, half) {
  const core = boxOf(pointsOf(groups, byId('d1', 'd2')));
  const wings = ['cp47', 'cp43']
    .map((gid) => ({ gid, c: centroidOf(pointsOf(groups, byId(gid))), box: boxOf(pointsOf(groups, byId(gid), { hi: half + WING_ABOVE_NM })) }))
    .filter((w) => w.box)
    .sort((a, b) => a.c[0] - b.c[0]);
  const z = core.cz;
  const units = wings.map((w, i) => piece({ id: `psii.wing${i}`, part: 'body', role: 'antenna', tone: 0, box: w.box, z, layer: 0 }));
  units.push(piece({ id: 'psii.core', role: 'core', tone: 0, box: core, n: 3, z, layer: 1 }));
  const capBox = boxOf(pointsOf(groups, byId('psbo', 'psbu', 'psbv'), { lo: half + 0.5 }));
  if (capBox) {
    units.push(piece({ id: 'psii.cap', part: 'domain', role: 'cap', tone: 0, box: reboxed(capBox, { y0: core.y1 - SEAT_NM }), n: CAP_N, z, layer: 2, shape: { top: 0.82 } }));
  }
  const front = frontOf(units);
  const named = sites?.named ?? {};
  if (named.p680) units.push(mark('centre', 'psii.p680', named.p680, diamond(1.5, 1.9), front));
  if (named.oec) units.push(mark('oec', 'psii.oec', named.oec, superellipse(1.0, 1.0, 2, 20), front));
  return { units };
}

/** The ridge's atoms split into `n` equal-count runs along x: one box per run, left to right. */
function ridgeBoxes(groups, n) {
  const pts = pointsOf(groups, byId('ridge'));
  const idx = Array.from({ length: Math.floor(pts.length / 3) }, (_, i) => i).sort((a, b) => pts[a * 3] - pts[b * 3]);
  const per = Math.floor(idx.length / n);
  return Array.from({ length: n }, (_, k) => {
    const run = idx.slice(k * per, k === n - 1 ? idx.length : (k + 1) * per);
    return boxOf(Float64Array.from(run.flatMap((i) => [pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]])), 0.02);
  }).filter(Boolean);
}

function psiGlyph(groups, sites) {
  const body = boxOf(pointsOf(groups, byId('psaA', 'psaB')));
  const z = body.cz;
  const units = [piece({ id: 'psi.body', role: 'core', tone: 0, box: body, n: 3.4, z, layer: 1, shape: { top: 0.9, bottom: 1 } })];
  ridgeBoxes(groups, RIDGE_BUMPS).forEach((b, i) => {
    units.push(piece({ id: `psi.ridge${i}`, part: 'domain', role: 'cap', tone: 0, box: reboxed(b, { y1: body.y0 + SEAT_NM }), n: CAP_N, z, layer: 0 }));
  });
  const a = boxOf(pointsOf(groups, (g) => g.role === 'antenna'));
  if (a) {
    // The Lhca antenna stands out of the core on each side where its own extent reaches past it, as a bulge hugging the body.
    if (body.x0 - a.x0 >= BELT_REACH_NM) units.push(piece({ id: 'psi.belt0', part: 'belt', role: 'antenna', tone: 0, box: reboxed(a, { x1: body.x0 + SEAT_NM }), n: 2.2, z, layer: 0 }));
    if (a.x1 - body.x1 >= BELT_REACH_NM) units.push(piece({ id: 'psi.belt1', part: 'belt', role: 'antenna', tone: 0, box: reboxed(a, { x0: body.x1 - SEAT_NM }), n: 2.2, z, layer: 0 }));
  }
  const front = frontOf(units);
  const named = sites?.named ?? {};
  if (named.p700) units.push(mark('centre', 'psi.p700', named.p700, diamond(1.5, 1.9), front));
  return { units };
}

export { psiiGlyph, psiGlyph };
