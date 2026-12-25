/** A 1.5 V cell held in brass clips on a wooden cradle, with a binding post at each end. */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, sleeve, bindingPost, mesh } from '../_prim/index.js';
import { wrapLabel } from '../../look/textures.js';
import { POST_S } from './ports.js';

const R = 1.6;
const LEN = 6.0;
const CY = 2.3;
const POST_X = 4.4;

/** The voltage printed on the cell: S0's 1.5 V unless the spec states the source's own (`params.mark`, '' for none). */
const markOf = (params) => (typeof params.mark === 'string' ? params.mark.slice(0, 12) : '1.5 V');

function label(mark) {
  return wrapLabel(
    [{ from: 0, to: 1, colour: '#1d1c1b' }, { from: 0, to: 0.36, colour: '#c9862a' }, { from: 0.35, to: 0.36, colour: '#e8b65a' }],
    [...(mark ? [{ at: 0.66, text: mark, colour: '#efe7d6', px: 44 }] : []), { at: 0.17, text: '+', colour: '#1d1c1b', px: 64 }],
  );
}

export function build(ctx, params = {}) {
  const group = new THREE.Group();
  const { mat } = ctx;
  const mark = markOf(params);
  group.add(mesh(rbox(9.8, 0.6, 3.2, 0.12), mat('woodDark'), { pos: [0, 0.3, 0] }));
  for (const x of [-2.2, 2.2]) group.add(mesh(rbox(0.9, 0.9, 2.8, 0.1), mat('wood'), { pos: [x, 1.05, 0] }));
  const body = mesh(sleeve(R, LEN), mat('label', { id: mark === '1.5 V' ? 'battery' : `battery-${mark || 'blank'}`, map: label(mark) }), { pos: [0, CY, 0], rot: [0, 0, -Math.PI / 2] });
  group.add(body);
  ctx.line.outline(body, 0x1d1c1b);
  const plus = lathe([[0, 0], [R, 0], [R * 0.98, 0.12], [R * 0.62, 0.2], [0.58, 0.22], [0.58, 0.55], [0, 0.58]], { fillet: 0.05 });
  group.add(mesh(plus, mat('tin'), { pos: [LEN / 2, CY, 0], rot: [0, 0, -Math.PI / 2] }));
  const minus = lathe([[0, 0], [R, 0], [R * 0.99, 0.1], [0, 0.12]], { fillet: 0.05 });
  group.add(mesh(minus, mat('tin'), { pos: [-LEN / 2, CY, 0], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) {
    const clipX = s > 0 ? LEN / 2 + 0.66 : -(LEN / 2 + 0.2);
    group.add(mesh(rbox(0.16, 2.9, 2.0, 0.06), mat('brass'), { pos: [clipX, 1.95, 0] }));
    group.add(mesh(rbox(Math.abs(POST_X - Math.abs(clipX)) + 0.3, 0.1, 0.6, 0.04), mat('brass'), { pos: [(s * (Math.abs(clipX) + POST_X)) / 2, 0.64, 0] }));
    group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * POST_X, 0.6, 0] }));
  }
  return { group, anchor: [0, CY + R + 0.4, 0] };
}
