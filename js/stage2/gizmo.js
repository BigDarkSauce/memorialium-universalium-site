/**
 * Orientation glyph: three short arms that turn with the view, drawn in the top left corner of the safe rectangle in
 * every lit (3D) pose, so a learner who has turned the object can see which way is up and which is front.
 * The arm along +y is the long one (for a membrane: towards the side named `above`). No words: the shell
 * labels it from stage.orientation().
 */
import * as THREE from '../../vendor/three/three.module.js';
import { cyl, ball, merge, mesh } from '../parts/_prim/index.js';

const SIZE_PX = 54;
const MARGIN_PX = 10;
const ARMS = Object.freeze([
  { axis: 'x', colour: 0x8a8378, length: 0.62, rot: [0, 0, -Math.PI / 2] },
  { axis: 'y', colour: 0x2f6f73, length: 1, rot: [0, 0, 0] },
  { axis: 'z', colour: 0x4d5a8c, length: 0.62, rot: [Math.PI / 2, 0, 0] },
]);

export function createGizmo() {
  const scene = new THREE.Scene();
  const eye = new THREE.OrthographicCamera(-1.25, 1.25, 1.25, -1.25, 0.1, 10);
  const materials = [];
  for (const arm of ARMS) {
    const material = new THREE.MeshBasicMaterial({ color: arm.colour, toneMapped: false });
    materials.push(material);
    const geometry = merge([cyl(0.07, arm.length, { bevel: 0.02, segments: 10 }), ball(0.13, 10, 8).translate(0, arm.length, 0)]);
    scene.add(mesh(geometry, material, { rot: arm.rot, cast: false, receive: false }));
  }
  const dir = new THREE.Vector3();

  return {
    /** Draw the glyph over the frame just rendered. `rect` is the safe rectangle in CSS px, `size` the canvas in CSS px. */
    draw(renderer, camera, rect, size) {
      camera.getWorldDirection(dir);
      eye.position.copy(dir).multiplyScalar(-4);
      eye.quaternion.copy(camera.quaternion);
      eye.updateMatrixWorld(true);
      const x = rect.x + MARGIN_PX;
      // Top left of the safe rectangle: the subject may stand on its foot.
      const y = size.h - rect.y - MARGIN_PX - SIZE_PX;
      const autoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.setViewport(x, y, SIZE_PX, SIZE_PX);
      renderer.render(scene, eye);
      renderer.setViewport(0, 0, size.w, size.h);
      renderer.autoClear = autoClear;
    },
    dispose() {
      for (const m of materials) m.dispose();
      scene.traverse((o) => o.geometry?.dispose?.());
    },
  };
}
