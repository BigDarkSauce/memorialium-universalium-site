/**
 * Pattern A1, file 1 of 8: ROLES. Which roles the pattern has and who fills them in this lesson. Pure.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { archetypeOf } from '../../core/mech/archetypes.js';

// FILL: the pattern's id (its row in js/core/mech/archetypes.js) and its plain title.
export const ID = 'chain-across-barrier';
export const TITLE = 'machine chain across a barrier';

const list = (v) => (Array.isArray(v) ? v : []);

export class PatternError extends Error {
  constructor(code, message) { super(`${code}: ${message}`); this.name = 'PatternError'; this.code = code; }
}

const withRole = (items, role) => list(items).filter((x) => x.role === role);

function one(items, role, what) {
  const found = withRole(items, role);
  if (found.length !== 1) throw new PatternError('pattern-role', `the mechanism needs exactly one ${what} (role "${role}"); it has ${found.length}`);
  return found[0];
}

/**
 * Read the mechanism's roles.
 * @param {object} mech a mu-mech/1 mechanism
 * @returns {{ barrier: object, high: object, low: object, seated: object[], carrier: object, tokens: object[] }}
 *   seated: every entity on the barrier, in the order the lesson gives
 * @throws {PatternError} when a required role is empty or filled twice
 */
export function rolesOf(mech) {
  if (!archetypeOf(ID)) throw new PatternError('pattern-unknown', `the checker has no role table for "${ID}"`);
  // FILL: the roles this pattern reads, and which are required.
  const barrier = one(mech.barriers, 'barrier', 'barrier');
  const high = one(mech.compartments, 'side.high', 'crowded side');
  const low = one(mech.compartments, 'side.low', 'emptier side');
  const carrier = one(mech.tokens, 'carrier', 'carrier token');
  const seated = list(mech.entities).filter((e) => e.at === barrier.id).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!seated.some((e) => e.role === 'machine')) throw new PatternError('pattern-role', 'the mechanism needs at least one machine on the barrier');
  return { barrier, high, low, seated, carrier, tokens: list(mech.tokens) };
}
