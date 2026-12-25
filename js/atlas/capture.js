/**
 * Authoring time only: draws the still of every reasoning node of a stage lesson, for tools/atlas-stills.mjs.
 * The picture of a node is the one the lesson room's reasoning graph shows for it (the pattern's own state
 * for that node, cut to what the node brings in or looks at), so the atlas and the lesson show one thing.
 * A node that brings in and looks at nothing of its own, or only the membrane it did not bring in, gets none.
 * Unlike the room's graph, two nodes that look at the same body both show it.
 *
 *   capture.html?lesson=s1-thylakoid      then window.__stills is a promise of { [nodeId]: pngDataUrl }
 */
import { createStage } from '../stage2/index.js';
import { patternOf } from '../arche/index.js';
import { pictureFor } from '../room/graph-layout.js';

const LESSONS = Object.freeze({ 's1-thylakoid': '../../examples/slices/s1-thylakoid.lesson.json' });
const SIZE = Object.freeze({ w: 320, h: 240 });
const list = (v) => (Array.isArray(v) ? v : []);

async function stills() {
  const named = new URLSearchParams(location.search).get('lesson') ?? '';
  if (!Object.hasOwn(LESSONS, named)) throw new Error('this page draws stills only for the lessons it lists');
  const lesson = await (await fetch(LESSONS[named])).json();
  const pattern = patternOf(lesson);
  const compiled = pattern.compile(lesson);
  if (compiled.view === 'figure' || !compiled.stageSpec) throw new Error('this lesson is drawn as a figure: its stills need no stage');
  const canvas = document.getElementById('stage');
  Object.assign(canvas.style, { display: 'block', width: '640px', height: '480px' });
  const stage = await createStage(canvas, { safeRect: null });
  stage.setSafeRect({ x: 0, y: 0, w: 640, h: 480 }, { fit: 'centre' });
  await stage.load(compiled.stageSpec);
  const out = {};
  const stats = {};
  const taken = new Set();      // pictures already given to a step: no two steps show the same one
  for (const node of list(lesson.reason.nodes)) {
    const ts = pattern.thumbnailState(lesson, compiled, node.id, { lang: 'en' });
    if (!ts || !list(ts.ids).length) continue;
    const pose = typeof ts.pose === 'string' ? ts.pose : 'diagram';
    // The stage is set as this step leaves it (its bodies, its crowds and streams standing still, its lift),
    // so two steps that look at the same bodies in different states show different pictures.
    standAt(stage, ts, pose);
    const focus = list(ts.focus).length ? ts.focus : node.focus;
    const on = (ids) => list(ids).filter((id) => ts.ids.includes(id));
    // What the step is about, from the closest view to the widest: what it looks at together with what it
    // brings in (the lesson room's own picture of it), what it looks at alone, what it brings in alone, and
    // last the whole stage as this step leaves it; each in the step's pose, then in the other pose. The first
    // of these no earlier step already shows, and with ink enough to read, is its still; a step whose every
    // view is taken has no picture of its own, and the map draws its kind's sign for it.
    const own = pictureFor({ ids: ts.ids, pose }, { introduces: node.introduces, focus });
    const views = [on(focus), own?.ids, on(node.introduces), ts.ids].filter((ids) => list(ids).length > 0);
    const poses = [pose, pose === 'object' ? 'diagram' : 'object'];
    found: for (const p of poses) {
      for (const ids of views) {
        const raw = stage.thumbnail(ids, p, { ...SIZE });
        if (typeof raw !== 'string' || !raw.startsWith('data:image/png;base64,')) continue;
        const card = await onPlate(raw);
        // Not a picture another step already shows: the same, or one that differs in a few pixels only.
        if (!readable(card.stats) || [...taken].some((seen) => alike(seen, card.small))) continue;
        taken.add(card.small);
        out[node.id] = card.url;
        stats[node.id] = card.stats;
        break found;
      }
    }
  }
  // A part of the stage drawn alone ("part.<id>"): the picture of a part node that no step gives a picture of its
  // own (tools/atlas-stills.mjs withStills). It shows that part as the stage draws it, nothing added.
  for (const part of list(compiled.stageSpec.parts)) {
    for (const p of ['object', 'diagram']) {
      const raw = stage.thumbnail([part.id], p, { ...SIZE });
      if (typeof raw !== 'string' || !raw.startsWith('data:image/png;base64,')) continue;
      const card = await onPlate(raw);
      if (!readable(card.stats) || [...taken].some((seen) => alike(seen, card.small))) continue;
      taken.add(card.small);
      out[`part.${part.id}`] = card.url;
      stats[`part.${part.id}`] = card.stats;
      break;
    }
  }
  window.__stillStats = stats;
  return out;
}

/** Stand the stage as a step leaves it: its bodies, their settings with every stream at rest, its pose and lift. */
function standAt(stage, ts, pose) {
  stage.show(ts.ids);
  for (const id of ts.ids) {
    const params = { ...ts.sets?.[id], ...ts.tokens?.[id] };
    if (params.running === true) params.running = false;
    if (params.turning === true) params.turning = false;
    if (Object.keys(params).length) stage.set(id, params);
  }
  stage.pose(pose, pose === 'object' ? 1 : 0);
  for (const l of list(stage.lifts?.())) stage.lift?.(l.id, l.id === ts.lift?.id ? ts.lift.u : 0);
  stage.render();
}

/** The plate a still is drawn on, so it reads the same on a day map and a night map (css/tokens.css paper-lit, day). */
const PLATE = Object.freeze([0xf7, 0xf2, 0xe7]);
/** A still is readable when this share of it is ink at 3:1 or more against its plate. */
export const MIN_INK_SHARE = 0.02;

const lum = (r, g, b) => [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The stage's picture laid on the plate, and how much of it is ink a reader can see. */
async function onPlate(raw) {
  const img = new Image();
  img.src = raw;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.fillStyle = `rgb(${PLATE.join(',')})`;
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  const plate = lum(...PLATE);
  let ink = 0; let best = 1;
  for (let i = 0; i < data.length; i += 4) {
    const k = ratio(lum(data[i], data[i + 1], data[i + 2]), plate);
    if (k >= 3) ink += 1;
    if (k > best) best = k;
  }
  return { url: c.toDataURL('image/png'), small: shrunk(c), stats: { inkShare: ink / (data.length / 4), contrast: best } };
}

/** A still made small and grey, to tell pictures apart by what a reader would see. */
function shrunk(c) {
  const s = document.createElement('canvas');
  s.width = 80; s.height = 60;
  const g = s.getContext('2d');
  g.drawImage(c, 0, 0, 80, 60);
  const { data } = g.getImageData(0, 0, 80, 60);
  const grey = new Uint8Array(80 * 60);
  for (let i = 0; i < grey.length; i += 1) grey[i] = Math.round(0.3 * data[4 * i] + 0.59 * data[4 * i + 1] + 0.11 * data[4 * i + 2]);
  return grey;
}

/** Two stills a reader would take for one: under 4% of their small grey pixels differ by more than a tenth. */
export const MIN_DIFFERENT_SHARE = 0.04;
function alike(a, b) {
  let differ = 0;
  for (let i = 0; i < a.length; i += 1) if (Math.abs(a[i] - b[i]) > 25) differ += 1;
  return differ / a.length < MIN_DIFFERENT_SHARE;
}

const readable = (s) => s.inkShare >= MIN_INK_SHARE && s.contrast >= 3;

window.__stills = stills();
window.__stills.then(() => { document.title = 'done'; }, (error) => { document.title = `error: ${String(error?.message ?? error).slice(0, 200)}`; });
