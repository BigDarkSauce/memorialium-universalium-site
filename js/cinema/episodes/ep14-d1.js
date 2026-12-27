/**
 * Episode 14, deep dive 1: "Commands at work" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from copy mode and shows the typogenetic commands the episode had no room for, each run step by step on a short strand
 * (js/core/geb/typogenetics-cinema.js run): insert, delete, cut after copying, and switching onto the partner strand. Every
 * strand on screen is the computed trace; each command's law is proved over all strands of up to five bases.
 */
import { build } from '../../core/cinema/timeline.js';
import { run, fold } from '../../core/geb/typogenetics-cinema.js';
import { makeEpisode as filmOver } from './ep14-film.js';
import { PROOFS as ALL } from './ep14-rigor.js';
import { phonedPlay } from './ep14-stand.js';

const FRONT = (z = 9.6, y = 0.8, x = 0, ly = 0.4) => ({ pos: [x, y, z], look: [0, ly, 0] });
/** The four demonstrations: an enzyme and the strand it works on. */
export const DEMOS = Object.freeze({
  insert: Object.freeze({ enzyme: Object.freeze(['ina', 'mvr', 'int']), strand: 'GAC' }),
  delete: Object.freeze({ enzyme: Object.freeze(['del', 'mvr', 'del']), strand: 'TAGC' }),
  cut: Object.freeze({ enzyme: Object.freeze(['cop', 'mvr', 'cut', 'mvr']), strand: 'GATC' }),
  switch: Object.freeze({ enzyme: Object.freeze(['cop', 'mvr', 'swi', 'ina', 'mvr']), strand: 'GATC' }),
});
const keyOf = (d, k) => `trun:${DEMOS[d].enzyme.join(',')}|${DEMOS[d].strand}|${k}`;
const steps = (d, from = 4.4, every = 1.9) => { const n = run(DEMOS[d].enzyme, DEMOS[d].strand).trace.length; return [{ at: 0.4, key: keyOf(d, 0), dur: 3.0, lift: 0.8, stagger: 0.4 }, ...Array.from({ length: n - 1 }, (_, k) => ({ at: from + k * every, key: keyOf(d, k + 1), dur: 0.9, stagger: 0.1 }))]; };
const out = (d) => run(DEMOS[d].enzyme, DEMOS[d].strand).strands.join(', ');

export const RAW = Object.freeze({
  id: 'ep14d1',
  title: 'Commands at work',
  scenes: [
    {
      id: 'insert', dur: 16, title: 'Insert',
      beats: [
        { at: 0.6, say: `ina mvr int folds to bind ${fold(DEMOS.insert.enzyme).letter}. On ${DEMOS.insert.strand} it binds there.` },
        { at: 5.6, say: 'ina threads an A just right of it, and the enzyme steps on.' },
        { at: 10.6, say: `int adds a T at the end. The strand is now ${out('insert')}.` },
      ],
      camera: [{ at: 0, ...FRONT(11, 1.4), span: 7 }, { at: 16, ...FRONT(9.6, 0.9, 0.3), span: 6.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, ...steps('insert')],
    },
    {
      id: 'delete', dur: 16, title: 'Delete',
      beats: [
        { at: 0.4, say: `del mvr del, on ${DEMOS.delete.strand}: the first del pulls out the bound A.` },
        { at: 6.2, say: 'It steps right, and pulls out the C under it.' },
        { at: 11.0, say: `Gaps split the strand. What is left: ${out('delete')}.` },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.8, -0.2), span: 6.5 }, { at: 16, ...FRONT(9.4, 0.9, 0.2), span: 6.5 }],
      shots: steps('delete'),
    },
    {
      id: 'cut', dur: 18, title: 'Copy, then cut',
      beats: [
        { at: 0.4, say: `cop mvr cut mvr binds to ${fold(DEMOS.cut.enzyme).letter} and turns on copy mode.` },
        { at: 6.0, say: 'Partners appear above as it moves. Then it cuts both strands.' },
        { at: 12.0, say: `They part into four pieces: ${out('cut')}.` },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.8, -0.2), span: 6.5 }, { at: 18, ...FRONT(9.4, 0.9, 0.2), span: 6.5 }],
      shots: steps('cut'),
    },
    {
      id: 'switch', dur: 20, title: 'Switch',
      beats: [
        { at: 0.4, say: 'After copying, swi moves the enzyme onto the upper strand.' },
        { at: 6.2, say: 'There left and right are reversed: it reads the partner upside down.' },
        { at: 12.6, say: `It inserts on the upper strand, in copy mode. The result: ${out('switch')}.` },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.8, -0.2), span: 6.5 }, { at: 20, ...FRONT(9.4, 0.9, 0.2), span: 6.5 }],
      shots: steps('switch'),
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  insert: [[0, [0.03, 1.25, -0.1], 6.94], [8.3, [0.05, 0.35, -0.02], 6.73]],
  delete: [[0, [-0.05, 0.67, -0.01], 6.5], [7, [-0.03, 0.36, 0.02], 6.5]],
  cut: [[0, [0.07, 0.96, 0], 6.5], [6.8, [0.02, 0.36, 0.01], 6.5]],
  switch: [[0, [-0.07, 0.68, -0.04], 6.5], [7, [0.02, 0.36, -0.02], 6.5]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Self-replication, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Self-replication',
  note: 'A deep dive of episode 14. Captions are original; the typogenetics code and rules are our own, in the manner of the book\'s game; every strand is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('insert', 'bead', 'glass', 'insert', 'an insert adds one base just right of the bound unit', 'threading one more bead onto the string', 'replication.insert', 'a bead can go anywhere on a string; an insert goes only beside the enzyme'),
  part('an enzyme at work', 'printing press', 'brass', 'insert', 'an enzyme carries out its commands one at a time, in order', 'a press strikes one sheet after another', 'replication.order', 'a press can be stopped and restarted; an enzyme that runs off the strand is done'),
  part('delete', 'thread', 'thread', 'delete', 'a delete removes the bound unit, and the gap splits the strand', 'a stitch pulled out of a seam', 'replication.delete', 'a seam with a gap still hangs together; here the gap parts the strand'),
  part('cut', 'cell', 'glass', 'cut', 'a cut splits both strands right of the bound unit, losing nothing', 'a cell dividing in two', 'replication.cut', 'a dividing cell copies itself first; a cut only splits what is there'),
  part('switch', 'mirror', 'glass', 'switch', 'a switch moves the enzyme onto the partner, where left and right are reversed', 'stepping into a mirror image', 'replication.switch', 'a mirror image is the same shape; the partner strand has different letters'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
