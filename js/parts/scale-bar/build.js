/**
 * A scale bar: a bar exactly `length` nanometres long with an end tick at each end, drawn in the ink of the
 * plate's lines. It is a drawing convention, not a claim: its length is exact by construction, and the stage
 * names it ("5 nm") with a tag beside its anchor.
 *
 * params { length } in nm (1 to 50).
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox } from '../_prim/index.js';
import { BAR } from './ports.js';

const INK = 0x2b2620;
const MIN_LENGTH = 1;
const MAX_LENGTH = 50;
const ROUND_NM = 0.02;

export function build(ctx, params = {}) {
  const length = Number(params.length);
  if (!Number.isFinite(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new RangeError(`scale-bar length must be ${MIN_LENGTH} to ${MAX_LENGTH} nm, got ${params.length}`);
  }
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: INK });
  const barGeometry = rbox(length, BAR.height, BAR.depth, ROUND_NM, 1);
  const tickGeometry = rbox(BAR.height, BAR.tick, BAR.depth, ROUND_NM, 1);
  const bar = new THREE.Mesh(barGeometry, material);
  bar.position.set(0, BAR.y, 0);
  const ticks = [-length / 2, length / 2].map((x) => {
    const t = new THREE.Mesh(tickGeometry, material);
    t.position.set(x, BAR.y, 0);
    return t;
  });
  for (const m of [bar, ...ticks]) { m.raycast = () => {}; group.add(m); }
  return {
    group,
    anchor: [0, BAR.y - 0.5, 0],
    footprint: [],
    sheet: { id: 'scale-bar', fidelity: 'F4', source: 'a drawing convention: exact by construction', unverified: [] },
    dispose() { barGeometry.dispose(); tickGeometry.dispose(); material.dispose(); },
  };
}
