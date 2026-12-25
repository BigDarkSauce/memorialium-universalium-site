// A document becomes a map: questions in the order the document teaches them, the categories that
// branch off each question, and under every category the sub-nodes that carry its meaning.
//
// A deck is read by its own slide titles; prose is read by the units the segmenter found. Every
// category is a term the question keeps returning to, and every sub-node is a sentence the
// document actually wrote. Nothing is invented; where the map says "why does this matter", that
// line is marked as the author's reading.
//
// Pure: no DOM, no clock, no randomness.

import { emptyMap } from './schema.js';
import { CUES, STOP_TERMS, STEP_MARK, glyphOf, questionsFor, tagOf } from './lexicon.js';

/**
 * The names a document uses: an enzyme, a capitalised phrase, or a word the lexicon knows.
 */
const ENZYME_NAME = /\b(?:[A-Za-zα-ω][\wα-ω'-]*(?:\s+[a-z][\w-]*)?\s+(?:dehydrogenase|synthase|synthetase|kinase|phosphatase|transferase|hydrolase|carboxylase|aconitase|fumarase|mutase|isomerase|lyase|ligase|oxidase|reductase|catalase|peroxidase|enolase|aldolase|helicase|polymerase|peptidase|protease|lipase|amylase|ATPase))\b/g;
const CAPS_NAME = /\b[A-Z][\wα-ω'-]*(?:\s+[A-Z][\wα-ω'-]*)*\b/g;

/**
 * Split a text into sentences, keeping the numbered steps of a list as their own sentences.
 * @param {string} text
 * @returns {string[]}
 */
export function sentences(text) {
  const lines = String(text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  for (const line of lines) {
    if (STEP_MARK.test(line)) { out.push(line); continue; }
    for (const part of line.split(/(?<=[.!?;:])\s+(?=[A-Z0-9])/)) {
      const clean = part.trim();
      if (clean.length > 2) out.push(clean);
    }
  }
  return out;
}

/**
 * The text of one unit of the outline.
 * @param {object} source a SourceDoc
 * @param {object} unit an outline unit
 * @returns {string}
 */
export function unitText(source, unit) {
  const blocks = source?.blocks ?? [];
  const from = Number.isInteger(unit?.from) ? unit.from : 0;
  const to = Number.isInteger(unit?.to) ? unit.to : from;
  return blocks.slice(from, to + 1).map((b) => b?.text ?? '').join('\n');
}

/**
 * Whether a piece of text is only an address: a title slide's footnote is not a question.
 * @param {string} text
 * @returns {boolean}
 */
function isContact(text) {
  const clean = String(text ?? '').trim();
  if (!clean) return true;
  if (/[\w.-]+@[\w.-]+\.\w+/.test(clean)) return clean.split(/\s+/).length < 14;
  return false;
}

/**
 * The groups a document is read in: a deck by its own slide titles, prose by the outline's units.
 * @param {object} source a SourceDoc
 * @param {object} outline an mu-outline/1
 * @returns {{ title: string, text: string, locs: string }[]}
 */
export function groupsOf(source, outline) {
  const blocks = source?.blocks ?? [];
  const deck = source?.unit === 'slide' || source?.meta?.deck === true;
  if (deck) {
    const groups = [];
    const byTitle = new Map();
    const docTitle = String(source?.meta?.title ?? '').trim().toLowerCase();
    let current = null;
    for (const b of blocks) {
      if (b?.kind === 'title' && String(b.text ?? '').trim()) {
        const title = String(b.text).trim();
        // The slide that carries the document's own title is the title page, not a question.
        if (title.toLowerCase() === docTitle) { current = null; continue; }
        if (byTitle.has(title)) {
          current = byTitle.get(title);
        } else {
          current = { title, text: '', locs: b.loc ? `sl. ${b.loc}` : '' };
          byTitle.set(title, current);
          groups.push(current);
        }
        continue;
      }
      if (!current) {
        current = { title: source?.meta?.title ?? 'Opening', text: '', locs: '' };
        groups.push(current);
      }
      current.text += `${b?.text ?? ''}\n`;
    }
    return groups.filter((g) => g.text.trim() && !isContact(g.text) && g.title.trim().toLowerCase() !== docTitle);
  }
  const units = (outline?.chapters ?? []).flatMap((c) => (c.units ?? []).map((u) => ({ ...u, chapter: c.title })));
  return units.map((u) => ({ title: u.title, text: unitText(source, u), locs: u.locs ? `p. ${u.locs[0]}` : '' }));
}

/**
 * Words that are true of half of all science: on their own they name nothing.
 */
const GENERIC = new Set([
  'cycle', 'cycles', 'enzyme', 'enzymes', 'complex', 'complexes', 'reaction', 'reactions', 'step', 'steps',
  'cell', 'cells', 'pathway', 'pathways', 'protein', 'proteins', 'energy', 'process', 'system', 'function',
  'structure', 'mechanism', 'substrate', 'compound', 'molecule', 'molecules', 'product', 'products', 'rate',
  'level', 'levels', 'state', 'states', 'form', 'forms', 'unit', 'units', 'part', 'parts', 'type', 'types',
]);

/**
 * The terms a text keeps returning to, best first.
 * @param {string[]} lines
 * @returns {{ term: string, count: number, tag: string, glyph: string, tone: string }[]}
 */
export function keyTerms(lines) {
  const counts = new Map();
  const bump = (term) => {
    const key = term.trim().replace(/[.,;:()]+$/, '');
    if (key.length < 3 || key.length > 44) return;
    const low = key.toLowerCase();
    if (STOP_TERMS.has(low)) return;
    if (!/[a-zα-ω]{3}/i.test(key)) return;
    const seen = counts.get(low) ?? { term: key, count: 0 };
    seen.count += 1;
    counts.set(low, seen);
  };
  for (const line of lines) {
    for (const match of line.matchAll(ENZYME_NAME)) bump(match[0].trim());
    for (const match of line.matchAll(CAPS_NAME)) bump(match[0].trim());
    for (const word of line.split(/\W+/)) {
      if (!word) continue;
      if (tagOf(word).tag !== 'idea') bump(word);
    }
  }
  const out = [];
  for (const entry of counts.values()) {
    const tag = tagOf(entry.term);
    out.push({ term: entry.term, count: entry.count, tag: tag.tag, glyph: tag.glyph, tone: tag.tone });
  }
  // Terms the lexicon knows come first: they can be drawn. Then the ones said most often.
  out.sort((a, b) => (b.tag !== 'idea') - (a.tag !== 'idea') || b.count - a.count || a.term.localeCompare(b.term));
  const seen = new Set();
  return out.filter((t) => {
    const low = t.term.toLowerCase();
    if (seen.has(low)) return false;
    // A word true of half of all science names nothing on its own.
    if (GENERIC.has(low) && t.count < 5) return false;
    // A word the document barely used is not a category of its own.
    if (t.tag === 'idea' && t.count < 2) return false;
    // A word that is usually part of a longer name is taken by that name.
    if (out.some((o) => o !== t && o.term.toLowerCase().endsWith(` ${low}`) && o.count >= t.count)) return false;
    seen.add(low);
    return true;
  });
}

/**
 * The question a title asks.
 * @param {string} title
 * @returns {string}
 */
export function centralQuestion(title) {
  const raw = String(title ?? '').trim().replace(/\s+/g, ' ');
  const name = raw.replace(/^(the|a|an)\s+/i, '');
  if (!name) return 'What is this document about?';
  if (/^(summary|conclusions?|overview|learning objectives|program|programme|aims?)\b/i.test(name)) return 'What is this section about, and what should you be able to say afterwards?';
  if (/^(why|how|what|when|where|who)\b/i.test(name)) return name;
  // A title that is a whole sentence names a claim, not a topic: ask what it establishes.
  if (name.split(/\s+/).length > 5) return `What does this section establish: "${clip(raw, 64)}"?`;
  if (/\b(mechanism|reaction|regulation|control|kinetic|pathway|cycle|synthesis|dehydrogenase|synthase|synthetase|kinase|phosphatase|complex)\b/i.test(name)) return `How does ${name} work?`;
  if (/\b(structure|architecture|assembly|membrane|cluster)\b/i.test(name)) return `What is ${name} made of?`;
  return `What is ${name}, and why does it matter?`;
}

const clip = (text, max = 190) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const at = cut.lastIndexOf(' ');
  return `${cut.slice(0, at > 40 ? at : max).trimEnd()}…`;
};

/**
 * A short, honest line about a category: the sentence of the text that best describes it.
 * @param {string[]} lines
 * @param {string} term
 * @returns {string}
 */
function summaryOf(lines, term) {
  const low = term.toLowerCase();
  const hit = lines.find((l) => l.toLowerCase().includes(low) && l.length >= 24 && l.length <= 220);
  return hit ? hit.replace(/^[-*•\d.)\s]+/, '').trim() : '';
}

/**
 * One category: the term, and under it the sentences of the document that carry its meaning.
 * @param {{ term: string, glyph: string, tone: string }} term
 * @param {string[]} lines
 * @param {number} index
 * @returns {import('./schema.js').CartoCategory}
 */
function buildCategory(term, lines, index) {
  const mention = lines.filter((l) => l.toLowerCase().includes(term.term.toLowerCase()));
  const pick = (kind, n) => mention.filter((l) => CUES[kind].test(l)).slice(0, n);
  const subnodes = [];
  const seen = new Set();
  const add = (title, kind, note) => {
    const key = clip(title, 110).toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    // Each sub-node is drawn from what it says about itself.
    const drawing = glyphOf(title, note ?? '', term.glyph);
    subnodes.push({ id: `s${index + 1}-${subnodes.length + 1}`, title: clip(title, 86), kind, note: clip(note ?? '', 165), glyph: drawing, source: 'document' });
  };
  pick('mechanism', 3).forEach((l) => add(clip(l, 140), 'mechanism', l));
  pick('function', 2).forEach((l) => add(clip(l, 140), 'function', l));
  pick('structure', 2).forEach((l) => add(clip(l, 140), 'structure', l));
  pick('effect', 2).forEach((l) => add(clip(l, 140), 'effect', l));
  if (subnodes.length < 3) questionsFor(`${term.term} ${lines.join(' ')}`).forEach((q) => add(q, 'question', ''));
  if (subnodes.length === 0) add(term.term, 'mechanism', summaryOf(lines, term.term));
  const byKind = (kind) => subnodes.filter((s) => s.kind === kind);
  const links = [];
  const mechs = byKind('mechanism');
  for (let k = 1; k < mechs.length; k += 1) links.push({ from: mechs[k - 1].id, to: mechs[k].id, label: 'then', kind: 'mechanism' });
  for (const m of mechs) {
    for (const kind of ['function', 'structure', 'effect']) {
      const target = byKind(kind)[0];
      if (target) links.push({ from: m.id, to: target.id, label: kind, kind });
    }
  }
  for (const q of byKind('question')) if (mechs[0]) links.push({ from: mechs[0].id, to: q.id, label: 'ask', kind: 'question' });
  const id = term.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || `c${index + 1}`;
  return {
    id: `${id}-${index + 1}`,
    title: term.term,
    summary: clip(summaryOf(lines, term.term), 165),
    glyph: term.glyph,
    tone: term.tone,
    subnodes,
    links,
  };
}

/**
 * Build one question from one group of the document.
 * @param {{ title: string, text: string, locs: string }} group
 * @param {number} index
 * @returns {import('./schema.js').CartoQuestion}
 */
function buildQuestion(group, index) {
  const lines = sentences(group.text);
  const terms = keyTerms(lines);
  const chosen = terms.slice(0, 6);
  const categories = chosen.map((t, i) => buildCategory(t, lines, i));
  if (categories.length === 0) {
    // A section whose words name nothing: it is its own category, with its own sentences under it.
    const tag = tagOf(group.title);
    categories.push(buildCategory({ term: group.title, glyph: tag.glyph, tone: tag.tone }, lines, 0));
  }
  return {
    id: `q${index + 1}`,
    title: clip(group.title, 46),
    question: centralQuestion(group.title),
    glyph: categories[0]?.glyph ?? 'concept',
    tone: categories[0]?.tone ?? 'c',
    locs: group.locs,
    categories,
  };
}

/**
 * Every group of the document becomes a question, in the order the document teaches them.
 * @param {object} source a SourceDoc
 * @param {object} outline an mu-outline/1
 * @returns {import('./schema.js').CartoQuestion[]}
 */
export function deriveQuestions(source, outline) {
  return groupsOf(source, outline).map((g, i) => buildQuestion(g, i));
}

/**
 * Turn a document and its outline into a map.
 * @param {object} source a SourceDoc
 * @param {object} outline an mu-outline/1
 * @param {{ id?: string, title?: string, source?: object }} [opts]
 * @returns {import('./schema.js').CartoMap}
 */
export function deriveMap(source, outline, opts = {}) {
  const questions = deriveQuestions(source, outline);
  const title = opts.title ?? source?.meta?.title ?? source?.name ?? 'Untitled';
  return emptyMap({
    id: opts.id ?? `map-${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`,
    title,
    source: {
      name: source?.name ?? '',
      kind: source?.kind ?? 'pdf',
      count: source?.count ?? 0,
      unit: source?.unit ?? 'page',
      ...(opts.source ?? {}),
    },
    questions,
  });
}
