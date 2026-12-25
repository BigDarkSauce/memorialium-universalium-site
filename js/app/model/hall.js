/**
 * The hall as plain data and geometry. The hall is a rectangular room; its four walls are shown
 * unrolled as one strip (north, east, south, west), measured in metres along the perimeter. Each
 * subject shelf of the library is a bookcase standing against a wall at `at` (the metre of its
 * centre). What is stored: `{ dims, cases: { <shelfId>: { kind, at, icon } }, mode, speed, tips,
 * cam, lastRoom, sound }` in app meta under "hall". Everything drawn is computed from that and
 * the library. Pure: no DOM, no storage.
 */
import { caseSpec, CASE_KINDS, fitKind, repairSlots } from './slots.js';

export const DIMS = Object.freeze({ w: Object.freeze([8, 40]), d: Object.freeze([8, 40]), h: Object.freeze([3.2, 9]) });
export const DEFAULT_DIMS = Object.freeze({ w: 16, d: 10, h: 3.6 });
export const WALLS = Object.freeze(['north', 'east', 'south', 'west']);
export const DOOR_WIDTH = 1.6;
export const DOOR_HEIGHT = 2.7;
export const CORNER = 0.5;        // a bookcase keeps this far from a corner
export const GAP = 0.3;           // and this far from its neighbour
export const SNAP = 0.9;          // a dragged bookcase snaps to a neighbour or a wall end within this
export const NOTICE = 2.5;        // "the library notices you": the nearest scroll within this many metres
export const EYE = 1.62;
export const SPEED = Object.freeze({ min: 0.3, max: 4, default: 1.4, shift: 1.9 });
export const MODES = Object.freeze(['overview', 'walk']);
export const TIPS = Object.freeze(['look', 'walk', 'open']);
export const LIBRARY_FORMAT = 'mu-library/1';
/** Symbols a bookcase can carry on the map: letters and signs every text font has. */
export const SYMBOLS = Object.freeze('∑ ∫ π ∞ √ ∂ ∆ ∇ ≈ ≠ ± × ÷ α β γ δ ε θ λ μ ρ σ τ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Φ Ψ Ω ℏ ℓ № § ¶ † ‡ ⁂ ※ ° ′ ″ ‰ ℃ ◊ ○ ● □ ■ △ ▽ ◇ ◆ ★ ☆ ♠ ♣ ♥ ♦ ♪ ♫ ☼ ♀ ♂ → ↔ ⇌ ⇒'.split(' '));
const TONES = Object.freeze(['b', 'a', 'd', 'e', 'c']);

const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
const num = (v, range, fallback) => (Number.isFinite(v) ? clamp(v, range) : fallback);

/** Where a walker stood: a point of the plan and a facing, or null. */
const readPose = (p) => (p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.yaw) ? { x: p.x, y: p.y, yaw: ((p.yaw % 360) + 360) % 360 } : null);

/**
 * A clean hall record from whatever was stored.
 * @param {unknown} raw
 * `kind` null: the bookcase is sized to its scrolls. `fit` true: the room is sized to the library (until a size is set by hand).
 * @returns {{ dims: { w: number, d: number, h: number }, fit: boolean, cases: Record<string, { kind: string|null, at: number|null, icon: string }>, mode: string, speed: number,
 *   tips: string[], cam: { x: number, z: number, pose?: { x: number, y: number, yaw: number } }|null, lastRoom: string|null, sound: { on: boolean, volume: number }, view: 'hall'|'list' }}
 */
export function readHall(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const cases = {};
  for (const [id, c] of Object.entries(r.cases && typeof r.cases === 'object' ? r.cases : {})) {
    if (!c || typeof c !== 'object') continue;
    cases[id] = { kind: Object.hasOwn(CASE_KINDS, c.kind) ? c.kind : null, at: Number.isFinite(c.at) && c.at >= 0 ? c.at : null, icon: typeof c.icon === 'string' && SYMBOLS.includes(c.icon) ? c.icon : '' };
  }
  return {
    dims: { w: num(r.dims?.w, DIMS.w, DEFAULT_DIMS.w), d: num(r.dims?.d, DIMS.d, DEFAULT_DIMS.d), h: num(r.dims?.h, DIMS.h, DEFAULT_DIMS.h) },
    fit: r.fit !== false,
    cases,
    mode: MODES.includes(r.mode) ? r.mode : MODES[0],
    speed: num(r.speed, [SPEED.min, SPEED.max], SPEED.default),
    tips: Array.isArray(r.tips) ? TIPS.filter((t) => r.tips.includes(t)) : [],
    cam: r.cam && Number.isFinite(r.cam.x) ? { x: Math.max(0, r.cam.x), z: num(r.cam.z, [0.6, 3], 1), ...(readPose(r.cam.pose) ? { pose: readPose(r.cam.pose) } : {}) } : null,
    lastRoom: typeof r.lastRoom === 'string' && r.lastRoom ? r.lastRoom : null,
    sound: { on: r.sound?.on === true, volume: num(r.sound?.volume, [0, 1], 0.5) },
    view: r.view === 'list' ? 'list' : 'hall',
  };
}

/** @param {{ w: number, d: number }} dims @returns {number} metres round the walls */
export function perimeter(dims) {
  return 2 * (dims.w + dims.d);
}

/** The four walls as stretches of the strip. */
export function walls(dims) {
  const lengths = [dims.w, dims.d, dims.w, dims.d];
  let from = 0;
  return WALLS.map((name, i) => { const wall = { name, from, to: from + lengths[i], length: lengths[i] }; from = wall.to; return wall; });
}

/** @returns {{ from: number, to: number, at: number }} the door, in the middle of the south wall */
export function door(dims) {
  const at = dims.w + dims.d + dims.w / 2;
  return { from: at - DOOR_WIDTH / 2, to: at + DOOR_WIDTH / 2, at };
}

/** @returns {{ name: string, from: number, to: number, length: number }} the wall a metre of the strip lies on */
export function wallAt(dims, at) {
  const all = walls(dims);
  return all.find((w) => at >= w.from && at < w.to) ?? all[all.length - 1];
}

/** The stretches of the strip a bookcase of a width may stand in, as [from, to] of its centre. */
function freeRuns(dims, width, others) {
  const blocked = [...others.map((o) => [o.x0 - GAP, o.x1 + GAP]), [door(dims).from - GAP, door(dims).to + GAP]].sort((a, b) => a[0] - b[0]);
  const runs = [];
  for (const wall of walls(dims)) {
    let from = wall.from + CORNER;
    const end = wall.to - CORNER;
    for (const [b0, b1] of blocked) {
      if (b1 <= from || b0 >= end) continue;
      if (b0 - from >= width) runs.push([from + width / 2, b0 - width / 2]);
      from = Math.max(from, b1);
    }
    if (end - from >= width) runs.push([from + width / 2, end - width / 2]);
  }
  return runs;
}

const nearestIn = (runs, at) => {
  let best = null;
  for (const [lo, hi] of runs) {
    const p = Math.min(hi, Math.max(lo, at));
    if (best === null || Math.abs(p - at) < Math.abs(best - at)) best = p;
  }
  return best;
};

/** A bookcase never placed stands as near the middle of the first wall with room as it can: cases gather from the centre outwards. */
function freshAt(dims, runs) {
  const wall = walls(dims).find((w) => runs.some(([lo]) => lo >= w.from && lo < w.to));
  const mine = runs.filter(([lo]) => lo >= wall.from && lo < wall.to);
  return nearestIn(mine, wall.from + wall.length / 2);
}

/**
 * Stand every shelf of the library against the walls. A stored position is kept when it is free;
 * otherwise the bookcase takes the nearest free stretch (a new one: the first free stretch).
 * @param {Array<{ id: string, name: string, removable: boolean, volumes: object[] }>} shelves from library.arrange()
 * @param {ReturnType<typeof readHall>} hall
 * @returns {Array<{ id: string, name: string, removable: boolean, kind: string, fitted: boolean, icon: string, tone: string, at: number, x0: number, x1: number, width: number, height: number, wall: string, homeless: boolean, count: number }>}
 *   `homeless` marks a bookcase the walls have no room for (it is drawn nowhere; the list view still shows it)
 */
export function layoutCases(shelves, hall) {
  const out = [];
  shelves.forEach((shelf, i) => {
    const stored = hall.cases[shelf.id] ?? {};
    const kind = stored.kind ?? fitKind(shelf.volumes.length);
    const spec = caseSpec(kind);
    const runs = freeRuns(hall.dims, spec.width, out.filter((c) => !c.homeless));
    const at = runs.length ? (stored.at === null || stored.at === undefined ? freshAt(hall.dims, runs) : nearestIn(runs, stored.at)) : null;
    out.push({
      id: shelf.id, name: shelf.name, removable: shelf.removable, kind, fitted: !stored.kind, icon: stored.icon ?? '', tone: TONES[i % TONES.length],
      at: at ?? 0, x0: (at ?? 0) - spec.width / 2, x1: (at ?? 0) + spec.width / 2, width: spec.width, height: spec.height,
      wall: at === null ? '' : wallAt(hall.dims, at).name, homeless: at === null, count: shelf.volumes.length,
    });
  });
  return out;
}

/** The smallest hall a library is shown in, and how its sides grow: a room of about 1.6 to 1. */
export const FIT_ROOM = Object.freeze({ w: 10, d: 8, step: 2, ratio: 0.62, use: 0.62 });

/**
 * The room for a library: the stored size when it was set by hand, otherwise the smallest room whose
 * walls stand every bookcase with about a third of their length left for windows, desks and the door.
 * @param {Array<{ id: string, volumes: object[] }>} shelves from library.arrange()
 * @param {ReturnType<typeof readHall>} hall
 * @returns {{ w: number, d: number, h: number }}
 */
export function fitDims(shelves, hall) {
  if (!hall.fit) return hall.dims;
  for (let w = FIT_ROOM.w; w <= DIMS.w[1]; w += FIT_ROOM.step) {
    const dims = { w, d: Math.max(FIT_ROOM.d, Math.min(DIMS.d[1], Math.round(w * FIT_ROOM.ratio))), h: hall.dims.h };
    const cases = layoutCases(shelves, { ...hall, dims });
    const used = cases.reduce((sum, c) => sum + c.width + GAP, 0);
    if (cases.every((c) => !c.homeless) && used <= FIT_ROOM.use * (perimeter(dims) - DOOR_WIDTH)) return dims;
  }
  return { w: DIMS.w[1], d: DIMS.d[1], h: hall.dims.h };
}

/**
 * Where a dragged bookcase comes to rest: the nearest free position, snapped to a neighbour's side or a
 * wall end when within SNAP.
 * @returns {number|null} the metre of its centre; null when the walls have no room for it
 */
export function snapCase(cases, id, at, dims) {
  const me = cases.find((c) => c.id === id);
  if (!me) return null;
  const runs = freeRuns(dims, me.width, cases.filter((c) => c.id !== id && !c.homeless));
  const free = nearestIn(runs, at);
  if (free === null) return null;
  let best = free;
  for (const [lo, hi] of runs) {
    if (free < lo || free > hi) continue;
    if (Math.abs(free - lo) <= SNAP && Math.abs(free - lo) < Math.abs(free - hi)) best = lo;
    else if (Math.abs(free - hi) <= SNAP) best = hi;
  }
  return Math.round(best * 100) / 100;
}

/**
 * The rectangle of a scroll on its bookcase, in metres from the bookcase's top left corner.
 * @returns {{ x: number, y: number, w: number, h: number, tierH: number }}
 */
export function slotRect(kind, place) {
  const spec = caseSpec(kind);
  const n = place.hang ? spec.hangNeed : spec.need;
  const pitch = (spec.width - 2 * CASE.side) / spec.slots;
  const tierH = (spec.height - CASE.cornice - CASE.plinth) / spec.tiers;
  const x = CASE.side + place.slot * pitch;
  if (place.hang) return { x, y: CASE.cornice, w: n * pitch, h: place.hang.drop, tierH };
  return { x, y: CASE.cornice + place.tier * tierH, w: n * pitch, h: tierH, tierH };
}
/** Parts of a bookcase, in metres. */
export const CASE = Object.freeze({ cornice: 0.34, plinth: 0.16, side: 0.1 });

/**
 * The hall seen from above, for the map: the room, the door, and each bookcase as a block on its wall.
 * @returns {{ w: number, d: number, door: { x: number, y: number }, cases: Array<{ id: string, wall: string, x: number, y: number, w: number, h: number, cx: number, cy: number }> }}
 */
export function mapPlan(cases, dims) {
  const depth = 0.6;
  const blocks = cases.filter((c) => !c.homeless).map((c) => {
    const wall = wallAt(dims, c.at);
    const along = c.at - wall.from;
    let r;
    if (wall.name === 'north') r = { x: along - c.width / 2, y: 0, w: c.width, h: depth };
    else if (wall.name === 'east') r = { x: dims.w - depth, y: along - c.width / 2, w: depth, h: c.width };
    else if (wall.name === 'south') r = { x: dims.w - along - c.width / 2, y: dims.d - depth, w: c.width, h: depth };
    else r = { x: 0, y: dims.d - along - c.width / 2, w: depth, h: c.width };
    return { id: c.id, wall: wall.name, ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
  });
  return { w: dims.w, d: dims.d, door: { x: dims.w / 2, y: dims.d }, cases: blocks };
}

/** A metre of the strip as a point of the plan, a step in from the wall, and the way the eye faces (degrees, 0 = north). */
export function planPoint(dims, at, inset = 1.6) {
  const wall = wallAt(dims, Math.min(perimeter(dims) - 1e-6, Math.max(0, at)));
  const along = Math.min(wall.length, Math.max(0, at - wall.from));
  if (wall.name === 'north') return { x: along, y: inset, facing: 0 };
  if (wall.name === 'east') return { x: dims.w - inset, y: along, facing: 90 };
  if (wall.name === 'south') return { x: dims.w - along, y: dims.d - inset, facing: 180 };
  return { x: inset, y: dims.d - along, facing: 270 };
}

/**
 * Keep the eye where the strip is: the centre of the view never shows past either end.
 * @param {number} x metre at the centre of the view
 * @param {number} span metres the view shows across
 * @param {number} length metres of strip
 */
export function clampCam(x, span, length) {
  if (span >= length) return length / 2;
  return Math.min(length - span / 2, Math.max(span / 2, x));
}

/**
 * The opening view: the bookcase that holds the newest volume, set on a third of the frame.
 * @returns {number|null} the metre to centre on
 */
export function heroAt(cases, volumes, span) {
  let newest = null;
  for (const v of volumes) if (!newest || (v.added ?? 0) > (newest.added ?? 0)) newest = v;
  const home = newest ? cases.find((c) => c.id === newest.shelf && !c.homeless) : cases.find((c) => !c.homeless);
  return home ? home.at + span / 6 : null;
}

/** The scroll nearest to the eye, within NOTICE. @param {Array<{ id: string, at: number }>} scrolls @returns {string|null} */
export function noticed(scrolls, x) {
  let best = null;
  for (const s of scrolls) {
    const far = Math.abs(s.at - x);
    if (far <= NOTICE && (!best || far < best.far)) best = { id: s.id, far };
  }
  return best ? best.id : null;
}

/**
 * Search the library: every word of the query must be found in a volume's title, blurb, shelf name or unit titles.
 * @param {Array<{ id: string, title?: string, blurb?: string, shelfName?: string, units?: string[] }>} volumes
 * @param {string} query
 * @returns {string[]} ids, best first (title matches before the rest)
 */
export function searchVolumes(volumes, query) {
  const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  for (const v of volumes) {
    const title = String(v.title ?? '').toLowerCase();
    const rest = [v.blurb, v.shelfName, ...(v.units ?? [])].filter(Boolean).join(' \n ').toLowerCase();
    if (!words.every((w) => title.includes(w) || rest.includes(w))) continue;
    scored.push({ id: v.id, score: words.filter((w) => title.includes(w)).length });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.id);
}

/** A short form of a title for a name tag: whole words up to a length, then an ellipsis. */
export function tagTitle(title, max = 26) {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim() || 'Untitled';
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > max * 0.5 ? cut.slice(0, at) : cut).replace(/[\s,;:.–-]+$/, '')}…`;
}

/** Up to three letters standing for a title, where a tag has no room for words. */
export function monogram(title) {
  const words = String(title ?? '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return [...words[0]].slice(0, 2).join('').toUpperCase();
  return words.slice(0, 3).map((w) => [...w][0].toUpperCase()).join('');
}

/** "3 days ago" for a time in the past. @param {number|null} at @param {number} now */
export function timeAgo(at, now) {
  if (!Number.isFinite(at) || !Number.isFinite(now) || at > now) return '';
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} minute${min === 1 ? '' : 's'} ago`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

/**
 * The whole library as one file.
 * @param {{ collections: object[] }} library
 * @param {object} hall
 * @param {object[]} bundles course bundles (mu-course/1)
 */
export function libraryBundle(library, hall, bundles) {
  const { cam, ...kept } = readHall(hall);
  return { format: LIBRARY_FORMAT, library: { collections: library.collections.map((c) => ({ id: c.id, name: c.name })) }, hall: kept, courses: bundles };
}

/**
 * What kind of file was given to the import dialog.
 * @param {unknown} data parsed JSON
 * @returns {{ kind: 'library', library: object, hall: object, courses: object[] } | { kind: 'course', course: object } | { kind: 'lesson', lesson: object } | { kind: 'unknown', why: string }}
 */
export function readImport(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { kind: 'unknown', why: 'The file is not a JSON object.' };
  if (data.format === LIBRARY_FORMAT) {
    if (!Array.isArray(data.courses)) return { kind: 'unknown', why: 'The library file lists no courses.' };
    const collections = Array.isArray(data.library?.collections) ? data.library.collections : [];
    return { kind: 'library', library: { collections }, hall: readHall(data.hall), courses: data.courses.filter((c) => c && typeof c === 'object') };
  }
  if (typeof data.format === 'string' && data.format.startsWith('mu-course/')) return { kind: 'course', course: data };
  if (Array.isArray(data.steps) && Array.isArray(data.instruments)) return { kind: 'lesson', lesson: data };
  return { kind: 'unknown', why: `This is not a library file (${LIBRARY_FORMAT}), a course file or a lesson.` };
}

/**
 * Everything the hall draws, from the stored data.
 * @param {Array<{ id: string, name: string, removable: boolean, volumes: object[] }>} shelves from library.arrange()
 * @param {ReturnType<typeof readHall>} hall
 * @returns {{ cases: ReturnType<typeof layoutCases>, places: Map<string, object>, patches: object[], floor: string[], scrolls: Array<{ id: string, shelf: string, at: number }> }}
 */
export function hallPlan(shelves, hall) {
  const cases = layoutCases(shelves, hall);
  const volumes = shelves.flatMap((s) => s.volumes.map((v) => ({ id: v.id, shelf: s.id, tier: v.tier, slot: v.slot, hang: v.hang })));
  const { places, patches, floor } = repairSlots(cases.map((c) => ({ id: c.id, kind: c.kind })), volumes);
  const scrolls = [];
  for (const v of volumes) {
    const home = cases.find((c) => c.id === v.shelf);
    const place = places.get(v.id);
    if (!home || home.homeless || !place) continue;
    const r = slotRect(home.kind, place);
    scrolls.push({ id: v.id, shelf: v.shelf, at: home.x0 + r.x + r.w / 2 });
  }
  return { cases, places, patches, floor, scrolls: scrolls.sort((a, b) => a.at - b.at) };
}
