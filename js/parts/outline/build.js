/**
 * An outline: the place of something a lesson names and does not draw (fidelity F0). It is an empty box
 * drawn as its edges over a faint wash, so nobody takes it for the shape of the real thing. The shell labels it.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, mesh } from '../_prim/index.js';
import { SIZE } from './ports.js';

const INK = 0x6b6257;
const WASH = Object.freeze({ flat: 0.07, lifted: 0.06 });
const EDGE_ANGLE_DEG = 40;
const MIN_WIDTH = 2;
const MAX_WIDTH = 40;

export function build(ctx, params = {}) {
  const width = Number.isFinite(params.width) ? Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, params.width)) : SIZE.w;
  const group = new THREE.Group();
  const wash = ctx.mat('envelope', { colour: INK, ...WASH });
  const body = mesh(rbox(width, SIZE.h, SIZE.d, 0.5, 3), wash, { cast: false, receive: false });
  body.raycast = () => {};
  // Edges only: a hull line would show through the wash as a solid block.
  const ink = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.9 });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry, EDGE_ANGLE_DEG), ink);
  edges.raycast = () => {};
  group.add(body, edges);
  return {
    group,
    anchor: [0, SIZE.h / 2 + 0.6, 0],
    sheet: { id: 'outline', fidelity: 'F0', source: 'none: a placeholder for a thing named and not drawn', unverified: [] },
    dispose() { ctx.release?.(wash); ink.dispose(); },
  };
}
