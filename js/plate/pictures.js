// The pictures of a mounted plate, for whoever lifts them off the page (js/stage, js/scene/lift).
// Read-only: nothing here changes the plate.
//
//   nodePictures(root) -> NodePicture[]
//
//   root   the plate's host, its .mu-plate-view, or any element that contains one mounted plate
//   NodePicture = {
//     nodeId,              the instrument's node id
//     actorId,             the actor of the lesson's scene the node is tied to (scene.links), or null;
//                          known only when the plate was mounted with ctx.scene
//     as, name,            'prop' | 'symbol' | 'glyph', and what was drawn ("gate/barrier", "stomach")
//     prop, variant, pose  for a prop: the library name, variant and pose ({ channel: share of its
//                          range }) whose sketch these strokes are, so the scene can build the same
//                          model in the same state; null otherwise
//     tone,                the hue the picture is drawn in (a..e, accent, ink): one entity, one hue
//     box,                 the picture's square on screen now: { x, y, width, height } in CSS pixels
//                          of the viewport (as getBoundingClientRect), camera and page scroll included
//     figureBox,           the same square in figure units, centre-based { x, y, w, h } (928 x 506 figure)
//     strokes,             [{ d, tone, points }] in drawing order: d is the stroke's path data in figure
//                          units; points is the same stroke as screen polylines [[[x, y], ...], ...]
//                          in CSS pixels, one per pen-down, sampled every `step` pixels
//     fills,               [{ d, tone, kind: 'wash' | 'fill' }] the washes and solid dots under the strokes
//     shown,               false while the node is off stage (not revealed by the present view)
//     ink,                 the node's ink group (live DOM): hide it while the object is away with
//                          hidePictures(), never by removing it
//   }
//   nodePictures(root, { step: 3, points: true })   points: false skips the sampling (boxes only)
//
//   hidePictures(root, ids, hidden) -> void   take the pictures of those nodes off the page (their
//     strokes and fills, not the node's outline or name) or put them back; the lift calls this as an
//     object leaves the sheet, so that it is one object that rises and not a copy.
//
// The numbers are those of the instant of the call: call again after a resize, a camera move or a
// change of view. Positions are exact for the resting plate and for a camera in flight alike,
// because they are read from the figure layer's own box on screen.

const sel = (root, q) => (root?.querySelectorAll ? [...root.querySelectorAll(q)] : []);
const numbers = (text) => String(text ?? '').trim().split(/\s+/).map(Number);

/** The map from figure units to viewport pixels of the SVG layer a node sits in. */
function mapOf(layer) {
  const r = layer.getBoundingClientRect();
  const vb = layer.viewBox.baseVal;
  const [kx, ky] = [r.width / (vb.width || 1), r.height / (vb.height || 1)];
  return { at: (x, y) => [r.left + (x - vb.x) * kx, r.top + (y - vb.y) * ky], kx, ky };
}

/** One stroke as screen polylines: a new polyline wherever the pen was lifted. */
function sample(path, map, step) {
  const total = path.getTotalLength();
  if (!(total > 0)) return [];
  const gap = Math.max(0.5, step / Math.max(map.kx, 1e-6));
  const lines = [];
  let line = null;
  let last = null;
  for (let s = 0; s <= total + gap / 2; s += gap) {
    const p = path.getPointAtLength(Math.min(s, total));
    // a jump much longer than the step is a move with the pen up
    if (last === null || Math.hypot(p.x - last.x, p.y - last.y) > gap * 1.6 + 0.01) { line = []; lines.push(line); }
    line.push(map.at(p.x, p.y).map((v) => Math.round(v * 10) / 10));
    last = p;
  }
  return lines.filter((l) => l.length > 1);
}

/**
 * @param {Element} root
 * @param {{ step?: number, points?: boolean }} [opts]
 * @returns {object[]} see the file header
 */
export function nodePictures(root, opts = {}) {
  const step = Number.isFinite(opts.step) && opts.step > 0 ? opts.step : 3;
  const bodies = new Map(sel(root, '.mu-pl-body[data-id]').map((g) => [g.dataset.id, g]));
  return sel(root, '.mu-pl-inkg[data-pic]').map((ink) => {
    const layer = ink.ownerSVGElement;
    const map = mapOf(layer);
    const [x, y, w, h] = numbers(ink.dataset.picBox);
    const [left, top] = map.at(x - w / 2, y - h / 2);
    const [as, ...rest] = ink.dataset.pic.split(':');
    const strokes = sel(ink, '[data-of="pic"]').map((path) => ({ d: path.getAttribute('d'), tone: path.dataset.tone ?? 'ink', points: opts.points === false ? [] : sample(path, map, step) }));
    const fills = sel(bodies.get(ink.dataset.id), '[data-of="pic"]').map((path) => ({ d: path.getAttribute('d'), tone: path.dataset.tone ?? 'ink', kind: path.classList.contains('mu-pl-wash') ? 'wash' : 'fill' }));
    let pose = null;
    try { pose = ink.dataset.pose ? JSON.parse(ink.dataset.pose) : null; } catch { pose = null; }
    return {
      nodeId: ink.dataset.id, actorId: ink.dataset.actor ?? null, as, name: rest.join(':'),
      prop: ink.dataset.prop ?? null, variant: ink.dataset.variant ?? null, pose, tone: ink.dataset.picTone ?? 'ink',
      box: { x: left, y: top, width: w * map.kx, height: h * map.ky }, figureBox: { x, y, w, h },
      strokes, fills, shown: ink.style.display !== 'none', ink,
    };
  });
}

/**
 * Take the pictures of some nodes off the page, or put them back.
 * @param {Element} root @param {Iterable<string>} ids node ids @param {boolean} hidden
 */
export function hidePictures(root, ids, hidden) {
  const want = new Set(ids);
  for (const g of sel(root, '.mu-pl-inkg[data-pic], .mu-pl-body[data-id]')) {
    if (!want.has(g.dataset.id)) continue;
    for (const path of sel(g, '[data-of="pic"]')) path.classList.toggle('away', hidden === true);
  }
}
