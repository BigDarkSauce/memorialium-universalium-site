#!/usr/bin/env node
// Assemble the example courses from their hand-written sources (src/<course>/*.mjs) into
// <id>.course.json bundles and index.json.
//
//   node examples/courses/build.mjs [--check]
//
// For each course: read the fixture SourceDoc, run segment() for the outline, attach one lesson
// per unit plus the capstone (each with its scene, src/<course>/scenes.mjs), fill each anchor's loc
// from its block, validate with validateCourse
// and print the capstone's checker statistics. A course with faults is not written and the exit
// status is 1. With --check nothing is written: the status says whether the files on disk are
// what the sources produce.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { segment } from '../../js/core/segment/segment.js';
import { validateCourse } from '../../js/core/ir/validate.js';
import { check, mutationScore } from '../../js/core/check/index.js';
import { builtProps } from '../../tools/check-course.mjs';
import energy from './src/energy/index.mjs';
import statistics from './src/statistics/index.mjs';
import opisanie from './src/opisanie/index.mjs';

const HERE = new URL('./', import.meta.url);
const DOCS = new URL('../docs/', import.meta.url);
/** The course definitions, in the order they appear in index.json. */
export const COURSES = Object.freeze([energy, statistics, opisanie]);

/** The text of a bundle exactly as it is written to disk. */
export const bundleText = (bundle) => `${JSON.stringify(bundle, null, 1)}\n`;

const readJson = async (url) => JSON.parse(await readFile(url, 'utf8'));

/** Copy a lesson, giving every document anchor the loc of the block it cites. */
function withLocs(lesson, source) {
  const locOf = new Map(source.blocks.map((b) => [b.i, b.loc]));
  const claims = lesson.claims.map((c) => (c.anchor ? { ...c, anchor: { block: c.anchor.block, loc: locOf.get(c.anchor.block), quote: c.anchor.quote } } : c));
  return { ...lesson, claims };
}

/**
 * Build one bundle.
 * @param {{ id: string, title: string, fixture?: string, source?: object, kind: string, blurb: string, lessons: Record<string, object> }} def
 *   the SourceDoc is the fixture examples/docs/<fixture>.source.json, or `source` itself (a sample written with its course)
 * @returns {Promise<{ bundle: object, faults: object[] }>}
 */
export async function buildCourse(def) {
  const source = def.source ?? await readJson(new URL(`${def.fixture}.source.json`, DOCS));
  const outline = segment(source);
  const lessons = Object.fromEntries(Object.entries(def.lessons).map(([key, lesson]) => [key, withLocs(lesson, source)]));
  const units = outline.chapters.flatMap((c) => c.units.map((u) => u.id));
  const bundle = {
    format: 'mu-course/1',
    course: { id: def.id, title: def.title, kind: def.kind, lang: source.lang, blurb: def.blurb, units: units.length, example: true },
    source, outline, lessons, ext: {},
  };
  // a scene may only use props that have a builder, exactly as `npm run check` requires
  const props = await builtProps();
  const { faults } = validateCourse(bundle, undefined, props ? { props } : {});
  for (const [key, lesson] of Object.entries(lessons)) if (!lesson.scene) faults.push({ path: `lessons.${key}.scene`, code: 'scene-missing', message: `Lesson "${key}" carries no scene` });
  for (const u of units) if (!Object.hasOwn(lessons, u)) faults.push({ path: `lessons.${u}`, code: 'lesson-missing', message: `Unit "${u}" has no lesson` });
  return { bundle, faults };
}

/** The capstone's statechart report in one line of numbers. */
function capstoneLine(bundle) {
  const chart = bundle.lessons.capstone.instruments.find((i) => i.kind === 'statechart');
  const report = check(chart);
  const score = mutationScore(chart);
  const props = report.facts.filter((f) => /^prop:|^p-/.test(f.id)).map((f) => `${f.id}=${f.verdict}`).join(' ');
  return `capstone: ${report.stats.states} states, ${report.stats.transitions} transitions, ${report.stats.configurations} configurations explored, depth ${report.stats.depth}; ${props}; mutation ${score.killed}/${score.total} = ${score.score.toFixed(2)}${score.survivors.length ? ` (survivors: ${score.survivors.map((s) => s.id).join(', ')})` : ''}`;
}

async function main(argv) {
  const checkOnly = argv.includes('--check');
  const index = [];
  const samples = [];
  let failed = false;
  for (const def of COURSES) {
    const { bundle, faults } = await buildCourse(def);
    const file = `${def.id}.course.json`;
    if (faults.length > 0) {
      failed = true;
      process.stderr.write(`${def.id}: ${faults.length} fault${faults.length === 1 ? '' : 's'}\n`);
      for (const f of faults) process.stderr.write(`  ${f.path}\t${f.code}\t${String(f.message).replace(/\s+/g, ' ')}\n`);
      continue;
    }
    const text = bundleText(bundle);
    if (checkOnly) {
      const onDisk = await readFile(new URL(file, HERE), 'utf8').catch(() => null);
      if (onDisk !== text) { failed = true; process.stderr.write(`${def.id}: ${file} is out of date; run node examples/courses/build.mjs\n`); }
    } else {
      await writeFile(new URL(file, HERE), text);
    }
    process.stdout.write(`${def.id}: valid, ${Object.keys(bundle.lessons).length} lessons. ${capstoneLine(bundle)}\n`);
    // a sample (the Russian one) is listed under `samples`: seeded on the table, but not held to the showcase bars
    const entry = { id: def.id, title: def.title, file, kind: def.kind, units: bundle.course.units, blurb: def.blurb };
    if (def.listed === 'sample') samples.push(entry); else if (def.listed !== false) index.push(entry);
  }
  if (!failed && !checkOnly) await writeFile(new URL('index.json', HERE), `${JSON.stringify({ courses: index, ...(samples.length ? { samples } : {}) }, null, 1)}\n`);
  return failed ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).then((status) => { process.exitCode = status; }).catch((err) => { process.stderr.write(`build failed: ${err.stack ?? err}\n`); process.exitCode = 2; });
}
