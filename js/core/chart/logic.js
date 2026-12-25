// Guards over switch settings: one flag per switch value, and a small sum of products for a set of
// settings (a literal is dropped when every setting the shorter term covers is in the set).

/** State id of a switch's value: <param>_low / <param>_high, or <fault>_absent / <fault>_present. */
export function valueState(sw, index) {
  if (sw.kind === 'fault') return `${sw.id}_${index ? 'present' : 'absent'}`;
  return `${sw.id}_${index ? 'high' : 'low'}`;
}

const indexOf = (sw, combo) => sw.values.indexOf(combo[sw.id]);
const keyOf = (switches, combo) => switches.map((s) => indexOf(s, combo)).join('');

function covers(switches, term, inSet, all) {
  return all.every((c) => !switches.every((s, i) => term[i] === null || term[i] === indexOf(s, c)) || inSet.has(keyOf(switches, c)));
}

/**
 * @param {object[]} switches
 * @param {object[]} chosen settings (subset of all)
 * @param {object[]} all every setting
 * @returns {string|null|false} an expression; null when every setting is chosen; false when none is
 */
export function termsFor(switches, chosen, all) {
  if (!chosen.length) return false;
  if (chosen.length === all.length) return null;
  const inSet = new Set(chosen.map((c) => keyOf(switches, c)));
  const terms = [];
  for (const c of chosen) {
    const term = switches.map((s) => indexOf(s, c));
    for (let i = 0; i < term.length; i++) {
      const shorter = term.map((v, j) => (j === i ? null : v));
      if (covers(switches, shorter, inSet, all)) term[i] = null;
    }
    if (!terms.some((t) => t.every((v, i) => v === term[i]))) terms.push(term);
  }
  const kept = terms.filter((t) => !terms.some((u) => u !== t && u.every((v, i) => v === null || v === t[i])));
  const text = kept.map((t) => switches.flatMap((s, i) => (t[i] === null ? [] : [`in_${valueState(s, t[i])}`])).join(' && '));
  return text.length === 1 ? text[0] : text.map((t) => (t.includes('&&') ? `(${t})` : t)).join(' || ');
}

/** The conjunction naming one full setting. */
export function settingTerm(switches, combo) {
  return switches.map((s) => `in_${valueState(s, indexOf(s, combo))}`).join(' && ');
}

/** A reader phrase for one setting: "light at 1, no uncoupler". */
export function settingWords(switches, combo) {
  return switches.map((s) => (s.kind === 'fault' ? (combo[s.id] ? `the ${s.label} open` : `no ${s.label}`) : `${s.label} at ${combo[s.id]}`)).join(', ');
}
