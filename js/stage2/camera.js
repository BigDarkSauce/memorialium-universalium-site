/**
 * Camera for the stage. It frames the WHOLE subject of a spec once and then holds: revealing a body
 * never moves the view (note 21: the camera holds unless the subject leaves the frame). It is refitted
 * only when the pose, the canvas or the safe rectangle changes.
 */
import * as THREE from '../../vendor/three/three.module.js';
import { allowance, fitScale, placement } from './fit.js';

const REFINE_STEPS = 4;

const corners = (box) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(
  i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z,
));

/** Extent of the projected points in NDC for the camera as it stands. */
function projectedExtent(camera, points) {
  const lo = { x: Infinity, y: Infinity };
  const hi = { x: -Infinity, y: -Infinity };
  const p = new THREE.Vector3();
  for (const c of points) {
    p.copy(c).project(camera);
    lo.x = Math.min(lo.x, p.x); hi.x = Math.max(hi.x, p.x);
    lo.y = Math.min(lo.y, p.y); hi.y = Math.max(hi.y, p.y);
  }
  return { halfX: (hi.x - lo.x) / 2, halfY: (hi.y - lo.y) / 2, midX: (hi.x + lo.x) / 2, midY: (hi.y + lo.y) / 2 };
}

/**
 * fitCamera(camera, box, pose, size, safeRect)
 *   box       THREE.Box3 of everything the spec can draw
 *   boxes     optional: the box of each body, for a tighter fit than the union's corners
 *   sample    optional: world points of what is drawn (THREE.Vector3[]); used instead of the box corners
 *   pose      { dir, up, fov } from poses.js
 *   size      { w, h } of the canvas in CSS px
 *   safeRect  { x, y, w, h } in CSS px inside the canvas: the subject is framed inside it
 */
export function fitCamera(camera, box, pose, size, safeRect, boxes = [box], sample = null) {
  const safe = safeRect ?? { x: 0, y: 0, w: size.w, h: size.h };
  const centre = box.getCenter(new THREE.Vector3());
  const radius = Math.max(1e-6, box.getSize(new THREE.Vector3()).length() / 2);
  const dir = new THREE.Vector3(...pose.dir);
  // A sample of what is really drawn frames tighter than box corners, which stand far outside a tilted body.
  const points = sample?.length ? sample : boxes.flatMap(corners);
  // The subject may use only the safe rectangle's share of the frame.
  const allow = allowance(size, safe);

  camera.fov = pose.fov;
  camera.aspect = size.w / size.h;
  camera.up.set(...pose.up);
  camera.clearViewOffset();
  let distance = radius / Math.tan(THREE.MathUtils.degToRad(pose.fov) / 2);
  let extent = null;
  for (let i = 0; i < REFINE_STEPS; i += 1) {
    camera.near = Math.max(distance - radius * 1.5, distance * 0.01);
    camera.far = distance + radius * 3;
    camera.position.copy(centre).addScaledVector(dir, distance);
    camera.lookAt(centre);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    extent = projectedExtent(camera, points);
    const scale = fitScale(extent, allow);
    if (Math.abs(scale - 1) < 0.002) break;
    // In perspective the image shrinks a little faster than 1/distance; iterate.
    distance = Math.max(radius * 0.2, distance * scale);
  }
  // A perspective view of a box is not centred on the box's centre: place what is drawn in the safe rectangle.
  const at = placement(safe, (extent.halfY * size.h) / 2, safe.fit ?? 'centre');
  const offsetX = size.w / 2 + (extent.midX * size.w) / 2 - at.x;
  const offsetY = size.h / 2 - (extent.midY * size.h) / 2 - at.y;
  if (Math.abs(offsetX) > 0.5 || Math.abs(offsetY) > 0.5) camera.setViewOffset(size.w, size.h, offsetX, offsetY, size.w, size.h);
  camera.updateProjectionMatrix();
  // CSS px per world unit at the subject's centre, across the view: what a stroke's width is measured against.
  const span = 2 * distance * Math.tan(THREE.MathUtils.degToRad(pose.fov) / 2);
  return { centre, radius, distance, pxPerUnit: size.h / span };
}

/** Is every corner of the box inside the safe rectangle, for the camera as it stands? */
export function insideSafeRect(camera, box, size, safeRect) {
  const p = new THREE.Vector3();
  return corners(box).every((c) => {
    p.copy(c).project(camera);
    const x = (p.x * 0.5 + 0.5) * size.w;
    const y = (-p.y * 0.5 + 0.5) * size.h;
    return x >= safeRect.x - 1 && x <= safeRect.x + safeRect.w + 1 && y >= safeRect.y - 1 && y <= safeRect.y + safeRect.h + 1;
  });
}
