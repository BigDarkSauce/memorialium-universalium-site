/**
 * Fidelity ladder (plan 3.6, note 30). Pure.
 *
 * A body declares how true its geometry is to the real thing. What a reasoning node claims sets the least
 * level its body may have: a claim about shape, size, opening or rotation cannot stand on a glyph.
 */

export const LEVELS = Object.freeze(['F0', 'F1', 'F2', 'F3', 'F4']);

export const LEVEL_NAMES = Object.freeze({
  F0: 'glyph',
  F1: 'schematic',
  F2: 'proportional',
  F3: 'structural',
  F4: 'atomic',
});

/** What a claim can be about, and the least fidelity that may carry it. */
export const CLAIM_MINIMUM = Object.freeze({
  existence: 'F0',
  count: 'F0',
  role: 'F0',
  connection: 'F1',
  order: 'F1',
  flow: 'F1',
  proportion: 'F2',
  shape: 'F3',
  size: 'F3',
  opening: 'F3',
  rotation: 'F3',
  contact: 'F4',
});

export const rank = (level) => LEVELS.indexOf(level);

export const isLevel = (level) => rank(level) >= 0;

/** Least level that carries every aspect in `aspects`. Unknown aspects are reported, never guessed. */
export function requiredLevel(aspects = []) {
  const unknown = aspects.filter((a) => !Object.hasOwn(CLAIM_MINIMUM, a));
  if (unknown.length) throw new RangeError(`unknown claim aspect: ${unknown.join(', ')}`);
  return aspects.reduce((need, a) => (rank(CLAIM_MINIMUM[a]) > rank(need) ? CLAIM_MINIMUM[a] : need), 'F0');
}

/**
 * Check one body against the node that shows it.
 * body  { id, fidelity, source?, enlarged?: { factor, trueSize } }
 * claim { id, aspects: [...] }
 * -> [] when it holds, else faults { code, body, claim, need?, have? }
 */
export function checkBody(body, claim) {
  const faults = [];
  if (!isLevel(body.fidelity)) {
    return [{ code: 'fidelity-undeclared', body: body.id, claim: claim.id }];
  }
  const need = requiredLevel(claim.aspects);
  if (rank(body.fidelity) < rank(need)) {
    faults.push({ code: 'fidelity-too-low', body: body.id, claim: claim.id, need, have: body.fidelity });
  }
  if (rank(body.fidelity) >= rank('F3') && !body.source) {
    faults.push({ code: 'fidelity-unsourced', body: body.id, claim: claim.id, have: body.fidelity });
  }
  if (body.enlarged && !(body.enlarged.factor > 1 && body.enlarged.trueSize)) {
    faults.push({ code: 'enlarged-unstated', body: body.id, claim: claim.id });
  }
  return faults;
}

/**
 * The mark a body must carry on screen (law 6: actual, or marked). null when nothing needs saying.
 * A glyph or schematic is always marked; so is anything drawn larger than life.
 */
export function markFor(body) {
  if (!isLevel(body.fidelity)) return { kind: 'undeclared', text: 'fidelity not declared' };
  const enlarged = body.enlarged?.factor > 1;
  if (rank(body.fidelity) <= rank('F1')) {
    return {
      kind: enlarged ? 'glyph-enlarged' : LEVEL_NAMES[body.fidelity],
      text: enlarged ? `${LEVEL_NAMES[body.fidelity]}, enlarged ×${body.enlarged.factor}; true size ${body.enlarged.trueSize}` : LEVEL_NAMES[body.fidelity],
    };
  }
  if (enlarged) return { kind: 'enlarged', text: `enlarged ×${body.enlarged.factor}; true size ${body.enlarged.trueSize}` };
  return null;
}
