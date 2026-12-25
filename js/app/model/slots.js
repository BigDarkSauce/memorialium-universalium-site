/**
 * Slot bookkeeping for the hall's bookcases, ported from the predecessor's hub (need, occ, canPlace,
 * findSpot, repairSlots, refill). A bookcase is a grid of cradles: `tiers` rows of `slots` places.
 * A lying scroll takes `need` neighbouring cradles of one tier; a hanging scroll hangs on chains from
 * the cornice in its own lane (`tier: 'hang'`), so it frees its cradle. Pure: no DOM, no storage.
 *
 * A volume's place is `{ tier, slot, hang }` on its course record: `tier` 0 is the top row, `slot`
 * the leftmost cradle it takes, `hang` null or `{ metal, drop }`.
 */

/** Bookcase kinds: grid, size in metres, and the rows to fill first (eye level before the rest). */
export const CASE_KINDS = Object.freeze({
  horizontal: Object.freeze({ tiers: 3, slots: 17, width: 4, height: 2.3, need: 3, hangNeed: 2, order: Object.freeze([0, 1, 2]) }),
  vertical: Object.freeze({ tiers: 6, slots: 5, width: 1.6, height: 2.9, need: 1, hangNeed: 1, order: Object.freeze([1, 2, 0, 3, 4, 5]) }),
});
export const DEFAULT_KIND = 'horizontal';
export const METALS = Object.freeze(['brass', 'iron', 'silver', 'copper']);
export const DROP = Object.freeze({ min: 0.2, max: 1.2, step: 0.05, default: 0.45 });
export const HANG_TIER = 'hang';

/**
 * A bookcase sized to its scrolls: `bays<n>` is n bays of six cradles in three rows (two lying scrolls a
 * row a bay), at the cradle pitch of a horizontal case. A shelf whose kind was never chosen gets one.
 */
export const FIT = Object.freeze({ slots: 6, maxBays: 6, pitch: 3.8 / 17, side: 0.1 });
const FIT_KIND = /^bays([1-9])$/;
const fitSpecs = new Map();

/** @param {number} n bays @returns {string} the kind name */
export const fitKindName = (n) => `bays${Math.min(FIT.maxBays, Math.max(1, Math.round(n)))}`;

/**
 * The fitted kind for a shelf holding `count` scrolls: room for them and at least one more.
 * @param {number} count
 * @returns {string}
 */
export function fitKind(count) {
  const perBay = 3 * Math.floor(FIT.slots / 3);   // three rows of two lying scrolls
  return fitKindName(Math.ceil((Math.max(0, count) + 1) / perBay));
}

/** Whether a kind is a fitted one (not chosen by the learner). @param {string} kind */
export const isFitKind = (kind) => FIT_KIND.test(String(kind));

/** @param {string} kind @returns {typeof CASE_KINDS.horizontal} */
export function caseSpec(kind) {
  if (CASE_KINDS[kind]) return CASE_KINDS[kind];
  const fit = FIT_KIND.exec(String(kind));
  if (!fit) return CASE_KINDS[DEFAULT_KIND];
  const n = Math.min(FIT.maxBays, Number(fit[1]));
  if (!fitSpecs.has(n)) {
    const slots = n * FIT.slots;
    fitSpecs.set(n, Object.freeze({ tiers: 3, slots, width: Math.round((2 * FIT.side + slots * FIT.pitch) * 1000) / 1000, height: 2.3, need: 3, hangNeed: 2, order: Object.freeze([0, 1, 2]), bays: n }));
  }
  return fitSpecs.get(n);
}

/** How many cradles a scroll takes. @param {string} kind @param {boolean} hang @returns {number} */
export function need(kind, hang) {
  const spec = caseSpec(kind);
  return hang ? spec.hangNeed : spec.need;
}

/** A clean hang record, or null. @param {unknown} raw @returns {{ metal: string, drop: number }|null} */
export function readHang(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const metal = METALS.includes(raw.metal) ? raw.metal : METALS[0];
  const drop = Number.isFinite(raw.drop) ? Math.min(DROP.max, Math.max(DROP.min, raw.drop)) : DROP.default;
  return { metal, drop: Math.round(drop * 100) / 100 };
}

const key = (tier, slot) => `${tier}:${slot}`;

/**
 * The cradles taken on one bookcase.
 * @param {Array<{ id: string, shelf: string, tier?: number|null, slot?: number|null, hang?: object|null }>} volumes
 * @param {string} shelfId
 * @param {string} kind
 * @param {string|null} [except] a volume to leave out (the one being moved)
 * @returns {Set<string>} "tier:slot" keys; hanging scrolls use the tier "hang"
 */
export function occ(volumes, shelfId, kind, except = null) {
  const taken = new Set();
  for (const v of volumes) {
    if (v.shelf !== shelfId || v.id === except || !placed(v, kind)) continue;
    const tier = v.hang ? HANG_TIER : v.tier;
    for (let i = 0; i < need(kind, Boolean(v.hang)); i += 1) taken.add(key(tier, v.slot + i));
  }
  return taken;
}

/** Whether a volume carries a place that exists on a bookcase of this kind. */
export function placed(v, kind) {
  const spec = caseSpec(kind);
  if (!Number.isInteger(v.slot) || v.slot < 0 || v.slot + need(kind, Boolean(v.hang)) > spec.slots) return false;
  return v.hang ? true : Number.isInteger(v.tier) && v.tier >= 0 && v.tier < spec.tiers;
}

/**
 * @param {string} kind
 * @param {Set<string>} taken from occ()
 * @param {number} tier ignored for a hanging scroll
 * @param {number} slot
 * @param {boolean} hang
 * @returns {boolean}
 */
export function canPlace(kind, taken, tier, slot, hang) {
  const spec = caseSpec(kind);
  const n = need(kind, hang);
  if (!Number.isInteger(slot) || slot < 0 || slot + n > spec.slots) return false;
  if (!hang && (!Number.isInteger(tier) || tier < 0 || tier >= spec.tiers)) return false;
  for (let i = 0; i < n; i += 1) if (taken.has(key(hang ? HANG_TIER : tier, slot + i))) return false;
  return true;
}

/**
 * The first free place: the wanted one if it is free, else eye-level rows first, left to right.
 * @returns {{ tier: number, slot: number }|null} null when the bookcase is full
 */
export function findSpot(kind, taken, hang, wantTier = null, wantSlot = null) {
  const spec = caseSpec(kind);
  const n = need(kind, hang);
  if (wantSlot !== null && canPlace(kind, taken, wantTier ?? 0, wantSlot, hang)) return { tier: hang ? 0 : wantTier ?? 0, slot: wantSlot };
  const tiers = hang ? [0] : spec.order;
  for (const tier of tiers) {
    // lying scrolls keep to a regular pitch so a row reads as a row
    for (let slot = 0; slot + n <= spec.slots; slot += hang ? 1 : n) if (canPlace(kind, taken, tier, slot, hang)) return { tier, slot };
  }
  if (!hang) for (const tier of tiers) for (let slot = 0; slot + n <= spec.slots; slot += 1) if (canPlace(kind, taken, tier, slot, hang)) return { tier, slot };
  return null;
}

/** How many lying scrolls a bookcase holds. @param {string} kind @returns {number} */
export function capacity(kind) {
  const spec = caseSpec(kind);
  return spec.tiers * Math.floor(spec.slots / spec.need);
}

/**
 * Give every volume a valid place on its bookcase, keeping the places that are valid and free, in
 * the given order. A volume that does not fit (the bookcase is full) comes back in `floor`.
 * @param {Array<{ id: string, kind: string }>} shelves
 * @param {Array<{ id: string, shelf: string, tier?: number|null, slot?: number|null, hang?: object|null }>} volumes in shelf order
 * @returns {{ places: Map<string, { tier: number, slot: number, hang: object|null }>, patches: Array<{ id: string, tier: number, slot: number, hang: object|null }>, floor: string[] }}
 *   `patches` lists only the volumes whose stored place had to change
 */
export function repairSlots(shelves, volumes) {
  const places = new Map();
  const patches = [];
  const floor = [];
  for (const shelf of shelves) {
    const mine = volumes.filter((v) => v.shelf === shelf.id);
    const kept = [];
    const settle = (v, spot, hang, changed) => {
      const place = { tier: spot.tier, slot: spot.slot, hang };
      places.set(v.id, place);
      kept.push({ ...v, ...place });
      if (changed) patches.push({ id: v.id, ...place });
    };
    const later = [];
    for (const v of mine) {
      const hang = readHang(v.hang);
      if (placed({ ...v, hang }, shelf.kind) && canPlace(shelf.kind, occ(kept, shelf.id, shelf.kind), v.tier ?? 0, v.slot, Boolean(hang))) settle(v, { tier: hang ? 0 : v.tier, slot: v.slot }, hang, false);
      else later.push({ v, hang });
    }
    for (const { v, hang } of later) {
      const taken = occ(kept, shelf.id, shelf.kind);
      const spot = findSpot(shelf.kind, taken, Boolean(hang)) ?? (hang ? findSpot(shelf.kind, taken, false) : null);
      if (!spot) { floor.push(v.id); continue; }
      const stillHangs = hang && canPlace(shelf.kind, taken, 0, spot.slot, true) ? hang : null;
      settle(v, spot, stillHangs, true);
    }
  }
  return { places, patches, floor };
}

/**
 * Where a volume would go when moved: the asked place if free, else the first free one.
 * @returns {{ shelf: string, tier: number, slot: number, hang: object|null }|null}
 */
export function moveTo(shelves, volumes, id, target) {
  const shelf = shelves.find((s) => s.id === target.shelf);
  const volume = volumes.find((v) => v.id === id);
  if (!shelf || !volume) return null;
  const hang = target.hang === undefined ? readHang(volume.hang) : readHang(target.hang);
  const taken = occ(volumes, shelf.id, shelf.kind, id);
  const spot = findSpot(shelf.kind, taken, Boolean(hang), target.tier ?? null, target.slot ?? null);
  if (spot) return { shelf: shelf.id, tier: spot.tier, slot: spot.slot, hang };
  const lying = hang ? findSpot(shelf.kind, taken, false, target.tier ?? null, target.slot ?? null) : null;
  return lying ? { shelf: shelf.id, tier: lying.tier, slot: lying.slot, hang: null } : null;
}

/**
 * The cradle a point over a bookcase snaps to (Arrange mode drag).
 * @param {string} kind
 * @param {number} u 0..1 across the rows' width
 * @param {number} v 0..1 down the rows' height
 * @param {boolean} hang
 * @returns {{ tier: number, slot: number }}
 */
export function snapSlot(kind, u, v, hang) {
  const spec = caseSpec(kind);
  const n = need(kind, hang);
  const tier = Math.min(spec.tiers - 1, Math.max(0, Math.floor(v * spec.tiers)));
  const raw = Math.round(u * spec.slots - n / 2);
  const pitch = hang ? 1 : n;
  const slot = Math.min(Math.floor((spec.slots - n) / pitch) * pitch, Math.max(0, Math.round(raw / pitch) * pitch));
  return { tier: hang ? 0 : tier, slot };
}
