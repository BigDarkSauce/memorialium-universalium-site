/**
 * The Memorialium's stage: one WebGL canvas (DPR at most 1.5, no post pass, drawn only when asked) holding the room's
 * solid architecture (room.js), the reliquaries (reliquary.js) and the grains, which are the cinema's own particle clouds
 * (js/cinema/particles.js): one per tier so each tier's grains fade as that tier solidifies, one for the stage, table and
 * dome, one of starlight beyond, one of dust in the shaft, and one per memento, whose grains stream on an arc when it moves.
 *
 *   createLibraryStage(host, THREE) -> { draw(frame), resize(), project([x,y,z]) -> [px, py, visible], canvas, lit(), dispose() }
 * Wings (docs/rebuild/library/00-DESIGN.md): a frame carries `wings` ([{ id, style, name, frame: { yaw, D }, entry, shaft,
 * glows, visible }]); each wing is a room with its own grains, built in its own frame and placed round the rotunda
 * (rotunda.js). A wing the camera cannot see is not drawn at all; its grains are dropped once it has gathered.
 */
import { createCloud } from '../cinema/particles.js';
import { createRoom } from './room.js';
import { createRotunda } from './rotunda.js';
import { createReliquaries } from './reliquary.js';
import { scatterForm, tierForm, roomForm, skyForm, dustForm, streamForm } from './forms.js';
import { TIERS, OCULUS } from '../core/library/theatre.js';

const MAX_DPR = 1.5;
export const MEMENTO_GRAINS = 900;
/** A move streams three times a jar's grains along its arc, and two fainter echoes follow a little behind as its trail. */
export const STREAM_GRAINS = 2700;
const TRAIL = Object.freeze([{ lag: 0, glow: 1.9, size: 1.35 }, { lag: 0.045, glow: 0.95, size: 1.05 }, { lag: 0.1, glow: 0.45, size: 0.8 }]);

export function createLibraryStage(host, THREE) {
  const pr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  renderer.setPixelRatio(pr); renderer.setClearColor(new THREE.Color('#05060b'), 1);
  renderer.domElement.className = 'lib-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = null;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
  const rotunda = createRotunda(THREE, scene);
  const relics = createReliquaries(THREE, scene);

  const cloud = (n, from, to, size, order = 2, parent = scene) => { const c = createCloud(THREE, n, { pixelRatio: pr }); c.setForms(from, to, 'a', 'b'); c.set({ size }); c.points.renderOrder = order; parent.add(c.points); return c; };
  // the forms of a wing's grains are the same in every wing (its own frame): made once, shared
  const tierForms = Array.from({ length: TIERS }, (_, t) => [scatterForm(900, 100 + t), tierForm(900, t)]);
  const roomForms = [scatterForm(3600, 200), roomForm(3600)];
  const dust = dustForm(900);
  const sky = skyForm(2600); const sky0 = scatterForm(2600, 300, 0.05);
  const skyCloud = cloud(2600, sky0, sky, 4.2, 0);
  const wings = new Map(); let ringKey = null;
  function makeWing(w) {
    const room = createRoom(THREE, scene, { style: w.style, name: w.name });
    const g = room.group;
    return {
      key: `${w.style.id}|${w.name}`, room, group: g,
      tierClouds: tierForms.map(([a, b]) => cloud(900, a, b, 3.2, 2, g)),
      roomCloud: cloud(3600, roomForms[0], roomForms[1], 3.0, 2, g),
      dustCloud: cloud(900, dust, dust, 3.6, 6, g),
    };
  }
  function dropWing(x) { x.room.dispose(); for (const c of [...x.tierClouds, x.roomCloud, x.dustCloud]) { x.group.remove(c.points); c.dispose(); } }
  /** The ring as the arrangement has it: wings built, rebuilt (a new name or style) or taken down; the rotunda laid out again. */
  function syncRing(list, key) {
    if (key === ringKey) return;
    ringKey = key;
    const ids = new Set(list.map((w) => w.id));
    for (const [id, x] of wings) if (!ids.has(id)) { dropWing(x); wings.delete(id); }
    for (const w of list) { const x = wings.get(w.id); if (!x || x.key !== `${w.style.id}|${w.name}`) { if (x) dropWing(x); wings.set(w.id, makeWing(w)); } }
    rotunda.layout(list);
  }
  const mementoClouds = new Map();
  // the streams of moves in flight: a few pooled sets of clouds, lent to a memento while it moves (a swap moves two)
  const streams = []; const lent = new Map(); const tiled = new Map();
  const tile = (key, form) => { if (!tiled.has(key)) { if (tiled.size > 24) tiled.clear(); tiled.set(key, streamForm(form, STREAM_GRAINS, key.length)); } return tiled.get(key); };
  function streamFor(id) {
    if (lent.has(id)) return lent.get(id);
    let s = streams.find((x) => ![...lent.values()].includes(x));
    if (!s) { s = TRAIL.map(() => { const c = createCloud(THREE, STREAM_GRAINS, { pixelRatio: pr }); c.points.renderOrder = 4; scene.add(c.points); return c; }); streams.push(s); }
    lent.set(id, s); return s;
  }
  const up = new THREE.Vector3(0, 1, 0); const dir = new THREE.Vector3();

  function resize() {
    const w = host.clientWidth || 1; const h = host.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  const v = new THREE.Vector3();
  function project(p) {
    v.set(p[0], p[1], p[2]).project(camera);
    const w = host.clientWidth; const h = host.clientHeight;
    return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h, v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1];
  }

  function draw(f) {
    const t = f.time;
    syncRing(f.wings, f.ringKey);
    let gather = 0;
    for (const w of f.wings) {
      const x = wings.get(w.id); const e = w.entry;
      x.group.position.set(-w.frame.D * Math.sin(w.frame.yaw), 0, -w.frame.D * Math.cos(w.frame.yaw)); x.group.rotation.set(0, w.frame.yaw, 0);
      x.group.visible = w.visible; gather = Math.max(gather, e.gather);
      if (!w.visible) continue;
      // while they gather the grains are large and bright; once the room is solid they are spent, and not drawn
      const big = 3.2 + 3.4 * (1 - e.gather); const spent = e.done;
      for (let k = 0; k < TIERS; k += 1) { const c = x.tierClouds[k]; c.points.visible = !spent; if (!spent) c.set({ mix: e.gather, lift: 1.4, stagger: 0.55, time: t, solid: [e.tiers[k], 0, 0], glow: 1, size: big }); }
      x.roomCloud.points.visible = !spent;
      if (!spent) x.roomCloud.set({ mix: e.gather, lift: 1.4, stagger: 0.55, time: t, solid: [e.floor, e.table, e.dome], size: big });
      // dust: a column in the shaft's frame, stood between the oculus and the shaft's foot
      const top = OCULUS.pos; const foot = w.shaft.foot; const dc = x.dustCloud;
      dir.set(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]); const len = dir.length();
      dc.points.position.set(...foot); dc.points.quaternion.setFromUnitVectors(up, dir.normalize()); dc.points.scale.set(1.25, len, 1.25);
      dc.set({ mix: 1, time: t, glow: e.dome * w.shaft.glow });
      x.room.update({ time: t, entry: e, shaft: w.shaft, glows: w.glows });
    }
    skyCloud.set({ mix: Math.min(1, gather * 1.4), lift: 0, stagger: 0.7, time: t });
    rotunda.update({ time: t, level: f.floor });
    // the mementos' grains
    const seen = new Set();
    for (const m of f.mementos) {
      seen.add(m.id);
      let c = mementoClouds.get(m.id);
      if (!c) { c = cloud(MEMENTO_GRAINS, m.grains.from, m.grains.to, 2.2, 4); mementoClouds.set(m.id, c); }
      c.points.visible = !m.hidden;
      if (m.hidden) { if (lent.has(m.id)) { for (const sc of lent.get(m.id)) sc.points.visible = false; lent.delete(m.id); } continue; }
      c.setForms(m.grains.from, m.grains.to, m.grains.fromKey, m.grains.toKey);
      c.set({ mix: m.grains.mix, lift: m.grains.lift ?? 0, stagger: 0.5, time: t, size: m.grains.size ?? 2.2, solid: [m.grains.solid ?? m.solid, m.grains.solid ?? m.solid, 0] });
      // a move in flight: the thick stream and its trail, all grains, gone once they have landed
      const g = m.grains; const flying = g.stream && g.mix > 0 && g.mix < 1 + TRAIL.at(-1).lag;
      if (flying) {
        const from = tile(g.fromKey, g.from); const to = tile(g.toKey, g.to);
        streamFor(m.id).forEach((sc, k) => {
          const mix = Math.max(0, Math.min(1, g.mix - TRAIL[k].lag)); sc.points.visible = mix > 0 && mix < 1;
          sc.setForms(from, to, `${g.fromKey}#s`, `${g.toKey}#s`);
          // the stream thins as it lands: its grains hand over to the jar firming up in its new place
          const land = 1 - Math.max(0, (mix - 0.82) / 0.18);
          sc.set({ mix, lift: g.lift ?? 0, stagger: 0.72, time: t, size: (g.size ?? 2.2) * TRAIL[k].size, glow: TRAIL[k].glow * land, solid: [0, 0, 0] });
        });
      } else if (lent.has(m.id)) { for (const sc of lent.get(m.id)) sc.points.visible = false; lent.delete(m.id); }
    }
    for (const [id, c] of mementoClouds) if (!seen.has(id)) c.points.visible = false;
    for (const [id, s] of lent) if (!seen.has(id)) { for (const sc of s) sc.points.visible = false; lent.delete(id); }
    relics.update(f.mementos.map((m) => (m.hidden ? { ...m, solid: 0 } : m)), t);
    const c = f.camera;
    camera.position.set(...c.pos);
    if (c.fov && c.fov !== camera.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camera.lookAt(...c.look); camera.updateMatrixWorld();
    renderer.render(scene, camera);
  }

  /** The share of the canvas that is lit, read right after a draw (a browser check's test for a blank stage). */
  function lit() {
    const gl = renderer.getContext(); const w = gl.drawingBufferWidth; const h = gl.drawingBufferHeight; const px = new Uint8Array(4); let n = 0; let all = 0;
    for (let y = 4; y < h; y += Math.max(1, Math.floor(h / 50))) for (let x = 4; x < w; x += Math.max(1, Math.floor(w / 70))) { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); all += 1; if (px[0] + px[1] + px[2] > 45) n += 1; }
    return n / all;
  }

  resize();
  return { draw, resize, project, lit, canvas: renderer.domElement, doorAnchors: () => relics.doorAnchors(), dispose() { for (const x of wings.values()) dropWing(x); rotunda.dispose(); relics.dispose(); renderer.dispose(); } };
}
