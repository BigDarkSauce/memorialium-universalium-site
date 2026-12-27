/**
 * The solid bodies layer of the stage (docs/rebuild/cinema/02-MATTER.md): a frame lists bodies (pure specs, kinds in
 * js/core/cinema/bodies.js); each is drawn as a real object with its material's surface (js/cinema/surfaces.js), placed and
 * faded from the spec alone, so the layer holds no state of its own beyond cached geometry.
 *
 *   createBodies(THREE, scene) -> { update(specs, time), dispose() }
 * Kinds: gear { pos, radius, teeth, angle, thick } · bar { a, b, thick } · bowl { pos, radius, depth } ·
 *   spheres { points: [[x,y,z]...], radius } · slab { pos, size: [w,h,d] } · disc { pos, radius, thick } ·
 *   water { pos, radius, ripple?: [x, z, t0, strength] } · tubes { paths: [[[x,y,z]...]...], thick, straight? (rods corner to corner, sharp corners) } · grid { xs, ys, z, thick } ·
 *   lathe { pos, profile: [[radius, height]...] foot up, rot? } · extrude { pos, outline: [[x,y]...], holes?, depth, bevel?, rot? } · ring { pos, radius, thick, rot? } · chain { a, b, links, thick } ·
 *   band { path: [[x,y,z]...], width, twist (half turns along it), closed?, flat? (its width lies level: a river, a road; else it stands on edge) } · lens { pos, radius, thick, rot? }
 *   text { text, pos, height, font?: 'mono'|'serif', align?: 'center'|'left'|'right', rot? }: crisp letters of the material,
 *   drawn from the page's own fonts onto a texture, lit a little so they read as cut or cast, not as a label.
 *   Any body may carry tint: '#rrggbb' over its material's colour (the surface stays the material's).
 */
import { setInCells, textWidth } from '../core/cinema/type.js';
import { surface } from './surfaces.js';
import { MATERIALS } from '../core/cinema/materials.js';

export function createBodies(THREE, scene) {
  const live = new Map(); // id -> { key, obj, mats }
  const up = new THREE.Vector3(0, 1, 0); const tmp = new THREE.Vector3(); const q = new THREE.Quaternion(); const m4 = new THREE.Matrix4();

  function gearGeometry(radius, teeth, thick) {
    const s = new THREE.Shape(); const steps = teeth * 8;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2; const ph = ((i % 8) + 0.5) / 8;
      // Teeth in proportion to the wheel (0.3 on a wheel of 1.5): a small gear is not a spiky sun.
      const tooth = Math.min(0.3, radius * 0.2);
      const r = radius - tooth * 0.4 + (ph > 0.2 && ph < 0.7 ? tooth : 0);
      const x = r * Math.cos(a); const y = r * Math.sin(a);
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, radius * 0.18, 0, Math.PI * 2, true); s.holes.push(hole);
    for (let k = 0; k < 4; k += 1) {
      const w = new THREE.Path(); const a0 = (k * Math.PI) / 2 + 0.25; const a1 = a0 + Math.PI / 2 - 0.5; const r0 = radius * 0.32; const r1 = radius * 0.72;
      w.absarc(0, 0, r1, a0, a1, false); w.lineTo(r0 * Math.cos(a1), r0 * Math.sin(a1)); w.absarc(0, 0, r0, a1, a0, true); w.closePath(); s.holes.push(w);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 6 });
    g.translate(0, 0, -thick / 2);
    return g;
  }
  function slabGeometry([w, h, d]) {
    const s = new THREE.Shape(); const r = Math.min(w, h) * 0.06;
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
    g.translate(0, 0, -d / 2);
    return g;
  }
  const rod = (thick) => new THREE.CylinderGeometry(thick, thick, 1, 10, 1);
  function placeRod(mesh, a, b) {
    tmp.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = tmp.length() || 1e-6;
    mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    mesh.quaternion.setFromUnitVectors(up, tmp.normalize()); mesh.scale.set(1, len, 1);
  }

  function textMesh(spec) {
    const fam = getComputedStyle(document.documentElement).getPropertyValue(spec.font === 'serif' ? '--mu-font-serif' : '--mu-font-mono').trim() || 'monospace';
    const px = 128; const c = document.createElement('canvas'); const g = c.getContext('2d');
    const font = `${spec.font === 'serif' ? '500' : '600'} ${px}px ${fam}`; g.font = font;
    const mono = spec.font !== 'serif'; const wide = mono ? textWidth(spec.text, px) : g.measureText(spec.text).width;
    const w = Math.max(8, Math.ceil(wide) + px * 0.4); c.width = w; c.height = Math.ceil(px * 1.35);
    g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff';
    if (!mono) g.fillText(spec.text, w / 2, c.height / 2);
    else for (const { draw, size, rise, x, squeeze } of setInCells(spec.text, (s) => g.measureText(s).width / px)) { g.setTransform(squeeze * size, 0, 0, size, (w - wide) / 2 + x * px, c.height / 2 - rise * px); g.fillText(draw, 0, 0); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const tint = new THREE.Color(MATERIALS[spec.material].color);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uOpacity: { value: 1 }, uTint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) }, uTime: { value: 0 }, uRipple: { value: new THREE.Vector4() } },
      // A slab's bevel puts its front 0.05 beyond size/2, so letters set on it can lie in its face or just under it and flicker away in
      // patches. Their depth (not their place on the screen) is taken 0.06 nearer the viewer: letters on a face always show.
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; vec4 n = projectionMatrix * vec4(v.xy, v.z + 0.06, 1.0); if (n.w > 0.1) gl_Position.z = n.z / n.w * gl_Position.w; }',
      fragmentShader: 'uniform sampler2D uMap; uniform float uOpacity; uniform vec3 uTint; varying vec2 vUv; void main() { float a = texture2D(uMap, vUv).a; if (a < 0.02) discard; vec3 col = uTint * 0.92 + vec3(0.05) + uTint * 0.16 * (1.0 - vUv.y); gl_FragColor = vec4(1.055 * pow(clamp(col, 0.0031308, 1.0), vec3(1.0 / 2.4)) - 0.055, a * uOpacity); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    mat.userData.family = 'glass';
    const h = spec.height ?? 0.6; const geo = new THREE.PlaneGeometry(h * (c.width / c.height) * 1.35, h * 1.35);
    const shift = spec.align === 'left' ? 0.5 : spec.align === 'right' ? -0.5 : 0; geo.translate(shift * h * (c.width / c.height) * 1.35, 0, 0);
    const m = new THREE.Mesh(geo, mat); m.userData.ownMaterial = mat; return m;
  }

  function build(spec, mat) {
    if (spec.kind === 'text') return textMesh(spec);
    const mesh = (g) => new THREE.Mesh(g, mat);
    switch (spec.kind) {
      case 'gear': return mesh(gearGeometry(spec.radius, spec.teeth, spec.thick ?? 0.28));
      case 'bar': return mesh(rod(spec.thick ?? 0.05));
      case 'bowl': {
        const pts = []; for (let i = 0; i <= 12; i += 1) { const u = i / 12; pts.push(new THREE.Vector2(spec.radius * Math.sin(u * Math.PI / 2) + 0.001, -spec.depth * Math.cos(u * Math.PI / 2))); }
        return mesh(new THREE.LatheGeometry(pts, 32));
      }
      case 'spheres': {
        // A large sphere (a globe, a doll) needs a smooth silhouette; small beads stay cheap.
        const [ws, hs] = spec.radius > 0.6 ? [56, 36] : spec.radius > 0.3 ? [32, 20] : [18, 12];
        const im = new THREE.InstancedMesh(new THREE.SphereGeometry(spec.radius, ws, hs), mat, spec.points.length); im.frustumCulled = false; return im;
      }
      case 'slab': return mesh(slabGeometry(spec.size));
      case 'disc': { const g = new THREE.CylinderGeometry(spec.radius, spec.radius * 1.03, spec.thick ?? 0.25, 64, 1); g.rotateX(Math.PI / 2); return mesh(g); }
      case 'water': { const g = new THREE.CircleGeometry(spec.radius, 96); g.rotateX(-Math.PI / 2); return mesh(g); }
      case 'tubes': {
        const group = new THREE.Group(); const t = spec.thick ?? 0.04;
        if (spec.straight) {
          // Straight legs keep sharp corners: each leg is a rod from corner to corner (a tube sampled along the whole path
          // would cut every corner off), carried on past an inner corner by its thickness so the outer corner is square.
          const g = rod(t);
          for (const path of spec.paths) for (let i = 1; i < path.length; i += 1) {
            const a = path[i - 1]; const b = path[i]; const d = b.map((x, k) => x - a[k]); const L = Math.hypot(...d) || 1;
            const ea = i > 1 ? a.map((x, k) => x - (d[k] / L) * t) : a; const eb = i < path.length - 1 ? b.map((x, k) => x + (d[k] / L) * t) : b;
            const m = new THREE.Mesh(g, mat); placeRod(m, ea, eb); group.add(m);
          }
          return group;
        }
        for (const path of spec.paths) {
          const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
          group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(6, path.length * 4), t, 6, false), mat));
        }
        return group;
      }
      case 'band': {
        // A flat strip: the path's frame is carried along it (parallel transport) and turned by twist half turns, so a
        // closed band with one half turn is a Moebius strip with one side.
        const pts = spec.path.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
        const curve = new THREE.CatmullRomCurve3(pts, Boolean(spec.closed));
        const n = Math.max(24, pts.length * 14); const pos = []; const idx = [];
        let prevT = curve.getTangentAt(0).normalize();
        let nrm = new THREE.Vector3(0, 1, 0); if (Math.abs(nrm.dot(prevT)) > 0.9) nrm.set(1, 0, 0); else if (spec.flat) nrm.crossVectors(prevT, new THREE.Vector3(0, 1, 0)).normalize();
        nrm.sub(prevT.clone().multiplyScalar(nrm.dot(prevT))).normalize();
        for (let i = 0; i <= n; i += 1) {
          const u = i / n; const p = curve.getPointAt(u % 1 === 0 && spec.closed && i === n ? 0 : u); const T = curve.getTangentAt(u === 1 && spec.closed ? 0 : u).normalize();
          const axis = new THREE.Vector3().crossVectors(prevT, T); const s = axis.length();
          if (s > 1e-6) nrm.applyAxisAngle(axis.normalize(), Math.asin(Math.min(1, s)));
          prevT = T;
          const side = nrm.clone().applyAxisAngle(T, (spec.twist ?? 0) * Math.PI * u).multiplyScalar((spec.width ?? 0.3) / 2);
          pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
          if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
        g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat); mat.side = THREE.DoubleSide; return m;
      }
      case 'lathe': {
        // Corners stay sharp where the profile turns hard and round where it bends gently: each point is doubled at a hard turn.
        const p = spec.profile; const pts = [];
        p.forEach(([r, y], i) => {
          pts.push(new THREE.Vector2(Math.max(r, 0.0005), y));
          const a = p[i - 1]; const b = p[i + 1]; if (!a || !b) return;
          const u = [r - a[0], y - a[1]]; const v = [b[0] - r, b[1] - y]; const c = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1);
          if (c < 0.72) { const L = Math.hypot(...v) || 1; const e = Math.min(0.012, L * 0.2); pts.push(new THREE.Vector2(Math.max(r + (v[0] / L) * e, 0.0005), y + (v[1] / L) * e)); }
        });
        const wide = Math.max(...p.map(([r]) => r)); const g = new THREE.LatheGeometry(pts, wide > 0.5 ? 64 : wide > 0.15 ? 44 : 24);
        // LatheGeometry faces outward when the profile climbs; a profile drawn foot to top does.
        return mesh(g);
      }
      case 'extrude': {
        const s = new THREE.Shape(spec.outline.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of spec.holes ?? []) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
        const bv = spec.bevel ?? 0.01; const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, spec.depth - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 2 });
        g.translate(0, 0, -(spec.depth - 2 * bv) / 2); return mesh(g);
      }
      case 'ring': return mesh(new THREE.TorusGeometry(spec.radius, spec.thick ?? spec.radius * 0.2, 10, 32));
      case 'chain': { const im = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.2, 6, 14), mat, spec.links); im.frustumCulled = false; return im; }
      case 'lens': { const g = new THREE.SphereGeometry(spec.radius, 48, 24); g.scale(1, 1, Math.max(0.05, (spec.thick ?? spec.radius * 0.3) / spec.radius)); return mesh(g); }
      case 'grid': {
        const group = new THREE.Group(); const t = spec.thick ?? 0.03; const g = rod(t);
        for (const x of spec.xs) { const m = new THREE.Mesh(g, mat); placeRod(m, [x, spec.ys[0], spec.z ?? 0], [x, spec.ys.at(-1), spec.z ?? 0]); group.add(m); }
        for (const y of spec.ys) { const m = new THREE.Mesh(g, mat); placeRod(m, [spec.xs[0], y, spec.z ?? 0], [spec.xs.at(-1), y, spec.z ?? 0]); group.add(m); }
        return group;
      }
      default: throw new RangeError(`no body kind ${spec.kind}`);
    }
  }

  // What, if changed, needs new geometry; everything else is a transform or a uniform.
  const keyOf = (s) => JSON.stringify([s.kind, s.material, s.text, s.height, s.font, s.align, s.radius, s.teeth, s.thick, s.depth, s.size, s.kind === 'spheres' ? s.points.length : 0, s.kind === 'tubes' ? [s.paths, s.straight] : 0, s.profile, s.outline, s.holes, s.bevel, s.kind === 'chain' ? s.links : 0, s.kind === 'band' ? [s.path, s.width, s.twist, s.closed, s.flat] : 0, s.xs, s.ys, s.z]);

  function place(obj, s) {
    if (s.kind === 'bar') { placeRod(obj, s.a, s.b); return; }
    if (s.kind === 'spheres') {
      s.points.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); obj.setMatrixAt(i, m4); });
      obj.instanceMatrix.needsUpdate = true; return;
    }
    if (s.kind === 'chain') {
      // Links lie along the line and turn a quarter each: an oval ring, longer than wide.
      const d = tmp.set(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]); const len = d.length() || 1e-6; const half = (len / s.links) * 0.5 * 1.3; q.setFromUnitVectors(up, d.normalize());
      const turn = new THREE.Quaternion(); const at = new THREE.Vector3(); const size = new THREE.Vector3(half * 0.6, half, half * 0.6);
      for (let i = 0; i < s.links; i += 1) { const u = (i + 0.5) / s.links; at.set(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, s.a[2] + (s.b[2] - s.a[2]) * u); turn.setFromAxisAngle(up, i % 2 ? Math.PI / 2 : 0).premultiply(q); m4.compose(at, turn, size); obj.setMatrixAt(i, m4); }
      obj.instanceMatrix.needsUpdate = true; return;
    }
    const p = s.pos ?? [0, 0, 0]; obj.position.set(p[0], p[1], p[2]);
    if (s.kind === 'gear') obj.rotation.set(0, 0, s.angle ?? 0);
    else if (s.rot) obj.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
  }

  /** The long axis of a body in its own frame, for the wood grain (js/cinema/surfaces.js uAxis): a rod runs along y. */
  function axisOf(s) {
    const dir = (pts) => { const a = pts[0]; const b = pts.at(-1); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return Math.hypot(...d) > 1e-6 ? d : [1, 0, 0]; };
    switch (s.kind) {
      case 'slab': { const [w, h, d] = s.size; return w >= h && w >= d ? [1, 0, 0] : h >= d ? [0, 1, 0] : [0, 0, 1]; }
      case 'disc': return [1, 0, 0];
      case 'extrude': { const xs = s.outline.map((p) => p[0]); const ys = s.outline.map((p) => p[1]); return Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys) ? [1, 0, 0] : [0, 1, 0]; }
      case 'tubes': return s.straight ? [0, 1, 0] : dir(s.paths[0]);
      case 'band': return dir(s.path);
      default: return [0, 1, 0];
    }
  }

  function update(specs = [], time = 0) {
    const seen = new Set();
    for (const s of specs) {
      if (!(s.solid > 0.005)) continue;
      seen.add(s.id);
      let e = live.get(s.id);
      const key = keyOf(s);
      if (!e || e.key !== key) {
        if (e) { scene.remove(e.obj); disposeObj(e.obj); }
        let mat = s.kind === 'text' ? null : surface(THREE, s.material, s.kind).clone();
        const obj = build(s, mat); if (!mat) mat = obj.userData.ownMaterial; obj.renderOrder = mat.depthWrite ? 0 : 1;
        obj.traverse?.((o) => { o.renderOrder = obj.renderOrder; });
        scene.add(obj); e = { key, obj, mat }; live.set(s.id, e);
        if (mat.uniforms.uAxis) { const ax = axisOf(s); mat.uniforms.uAxis.value.set(ax[0], ax[1], ax[2]); }
      }
      e.obj.visible = true; e.spec = s;
      place(e.obj, s);
      e.mat.uniforms.uTime.value = time; e.mat.uniforms.uOpacity.value = s.solid;
      // tint: an optional colour over the material's own (a glass bead that carries a base's colour); a hex string.
      if (s.tint) { if (e.tint !== s.tint) { const c = new THREE.Color(s.tint); e.mat.uniforms.uTint.value.set(c.r, c.g, c.b); e.tint = s.tint; } }
      else if (e.tint) { e.mat.uniforms.uTint.value.copy(surface(THREE, s.material, s.kind).uniforms.uTint.value); e.tint = null; }
      if (s.ripple) e.mat.uniforms.uRipple.value.set(s.ripple[0], s.ripple[1], s.ripple[2], s.ripple[3]); else e.mat.uniforms.uRipple.value.set(0, 0, 0, 0);
      if (e.mat.userData.family !== 'glass' && e.mat.userData.family !== 'water') e.mat.depthWrite = s.solid > 0.6;
    }
    for (const [id, e] of live) if (!seen.has(id)) e.obj.visible = false;
  }

  function disposeObj(o) { o.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); }

  /** The bodies that throw a shadow now: { obj, solid } (letters and water throw none; glass a faint one). */
  function casters() {
    const out = [];
    for (const e of live.values()) { if (!e.obj.visible || e.spec.kind === 'text') continue; const f = e.mat.userData.family; if (f === 'water') continue; out.push({ obj: e.obj, solid: e.spec.solid * (f === 'glass' ? 0.35 : 1) }); }
    return out;
  }
  /** Give every surface the light's depth picture for this frame (js/cinema/shadow.js). */
  function shade(tex, matrix, params) {
    for (const e of live.values()) { const u = e.mat.uniforms; if (!u.uShadow) continue; u.uShadow.value = tex; u.uShadowM.value.copy(matrix); u.uShadowP.value.copy(params); }
  }

  return {
    casters, shade,
    update,
    dispose() { for (const e of live.values()) { scene.remove(e.obj); disposeObj(e.obj); e.mat.dispose(); } live.clear(); },
  };
}
