// «Описание данных» (Russian sample): one unit translated from Statistics c1.u1, with its own scene,
// and a small capstone, so that a Russian lesson and Russian scene words can be checked in a browser.
// Its SourceDoc is written here (source.mjs) rather than read from a fixture file.

import describing from './lesson.mjs';
import capstone, { capstoneScene } from './capstone.mjs';
import scenes from './scenes.mjs';
import source from './source.mjs';
import { withScenes } from '../lib.mjs';

export default {
  id: 'opisanie-dannyh',
  title: 'Описание данных',
  source,
  kind: 'pptx',
  // a sample, not a showcase course: index.json lists it under `samples`, which the hall seeds beside the courses (round 5),
  // so the Russian lesson is on the table; the showcase bars in tests/examples.test.mjs read `courses` only
  listed: 'sample',
  blurb: 'Короткий русский урок: пять дорог, среднее и медиана, и что происходит, когда один человек уезжает далеко. Сцена с балкой и схема от данных до отчёта.',
  lessons: withScenes({ 'c1.u1': describing, capstone }, { ...scenes, capstone: capstoneScene }),
};
