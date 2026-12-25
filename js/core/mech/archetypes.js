/**
 * The role tables of the patterns the checker knows (note 27 section 5.2). Pure data.
 * A role names which kind of part may fill it, whether it must be filled, and whether several parts may.
 * The pattern's own code (js/arche/<id>/) owns the picture; this table is only what the checker needs.
 */

const role = (of, required = false, many = false) => Object.freeze({ of, required, many });

export const ARCHETYPES = Object.freeze({
  'chain-across-barrier': Object.freeze({
    title: 'machine chain across a barrier',
    roles: Object.freeze({
      barrier: role('barriers', true),
      'side.high': role('compartments', true),
      'side.low': role('compartments', true),
      source: role('compartments'),
      machine: role('entities', true, true),
      return: role('entities', false, true),
      sink: role('entities', false, true),
      carrier: role('tokens', true),
      drive: role('tokens'),
      relay: role('tokens'),
      product: role('tokens', false, true),
    }),
    misconceptions: Object.freeze(['gradient-self-sustaining', 'light-makes-atp-directly', 'carrier-is-used-up']),
    lifts: Object.freeze(['slice', 'close', 'tilt', 'trace']),
  }),
});

export const archetypeOf = (name, catalogue = ARCHETYPES) => (Object.hasOwn(catalogue, name) ? catalogue[name] : undefined);
