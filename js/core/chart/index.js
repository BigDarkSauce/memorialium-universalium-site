// The statechart capstone core (plan 3.13, note 23): mu-chart/2 documents, one engine with SCXML step
// semantics, a bounded checker with printable verdicts, mutation scoring, derivation from a lesson's
// mechanism, and the diff against the document's stated order. Pure: no DOM, no clock, no randomness.
export { ChartError, compileChart, initial, step, keyOf, modelOf, MAX_MICROSTEPS } from './engine.js';
export { validateChart, LIMITS, PROP_KINDS } from './schema.js';
export { checkChart, reportLines } from './check.js';
export { explore, pathTo, envFor, predicate } from './explore.js';
export { mutants, mutationScore, equivalent, OPERATORS, EQUIVALENCE_BOUND } from './mutate.js';
export { deriveChart } from './derive.js';
export { RUN } from './derive-run.js';
export { diffStated } from './diff.js';
export { toXState, fromXState, toSCXML } from './export.js';
