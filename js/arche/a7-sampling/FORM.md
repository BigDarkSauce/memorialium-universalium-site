# Pattern A7: sampling machine

Built after the golden exemplar `a1-chain-barrier`. Same exports, so the room drives both alike. Where the
file set differs, the table says why.

| file | answers | exports | against A1 |
|---|---|---|---|
| `roles.js` | which roles exist, which are required, which layers fill them | `ID`, `TITLE`, `REQUIRED`, `OPTIONAL`, `rolesOf(lesson)`, `PatternError` | same file; reads `lesson.layers`, not the mechanism |
| `beats.js` | the skeleton of node kinds; what runs at a node | `SKELETON`, `FILL_S`, `begin`, `tick`, `setParams`, `running` | same file; a run is "samples drawn so far", not a clock |
| `state.js` | everything a drawing needs for one state, as numbers and ids | `stateOf`, `wordOf` | **new**: stands for `bodies.js`, `layout.js`, `lifts.js`, `graph.js` |
| `contract.js` | what the model represents, assumes, omits, cannot show | `contractFor` | same file |
| `items.js` | which questions it can ask and how each is keyed; own work | `itemsOf`, `actOf`, `checkAct` | same file; a prediction is also judged by `checkAct` |
| `index.js` | assembles the five | `compile`, `frame`, `begin`, `tick`, `setParams`, `items`, `checkAct`, `thumbnailState`, `stateOf` | same exports |
| `fixture.json` | where the one complete lesson and its walks are | | same |

Not needed, and why: `bodies.js` (no parts, no ports: nothing is seated), `layout.js` (one axis; the figure
engine places marks), `lifts.js` (plan 3.4: abstract patterns never lift in 3D), `graph.js` (the figure is
the whole picture, not a companion to a stage).

## The drawing (wave 2)

| file | answers | exports |
|---|---|---|
| `figure.js` | the contract the room drives a figure pattern by | `figureKey`, `pictureOf`, `transition`, `trackersOf`, `freeOf`, `marksOf` (re-exported by `index.js`) |
| `figure-scene.js` | the settled picture of one state: every object, tracker, dependant | `sceneOf`, `laneShown`, `isFree`, `INKS` |
| `figure-layout.js` | the two sheets (wide 1000 by 724, compact 376 by 236), each in two arrangements; the bin rule; bars; the label placer | `sheetOf`, `SHEET_SIZES`, `fitDots`, `stackOf`, `pileOf`, `barsOf`, `latticeOf`, `placeLabels` |
| `figure-thumb.js` | the node's plot alone, wordless and thick, for the graph (74 to 130 px) | `thumbOf`, `THUMB_SIZE` |
| `node-state.js` | the question state in which one node and what it needs are revealed (a thumbnail, the check) | `stateFor` |
| `check.js` | can every picture of the lesson be drawn: each node, both sheets, each language, committed, every free size, the thumbnail | `figureFaults` (code `lesson-figure`; `js/arche/index.js` `checkLesson` and `npm run check` call it) |
| `figure-formulas.js` | the compiled rule as a module (generated from `assets/formulas/se-rule.json`; a test holds the two together) | `SE_RULE` |
| `js/figure/demo-a7.js` | the proof page `assets/a7-demo.html`: the lesson walked with no room (it touches the DOM, so it is not in this folder) | |

Regenerate `figure-formulas.js` after recompiling the formula: write `export const SE_RULE = Object.freeze(<the JSON>)` under its header.

How the room uses it (as `js/figure/demo-a7.js` does):
1. On a new state: if `figureKey(state)` equals the key of what is loaded, `figure.show(0, undefined, trackersOf(state))`.
   Otherwise `t = transition(prevState, state, { compact })`, `figure.load(t.fig, formulas)`, `await figure.play(0)`.
2. On Back, reload or a thumbnail: `p = pictureOf(state, { compact })`, `figure.load(p.fig)`, `figure.show(0, undefined, p.trackers)`.
3. `freeOf(state)` names the free mark; on `figure.onDrag({ tracker, value })` call `setParams(..., { n: value })`, then step 1.
4. `marksOf(state, 'se_measured')` (an observable id, with or without `obs.`) gives the ids of the marks that stand for that number on either sheet, for `figure.highlight`; an unknown name gives `[]`.
5. For the graph: `pictureOf(state, { thumb: true })` is a 160 by 120 figure with no words; a node that asks something carries a sign under the axis (diamond: predict; two bars: a number to work out; three rising bars: rebuild).
6. The size of a picture is `fig.size`: read it from the figure, never from a constant. The compact sheet is 376 by 236 (one unit is about one pixel on a phone's stage).

What is drawn, and from which field of the state: population (dot plot, `population`); the sample's own dots in a
lane under it, each fallen straight down from its member (`sample`, ids `lane.<j>.<k>`); means on the lower axis
(`means`, plus `coming`, which are on the sheet and hidden until `count` reaches them); the measured bracket
(`stats.meanOfMeans ± stats.seMeasured`); the rule's bracket, its bell and, past the smallest size, the bell
of the smallest size as a dashed pencil ghost (`stats.seRule`, `truth`); the band (`stats.noiseBand`); the
interval (`interval`); the biased pile's centre (`stats.meanOfMeans`) with the true mean still marked; the n
control (`free.n`); the rule (`formula`). Words: `words`, `axis.label`.

Trackers: `n`, `count`, `seM`, `cM`. While a run draws, only they change. Where the node frees n (`sweep` is
then present), the pile, both brackets, the bell and the worked line are read from one table row per size.

Decisions a reader should know:
- **Bins.** A bin is an odd whole number of lattice steps wide (a mean of n whole minutes moves in steps of
  1/n), so every bin holds the same number of possible means and none lies on an edge. A column that still
  stands above the bell is sampling noise of 120 means, and the band says how much to expect.
- **The bell is drawn although `shows.curve` is false.** The lesson's claim that the pile is a mound is
  EXTERNAL and not fetched. The bell appears only with the rule and is the rule's own picture: mean `truth.mu`,
  spread `stats.seRule`, area that of the pile. At n = 5 the pile is visibly more skewed than the bell.
- **Two arrangements.** Until a mean is on the sheet the population has the sheet to itself, with larger dots;
  then its axis (one group, `pop`) and every member move up and the lower axis arrives. The empty lower axis
  is not drawn before it is needed.
- **Dots abreast.** A bin wide enough for two dots holds its dots two abreast (`fit.across`), evenly spaced, so
  the population is a field of dots and its columns are half as tall. The bell's gain divides by `across`.
- **Compact sheet.** 376 by 236, landscape, for a stage of about 374 by 205 to 260 px: type is 12 units, no dot
  under 2.5 in radius. The population alone is 200 separate dots. Over a pile it is a strip of outlined bars
  (`pop.bar.<bin>`, group `strip`), and its caption says what a bar is (`label.bars`); the strip gives its row
  to the n control at the node that frees n, and to a sample shown with its interval. Rows of means that must
  overlap to fit are named on the pile's label (`pile.note`, `label.pile_squeezed`) in place of the count.
  Not on the compact sheet: the band's words, the ranges' brackets, the first size's bell legend.
- **The handle** is drawn only where n can be dragged; it is 24 units across or more, inside a ring of the text's
  ink (`n.halo`) so its edge is seen on either paper. Elsewhere the size is words (`size.lab`, `lane.lab`).
- **A committed prediction** shows its scenario at once. At `n5` that is 120 means before the layer `pile`
  exists: they are drawn, and only up to three means that are not yet a pile carry a number each.
- **Not drawn:** the band while n is dragged (the state holds it for one size only); the formula, bell and
  rule bracket under a bias (the rule is not claimed for the biased pile); the compiled worked line for
  class B (`se-worked`), whose numbers are not in the state and whose answer is the learner's to give.

## What `stateOf` gives the drawing

`frame(lesson, compiled, s, { lang, run }).figure`, also `thumbnailState(...).figure`:

| field | meaning |
|---|---|
| `asks` | what the node asks of the learner: `predict`, `derive`, `rebuild`, `transfer`, or null (a thumbnail marks it) |
| `range` | where the node reads out `means_lo`: `{ pop: { lo, hi }, means: { lo, hi } }`, else null |
| `phase` | the furthest of population, sample, mean, pile, spread, rule that is shown; `empty` before any |
| `layers`, `shows.*` | which layers are present; draw a thing only when its flag is true |
| `axis` | `{ min, max, step, unit, label }`: one shared axis for population, sample and pile |
| `population` | `[{ id, x }]`, 200 here; ids never change |
| `sample` | the sample looked at: `{ id: "sample.j", n, members: [population ids], values, mean }`; its dots are those population members |
| `means` | one per sample drawn so far: `{ id: "sample.j", x, members }`; `means[j-1].id` equals that sample's id, so a dot keeps its identity from sample to pile, and across a change of n |
| `n`, `count`, `target`, `running`, `held` | sample size; means drawn so far; the count the card speaks of; whether more are coming |
| `coming` | `[{ id, x }]`: the means this node will still draw, in order, so the drawing can give each its place before it lands |
| `words` | every `layer.*`, `obs.*`, `label.*` and `unit.*` string of the lesson in this language: the only words a drawing writes |
| `sweep` | where the node frees n: `{ count, min, max, rows: { [n]: { means, seRule, seMeasured, meanOfMeans } } }`, else null (kept per model, not recomputed per tick) |
| `stats` | for exactly the means listed: `seRule`, `seMeasured`, `meanOfMeans`, `noiseBand { lo, hi }`, `inBand`, `skewMeans`, plus `mu`, `sigma` |
| `truth` | `{ mu, sigma }` of the population |
| `formula` | from the layer `rule` on: terms `se` (of `spread`), `sigma` (of `population`, or `bias` under a bias), `n` (of `sample`), each with its value, so a term can arrive from, and take the colour of, the thing it measures |
| `interval` | from the layer `interval` on: `{ of, lo, hi, mean, z, holdsTruth }` for the sample looked at |
| `bias` | under a bias: `{ kind, strength, centre, expected, shift, shiftInSe }` |
| `readouts` | the node's readouts: `{ id, key, label, value, unit }` |
| `free.n` | `{ min, max, step, marks, value, enabled }`: a slider only when `enabled`; send the value with `setParams(lesson, compiled, s, run, { n })` |
| `generated` | true when the population is generated: label it so on the figure (`label.generated`) |

While `running` is true the numbers are those of the means drawn so far, not the card's: a readout shown
then should be marked as "so far". The card's numbers are true once `held` is true.

## The form (primer section 6), filled for this pattern

```
UNIT            archetype / sampling machine (A7)
SERVES          plan 3.2: "A pattern is a tested schema of roles plus everything that makes it look and behave well."
CHAIN           quote "The standard error measures how much sample means vary" (slide 16)
                -> claim c.se (SOURCE) -> graph node n7 -> role spread = layer spread (rests on pile)
                -> kernel statsAt(compiled, 5, 120).seMeasured -> reveal n7 (kind name)
                -> figure state: means (120 dots), stats.seMeasured, readout se_measured
                -> pixels: the bracket `se` under the pile and its label `se.lab` (figure-scene.js) -> map state: not built yet (S3)
                -> item: n5 (predict, key computed) before it; n11 (derive) after it -> evidence: not built yet (S3)
PERCEPTUAL CLAIM The learner sees a sample's own dots become one dot, sees 120 such dots heap into a mound narrower
                than the population, and sees that same mound tighten, dot by dot, when each sample grows.
ROLES           required: population, sample, mean, pile
                optional: sample2, spread, rule, band, slider, interval, bias
JOINS           none in space. In identity: a sample member is a population member (same id); a mean is its
                sample (same id "sample.j"); sample j at size 20 begins with sample j at size 5.
ENTERS          population at the first node; sample out of the population; mean out of the sample; pile out of
                means; spread on the pile; rule on the spread; band on the rule; a layer never before the one it
                rests on (lesson check "lesson-layer").
FLOWS           members: population to sample (they fall, keeping their place on the axis). a sample: to its mean
                (collapse). a mean: to the pile (drop). nothing flows back.
LEARNER ACTS    n3p: predict the mean of five others. n5: predict the pile's shape before it is shown. n8: after the
                reason means vary less (on every route), choose a measurement: both spreads, or how far each
                reaches; both arrive at the rule. n11, m6, m6b: work out a standard error. n12: work the rule
                backwards to a sample size. m2: predict what four times the sample does. m5: drag the sample size.
                m7, m7b: work out each end of an interval for a new case (typed, not chosen). m8: predict what
                size does to a biased pile. m10: rebuild the chain of six.
FAILS WHEN      the lesson names another pattern (pattern-mismatch); its model is not mu-sample/1 (pattern-model); a
                required layer is missing, a layer fills no role, or a bias layer has no bias in the model
                (pattern-role); the learner sets a value the node does not free or the model cannot show (RangeError)
FIDELITY        not a body: no fidelity level. The population is generated (ILLUSTRATION) and says so on screen.
LIFTS           none. `frame().view` is "figure"; `ids` is empty; `lift` is null.
NUMBERS         every number comes from js/core/sample. A card's numeral is checked against the kernel at that node
                on every path (lesson2 `walkExpectations`); measured and rule differ and the band says by how much.
NODES           the lesson's; the skeleton this pattern expects is beats.js SKELETON
CONTRACT        generated (js/core/lesson2/sample-contract.js): assumes the seed, the generator's numbers, draws with
                replacement, the invented bias; checks rule against measured at each size with the band; marks every
                outside statement whose record was not fetched. Plus the picture's own limits (contract.js PICTURE).
REFERENCE FRAME the probe frames of note 35 (figure 1). No published depiction was fetched. Drawn frames of this
                pattern: docs/rebuild/slices/S2/a7/ and, after the fix round, a7-fix/ (tools/shots-a7.mjs).
```
