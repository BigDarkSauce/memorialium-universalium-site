/**
 * The phone view of a film frame (pure, no DOM): on a portrait screen a film's camera, fitted so its `span` fits across
 * (js/cinema/camera.js fit), shows a wide composition as a thin band, and the letters of its text bodies shrink to a
 * few pixels. phoneView keeps the film's own camera direction and frames it again from what the frame shows:
 *   - zoom: in as far as the smallest solid text body needs to read (an em of `pxPerEm` pixels), and no further than
 *     the text bodies' own extent plus a margin, nor more than `maxZoom`; centred on the whole drawing as far as keeps
 *     every text body in view (so the parts the text describes stay), and never past the edge of what the film's fitted
 *     camera showed (or of a text body standing past that edge);
 *   - rise: the drawing moves up into the empty top of the tall frame (`rise` of the half height above the middle),
 *     clear of the caption and the player bar at the foot.
 * Every extent is a soft (log-sum-exp) extent weighted by each body's solidity (eased, counting from 0.3 to 0.9), and the
 * reframing itself is scaled by the most solid body's weight, so a body fading in or out moves the view continuously: the view is a pure function of the frame and the screen, and a seek redraws it exactly. Landscape screens
 * (aspect >= 1) and frames with no bodies get the fitted camera unchanged, so the desktop film is untouched.
 *
 *   phoneView(camera, bodies, { aspect, width, pxPerEm?, maxZoom?, margin?, rise?, force? }) -> camera (span 0 once reframed)
 *     (force: reframe even when aspect >= 1, for the band above a hold sheet, which may be wider than tall; whole: never
 *     closer than the whole drawing, so a hold keeps the bodies its dials move in view)
 * A film may say what a phone shows: a camera key with phone: { look: [x,y,z], span } frames `span` world units round `look`
 * from that key on (js/cinema/camera.js eases between keys; a key without phone hands the view back to the rule above). Use
 * it when a scene is too wide for a phone: frame the part the caption names.
 *   bodyPoints(body) -> [[x,y,z]]   corners of a body's bounds in world space (what the view frames)
 *   textEm(body) -> world height of one em of a text body
 */
import { textWidth } from './type.js';
import { fit } from '../../cinema/camera.js';

export const PHONE = Object.freeze({ pxPerEm: 12, maxZoom: 2, margin: 0.5, rise: 0.12, maxRise: 0.28 });

const sub = (a, b) => a.map((x, d) => x - b[d]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const m = Math.hypot(...a) || 1; return a.map((x) => x / m); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** How much a body counts: nothing below 0.3 solid, fully from 0.9. Films dissolve bodies before a cut (often only down
 *  to a quarter solid, then the next scene starts without them), so the view has let go of them before they vanish. */
const weight = (solid) => { const u = clamp((solid - 0.3) / 0.6, 0, 1); return u * u * (3 - 2 * u); };

/** Euler XYZ as three.js applies it (the same as dive-kit rotate). */
function rotate(v, rot) {
  if (!rot) return v;
  let [x, y, z] = v; const [a, b, c] = rot;
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  return [x, y, z];
}
const box = (lo, hi) => { const out = []; for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) out.push([x, y, z]); return out; };
const placed = (pts, b) => pts.map((p) => { const q = rotate(p.map((x) => x * (b.scale ?? 1)), b.rot); const o = b.pos ?? [0, 0, 0]; return [q[0] + o[0], q[1] + o[1], q[2] + o[2]]; });
const around = (c, r) => box(c.map((x) => x - r), c.map((x) => x + r));

export const textEm = (b) => (b.height ?? 0.6) * (b.scale ?? 1);

export function bodyPoints(b) {
  switch (b.kind) {
    case 'text': {
      const h = b.height ?? 0.6; const w = textWidth(b.text, h, b.font);
      const x0 = b.align === 'left' ? 0 : b.align === 'right' ? -w : -w / 2;
      return placed(box([x0, -h / 2, 0], [x0 + w, h / 2, 0]), b);
    }
    case 'slab': { const [w, h, d] = b.size; return placed(box([-w / 2, -h / 2, -d / 2], [w / 2, h / 2, d / 2]), b); }
    case 'spheres': return b.points.flatMap((p) => around(p, b.radius));
    case 'disc': case 'lens': case 'gear': case 'bowl': case 'water': { const r = b.radius; const t = (b.thick ?? b.depth ?? 0.25) / 2; return placed(box([-r, -r, -t], [r, r, t]), b); }
    case 'bar': case 'chain': return [b.a, b.b];
    case 'lathe': return placed(b.profile.flatMap(([r, y]) => box([-r, y, -r], [r, y, r])), b);
    case 'extrude': { const z = (b.depth ?? 0.1) / 2; return placed(b.outline.flatMap(([x, y]) => [[x, y, -z], [x, y, z]]), b); }
    case 'ring': { const t = b.thick ?? b.radius * 0.2; const R = b.radius + t; return placed(box([-R, -R, -t], [R, R, t]), b); }
    case 'tubes': return placed(b.paths.flat(), b);
    case 'band': return b.path.flatMap((p) => around(p, (b.width ?? 0.3) / 2));
    case 'grid': return placed(box([b.xs[0], b.ys[0], b.z ?? 0], [b.xs.at(-1), b.ys.at(-1), b.z ?? 0]), b);
    default: return [];
  }
}

/** Soft extent of weighted intervals: (1/beta) ln of the weighted mean of e^(beta x); exact for one interval. */
function soft(items, beta) {
  const W = items.reduce((a, it) => a + it.w, 0); if (!(W > 0)) return null;
  const hiM = Math.max(...items.map((it) => it.hi)); const loM = Math.min(...items.map((it) => it.lo));
  const hi = hiM + Math.log(items.reduce((a, it) => a + it.w * Math.exp(beta * (it.hi - hiM)), 0) / W) / beta;
  const lo = loM - Math.log(items.reduce((a, it) => a + it.w * Math.exp(-beta * (it.lo - loM)), 0) / W) / beta;
  return { lo, hi, W };
}

/** The film's own phone framing (a camera key's phone: { look, span }): its direction, `span` units across, look in the middle
 *  of the free part of the tall screen. */
function framed(camera, { look, span }, { aspect, rise }) {
  const f = norm(sub(camera.look, camera.pos)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f);
  const half = span / 2 / aspect; const dist = half / Math.tan(((camera.fov ?? 42) * Math.PI) / 360);
  const at = look.map((x, d) => x - u[d] * rise * half);
  return { ...camera, look: at, pos: at.map((x, d) => x - f[d] * dist), span: 0 };
}

/** The labels of a frame while the chapter card is up by `card` (0 to 1): a model badge waits until the card has gone. */
export const underCard = (labels = [], card = 0) => (card > 0 ? labels.map((l) => (String(l.id).startsWith('badge.') ? { ...l, alpha: (l.alpha ?? 1) * Math.max(0, 1 - 2 * card) } : l)) : labels);

/** On a phone (up to 720 px wide) a model badge sits in the middle, its top edge under the object names (which start at NAMES_TOP, css .cine-anchor) however many lines they take. */
export const NAMES_TOP = 74;
export const badgeSpot = (width, height, x, y, names = 0) => (width > 720 ? [x, y] : [width / 2, Math.max(y + 56, NAMES_TOP + names + 6 + height / 2)]);

export function phoneView(camera, bodies = [], opts = {}) {
  const auto = autoView(camera, bodies, opts); const p = camera.phone;
  if (!p || !(opts.aspect < 1) || opts.whole || !(p.weight > 0)) return auto;
  const own = framed(camera, p, { aspect: opts.aspect, rise: opts.rise ?? PHONE.rise });
  const mix = (a, b) => a.map((x, d) => x + (b[d] - x) * p.weight);
  return { ...own, look: mix(auto.look, own.look), pos: mix(auto.pos, own.pos) };
}

function autoView(camera, bodies, { aspect, width, ...o }) {
  const P = { ...PHONE, ...o };
  const c0 = fit(camera, aspect);
  const live = (bodies ?? []).filter((b) => weight(b.solid ?? 0) > 0);
  if (!(aspect < 1 || o.force) || !(width > 0) || !live.length) return c0;
  const f = norm(sub(c0.look, c0.pos)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f);
  const dist0 = Math.hypot(...sub(c0.look, c0.pos)); const th = Math.tan(((c0.fov ?? 42) * Math.PI) / 360);
  const V0 = 2 * dist0 * th * aspect;
  const spans = live.map((b) => {
    const pts = bodyPoints(b).map((p) => sub(p, c0.look)); if (!pts.length) return null;
    const xs = pts.map((p) => dot(p, r)); const ys = pts.map((p) => dot(p, u));
    return { b, w: weight(b.solid), x: { lo: Math.min(...xs), hi: Math.max(...xs) }, y: { lo: Math.min(...ys), hi: Math.max(...ys) } };
  }).filter(Boolean);
  // Zoom onto the text bodies, as far as their smallest letters need.
  const texts = spans.filter((s) => s.b.kind === 'text');
  let V = V0; let cx = 0;
  const tx = soft(texts.map((s) => ({ w: s.w, ...s.x })), 16);
  if (tx) {
    const em = -soft(texts.map((s) => ({ w: s.w, lo: -textEm(s.b), hi: -textEm(s.b) })), 40).hi;
    const legible = (width * em) / P.pxPerEm;
    const all = soft(spans.map((sp) => ({ w: sp.w, ...sp.x })), 8);
    // whole: never closer than the whole drawing (a hold: the bodies the dials move must stay in view, letters or not).
    const allY = P.whole ? soft(spans.map((sp) => ({ w: sp.w, ...sp.y })), 8) : null;
    const need = P.whole ? Math.max(tx.hi - tx.lo, all.hi - all.lo, (allY.hi - allY.lo + 2 * P.margin) * aspect - 2 * P.margin) : tx.hi - tx.lo;
    const want = clamp(Math.max(legible, need + 2 * P.margin), V0 / P.maxZoom, V0);
    V = V0 + (want - V0) * Math.max(...texts.map((sp) => sp.w));
    // Centre on the whole drawing (the parts the text describes), as far as keeps every text body in the view.
    const a = tx.hi + P.margin - V / 2; const b = tx.lo - P.margin + V / 2;
    const c = a <= b ? clamp((all.lo + all.hi) / 2, a, b) : (tx.lo + tx.hi) / 2;
    // The view stays within what the fitted camera showed, widened to the text if a text body stands past its edge.
    const lo = Math.min(-V0 / 2, tx.lo - P.margin); const hi = Math.max(V0 / 2, tx.hi + P.margin);
    cx = clamp(c, lo + V / 2, Math.max(lo + V / 2, hi - V / 2));
  }
  const dist = (dist0 * V) / V0; const half = dist * th;
  // Raise the drawing into the empty top of the tall frame.
  let cy = 0;
  const ty = soft(spans.map((s) => ({ w: s.w, ...s.y })), 8);
  if (ty) cy = clamp((ty.lo + ty.hi) / 2 - P.rise * half, -P.maxRise * half, P.maxRise * half) * Math.max(...spans.map((sp) => sp.w));
  const look = c0.look.map((x, d) => x + r[d] * cx + u[d] * cy);
  // span 0: the view is already framed for this screen, so fitting it again (a flight's ends) leaves it as it is.
  return { ...c0, look, pos: look.map((x, d) => x - f[d] * dist), span: 0 };
}

/**
 * The phone view while a hold's panel stands over the foot of the screen as a sheet: the frame is framed (phoneView) for
 * the band of the screen the sheet leaves free, band = [top, bottom] as fractions of the stage's height from its top (the
 * top bar above, the sheet below), and then shown in that band: the camera backs off by 1 / (bottom - top) and its look
 * moves so the framed centre sits in the middle of the band. No rise: a hold hides the caption. A landscape screen keeps
 * phoneView as it is (the desktop panel stands beside the scene, not over it).
 * A hold whose camera says its own phone frame (dive-kit: hold.camera.phone, passed on as phone.hold) is framed by it: `span`
 * units across, look in the middle of the band. A film's own frame is never used here: it may leave out what the dials move.
 *   phoneHoldView(camera, bodies, { aspect, width, band: [top, bottom], ...phoneView options }) -> camera (span 0)
 */
export function phoneHoldView(camera, bodies = [], { aspect, width, band = [0, 1], ...o } = {}) {
  if (!(aspect < 1)) return phoneView(camera, bodies, { aspect, width, ...o });
  const top = clamp(band[0], 0, 0.8); const k = clamp(band[1] - top, 0.2, 1 - top);
  // force: the band may be wider than tall, yet it is still a phone: frame onto the text as a phone does.
  const v = camera.phone?.hold ? framed(camera, camera.phone, { aspect: aspect / k, rise: 0 })
    : phoneView(camera, bodies, { aspect: aspect / k, width, ...o, rise: 0, maxRise: 1, force: true, whole: true });
  const f = norm(sub(v.look, v.pos)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f);
  const dist = Math.hypot(...sub(v.look, v.pos)) / k; const half = dist * Math.tan(((v.fov ?? 42) * Math.PI) / 360);
  const yc = 1 - (2 * top + k); // the band's middle in normalised device height (+1 is the top of the screen)
  const look = v.look.map((x, d) => x - u[d] * yc * half);
  return { ...v, look, pos: look.map((x, d) => x - f[d] * dist), span: 0 };
}
