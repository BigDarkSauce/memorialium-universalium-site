/**
 * The one light rig, tone mapping and environment (note 26 section 4). Every light in the product is
 * created in this file; a test forbids `new *Light` anywhere else.
 */
import * as THREE from '../../vendor/three/three.module.js';

const KEY = Object.freeze({ colour: 0xfff0da, intensity: 2.8, direction: [-8, 14, 9] });
const RIM = Object.freeze({ colour: 0xcfe0ff, intensity: 0.6, direction: [9, 6, -10] });
const HEMI = Object.freeze({ sky: 0xe8eef4, ground: 0x8a7258, intensity: 0.9 });
const ENVIRONMENT_INTENSITY = 0.35;
const EXPOSURE = 1.0;
const SHADOW_MAP = 2048;

/** A plain lit room, prefiltered once: soft boxes of light on grey walls. Ours, not a library's. */
function roomScene() {
  const scene = new THREE.Scene();
  const box = (w, h, d, x, y, z, colour, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: colour, side }));
    m.position.set(x, y, z);
    scene.add(m);
  };
  box(40, 24, 40, 0, 10, 0, 0x8d8a86, THREE.BackSide);
  const bright = new THREE.Color(0xffffff).multiplyScalar(14);
  const warm = new THREE.Color(0xffe2bd).multiplyScalar(9);
  const cool = new THREE.Color(0xcfe0ff).multiplyScalar(5);
  box(14, 0.4, 10, -4, 21.5, 2, bright);
  box(0.4, 9, 12, -19.5, 9, 4, warm);
  box(10, 7, 0.4, 6, 8, -19.5, cool);
  box(0.4, 5, 8, 19.5, 6, -6, cool);
  return scene;
}

function environment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = roomScene();
  const texture = pmrem.fromScene(room, 0.04).texture;
  room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  pmrem.dispose();
  return texture;
}

/**
 * createRig(renderer, scene) -> { key, setShade(s), frameShadow(centre, radius), lampLight(colour), dispose() }
 * lampLight(colour) -> { light, set(level), remove() }: remove() takes the light out of the rig for good.
 * setShade(0) is the flat diagram state (no light at all); setShade(1) the lit object.
 */
export function createRig(renderer, scene) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const env = environment(renderer);
  scene.environment = env;

  const hemi = new THREE.HemisphereLight(HEMI.sky, HEMI.ground, HEMI.intensity);
  const key = new THREE.DirectionalLight(KEY.colour, KEY.intensity);
  key.castShadow = true;
  key.shadow.mapSize.set(SHADOW_MAP, SHADOW_MAP);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight(RIM.colour, RIM.intensity);
  scene.add(hemi, key, key.target, rim);

  const lamps = [];
  let shade = 1;

  function setShade(s) {
    shade = Math.max(0, Math.min(1, s));
    hemi.intensity = HEMI.intensity * shade;
    key.intensity = KEY.intensity * shade;
    rim.intensity = RIM.intensity * shade;
    scene.environmentIntensity = ENVIRONMENT_INTENSITY * shade;
    key.castShadow = shade > 0.5;
    for (const lamp of lamps) lamp.light.intensity = lamp.level * shade;
  }

  /** Aim the key and its shadow box at the subject, so the shadow map covers it and no more. */
  function frameShadow(centre, radius) {
    const dir = new THREE.Vector3(...KEY.direction).normalize();
    key.target.position.copy(centre);
    key.position.copy(centre).addScaledVector(dir, radius * 3);
    rim.position.copy(centre).addScaledVector(new THREE.Vector3(...RIM.direction).normalize(), radius * 3);
    const cam = key.shadow.camera;
    cam.left = -radius; cam.right = radius; cam.top = radius; cam.bottom = -radius;
    cam.near = radius * 0.5; cam.far = radius * 6;
    cam.updateProjectionMatrix();
    key.shadow.normalBias = radius * 0.002;
  }

  /** A small local light for a part that glows (a lamp filament). Returns { light, set(level) }. */
  function lampLight(colour) {
    const lamp = { light: new THREE.PointLight(colour, 0, 0, 2), level: 0 };
    lamps.push(lamp);
    return {
      light: lamp.light,
      set(level) { lamp.level = level; lamp.light.intensity = level * shade; },
      remove() {
        const at = lamps.indexOf(lamp);
        if (at >= 0) lamps.splice(at, 1);
        lamp.light.removeFromParent();
        lamp.light.dispose?.();
      },
    };
  }

  setShade(1);
  return { key, setShade, frameShadow, lampLight, dispose() {
    env.dispose();
    scene.environment = null;
    scene.remove(hemi, key, key.target, rim);
    for (const lamp of lamps) lamp.light.dispose?.();
    lamps.length = 0;
    for (const light of [hemi, key, rim]) light.dispose?.();   // the key's shadow map is a render target: it holds GPU memory
  } };
}
