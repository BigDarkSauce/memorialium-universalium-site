/** mu-sample/1: the sampling model type. See schema.js (shape), kernel.js (numbers), check.js (meaning). */
export { FORMAT, GENERATORS, BIAS_KINDS, STATISTICS, validateSample } from './schema.js';
export { SampleError, BAND_Z, INTERVAL_Z, OBSERVABLES, compileSample, sampleAt, meansAt, statsAt, biasAt, envOf } from './kernel.js';
export { RULES, MIN_POPULATION, MIN_DRAWS, checkSample, predictSample, STAGES, stageEdges } from './check.js';
