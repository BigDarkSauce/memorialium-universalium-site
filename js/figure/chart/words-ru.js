/**
 * Russian words for the labels a derived chart prints (js/core/chart/derive.js writes them in English).
 * Keyed by the English label, so a label the derivation changes shows up as missing in
 * tests/chart-plate-words.test.mjs instead of printing a stale translation. Hand-written for the shipped
 * chart (examples/slices/s4-thylakoid.chart.json). Fix round 2 gave them a second pass by the fixer (not a
 * native second reader): events read as the experimenter's acts, "простаивает" for idle.
 */
export const RU = Object.freeze({
  'Light reactions across the thylakoid membrane': 'Световые реакции на мембране тилакоида',
  light: 'свет',
  'light at 0': 'свет: 0',
  'light at 1': 'свет: 1',
  uncoupler: 'разобщитель',
  'uncoupler absent': 'разобщителя нет',
  'uncoupler present': 'разобщитель есть',
  'protons inside': 'протоны внутри',
  'protons inside: low': 'протоны внутри: мало',
  'protons inside: high': 'протоны внутри: много',
  'ATP synthase': 'АТФ-синтаза',
  'ATP synthase idle': 'АТФ-синтаза простаивает',
  'ATP synthase running': 'АТФ-синтаза работает',
  'light raised to 1': 'свет усилен до 1',
  'light lowered to 0': 'свет ослаблен до 0',
  'the uncoupler opens': 'разобщитель вводится',
  'the uncoupler closes': 'разобщитель убирается',
  'time passes: the store moves one level toward where it settles': 'проходит время: запас сдвигается на один уровень к установившемуся',
});

/**
 * Short names a guard uses on its arrow (fix round 2): one word for a state, keyed by its English label, so
 * a guard reads "when lit and sealed" and stays within six words. The full condition stays in the drawer.
 */
export const SHORT = Object.freeze({
  en: Object.freeze({
    'light at 0': 'dark', 'light at 1': 'lit', 'uncoupler absent': 'sealed', 'uncoupler present': 'leaky',
    'protons inside: low': 'low', 'protons inside: high': 'full', 'ATP synthase idle': 'idle', 'ATP synthase running': 'running',
  }),
  ru: Object.freeze({
    'light at 0': 'темно', 'light at 1': 'светло', 'uncoupler absent': 'герметично', 'uncoupler present': 'течёт',
    'protons inside: low': 'мало', 'protons inside: high': 'полно', 'ATP synthase idle': 'стоит', 'ATP synthase running': 'работает',
  }),
});

/** The few joining words of a printed guard or transition. */
export const JOIN = Object.freeze({
  en: Object.freeze({ and: 'and', or: 'or', when: 'when', either: 'either', once: 'at once', always: 'always', never: 'never' }),
  ru: Object.freeze({ and: 'и', or: 'или', when: 'когда', either: 'либо', once: 'сразу', always: 'всегда', never: 'никогда' }),
});
