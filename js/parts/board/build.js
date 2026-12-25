/** Wooden board. The root body of a bench-top assembly. */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, mesh } from '../_prim/index.js';
import { SIZE } from './ports.js';

export function build(ctx) {
  const group = new THREE.Group();
  const body = mesh(rbox(SIZE.w, SIZE.h, SIZE.d, 0.35, 4), ctx.mat('wood'), { pos: [0, -SIZE.h / 2, 0] });
  group.add(body);
  ctx.line.outline(body, 0x8a5a30);
  return { group, anchor: [0, 0.4, -SIZE.d / 2 + 1] };
}
