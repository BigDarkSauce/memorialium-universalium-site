// Outside sources: the front door.
//   ground({ intents, blocks, videoUrls, retrievedAt, fetch, lang }) -> { records, sightings, lanes, used, skipped }
//   triangulate(sightings) -> { status, line, groups, support, talk, retracted }
// A lesson carries only intents (kind plus query); every title, author, link and DOI a learner
// sees comes from a record an adapter fetched. See triangulate.js for the rules.

export { ground, plan, triangulate, documentIdentifiers } from './triangulate.js';
export { ADAPTERS, runAdapter, createBudget } from './adapters.js';
export { makeRecord, extId, titleMatch, titleKey, cleanDoi, KINDS, TIER, NEVER_SUPPORT } from './records.js';
