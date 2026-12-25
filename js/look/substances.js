/**
 * Materials are substances (note 26 section 4). A closed list: a part asks for a substance by name and
 * may give an identity colour where the substance allows one. Nothing else creates a lit material.
 *
 *   createSubstances(lineState) -> { mat(name, options), names }
 *
 * Every material is registered with the line state, so the diagram pose can show it as a flat fill.
 */
import * as THREE from '../../vendor/three/three.module.js';
import * as paintTex from './textures.js';

const WRAP_ORGANIC = 0.45;

/** Soften the terminator on organic matter: light wraps a little past ninety degrees. */
function wrapLight(material, wrap, tint = false) {
  material.onBeforeCompile = (shader) => {
    const chunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      `float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + ${wrap.toFixed(3)} ) / ${(1 + wrap).toFixed(3)} );`,
    );
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_pars_fragment>', chunk);
    // `tint`: the vertex colour is the identity colour of each subunit, so the flat state's own-colour glow takes it too.
    if (tint) shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef USE_COLOR
  totalEmissiveRadiance *= vColor.rgb;
#endif`);
  };
  material.customProgramCacheKey = () => `wrap${wrap}${tint ? ':tint' : ''}`;
  return material;
}

/** name -> { colour, rough, metal, texture?(), identity?: true (takes options.colour) } */
const TABLE = Object.freeze({
  wood: { colour: 0xa7713f, texture: () => paintTex.wood(0xa7713f, 0x6a4021, 0.45), bump: 0.06 },
  woodDark: { colour: 0x7a4a28, texture: () => paintTex.wood(0x7a4a28, 0x4a2a14, 0.7, 8), bump: 0.12 },
  slate: { colour: 0x3b4044, texture: () => paintTex.mottle(0x3b4044, 0.14, 5, [0.55, 0.8], 4) },
  porcelain: { colour: 0xf1ece2, texture: () => paintTex.mottle(0xf1ece2, 0.03, 3, [0.18, 0.3], 6) },
  brass: { colour: 0xc9a24e, metal: 1, texture: () => paintTex.brushed(0xc9a24e, 11, 0.08) },
  copper: { colour: 0xc8744a, rough: 0.3, metal: 1 },
  tin: { colour: 0xc9ccd0, rough: 0.3, metal: 1 },
  steel: { colour: 0x9aa0a6, rough: 0.38, metal: 1 },
  rubber: { colour: 0x1e1e20, rough: 0.42 },
  insulation: { identity: true, rough: 0.34 },
  lipidHead: { colour: 0xe2b184, rough: 0.6, organic: true },
  lipidTail: { colour: 0xd8b46e, rough: 0.7, organic: true },
  protein: { identity: true, rough: 0.62, organic: true },
  ion: { identity: true, rough: 0.4, glow: 0.35 },
  marker: { identity: true, rough: 0.4, glow: 0.9 },
});

export const SUBSTANCES = Object.freeze([...Object.keys(TABLE), 'glass', 'filament', 'label', 'envelope', 'paper']);

export function createSubstances(lineState) {
  const cache = new Map();
  const created = [];
  const memo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
  const track = (name, material) => { material.name = name; created.push(material); return material; };

  function standard(name, entry, colour, tint = false) {
    const t = entry.texture ? memo(`tex:${name}`, entry.texture) : null;
    const material = new THREE.MeshStandardMaterial(t
      ? { map: t.map, roughnessMap: t.roughnessMap, roughness: 1, metalness: entry.metal ?? 0, ...(entry.bump ? { bumpMap: t.bumpMap, bumpScale: entry.bump } : {}) }
      : { color: colour, roughness: entry.rough ?? 0.5, metalness: entry.metal ?? 0 });
    material.emissive = new THREE.Color(colour);
    material.emissiveIntensity = 0;
    if (entry.organic) wrapLight(material, WRAP_ORGANIC, tint);
    if (entry.glow) {
      material.userData.glow = entry.glow;
      material.emissiveIntensity = entry.glow;
      return material; // glows in both states; not blended by the line state
    }
    return lineState.fill(material);
  }

  const special = {
    glass: () => {
      const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.2, emissive: 0xdfe8ee, emissiveIntensity: 0 });
      lineState.fill(m, 0.9);
      return lineState.ghost(m, 0.4, 0.22, false);
    },
    filament: () => new THREE.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffb04a, emissiveIntensity: 0, roughness: 0.5 }),
    paper: () => {
      const t = memo('tex:paper', () => paintTex.paper(0xe9dcc0, 21, 0.06));
      const island = memo('tex:island', () => paintTex.radial(0.15, 0.95, 256));
      return new THREE.MeshStandardMaterial({ map: t.map, alphaMap: island, transparent: true, roughness: 0.95, metalness: 0, depthWrite: false });
    },
  };

  /**
   * mat('brass') · mat('insulation', { colour }) · mat('label', { id, map }) ·
   * mat('envelope', { colour, flat, lifted }) (a translucent true-shape shell)
   */
  function mat(name, options = {}) {
    const material = make(name, options);
    if (!created.includes(material)) track(name, material);
    return material;
  }

  function make(name, options) {
    if (name === 'label') {
      return memo(`label:${options.id}`, () => {
        const m = new THREE.MeshStandardMaterial({ map: options.map, roughness: 0.35, metalness: 0, emissive: 0xffffff, emissiveMap: options.map, emissiveIntensity: 0 });
        return lineState.fill(m, 0.95);
      });
    }
    if (name === 'envelope') {
      // `tinted`: one material for several shells, each coloured per vertex (attribute `color`); the flat
      // state's own-colour glow is tinted the same way, so every shell keeps its identity colour in both poses.
      const colour = options.tinted ? 0xffffff : options.colour;
      const m = new THREE.MeshStandardMaterial({
        color: colour, roughness: 0.75, metalness: 0, emissive: colour, emissiveIntensity: 0, vertexColors: Boolean(options.tinted),
        transparent: true, opacity: options.lifted ?? 0.16, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
      });
      // `pale`: in the diagram the shell's glow is lifted this far towards white (a light tint of its colour, as
      // a textbook schematic fills a shape), so a shell drawn opaque there reads as a pale card, not a blob.
      const pale = { value: 0 };
      m.userData.pale = pale;
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uPale = pale;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uPale;')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
${options.tinted ? '#ifdef USE_COLOR\n  totalEmissiveRadiance *= vColor.rgb;\n#endif' : ''}
  totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(max(emissive.r, max(emissive.g, emissive.b))), uPale);`);
      };
      m.customProgramCacheKey = () => (options.tinted ? 'envelope-tinted' : 'envelope');
      lineState.fill(m, 0.95);
      // `solidWhenFlat: false`: a space drawn behind bodies (a crowd's slab) leaves the depth buffer alone, so a drawing that
      // stands partly behind its front face is not tinted by it.
      return lineState.ghost(m, options.flat ?? 1, options.lifted ?? 0.16, options.solidWhenFlat ?? true, options.pale ?? 0);
    }
    // `flat`: a drawing that stays a flat fill in every pose (a textbook diagram), each vertex in its identity colour. Unlit.
    // Both sides: where the stage's section cuts such a body, its inside is the same flat fill, a solid cut face.
    if (name === 'protein' && options.flat) {
      return memo(`protein:flat:${options.owner ?? ''}`, () => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide }); if (options.owner) m.userData.owner = options.owner; return m; });
    }
    if (special[name]) return memo(name, special[name]);
    const entry = TABLE[name];
    if (!entry) throw new RangeError(`unknown substance "${name}"; the list is closed: ${SUBSTANCES.join(', ')}`);
    if (entry.identity) {
      if (!Number.isInteger(options.colour)) throw new TypeError(`substance "${name}" needs an identity colour`);
      // `owner` asks for a material of the body's own (it will be clipped or shaded on its own); `shade`
      // lets the mesh darken it per vertex (contact shadow baked into the body).
      // `tint`: one material for many subunits, each coloured per vertex (attribute `color`) in both states.
      return memo(`${name}:${options.colour}:${options.clip ? 1 : 0}:${options.owner ?? ''}:${options.shade ? 1 : 0}:${options.tint ? 1 : 0}`, () => {
        const material = standard(name, entry, options.colour, Boolean(options.tint));
        if (options.shade || options.tint) material.vertexColors = true;
        if (options.owner) material.userData.owner = options.owner;
        return material;
      });
    }
    return memo(name, () => standard(name, entry, entry.colour));
  }

  /** Give every lit material made so far the section plane (stages that cut call this once after loading). */
  function clipAll(section, except = () => false) {
    for (const m of created) {
      if (except(m)) continue;
      m.userData.basePlanes = [section];
      m.clippingPlanes = [section];
      m.needsUpdate = true;
    }
  }

  /**
   * Free a material that is not shared: an envelope belongs to the one body that asked for it. Shared
   * substances (the closed list, and one material per identity colour) live as long as the stage: their
   * number is bounded by the list and the palette, not by how many worlds are loaded.
   */
  function release(material) {
    const at = created.indexOf(material);
    if (at < 0 || (material.name !== 'envelope' && !material.userData.owner)) return false;
    created.splice(at, 1);
    for (const [key, value] of cache) if (value === material) cache.delete(key);
    lineState.release(material);
    material.dispose();
    return true;
  }

  function dispose() {
    for (const m of created) m.dispose();
    for (const v of cache.values()) {
      if (v.isMaterial) continue;
      if (v.isTexture) v.dispose();
      else for (const t of Object.values(v)) t?.dispose?.();
    }
    created.length = 0;
    cache.clear();
  }

  return { mat, clipAll, release, dispose, names: SUBSTANCES, count: () => created.length };
}
