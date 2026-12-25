/** Axial resistor with colour bands, its leads bent down to two binding posts. */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, lathe, tube, bindingPost, mesh } from '../_prim/index.js';
import { banded } from '../../look/textures.js';
import { POST_S } from './ports.js';

const LEN = 3.6;
const CY = 2.6;
const BANDS = [{ at: 0.27, colour: '#6b3a1e' }, { at: 0.38, colour: '#151515' }, { at: 0.49, colour: '#c0392b' }, { at: 0.72, colour: '#c9a640' }];

/** Dog-bone profile sampled evenly along the body, so the band texture is linear in length. */
function bodyProfile(samples = 64) {
  const out = [];
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    const e = Math.min(t, 1 - t);
    const cap = Math.sqrt(Math.max(0, 1 - (Math.max(0, 0.07 - e) / 0.07) ** 2));
    const bulge = 0.5 + 0.13 * Math.exp(-(((e - 0.13) / 0.07) ** 2));
    out.push([bulge * cap, t * LEN]);
  }
  return out;
}

export function build(ctx) {
  const group = new THREE.Group();
  const { mat } = ctx;
  group.add(mesh(rbox(7.0, 0.9, 2.4, 0.14), mat('woodDark'), { pos: [0, 0.45, 0] }));
  for (const s of [-1, 1]) group.add(mesh(bindingPost(POST_S), mat('brass'), { pos: [s * 2.7, 0.9, 0] }));
  const map = banded('#d6bf94', BANDS.map((b) => ({ ...b, width: 0.05 })));
  const body = mesh(lathe(bodyProfile(), { filletAll: false, segments: 48 }), mat('label', { id: 'resistor', map }), { pos: [-LEN / 2, CY, 0], rot: [0, 0, -Math.PI / 2] });
  group.add(body);
  ctx.line.outline(body, 0x6b5434);
  for (const s of [-1, 1]) {
    const lead = [[(s * LEN) / 2, CY, 0], [s * 2.25, CY, 0], [s * 2.62, CY - 0.3, 0], [s * 2.7, CY - 0.8, 0], [s * 2.7, 1.25, 0]];
    group.add(mesh(tube(lead, 0.065, { tubular: 40, radial: 8 }), mat('tin')));
  }
  return { group, anchor: [0, CY + 1.2, 0] };
}
