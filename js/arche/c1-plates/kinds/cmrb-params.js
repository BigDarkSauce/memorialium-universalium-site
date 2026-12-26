/**
 * Shared by the cmrb plate kinds of lessons u11-u16 (persistence, motion, flow-field, laminar, disparity, vite, stream): the
 * numbers a plate itself carries (its durations, distances, inputs, gains), which a card may state beside the computed values.
 *   paramsOf(plate) -> every finite number in the plate's fields (labels and the model's name aside)
 */
const walk = (v) => (typeof v === 'number' && Number.isFinite(v) ? [v] : Array.isArray(v) ? v.flatMap(walk) : v && typeof v === 'object' ? Object.values(v).flatMap(walk) : []);
export const paramsOf = (plate) => walk(Object.fromEntries(Object.entries(plate ?? {}).filter(([k]) => !['id', 'kind', 'label', 'model'].includes(k))));
