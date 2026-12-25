// mu-scene/1: the typed scene spec (design note 18, B.1). Pure; runs under node --test.
// The full contract is in docs/SPEC.md, section "Scenes (mu-scene/1)". In short:
//
//   validateScene(scene, ctx?)            -> { ok, faults: [{ path, code, message, fixable }] }
//   resolvePlaces(scene, ctx?)            -> { places: { actorId: { x, y, z, rot, w, d, h, parent, ref } }, bounds, radius, faults }
//   sceneStateAt(scene, stepIndex, t?, opts?)
//                                         -> { step, t, done, reached, vars, params, kernel, sim, values, quantities, lifted }
//   stepSpan(scene, stepIndex)            -> { wall, sim } seconds
//   registry: PROPS (96, with family, variants, channels, role, footprint), propOf, RELIEF, KERNELS (16 names),
//             SHOTS (15), MOVING_SHOTS, SHOT_SUBJECTS, VERBS (12), EFFECTS (8), ENVS (10), EVENTS, CHANNELS, ROLES, LIMITS
//
// Where design note 18 was silent, this package decided:
//   - Rule gains `net`: plain data that gives a kernel its topology (circuit parts and nodes, flow
//     links, stock flows with rate expressions, a statechart, an equation). Shapes are per kernel.
//   - Per-actor rule parameters are written "<actorId>.<field>" (for example "r1.R"), and rule
//     outputs use the same form ("r1.I"), so an expression reads them as dotted names.
//   - Actor ids and variable names are plain names (letters, digits, underscore).
//   - Act gains `fx`: the effect an `emit` fires.
//   - PlaceRef indices count from 1 ("ring:1/4" is the first of four).
//   - `run.for` is simulated seconds; wall time is run.for / run.rate.

export * from './registry.js';
export { parsePlaceRef, resolvePlaces, sizeOf } from './places.js';
export { sceneStateAt, stepSpan, compileScene, paramsOf, runSpec, valueOf, SET_TWEEN, DEFAULT_RUN, MAX_RUN } from './replay.js';
export { validateScene } from './validate.js';
export { numeralsIn, stockOf, vouched } from './numerals.js';
export { projectShot, SHOT_VIEWS, MIN_SHARE, MAX_COVERED } from './frame.js';
