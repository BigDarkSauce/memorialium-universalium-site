// Three candidate looks over the same geometry.
//   pbr      soft physically based: env light (RoomEnvironment/PMREM), AgX, one soft shadow, bevels, flat colours, no lines
//   painted  painted albedo textures, stronger key, Neutral tone map, thin selective edge line (constant px inverted hull)
//   plate    the "textbook plate": pbr + restrained painted textures + edge darkening in the material (no hull) +
//            wrap light on organic matter + contact blobs + ground island + fog
import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/addons/RoomEnvironment.js';
import * as T from './tex.js';

export const LOOKS = ['pbr', 'painted', 'plate'];

const res = { value: new THREE.Vector2(1280, 800) };

// ------------------------------------------------------------------ shader patches
/** Darken where the surface turns away from the eye (silhouette/bevel accent) and optionally wrap the diffuse term. */
function patch(mat, { ink = 0, inkW = 0.3, inkColor = null, wrap = 0 }) {
  if (!ink && !wrap) return mat;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uInk = { value: ink }; sh.uniforms.uInkW = { value: inkW };
    sh.uniforms.uInkCol = { value: new THREE.Color(inkColor ?? 0x2a1f16) };
    sh.fragmentShader = 'uniform float uInk; uniform float uInkW; uniform vec3 uInkCol;\n' + sh.fragmentShader;
    if (wrap) {
      const chunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
        'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
        `float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + ${wrap.toFixed(3)} ) / ${(1 + wrap).toFixed(3)} );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', chunk);
    }
    if (ink) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
        { float ndv = abs( dot( normal, normalize( vViewPosition ) ) );
          float e = 1.0 - smoothstep( 0.0, uInkW, ndv );
          gl_FragColor.rgb = mix( gl_FragColor.rgb, gl_FragColor.rgb * uInkCol * 2.2, e * uInk ); }`);
    }
  };
  mat.customProgramCacheKey = () => `ink${ink ? 1 : 0}-w${inkW}-wrap${wrap}`;
  return mat;
}

/** Constant-pixel-width inverted hull, colour = darkened local colour. Works on Mesh and InstancedMesh. */
function hullMaterial(color, px) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(color) }, uPx: { value: px }, uRes: res },
    side: THREE.BackSide,
    vertexShader: `uniform float uPx; uniform vec2 uRes;
      void main() {
        vec4 p = vec4( position, 1.0 ); vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3( instanceMatrix ) * n;
        #endif
        vec4 clip = projectionMatrix * modelViewMatrix * p;
        vec3 vn = normalize( mat3( modelViewMatrix ) * n );
        vec2 d = ( projectionMatrix * vec4( vn, 0.0 ) ).xy;
        float l = length( d ); d = l > 1e-5 ? d / l : vec2( 0.0 );
        clip.xy += d * uPx * 2.0 / uRes * clip.w;
        clip.z += 0.0002 * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: `uniform vec3 uCol;
void main() {
  gl_FragColor = vec4( uCol, 1.0 );
  #include <colorspace_fragment>
}`,
  });
}

// ------------------------------------------------------------------ the look object
export function makeLook(name, renderer, scene) {
  const painted = name === 'painted';
  const plate = name === 'plate';
  const cache = new Map();
  const memo = (key, f) => { if (!cache.has(key)) cache.set(key, f()); return cache.get(key); };
  const tex = (k, f) => memo('tex:' + k, f);
  const texAmt = painted ? 1 : plate ? 0.55 : 0; // how much painted texture
  const ink = plate ? 0.55 : 0;

  // ---- renderer and colour management
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = name === 'pbr' ? THREE.AgXToneMapping : THREE.NeutralToneMapping;
  renderer.toneMappingExposure = name === 'pbr' ? 1.05 : painted ? 1.0 : 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // r187: PCFSoft removed; PCF + radius is soft (vogel disk)

  // ---- environment: RoomEnvironment prefiltered once (PMREM)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const t0 = performance.now();
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const pmremMs = performance.now() - t0;
  scene.environmentIntensity = name === 'pbr' ? 0.75 : painted ? 0.35 : 0.5;

  // ---- light rig: hemisphere + warm key (shadow) + cool rim
  const hemi = new THREE.HemisphereLight(0xe8eef4, 0x8a7258, name === 'pbr' ? 0.55 : painted ? 0.9 : 0.7);
  const key = new THREE.DirectionalLight(0xfff0da, name === 'pbr' ? 2.4 : painted ? 2.8 : 2.6);
  key.position.set(-8, 14, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  const sc = key.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 50;
  const rim = new THREE.DirectionalLight(0xcfe0ff, name === 'pbr' ? 0.9 : painted ? 0.6 : 1.1);
  rim.position.set(9, 6, -10);
  scene.add(hemi, key, key.target, rim);

  // ---- material presets by substance
  const std = (o, extra = {}) => patch(new THREE.MeshStandardMaterial(o), { ink, ...extra });
  const presets = {
    wood: () => { const t = texAmt ? tex('wood', () => T.wood(0xa7713f, 0x6a4021, texAmt * 0.45)) : null;
      return std(t ? { map: t.map, roughnessMap: t.roughnessMap, bumpMap: t.bumpMap, bumpScale: 0.06, roughness: 1, metalness: 0 } : { color: 0xa7713f, roughness: 0.62, metalness: 0 }); },
    woodDark: () => { const t = texAmt ? tex('woodD', () => T.wood(0x7a4a28, 0x4a2a14, texAmt * 0.7, 8)) : null;
      return std(t ? { map: t.map, roughnessMap: t.roughnessMap, bumpMap: t.bumpMap, bumpScale: 0.12, roughness: 1 } : { color: 0x7a4a28, roughness: 0.6 }); },
    slate: () => { const t = texAmt ? tex('slate', () => T.mottle(0x3b4044, 0.12 * texAmt + 0.02, 5, [0.55, 0.8], 4)) : null;
      return std(t ? { map: t.map, roughnessMap: t.roughnessMap, roughness: 1 } : { color: 0x3b4044, roughness: 0.7 }); },
    porcelain: () => { const t = texAmt ? tex('porc', () => T.mottle(0xf1ece2, 0.03 * texAmt, 3, [0.18, 0.3], 6)) : null;
      return std(t ? { map: t.map, roughnessMap: t.roughnessMap, roughness: 1 } : { color: 0xf1ece2, roughness: 0.22 }); },
    brass: () => { const t = texAmt ? tex('brass', () => T.brushed(0xc9a24e, 11, 0.08 * texAmt)) : null;
      return std(t ? { map: t.map, roughnessMap: t.roughnessMap, roughness: 1, metalness: 1 } : { color: 0xc9a24e, roughness: 0.32, metalness: 1 }); },
    copper: () => std({ color: 0xc8744a, roughness: 0.3, metalness: 1 }),
    tin: () => std({ color: 0xc9ccd0, roughness: 0.3, metalness: 1 }),
    steel: () => std({ color: 0x9aa0a6, roughness: 0.38, metalness: 1 }),
    black: () => std({ color: 0x1e1e20, roughness: 0.42, metalness: 0 }),
    glass: () => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.2 }); return m; },
    filament: () => new THREE.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffb04a, emissiveIntensity: 0, roughness: 0.5 }),
    ground: () => {
      const g = tex('paper', () => T.paper(painted ? 0xe9dcc0 : 0xe6dfd0, 21, texAmt ? 0.06 : 0.02));
      const a = tex('island', () => T.radial(0.15, 0.95, 256));
      return new THREE.MeshStandardMaterial({ map: g.map, alphaMap: a, transparent: true, roughness: 0.95, metalness: 0, depthWrite: false });
    },
    blob: () => new THREE.MeshBasicMaterial({ color: 0x2a2018, alphaMap: tex('blob', () => T.radial(0.0, 1.0, 128)), transparent: true, opacity: plate ? 0.42 : 0.32, depthWrite: false }),
  };
  function mat(kind, o = {}) {
    if (kind === 'plastic') return memo(`plastic:${o.color}`, () => std({ color: o.color, roughness: o.rough ?? 0.38, metalness: 0 }));
    if (kind === 'label') return memo(`label:${o.id}`, () => std({ map: o.map, roughness: 0.35, metalness: 0 }));
    if (kind === 'organic') {
      return memo(`org:${o.color}:${o.vc ? 1 : 0}`, () => {
        const t = texAmt && !o.vc ? tex(`org${o.color}`, () => T.mottle(o.color, 0.1 * texAmt, 6, [0.5, 0.75], (o.color & 255) + 3)) : null;
        const base = t ? { map: t.map, roughnessMap: t.roughnessMap, roughness: 1 } : { color: o.vc ? 0xffffff : o.color, roughness: 0.6 };
        if (o.vc) base.vertexColors = false;
        return std({ ...base, metalness: 0 }, { wrap: name === 'pbr' ? 0 : 0.45, ink: plate ? 0.4 : 0 });
      });
    }
    if (kind === 'emissive') return memo(`em:${o.color}`, () => new THREE.MeshStandardMaterial({ color: o.color, emissive: o.color, emissiveIntensity: o.k ?? 0.6, roughness: 0.4 }));
    return memo(kind, presets[kind]);
  }

  // ---- edge treatment: only the painted look draws a line, and only on parts flagged major
  const OUTLINE_PX = 1.1;
  function outline(mesh, color) {
    if (!painted) return;
    const c = new THREE.Color(color).multiplyScalar(0.28);
    const h = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, hullMaterial(c, OUTLINE_PX * 0.8), mesh.count) : new THREE.Mesh(mesh.geometry, hullMaterial(c, OUTLINE_PX));
    if (mesh.isInstancedMesh) { h.instanceMatrix = mesh.instanceMatrix; }
    h.castShadow = false; h.receiveShadow = false; h.userData.hull = true;
    mesh.add(h);
  }

  return { name, mat, outline, key, rim, hemi, res, pmremMs, painted, plate, fog: plate || painted };
}
