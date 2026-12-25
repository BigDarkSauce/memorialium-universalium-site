/**
 * Figure text in screen units (design review, 2026-11-17): a label's size on screen comes from its role,
 * not from how far the stage happens to scale its sheet. One sheet drawn on a phone and on a desktop, or two
 * patterns side by side, show a label at the same size.
 *
 *   TEXT_ROLES                      { note, label, title } -> px on screen
 *   textRolesOf(fig) -> { id: role } every text object's role: declared (`role`), else from its size against
 *                                    the figure's most common text size
 *   screenSizeOf(role, size, base)  px on screen for a mark of `size` whose resting size is `base` (a swell
 *                                    keeps its proportion), held inside 12 to 22 px
 */

export const TEXT_ROLES = Object.freeze({ note: 13, label: 15, title: 18 });
export const SCREEN_MIN = 12;
export const SCREEN_MAX = 22;
const NOTE_BELOW = 0.9;     // of the most common size: smaller is a note (ticks, units, small print)
const TITLE_ABOVE = 1.15;   // larger is a title (headings, a reading in focus)

const half = (n) => Math.round(n * 2) / 2;

/** A text object's resting size on its sheet: its own size times its group's scale. */
function restingSize(o, groups) {
  const g = typeof o.in === 'string' ? groups.get(o.in) : null;
  return (typeof o.size === 'number' ? o.size : 14) * (typeof g?.scale === 'number' ? g.scale : 1);
}

/** The size most texts of the figure share (ties go to the larger size). */
function commonSize(sizes) {
  const counts = new Map();
  for (const s of sizes) counts.set(s, (counts.get(s) ?? 0) + 1);
  let best = null; let most = 0;
  for (const [s, n] of counts) if (n > most || (n === most && s > best)) { best = s; most = n; }
  return best;
}

/** @param {{ objects?: object[] }} fig @returns {Record<string, 'note'|'label'|'title'>} */
export function textRolesOf(fig) {
  const objects = Array.isArray(fig?.objects) ? fig.objects : [];
  const groups = new Map(objects.filter((o) => o?.kind === 'group').map((o) => [o.id, o]));
  const texts = objects.filter((o) => o?.kind === 'text');
  const sizes = texts.map((o) => half(restingSize(o, groups)));
  const common = commonSize(sizes) ?? 14;
  const roles = {};
  texts.forEach((o, i) => {
    if (Object.hasOwn(TEXT_ROLES, o.role)) { roles[o.id] = o.role; return; }
    const r = sizes[i] / common;
    roles[o.id] = r < NOTE_BELOW ? 'note' : r > TITLE_ABOVE ? 'title' : 'label';
  });
  return roles;
}

/** @param {string} role @param {number} size the mark's size now @param {number} base its resting size @returns {number} */
export function screenSizeOf(role, size, base) {
  const px = (TEXT_ROLES[role] ?? TEXT_ROLES.label) * (base > 0 && size > 0 ? size / base : 1);
  return Math.min(SCREEN_MAX, Math.max(SCREEN_MIN, Math.round(px * 100) / 100));
}

/**
 * The smallest resting size among the texts of each role. The stage draws every text of a role as its smallest
 * member would be, so one frame shows one size per role (X17) and no text grows past what its pattern laid out.
 * @param {{ objects?: object[] }} fig @returns {Record<string, number>}
 */
export function roleMinsOf(fig) {
  const roles = textRolesOf(fig); const sizes = restingSizesOf(fig); const out = {};
  for (const [id, role] of Object.entries(roles)) if (sizes[id] > 0) out[role] = Math.min(out[role] ?? Infinity, sizes[id]);
  return out;
}

/** The resting size of each text object, for screenSizeOf's `base`. @returns {Record<string, number>} */
export function restingSizesOf(fig) {
  const objects = Array.isArray(fig?.objects) ? fig.objects : [];
  const groups = new Map(objects.filter((o) => o?.kind === 'group').map((o) => [o.id, o]));
  const out = {};
  for (const o of objects) if (o?.kind === 'text') out[o.id] = restingSize(o, groups);
  return out;
}
