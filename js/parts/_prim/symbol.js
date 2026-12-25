/**
 * Draws a part's schematic symbol (its `schematic.js` data) as flat ink on the paper plane, and a wire's
 * run as a ribbon that can bend. A symbol is another picture of the same body: it is built with the body,
 * shown with it and freed with it. It adds no id (law 14).
 *
 *   buildSymbol(data)  -> { group, setInk(0..1), setState({ open?, glow? }), setPixelScale(px), dispose() }
 *   buildRun(n, colour, width) -> { mesh, set(points), setInk(0..1), setPixelScale(px), dispose() }
 *
 * setPixelScale(px per world unit): a stroke is never drawn thinner than MIN_STROKE_PX (fit.js), so a
 * schematic stays legible on a phone.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ribbonPositions, ribbonIndices, discPositions } from './stroke-math.js';
import { strokeScale } from '../../stage2/fit.js';

const STROKE = 0.12;
const DOT = 0.17;
/** Ink lies just above the paper, and above a board that has begun to rise through it. */
const INK_Y = 0.03;

const ink = (colour) => new THREE.MeshBasicMaterial({ color: colour, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });

function ribbon(pts, width, closed = false) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(ribbonPositions(pts, width, { closed, y: INK_Y }), 3));
  g.setIndex(ribbonIndices(pts.length, closed));
  return g;
}

function fan(centre, radius, y = INK_Y) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(discPositions(centre, radius, 20, y), 3));
  return g;
}

function flat(geometry, material) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 4;
  m.raycast = () => {};
  return m;
}

/** An unseen pad the size of the symbol, so a click anywhere on it picks the body. */
function pad([x0, z0, x1, z1]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([x0, 0, z0, x0, 0, z1, x1, 0, z1, x1, 0, z0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  m.visible = false;
  return m;
}

export function buildSymbol(data) {
  const group = new THREE.Group();
  group.name = 'symbol';
  const materials = new Map();
  const mat = (colour) => { if (!materials.has(colour)) materials.set(colour, ink(colour)); return materials.get(colour); };

  const strokes = data.strokes.map((s) => ({ pts: s.pts, w: s.w ?? STROKE, closed: Boolean(s.closed), mesh: flat(ribbon(s.pts, s.w ?? STROKE, s.closed), mat(s.colour)) }));
  for (const s of strokes) group.add(s.mesh);
  for (const d of data.dots ?? []) group.add(flat(fan(d, DOT), mat(0x1d1a26)));

  let glow = null;
  if (data.glow) {
    glow = flat(fan(data.glow.centre, data.glow.radius, INK_Y / 2), ink(data.glow.colour));
    glow.material.opacity = 0;
    glow.renderOrder = 3;
    group.add(glow);
  }

  let blade = null;
  if (data.blade) {
    const { hinge, tip, colour, w } = data.blade;
    const length = Math.hypot(tip[0] - hinge[0], tip[1] - hinge[1]);
    blade = new THREE.Group();
    blade.position.set(hinge[0], 0, hinge[1]);
    const bladeStroke = { pts: [[0, 0], [length, 0]], w: w ?? STROKE, closed: false, mesh: flat(ribbon([[0, 0], [length, 0]], w ?? STROKE), mat(colour)) };
    strokes.push(bladeStroke);
    blade.add(bladeStroke.mesh);
    group.add(blade);
  }
  if (data.pad) group.add(pad(data.pad));

  const state = { ink: 1, glow: 0 };
  const paint = () => {
    for (const m of materials.values()) m.opacity = state.ink;
    if (glow) glow.material.opacity = state.ink * state.glow * 0.85;
    group.visible = state.ink > 0.01;
  };

  return {
    group,
    setInk(k) { state.ink = Math.max(0, Math.min(1, k)); paint(); },
    /** open: 0 (closed) .. 1 (fully open). glow: 0..1. */
    setState({ open, glow: g } = {}) {
      // a positive turn about +y carries +x towards -z: up the page in the diagram
      if (blade && Number.isFinite(open)) blade.rotation.y = data.blade.openAngle * Math.max(0, Math.min(1, open));
      if (Number.isFinite(g)) { state.glow = Math.max(0, Math.min(1, g)); paint(); }
    },
    /** Widen every stroke to the least width that reads at `pxPerUnit` CSS px per world unit. */
    setPixelScale(pxPerUnit) {
      for (const s of strokes) {
        const position = s.mesh.geometry.attributes.position;
        position.array.set(ribbonPositions(s.pts, s.w * strokeScale(s.w, pxPerUnit), { closed: s.closed, y: INK_Y }));
        position.needsUpdate = true;
      }
    },
    dispose() {
      for (const m of materials.values()) m.dispose();
      if (glow) glow.material.dispose();
      group.traverse((o) => { if (o.isMesh && !o.visible) o.material.dispose(); });
    },
  };
}

/** A ribbon of `n` points whose path can be set again and again: a wire that bends as the object rises. */
export function buildRun(n, colour, width = 0.17) {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
  position.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setIndex(ribbonIndices(n));
  const material = ink(colour);
  const mesh = flat(geometry, material);
  mesh.frustumCulled = false;
  let widen = 1;
  let last = null;
  const draw = () => {
    position.array.set(ribbonPositions(last, width * widen, { y: INK_Y }));
    position.needsUpdate = true;
  };
  return {
    mesh,
    set(points) { last = points; draw(); },
    setPixelScale(pxPerUnit) { widen = strokeScale(width, pxPerUnit); if (last) draw(); },
    setInk(k) { material.opacity = Math.max(0, Math.min(1, k)); mesh.visible = k > 0.01; },
    dispose() { material.dispose(); },
  };
}
