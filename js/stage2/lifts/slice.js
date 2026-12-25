/**
 * The `slice` lift: a section plane travels into one body and stops at its middle. The cut face is solid and
 * shows the parent's own substance. Pure: no three.js, no DOM.
 *
 *   sliceAt(state, decl, u) -> { ids, clip, faces, reveal, offsets, bend, camera, line, morph }
 *
 *   state { ids: string[], bodies: [{ id, centre:[x,y,z], radius }] }
 *   decl  { body, normal:[x,y,z], from?, to?, through?:[x,y,z], view?:{ dir, up }, children?: string[] }
 *         normal points AWAY from the part that is removed: what satisfies normal . p + constant >= 0 stays.
 *         from / to are distances of the plane from the body's centre along -normal, at u = 0 and u = 1
 *         (defaults: just outside the body, and through its centre).
 *
 * A cut never shows a child that has not been named (law 5): `reveal` lists only those of decl.children
 * that are already in state.ids; every face says substance 'parent'.
 */

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const OUTSIDE = 1.05;

export function checkSlice(decl) {
  if (typeof decl?.body !== 'string' || !decl.body) throw new TypeError('slice: decl.body names the body to cut');
  const n = decl.normal;
  if (!Array.isArray(n) || n.length !== 3 || !n.every(Number.isFinite) || !(Math.hypot(...n) > 0)) throw new TypeError('slice: decl.normal must be a finite non-zero [x, y, z]');
  for (const key of ['from', 'to']) {
    if (decl[key] !== undefined && !Number.isFinite(decl[key])) throw new TypeError(`slice: decl.${key} must be a finite number`);
  }
  if (decl.children !== undefined && !(Array.isArray(decl.children) && decl.children.every((c) => typeof c === 'string'))) throw new TypeError('slice: decl.children must be a list of ids');
  if (decl.slab !== undefined && !(Number.isFinite(decl.slab) && decl.slab > 0)) throw new TypeError('slice: decl.slab is a thickness above 0');
  if (decl.through !== undefined && !isVec(decl.through)) throw new TypeError('slice: decl.through must be a finite [x, y, z] from the body\'s own origin');
  if (decl.view !== undefined && !(isVec(decl.view?.dir) && isVec(decl.view?.up) && Math.hypot(...decl.view.dir) > 0 && Math.hypot(...decl.view.up) > 0)) throw new TypeError('slice: decl.view needs a non-zero dir and up');
  return decl;
}

const isVec = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);

export function sliceAt(state, decl, u) {
  checkSlice(decl);
  if (!Number.isFinite(u)) throw new TypeError('slice: u must be a number from 0 to 1');
  const ids = [...state.ids];
  const idle = { ids, clip: [], faces: [], reveal: [], offsets: {}, bend: null, camera: null, line: null, morph: { slice: clamp01(u) } };
  // A body that is not drawn cannot be cut, and cutting must not draw it.
  if (!ids.includes(decl.body)) return idle;
  const body = (state.bodies ?? []).find((b) => b.id === decl.body);
  if (!body) throw new Error(`slice: the state does not say where "${decl.body}" stands`);
  const length = Math.hypot(...decl.normal);
  const normal = decl.normal.map((v) => v / length);
  const from = decl.from ?? body.radius * OUTSIDE;
  // `through`: where the plane ends, as a point given from the body's own origin (its seat), so a pattern
  // can cut at a named height of a part without knowing where the stage put it.
  const end = decl.through && Array.isArray(body.p) ? dot(normal, [0, 1, 2].map((i) => body.centre[i] - (body.p[i] + decl.through[i]))) : null;
  const to = end ?? decl.to ?? 0;
  const travel = from + (to - from) * smooth(u);
  // `view`: the key view this cut is read from (looking down a rotor's axis onto its ring). The camera
  // move belongs to the lift: it is blended in with u and undone when the lift is undone.
  const camera = decl.view ? { dir: [...decl.view.dir], up: [...decl.view.up], ...(Number.isFinite(decl.view.fov) ? { fov: decl.view.fov } : {}), k: smooth(u) } : null;
  // The plane passes through centre - normal * travel: at `from` the whole body is on the kept side.
  const constant = -dot(normal, body.centre) + travel;
  const cutting = travel < body.radius;
  // `slab`: keep only a slice of this thickness behind the cut face, so that what lies beyond it (the rest
  // of the body, seen past the cut) does not crowd the face. The second plane closes in over the last half
  // of the lift, from the body's far side to the slab's thickness. It removes; it adds nothing.
  const slab = Number.isFinite(decl.slab) && decl.slab > 0
    ? { normal: normal.map((v) => -v), constant: -constant + decl.slab + (2 * body.radius - decl.slab) * (1 - smooth(clamp01(u * 2 - 1))) }
    : null;
  return {
    ...idle,
    camera,
    clip: [{ id: decl.body, normal, constant, cutting, ...(slab && cutting ? { slab } : {}) }],
    faces: cutting ? [{ id: decl.body, substance: 'parent' }] : [],
    reveal: cutting ? (decl.children ?? []).filter((c) => ids.includes(c)) : [],
  };
}
