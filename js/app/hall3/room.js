/**
 * The hall's room in the painted look (plan 3.14, note 26): a stone floor, warm plaster walls over a dark wood
 * wainscot, a lit ceiling with a skylight, two pendant lamps; one pedestal with the course lying on it as a
 * bound folio, its name on the cover; a bay per chapter with its questions' stills framed on the wall and a
 * brass plaque under them saying, in words, how far the learner has come. Every lit material is a substance
 * (js/look/substances.js); every light is the rig's (js/look/rig.js). Stills are always on paper, in day inks,
 * in both themes: the room is lit at evening in the night theme, not turned dark.
 *
 *   buildRoom(ctx, room, chapters, { plaques, courseName }) ->
 *     { group, anchors: { bays, doors, pedestal }, stills: Promise<boolean[]>, dispose() }
 *   ctx: { mat(name, options), lamp(colour) -> { light, set(level), remove() } }
 */
import * as THREE from '../../../vendor/three/three.module.js';

const COVER = 0x7d2b25;     // the folio's leather (an identity colour of the insulation substance)
const LAMP = 0xffd9a8;
const PAPER = '#f7f2e7';
const INK = '#2a2620';
const STILL_W = 640;
const STILL_H = 460;

/** The still's file: a figure still (svg) in its day inks, on paper in both themes; a stage still is one plate. */
export function stillUrl(still) {
  if (still.endsWith('.svg')) return `./assets/atlas/${still.replace(/\.svg$/, '.day.svg')}`;
  return `./assets/atlas/${still}`;
}

/** Lines of text on a sheet of paper, as a texture (the folio's cover, a bay's plaque). */
function textSheet(lines, { w, h, bg, ink, sizes, bar }) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const gap = h / (lines.length + 1 + (bar ? 0.6 : 0));
  lines.forEach((text, i) => {
    g.font = `${i === 0 ? 600 : 400} ${sizes[i] ?? sizes[sizes.length - 1]}px "IBM Plex Sans", "Segoe UI", sans-serif`;
    g.fillText(text, w / 2, gap * (i + 1), w * 0.9);
  });
  if (bar) {
    const y = gap * (lines.length + 0.85); const bw = w * 0.7; const x = (w - bw) / 2;
    g.fillStyle = 'rgba(42,38,32,0.18)'; g.fillRect(x, y, bw, 10);
    g.fillStyle = ink; g.fillRect(x, y, bw * Math.max(0, Math.min(1, bar)), 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

/** A still drawn onto its own sheet of paper at a fixed size (an SVG still has no size the GPU can take). */
async function stillTexture(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas'); canvas.width = STILL_W; canvas.height = STILL_H;
  const g = canvas.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, STILL_W, STILL_H);
  const iw = img.naturalWidth || 160; const ih = img.naturalHeight || 120;
  const k = Math.min((STILL_W - 40) / iw, (STILL_H - 40) / ih);
  g.drawImage(img, (STILL_W - iw * k) / 2, (STILL_H - ih * k) / 2, iw * k, ih * k);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

export function buildRoom(ctx, room, chapters, { plaques = [], courseName = '' } = {}) {
  const { mat } = ctx;
  // What this room made is freed with it; nothing is kept between rooms (no module state).
  const made = [];
  const keep = (x) => { made.push(x); return x; };
  let disposed = false;
  const group = new THREE.Group();
  const box = (m, w, h, d, x, y, z, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), m);
    mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };
  const sheet = (id, tex) => mat('label', { id, map: keep(tex) });
  const glow = (material, level) => { material.emissiveIntensity = level; return material; };

  // Shell: stone floor, plaster walls, wainscot, a brass picture rail, a lit ceiling with a skylight.
  const W = room.width; const D = room.depth; const H = room.height;
  box(mat('slate'), W, 0.1, D, 0, -0.05, 0, { cast: false });
  const plaster = mat('porcelain');   // plaster: the paper substance carries a vignette that reads as a stain on a wall
  box(plaster, W, H, 0.12, 0, H / 2, -D / 2, { cast: false });
  box(plaster, 0.12, H, D, -W / 2, H / 2, 0, { cast: false });
  box(plaster, 0.12, H, D, W / 2, H / 2, 0, { cast: false });
  const panel = mat('woodDark');
  box(panel, W, 0.95, 0.06, 0, 0.475, -D / 2 + 0.09, { cast: false });
  box(panel, 0.06, 0.95, D, -W / 2 + 0.09, 0.475, 0, { cast: false });
  box(panel, 0.06, 0.95, D, W / 2 - 0.09, 0.475, 0, { cast: false });
  box(mat('brass'), W, 0.04, 0.05, 0, 3.35, -D / 2 + 0.09, { cast: false });
  const ceiling = glow(sheet('hall-ceiling', textSheet([], { w: 8, h: 8, bg: '#efe4cf', ink: INK, sizes: [1] })), 0.55);
  box(ceiling, W, 0.1, D, 0, H + 0.05, 0, { cast: false });
  const sky = glow(sheet('hall-sky', textSheet([], { w: 8, h: 8, bg: '#fbf6ea', ink: INK, sizes: [1] })), 1);
  box(sky, W * 0.5, 0.04, D * 0.45, 0, H - 0.01, -0.4, { cast: false, receive: false });

  // Two pendant lamps, one over each bay, hung high near the back wall so no view looks into them: brass
  // shades, a glowing bulb, and a soft warm light each (the daylight is the rig's; the lamps warm the bays).
  const lamps = [];
  for (const b of room.bays.slice(0, chapters.length)) {
    const lz = b.z + 1.3;
    box(mat('brass'), 0.02, 0.5, 0.02, b.x, H - 0.25, lz, { cast: false });
    const shade = new THREE.Mesh(keep(new THREE.ConeGeometry(0.26, 0.22, 24, 1, true)), mat('brass'));
    shade.position.set(b.x, H - 0.6, lz); group.add(shade);
    const bulb = new THREE.Mesh(keep(new THREE.SphereGeometry(0.08, 12, 8)), glow(sheet('hall-bulb', textSheet([], { w: 4, h: 4, bg: '#fff1d6', ink: INK, sizes: [1] })), 1.4));
    bulb.position.set(b.x, H - 0.68, lz); group.add(bulb);
    if (ctx.lamp) {
      const lamp = ctx.lamp(LAMP);
      lamp.light.position.set(b.x, H - 0.8, lz); lamp.light.distance = 7; lamp.set(0.9);
      group.add(lamp.light); lamps.push(lamp);
    }
  }

  // The pedestal and the course on it, a bound folio with its name on the cover.
  const p = room.pedestal;
  const column = new THREE.Mesh(keep(new THREE.CylinderGeometry(p.r * 0.7, p.r * 0.8, p.h, 40)), panel);
  column.position.set(p.x, p.h / 2, p.z); column.castShadow = true; column.receiveShadow = true; group.add(column);
  const top = new THREE.Mesh(keep(new THREE.CylinderGeometry(p.r, p.r, 0.06, 48)), mat('brass'));
  top.position.set(p.x, p.h + 0.03, p.z); top.receiveShadow = true; group.add(top);
  // A closed folio: two leather boards, the page block between them showing at three edges, a rounded spine
  // along the left, and a paper title label on the front board.
  const folio = new THREE.Group();
  const leather = mat('insulation', { colour: COVER });
  const coverW = 0.9; const coverD = 0.66; const block = 0.1;
  const part = (geo, m, x, y, z) => { const mesh = new THREE.Mesh(keep(geo), m); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; folio.add(mesh); return mesh; };
  part(new THREE.BoxGeometry(coverW, 0.022, coverD), leather, 0, 0.011, 0);
  part(new THREE.BoxGeometry(coverW - 0.06, block, coverD - 0.03), mat('paper'), 0.02, 0.022 + block / 2, 0);
  part(new THREE.BoxGeometry(coverW, 0.022, coverD), leather, 0, 0.033 + block, 0);
  part(new THREE.BoxGeometry(0.05, block + 0.044, coverD), leather, -coverW / 2 + 0.02, 0.022 + block / 2, 0);
  const title = new THREE.Mesh(keep(new THREE.PlaneGeometry(coverW * 0.66, coverD * 0.42)),
    sheet('hall-folio-title', textSheet([courseName], { w: 640, h: 300, bg: '#efe2c4', ink: '#3a2418', sizes: [52] })));
  title.rotation.x = -Math.PI / 2; title.position.set(0.05, 0.046 + block, 0); folio.add(title);
  folio.position.set(p.x, p.h + 0.06, p.z); folio.rotation.y = 0.18;
  group.add(folio);

  // The bays: an alcove of panelling, framed stills, a sill, and a brass plaque of progress in words.
  const stills = [];
  const bayAnchors = chapters.map((chapter, index) => {
    const b = room.bays[index];
    const n = chapter.questions.length;
    const pw = Math.min(2.0, (b.w - 0.35 * (n + 1)) / Math.max(1, n));
    const ph = pw * 0.72;
    const y = 1.9;
    box(panel, b.w, 2.45, 0.05, b.x, 1.75, b.z - 0.01, { cast: false });
    box(plaster, b.w - 0.16, 2.29, 0.05, b.x, 1.75, b.z + 0.02, { cast: false });
    const blank = sheet(`hall-blank-${index}`, textSheet([], { w: 4, h: 4, bg: PAPER, ink: INK, sizes: [1] }));
    chapter.questions.forEach((q, i) => {
      const x = b.x - b.w / 2 + 0.35 * (i + 1) + pw * (i + 0.5);
      const t = 0.07; const z = b.z + 0.07;
      box(panel, pw + 2 * t, t, 0.05, x, y + ph / 2 + t / 2, z); box(panel, pw + 2 * t, t, 0.05, x, y - ph / 2 - t / 2, z);
      box(panel, t, ph, 0.05, x - pw / 2 - t / 2, y, z); box(panel, t, ph, 0.05, x + pw / 2 + t / 2, y, z);
      const plane = new THREE.Mesh(keep(new THREE.PlaneGeometry(pw, ph)), blank);
      plane.position.set(x, y, b.z + 0.075); plane.receiveShadow = true; group.add(plane);
      if (q.still) stills.push({ plane, url: q.still, id: `${chapter.id}/${q.id}` });
    });
    const pr = chapter.progress ?? { total: chapter.nodes.length, met: 0, shown: 0, secure: 0 };
    const words = plaques[index] ?? [];
    const plaque = sheet(`hall-plaque-${index}`, textSheet(words, { w: 800, h: 240, bg: '#e2c47a', ink: '#2e2210', sizes: [62, 46], bar: pr.total ? (pr.met + pr.shown + pr.secure) / pr.total : 0 }));
    box(mat('woodDark'), 2.08, 0.56, 0.03, b.x, 0.8, b.z + 0.06, { cast: false });
    const face = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.0, 0.5)), plaque);
    face.position.set(b.x, 0.8, b.z + 0.08); group.add(face);
    return new THREE.Vector3(b.x, y + ph / 2 + 0.32, b.z + 0.1);
  });

  // Doorways on the side walls (their labels show when a view turns to them).
  const doors = Object.fromEntries(room.doors.map((d) => {
    const w = 1.1; const h = 2.3; const t = 0.09; const x = d.x + d.facing * 0.04;
    box(mat('slate'), 0.05, h, w, x, h / 2, d.z, { cast: false });
    box(panel, 0.1, t, w + 2 * t, x + d.facing * 0.03, h + t / 2, d.z);
    box(panel, 0.1, h, t, x + d.facing * 0.03, h / 2, d.z - w / 2 - t / 2);
    box(panel, 0.1, h, t, x + d.facing * 0.03, h / 2, d.z + w / 2 + t / 2);
    return [d.id, new THREE.Vector3(x + d.facing * 0.1, h + 0.3, d.z)];
  }));

  const loaded = Promise.all(stills.map(async (s) => {
    let tex = null;
    try { tex = await stillTexture(stillUrl(s.url)); } catch { return false; }
    // A still that arrives after the room is gone is freed at once, never kept.
    if (disposed) { tex.dispose(); return false; }
    s.plane.material = sheet(`hall-still-${s.id}`, tex);
    return true;
  }));
  return {
    group,
    anchors: { pedestal: new THREE.Vector3(p.x, p.h + 0.6, p.z), bays: bayAnchors, doors },
    stills: loaded,
    dispose() {
      disposed = true;
      for (const lamp of lamps) lamp.remove();
      for (const x of made) x.dispose?.();
      made.length = 0;
    },
  };
}
