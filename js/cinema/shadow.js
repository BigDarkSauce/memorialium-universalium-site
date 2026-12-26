/**
 * The key light's shadow: one small depth picture (1024 squared) of the solid bodies seen from the light, drawn before the frame
 * and read by every surface (js/cinema/surfaces.js `lit`). Without it nothing on the stage touches anything: a post
 * hovers, a pan floats. Grains, letters and water throw none. It holds no state between frames, so a frame stays a pure
 * function of its description. A body that is still appearing throws a shadow as thin as itself (dithered by its solidity).
 *
 *   createShadow(THREE, renderer) -> { draw(scene, casters, camera, look), texture, matrix, params, dispose() }
 */
const SIZE = 1024; const DEPTH = 60; const L = [-0.4364, 0.7758, 0.4364]; // the light of js/cinema/surfaces.js

const VERT = `varying float vD; void main() {
  #ifdef USE_INSTANCING
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #else
    vec4 w = modelMatrix * vec4(position, 1.0);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w; vD = gl_Position.z * 0.5 + 0.5; }`;
const FRAG = `uniform float uSolid; varying float vD;
void main() {
  if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > uSolid) discard;
  vec4 e = fract(vec4(1.0, 255.0, 65025.0, 16581375.0) * min(vD, 0.999999)); e -= e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0);
  gl_FragColor = e;
}`;

export function createShadow(THREE, renderer) {
  const target = new THREE.WebGLRenderTarget(SIZE, SIZE, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, DEPTH); const matrix = new THREE.Matrix4(); const params = new THREE.Vector3();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const stage = new THREE.Scene(); const pool = []; const clear = new THREE.Color(); const right = new THREE.Vector3(); const upv = new THREE.Vector3(); const at = new THREE.Vector3();
  const matOf = (i) => { while (pool.length <= i) pool.push(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uSolid: { value: 1 } }, side: THREE.DoubleSide })); return pool[i]; };

  function draw(scene, casters, camera, look) {
    if (!casters.length) { params.z = 0; return; }
    // The picture covers what the camera sees round its look point, moved by whole texels so shadows do not crawl.
    const dist = Math.hypot(camera.position.x - look[0], camera.position.y - look[1], camera.position.z - look[2]);
    const half = Math.min(16, Math.max(3, dist * Math.tan((camera.fov * Math.PI) / 360) * Math.max(1, camera.aspect) * 1.25));
    cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.updateProjectionMatrix();
    cam.position.set(L[0], L[1], L[2]); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    right.setFromMatrixColumn(cam.matrixWorld, 0); upv.setFromMatrixColumn(cam.matrixWorld, 1); at.set(look[0], look[1], look[2]);
    const step = (2 * half) / SIZE; const sx = Math.round(at.dot(right) / step) * step - at.dot(right); const sy = Math.round(at.dot(upv) / step) * step - at.dot(upv);
    at.addScaledVector(right, sx).addScaledVector(upv, sy);
    cam.position.set(at.x + L[0] * DEPTH * 0.5, at.y + L[1] * DEPTH * 0.5, at.z + L[2] * DEPTH * 0.5); cam.updateMatrixWorld();
    matrix.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    params.set(1.5 / SIZE, half, 1);
    const own = [];
    casters.forEach((c, i) => { const m = matOf(i); m.uniforms.uSolid.value = c.solid; c.obj.traverse((o) => { if (o.isMesh) { own.push([o, o.material]); o.material = m; } }); stage.add(c.obj); });
    renderer.getClearColor(clear); const alpha = renderer.getClearAlpha();
    renderer.setRenderTarget(target); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(stage, cam);
    renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha);
    for (const [o, m] of own) o.material = m; for (const c of casters) scene.add(c.obj);
  }
  return { draw, texture: target.texture, matrix, params, dispose() { target.dispose(); for (const m of pool) m.dispose(); } };
}
