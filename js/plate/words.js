// The words a plate engraves around its figure in its own voice: the plate number, the figure
// number, the scale note, the imprint, the head of the stamp and its counts, the signs of the key.
// English is the default and lives here; a caller that reads in another language passes its own
// table as ctx.words (see mount in ./index.js), key by key, and whatever it leaves out stays English.
// The checker's findings themselves are worded by the checker (js/core) and are not in this table.
// Pure; no DOM.

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @typedef {object} PlateWords
 * @property {(numeral: string) => string} plate "Plate III"
 * @property {(n: number) => string} figure "Fig. 3."
 * @property {string} schematic
 * @property {string} toScale
 * @property {(unit: string, locs: string) => string} afterDocument
 * @property {(n: number) => string} outsideRecords
 * @property {(n: number) => string} authorStatements
 * @property {(n: number) => string} restsOn
 * @property {(parts: string) => string} values
 * @property {Record<'document'|'outside'|'illustrative', (n: number) => string>} valuesFrom
 * @property {(n: number) => string} drawnFrom
 * @property {string} noSource
 * @property {string} notAccepted
 * @property {(n: number) => string} waiting
 * @property {(n: number) => string} more
 * @property {(n: number, first: string) => string} faults
 * @property {(kind: string, stats: object) => [string, string]} head head line of the stamp and its sub line
 * @property {Record<string, Function>} together one line for a family of findings that all hold
 * @property {Record<string, string>} legend titles of the signs in the key, by swatch
 */

/** @type {PlateWords} */
export const WORDS = Object.freeze({
  plate: (numeral) => `Plate ${numeral}`,
  figure: (n) => `Fig. ${n}.`,
  schematic: 'Schematic, not to scale',
  toScale: 'Axes to scale',
  afterDocument: (unit, locs) => `After the document, ${unit} ${locs}`,
  outsideRecords: (n) => plural(n, 'outside record'),
  authorStatements: (n) => `${plural(n, 'statement')} by the lesson author`,
  restsOn: (n) => `Rests on ${plural(n, 'cited claim')}`,
  values: (parts) => `values: ${parts}`,
  valuesFrom: Object.freeze({ document: (n) => `${n} from the document`, outside: (n) => `${n} from outside records`, illustrative: (n) => `${n} illustrative` }),
  drawnFrom: (n) => `drawn from ${plural(n, 'unit')}`,
  noSource: 'Drawn from the lesson model; no document passage is cited',
  notAccepted: 'Not accepted by the checker',
  waiting: (n) => `${n === 1 ? 'One finding waits' : `${n} findings wait`} until the lesson reaches ${n === 1 ? 'it' : 'them'}`,
  more: (n) => `and ${n} more in the card`,
  faults: (n, first) => `${plural(n, 'fault')}: ${first}`,
  head: (kind, s) => {
    switch (kind) {
      case 'statechart':
        return s.exhaustive
          ? ['Every case examined', `${plural(s.configurations ?? 0, 'configuration')}, ${plural(s.steps ?? 0, 'step')}, depth ${s.depth ?? 0}`]
          : ['Search incomplete: nothing is proved', `stopped at ${plural(s.configurations ?? 0, 'configuration')}`];
      case 'analogy': return ['Mapping computed', `${plural(s.mapped ?? 0, 'pair')} mapped, ${plural(list(s.parallels).length, 'parallel')}, ${plural(list(s.breaks).length, 'break')}`];
      case 'argument': {
        const labels = Object.values(s.labels ?? {});
        const count = (l) => labels.filter((x) => x === l).length;
        return ['Grounded labelling', `${count('in')} in, ${count('out')} out, ${count('undecided')} undecided`];
      }
      case 'proof': return ['Dependencies ordered', `${plural(s.lines ?? 0, 'line')}, ${plural(list(s.assumptions).length, 'assumption')}`];
      case 'causal': return ['Signs and loops traced', `${plural(list(s.roots).length, 'root')}, ${plural(list(s.loops).length, 'loop')}`];
      case 'process': return ['Every stage traced', `${plural(list(s.sources).length, 'source')}, ${plural(list(s.loops).length, 'loop')}`];
      case 'timeline': return ['Order checked', `${plural(list(s.order).length, 'event')} in time order`];
      case 'plot': return ['Curves sampled', `${s.samples ?? 0} points per curve, at every parameter extreme`];
      default: return ['Checked', ''];
    }
  },
  together: Object.freeze({
    // reached / states, fired / transitions
    'statechart:graph': (reached, states, fired, transitions) => `${reached} of ${plural(states, 'state')} reached; ${fired} of ${plural(transitions, 'transition')} fire`,
    'statechart:sound': () => 'Never stuck; one outcome per event; ranges kept',
    'analogy:rel': (ok, n) => `${ok} of ${plural(n, 'relation')} carry over`,
    'argument:crux': (ok) => `${plural(ok, 'crux', 'cruxes')}: removing one changes the outcome`,
    'causal:sign': (ok, n) => `${ok} of ${plural(n, 'declared sign')} confirmed by sampling`,
    'process:fed': (ok, n) => `${ok} of ${plural(n, 'stage')} fed from a source`,
    'timeline:order': (ok, n) => `${ok} of ${plural(n, 'link')} run forward in time`,
    'plot:finite': (ok, n) => `${ok} of ${plural(n, 'curve')} finite across the whole range`,
  }),
  legend: Object.freeze({
    initial: 'start', terminal: 'end state', in: 'stands', out: 'defeated', undecided: 'undecided', parallel: 'carries over', break: 'breaks',
    plus: 'more gives more', minus: 'more gives less', given: 'given', derived: 'derived', ghost: 'never reached', dead: 'never fires',
  }),
});

/**
 * A caller's table laid over the English one: a key the caller leaves out, or gives with the wrong
 * type, stays English, so a half-translated table can never blank a plate.
 * @param {Partial<PlateWords>|null|undefined} given
 * @returns {PlateWords}
 */
export function wordsWith(given) {
  if (given === null || typeof given !== 'object') return WORDS;
  const out = { ...WORDS };
  for (const [key, base] of Object.entries(WORDS)) {
    const own = given[key];
    if (own === undefined || own === null) continue;
    if (typeof base === 'object') { if (typeof own === 'object') out[key] = Object.freeze({ ...base, ...Object.fromEntries(Object.entries(own).filter(([k, v]) => Object.hasOwn(base, k) && typeof v === typeof base[k])) }); } else if (typeof own === typeof base) out[key] = own;
  }
  return Object.freeze(out);
}
