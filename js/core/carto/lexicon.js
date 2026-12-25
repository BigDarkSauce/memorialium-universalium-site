// The vocabulary the map builder uses to read a document: which words name a structure, a
// mechanism, an energy carrier, an effect; and which little isometric drawing stands for them.
//
// Pure: a table of words and the rules that match them.

/**
 * Words that give a term its parts, each with the drawing that stands for it and the pigment it
 * wears. The first match wins, so the table is ordered from the most specific word to the least.
 */
export const TERM_LEXICON = Object.freeze([
  { test: /\b(mitochondri|matrix of the mitochond|cristae|intermembrane space)\w*/i, tag: 'organelle', glyph: 'mitochondrion', tone: 'b' },
  { test: /\b(outer membrane|inner membrane|plasma membrane|membrane|bilayer|transporter|porin|VDAC)\w*/i, tag: 'membrane', glyph: 'membrane', tone: 'd' },
  // The enzyme row stands before the molecule row: "succinate dehydrogenase" is an enzyme, not a
  // molecule called succinate.
  { test: /\b(dehydrogenase|synthase|synthetase|kinase|phosphatase|transferase|hydrolase|carboxylase|mutase|isomerase|lyase|ligase|oxidase|reductase|aconitase|fumarase|enolase|aldolase|catalase|peroxidase|helicase|polymerase|peptidase|protease|lipase|amylase|ATPase|enzyme|apoenzyme|holoenzyme)\w*/i, tag: 'enzyme', glyph: 'enzyme', tone: 'e' },
  { test: /\b(kinase|phosphorylation|dephosphorylation|phosphatase|kinetic|allosteric|induced fit|active site|regulation|control)\w*/i, tag: 'control', glyph: 'switch', tone: 'd' },
  { test: /\b(prosthetic group|cofactor|TPP|thiamine|lipoamide|lipoic|iron[- ]sulfur|Fe[- ]S|cluster|subunit|domain|isoform|heterotetramer|homodimer|complex|crystal structure)\w*/i, tag: 'structure', glyph: 'structure', tone: 'b' },
  { test: /\b(ATP|GTP|ADP|NADH|NAD\+|FADH2|FAD|electron|proton|ATP synthase|chemiosmosis)\w*/i, tag: 'energy', glyph: 'energy', tone: 'a' },
  { test: /\b(acetyl[- ]?CoA|succinyl[- ]?CoA|coenzyme A|\bCoA\b|thioester|pyruvate|oxaloacetate|citrate|isocitrate|aconitate|itaconate|succinate|fumarate|malate|ketoglutarate|alpha[- ]ketoglutarate|gluconeogen|lactate|glucose|glycogen)\w*/i, tag: 'molecule', glyph: 'molecule', tone: 'c' },
  { test: /\b(pathway|cycle|glycolysis|citric acid|krebs cycle|gluconeogenesis|pentose phosphate|metabolism|metabolic|respiration|fermentation)\w*/i, tag: 'pathway', glyph: 'pathway', tone: 'c' },
  { test: /\b(cell|cytosol|cytoplasm|nucleus|mitochondri\w*|organelle|tissue|organ)\w*/i, tag: 'cell', glyph: 'cell', tone: 'b' },
  { test: /\b(thermo\w*|heat|warm|brown fat|thermogenesis|uncoupl\w*|temperature)\w*/i, tag: 'heat', glyph: 'heat', tone: 'a' },
  { test: /\b(insulin|glucagon|hormone|signalling|signaling|Akt|receptor|tyrosine)\w*/i, tag: 'signal', glyph: 'signal', tone: 'd' },
  { test: /\b(amino acid|protein|peptide|amino|glutamine|glutamate|aspartate|histidine|proline|arginine|valine|isoleucine|methionine|phenylalanine|tyrosine)\w*/i, tag: 'building-block', glyph: 'chain', tone: 'e' },
  { test: /\b(fat|lipid|triglyceride|fatty acid|acyl|adipose)\w*/i, tag: 'fat', glyph: 'fat', tone: 'a' },
  { test: /\b(oxygen|O2|water|H2O|carbon dioxide|CO2)\w*/i, tag: 'gas', glyph: 'gas', tone: 'b' },
  { test: /\b(brain|neuron|behaviour|behavior|cognition|psycholog\w*|memory|emotion)\w*/i, tag: 'mind', glyph: 'people', tone: 'd' },
  { test: /\b(algorithm|software|computer|data|database|model|network|server|code)\w*/i, tag: 'machine', glyph: 'machine', tone: 'd' },
  { test: /\b(economy|market|money|trade|price|policy|law|government|industry|business)\w*/i, tag: 'society', glyph: 'society', tone: 'c' },
  { test: /\b(history|century|period|era|timeline|war|revolution)\w*/i, tag: 'history', glyph: 'clock', tone: 'c' },
  { test: /\b(study|experiment|measurement|data|analysis|evidence|hypothesis|theor\w*|principle)\w*/i, tag: 'study', glyph: 'study', tone: 'e' },
]);

/**
 * The drawing that stands for a term when no word in the lexicon fits: a stack of flat cards, the
 * oldest shorthand for "an idea you can take apart".
 */
export const FALLBACK_GLYPH = 'concept';

/**
 * The rules that pick a drawing for a piece of text. They are read in order, and the first that
 * matches wins, so the specific ones come first: a question is a question whatever it is about.
 * This is what gives every node a picture of its own rather than the picture of its subject.
 */
const GLYPH_RULES = [
  { test: /\?$/, glyph: 'question' },
  { test: /\b(irreversib\w*|cannot be run backwards|one way|blocked|lock)\w*/i, glyph: 'lock' },
  { test: /\b(ATP|GTP|phosphoryl\w*|substrate[- ]level|kinetic|energy|NADH|NAD\+|FADH2|\bFAD\b)\b/i, glyph: 'energy' },
  { test: /\b(CO2|carbon dioxide|decarboxyl\w*|carboxyl\w*|carboxylase)\b/i, glyph: 'carbon' },
  { test: /\b(electron\w*|hydrogen\w*|redox|oxidis\w*|oxidiz\w*)\b/i, glyph: 'electron' },
  { test: /\b(water|H2O|hydrat\w*|hydrolys\w*|hydration)\b/i, glyph: 'water' },
  { test: /\b(cluster|iron[- ]sulfur|Fe[- ]S|cofactor|prosthetic)\b/i, glyph: 'cluster' },
  { test: /\b(complex|assembly|subunit|domain|three enzymes|\bE1\b|\bE2\b|\bE3\b)\b/i, glyph: 'complex' },
  { test: /\b(dehydrogenase|synthase|synthetase|kinase|phosphatase|transferase|hydrolase|carboxylase|mutase|isomerase|lyase|ligase|oxidase|reductase|aconitase|fumarase|enolase|aldolase|catalase|peroxidase|helicase|polymerase|peptidase|protease|lipase|amylase|ATPase|enzyme|catalys\w*|mechanism)\b/i, glyph: 'enzyme' },
  { test: /\b(mitochondri\w*|matrix|cristae)\b/i, glyph: 'mitochondrion' },
  { test: /\b(membrane|VDAC|transporter|porin|bilayer)\b/i, glyph: 'membrane' },
  { test: /\b(pathway|sequence|steps|order of the|chain of)\b/i, glyph: 'pathway' },
  { test: /\b(regulation|switch|on and off|active|inactive|control|feed ?back|phosphorylat\w+)\b/i, glyph: 'switch' },
  { test: /\b(insulin|hormone|signal\w*|Akt|receptor|calcium|Ca2\+)\b/i, glyph: 'signal' },
  { test: /\b(amino acid|protein|chain|peptide|residue)\b/i, glyph: 'chain' },
  { test: /\b(fat|lipid|triglyceride|adipose|thermogen\w*|brown fat)\b/i, glyph: 'fat' },
  { test: /\b(heat|warm|uncoupl\w*)\b/i, glyph: 'heat' },
  { test: /\b(cell|cytosol|nucleus)\b/i, glyph: 'cell' },
  { test: /\b(cycle)\b/i, glyph: 'cycle' },
];

/**
 * The drawing that stands for a piece of text: the picture of what the text is about, not the
 * picture of the subject it sits under.
 * @param {string} text
 * @param {string} [fallback]
 * @returns {string}
 */
export function glyphFor(text, fallback = FALLBACK_GLYPH) {
  return matchGlyph(text) ?? fallback ?? FALLBACK_GLYPH;
}

/**
 * The drawing of a node: what the node is called decides it, and only if the name says nothing
 * does the line under the name speak. "Isocitrate dehydrogenase" is an enzyme even when the
 * sentence below it is about the carbon dioxide it gives off.
 * @param {string} title
 * @param {string} [note]
 * @param {string} [fallback]
 * @returns {string}
 */
export function glyphOf(title, note = '', fallback = FALLBACK_GLYPH) {
  return matchGlyph(title) ?? matchGlyph(note) ?? fallback ?? FALLBACK_GLYPH;
}

/**
 * The drawing a piece of text asks for, or null when it asks for none.
 * @param {string} text
 * @returns {string|null}
 */
function matchGlyph(text) {
  const value = String(text ?? '').trim();
  if (!value) return null;
  for (const rule of GLYPH_RULES) if (rule.test.test(value)) return rule.glyph;
  return null;
}

/**
 * The pigments, in the order they are handed out when several categories share a colour.
 */
export const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);

/**
 * The cue words that make a sentence say what a thing does, what it is made of, what it does to
 * something else, and what it is for.
 */
export const CUES = Object.freeze({
  mechanism: /\b(catalys\w+|mechanism|reaction|converts?|turns? into|is converted|step|process|catalysed|catalyzed|hydrolys\w+|phosphorylat\w+|oxidis\w+|oxidiz\w+|decarboxyl\w+)\b/i,
  structure: /\b(consists? of|is made of|contains?|subunit|sub-unit|domain|complex|cluster|chain|arm|matrix|membrane|isoform|structure|assembly|cofactor|prosthetic)\b/i,
  effect: /\b(activat\w+|inhibit\w+|stimulat\w+|promot\w+|suppress\w+|leads? to|results? in|causes?|therefore|so that|increases?|decreases?|switches?|drives?|feeds?)\b/i,
  function: /\b(serves?|function|role|purpose|used for|works? by|job of|needed for|responsible for|helps?|allows?|makes? possible)\b/i,
});

/**
 * The cue words that turn a statement into a question the reader might ask.
 */
export const QUESTION_CUES = Object.freeze([
  { test: /\bregulat\w+|\bcontrol\b|\bactivat\w+|\binhibit\w+/i, ask: 'What switches it on and off?' },
  { test: /\bmechanism|\breaction|\bcatalys\w+/i, ask: 'What exactly happens, step by step?' },
  { test: /\bstructure|\bcomplex|\bcluster|\bsubunit/i, ask: 'What is it made of?' },
  { test: /\benergy|\bATP|\bNADH|\bheat/i, ask: 'What does the cell get out of it?' },
  { test: /\bpathway|\bcycle|\bmetabolism/i, ask: 'Where does it sit in the whole pathway?' },
]);

/**
 * Words that are never a category of their own: they are the glue of the sentence.
 */
export const STOP_TERMS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'to', 'for', 'with', 'by', 'on', 'at', 'is', 'are', 'was', 'were',
  'be', 'been', 'it', 'its', 'this', 'that', 'these', 'those', 'as', 'from', 'into', 'out', 'up', 'down', 'not',
  'can', 'will', 'which', 'when', 'where', 'what', 'how', 'why', 'their', 'they', 'them', 'we', 'you', 'our',
  'also', 'more', 'most', 'than', 'then', 'there', 'here', 'all', 'any', 'each', 'other', 'such', 'so', 'if',
  'but', 'about', 'after', 'before', 'between', 'through', 'over', 'under', 'both', 'same', 'one', 'two',
]);

/**
 * Words that mark a step in a list: "1. Decarboxylation of pyruvate", "(2) A histidine residue ...".
 */
export const STEP_MARK = /^\s*(?:\(?\d{1,2}[\).\]]|[a-z]\)|[ivx]{1,4}[.)])\s+/i;

/**
 * The kind of relation two terms stand in, read from the sentence that joins them.
 * @param {string} sentence
 * @returns {string|null} one of the relation kinds, or null when the sentence says nothing
 */
export function relationOf(sentence) {
  const text = String(sentence ?? '');
  for (const kind of ['mechanism', 'structure', 'effect', 'function']) {
    if (CUES[kind].test(text)) return kind;
  }
  return null;
}

/**
 * The tag of a term, and the drawing that stands for it.
 * @param {string} term
 * @returns {{ tag: string, glyph: string, tone: string }}
 */
export function tagOf(term) {
  const text = String(term ?? '');
  for (const row of TERM_LEXICON) if (row.test.test(text)) return { tag: row.tag, glyph: row.glyph, tone: row.tone };
  return { tag: 'idea', glyph: FALLBACK_GLYPH, tone: 'c' };
}

/**
 * The questions a reader is likely to ask about a term.
 * @param {string} term
 * @returns {string[]}
 */
export function questionsFor(term) {
  const text = String(term ?? '');
  const out = [];
  for (const cue of QUESTION_CUES) if (cue.test.test(text) && !out.includes(cue.ask)) out.push(cue.ask);
  return out.slice(0, 2);
}
