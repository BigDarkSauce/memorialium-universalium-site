/**
 * The learner's acts beyond a prediction, read defensively from what the pattern's frame (or the core's
 * card) exposes. Pure. The room draws from the shapes below and nothing else:
 *
 *   rebuild   { kind, items: [{ id, label }], order: [id], touched, committed, key: [id]|null, misplaced: [id]|null, orders }
 *             order the stages from memory; `touched` is false until the learner has moved something; the key
 *             and the misplaced rows are known to the room only once committed, from the pattern's check
 *   transfer  { kind, choices: [{ id, label }], picked, committed, correctId, prompt }
 *             an unfamiliar case with choices; the "why" text is the room's own and is never scored
 *   derive    { kind, steps: [{ id, text, shown, ask: null | { type: 'number'|'choice', choices, unit }, value, right }], committed }
 *             a derivation shown step by step; the learner gives the value of the marked step first
 *
 * Read from, in this order: frame.act, card.act; `kind` may be spelled `type`; a node of kind rebuild,
 * transfer or derive names its act that way too. Anything else is a prediction and is left to the card.
 */

const KINDS = ['rebuild', 'transfer', 'derive'];

/**
 * What the card says after a wrong try: the try's number, or, when the very same answer was given again,
 * that it was the same one (it is not counted anew).
 * @param {(key: string, vars?: object) => string} t the room's words
 * @param {number} attempts @param {boolean} sameAgain
 */
/**
 * Which step of a derivation a sheet shows: one at a time, so the sheet keeps its usual reach and the stage
 * stays in sight. Only steps that exist for the learner now can be paged to (those shown, and the one asked).
 * @param {{ committed: boolean, steps: { id: string, shown: boolean, ask: object|null }[] }} act from readAct
 * @param {number|null} wanted the page the learner turned to, or null for the default
 * @returns {{ ids: string[], index: number, id: string|null, hasPrev: boolean, hasNext: boolean }}
 */
export function derivePage(act, wanted) {
  const there = list(act?.steps).filter((s) => s.shown || (s.ask && !act.committed));
  const ids = there.map((s) => s.id);
  if (!ids.length) return { ids, index: 0, id: null, hasPrev: false, hasNext: false };
  const asked = there.findIndex((s) => s.ask && !act.committed);
  const home = asked >= 0 ? asked : ids.length - 1;
  const index = Number.isInteger(wanted) ? Math.max(0, Math.min(ids.length - 1, wanted)) : home;
  return { ids, index, id: ids[index], hasPrev: index > 0, hasNext: index < ids.length - 1 };
}

export const wrongLine =(t, attempts, sameAgain) => (sameAgain ? t('act.same') : t('act.wrong', { n: attempts }));
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const labelled = (x) => (isObj(x) ? { id: String(x.id), label: String(x.label ?? x.name ?? x.text ?? x.id) } : { id: String(x), label: String(x) });

/**
 * The learner's order, or null when they have given none yet. The list then stands in the order the
 * pattern handed its items in: the core chose that order, and it is never a right one.
 */
function orderOf(raw, ids) {
  const given = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' && raw ? raw.split(/[>,]/).map((s) => s.trim()) : null;
  const valid = given && given.length === ids.length && new Set(given).size === ids.length && given.every((id) => ids.includes(id));
  return valid ? given : null;
}

/** @returns {string[]} the order with one item moved by `delta` places, inside the list */
export function moveItem(order, id, delta) {
  const from = order.indexOf(id);
  if (from < 0) return [...order];
  const to = Math.max(0, Math.min(order.length - 1, from + Math.trunc(delta)));
  const next = order.filter((x) => x !== id);
  next.splice(to, 0, id);
  return next;
}

export const sameOrder = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * @param {object|null|undefined} frame the pattern's frame
 * @param {object|null|undefined} sv the core's stateAt result
 * @param {object|null|undefined} nodeDef the lesson's node
 * @returns {object|null} one of the shapes above, or null for a prediction or no act at all
 */
export function readAct(frame, sv, nodeDef, told = null) {
  const raw = isObj(frame?.act) ? frame.act : isObj(sv?.card?.act) ? sv.card.act : null;
  const named = raw?.kind ?? raw?.type ?? nodeDef?.act?.kind ?? nodeDef?.act?.type ?? nodeDef?.kind;
  if (!raw || !KINDS.includes(named)) return null;
  const committed = Boolean(raw.committed);
  const attempts = Number.isInteger(raw.attempts) && raw.attempts > 0 ? raw.attempts : Number.isInteger(sv?.card?.act?.attempts) ? sv.card.act.attempts : 0;
  // What every act carries: the tries so far, the pattern's hint (said only after a wrong try), and whether
  // the answer was shown to the learner in the end rather than found.
  const common = { committed, attempts, hint: typeof raw.hint === 'string' ? raw.hint : '', shown: Boolean(raw.shown ?? sv?.card?.act?.shown) };
  if (named === 'rebuild') {
    const items = list(raw.items ?? raw.stages ?? raw.choices).map(labelled);
    const ids = items.map((i) => i.id);
    // The key, and which rows stand before something that feeds them, come only from what the pattern told.
    const key = committed ? list(told?.key).map(String) : null;
    const mine = orderOf(raw.order ?? raw.picked ?? raw.pick, ids);
    return {
      kind: 'rebuild', items, order: mine ?? ids, touched: mine !== null, ...common,
      key: key && key.length === ids.length ? key : null,
      misplaced: committed && Array.isArray(told?.misplaced) ? told.misplaced.map(String) : null,
      orders: committed && Number.isInteger(told?.orders) ? told.orders : 0,
    };
  }
  if (named === 'transfer') {
    return { kind: 'transfer', choices: list(raw.choices).map(labelled), picked: raw.picked ?? raw.pick ?? null, ...common, correctId: committed ? told?.correctId ?? null : null, prompt: typeof raw.prompt === 'string' ? raw.prompt : '' };
  }
  // Once the act is closed the pattern has told its value (a right answer, or one the learner asked to see):
  // the asked step then stands with that value and, where the pattern gives it, the working that produced it.
  const toldValue = committed && typeof told?.value === 'number' && Number.isFinite(told.value) ? told.value : null;
  const toldWorking = committed && typeof told?.working === 'string' ? told.working : '';
  const steps = list(raw.steps).map((s) => {
    const asks = isObj(s.ask) ? s.ask : s.ask === true || s.marked || s.asked ? { type: Array.isArray(s.choices) ? 'choice' : 'number', choices: s.choices, unit: s.unit } : null;
    const own = typeof s.value === 'number' && Number.isFinite(s.value) ? s.value : null;
    const figure = own ?? (asks ? toldValue : null);
    // The learner's value is only ever what the learner gave (the act's pick). A step's own figure is
    // never put into the field the learner fills. A step with no figure yet, and not asked, stays closed:
    // it follows from the asked one.
    return {
      id: String(s.id), text: String(s.text ?? s.label ?? ''), shown: s.shown !== false && (Boolean(asks) || figure !== null || !Object.hasOwn(s, 'unit')),
      figure, unit: typeof s.unit === 'string' ? s.unit : '',
      ask: asks ? { type: asks.type === 'choice' ? 'choice' : 'number', choices: list(asks.choices).map(labelled), unit: typeof (asks.unit ?? s.unit) === 'string' ? asks.unit ?? s.unit : '' } : null,
      value: asks ? raw.picked ?? raw.pick ?? raw.answer ?? null : null,
      right: committed && asks ? !common.shown : committed && typeof s.right === 'boolean' ? s.right : null,
      working: asks && committed ? (typeof s.working === 'string' && s.working ? s.working : toldWorking) : '',
    };
  });
  return { kind: 'derive', steps, ...common };
}
