/**
 * Words the lesson carries for its own things, by language. Pure. The lesson's strings may name a thing
 * under several key forms; the first found wins, in the page's language before English.
 */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const forms = (kind, id) => [`${kind}.${id}`, `${kind}.${id}.name`, `${kind}.${id}.label`, `name.${id}`, `${id}.name`, `${id}.label`];

/**
 * @param {Record<string, Record<string, string>>|undefined} strings the lesson's strings, by language
 * @param {string} lang
 * @param {string} kind 'ent' | 'obs' | 'proc' | 'param' | 'comp' | 'token' | 'name' ...
 * @param {string} id
 * @param {string} fallback
 * @returns {string}
 */
export function nameOf(strings, lang, kind, id, fallback) {
  for (const l of [lang, 'en']) {
    const table = isObj(strings) && isObj(strings[l]) ? strings[l] : null;
    if (!table) continue;
    for (const key of forms(kind, id)) if (Object.hasOwn(table, key) && typeof table[key] === 'string' && table[key]) return table[key];
  }
  return fallback;
}

/** A node's short title for the graph strip: its `short` form where the lesson has one, else its whole title. */
export function shortTitle(strings, lang, id) {
  for (const key of [`${id}.short`, `${id}.title`]) {
    for (const l of [lang, 'en']) {
      const table = isObj(strings) && isObj(strings[l]) ? strings[l] : null;
      if (table && Object.hasOwn(table, key) && typeof table[key] === 'string' && table[key]) return table[key];
    }
  }
  return id;
}

const ROMAN = /^[IVXLCDM]+$/;

/**
 * English words of four letters or more in a text that should be Russian.
 * @param {string} text
 * @param {string[]} allowed proper names and units that stay in Latin letters
 * @returns {string[]}
 */
export function latinLeft(text, allowed) {
  const ok = new Set(allowed);
  return (String(text).match(/[A-Za-z]{4,}/g) ?? []).filter((w) => !ok.has(w) && !ROMAN.test(w));
}
