# Pattern A10: lifecycle state machine

Read `docs/rebuild/PATTERN-CONTRACT.md` first. A10 is a figure pattern: a lifecycle's stages are abstract and
never lift (plan 3.5).

| file | answers | exports |
|---|---|---|
| `model.js` | `mu-life/1`: a mu-chart/2 statechart, its Russian words, its stored layouts; runs by the S4 engine | `chartIn`, `lifeReport`, `runTo`, `replay`, `keysOf`, `stagesOf` |
| `acts.js` | the learner's work; every key from the engine or the checker | `actData`, `checkA10Act`, `answerOf`, `actFaults` |
| `lesson.js` | the whole check | `validateA10Lesson`, `numbersIn` |
| `state.js` | what a node puts on the plate | `compile`, `stateFor` |
| `figure.js` | the plate (S4's `js/figure/chart`), the phone's window, layout freshness | `pictureOf`, `transition`, `figureKey`, `marksOf`, `lookOf`, `figureFaults`, `layoutFaults` |
| `ring.js` | where stages stand: a ring (wide) or a column (phone), at authoring time | `ringLayout`, `cycleOf` |
| `room.js` | the room's shapes | `frame`, `begin`, `tick`, `checkAct`, `thumbnailState` |
| `items.js` | the S3 session catalogue | `catalogOf` |
| `spec.js` | S6: spec to lesson | `fromSpec`, `specOf`, `FILL` |

```
UNIT            pattern A10, lifecycle state machine
SERVES          plan 3.2 (note 27) and 3.13: the stages of a life and the events that move it on, checked by the
                one engine that also draws the plate; "the properties, paths and bounds checked are stated on the plate".
MODEL           mu-life/1 = { chart: mu-chart/2, words: { ru: { title, states, events } }, layouts: { en|ru: { wide, compact } } }
                The chart is one level of stages under a compound machine (no stage inside a stage); a stage that
                ends a life is `final`. Every stage, move and event names `claim` (a claim of the lesson) and
                `from { lesson, id }` (grounded in this lesson). `props` are the lesson's stated behaviours, each
                with `source` a claim; the S4 checker must find every one as stated.
CHECKS          validateChart (S4) + every checker result ok (8 sanity properties and the props) + claims of every
                element + Russian words complete + stored layouts' hash = chartHash of that language's chart and
                engine ring/column + card words (5/28) and numbers stated by the node's quotes + acts with exactly
                one computed key + a production act (order or fire) per question + every picture drawable.
ACTS            order (rebuild): stages in the order the engine's shortest run passes them.
                fire (rebuild): the events of the engine's shortest run to `to`; judged by replaying the
                learner's order through the engine.
                next (transfer, a pick): the stage `event` leaves `from` in (one engine step).
                break (transfer, a pick): the option whose S4 mutant (`op`, `at`) breaks the property `prop`
                under the checker; exactly one option may.
PLATE           S4's plate (js/figure/chart pictureOf/figOf) from layouts stored in the lesson by
                tools/lesson-layouts.mjs: elk's layered layout cannot make a ring, so ring.js lays the cycle out
                on an ellipse (wide) and as a column with the closing move back up the left (phone). The region
                head of a one-region chart repeats the title and is not drawn. A stage a node has not reached is
                pencil; the stage it ends on is lit; the moves it adds are marked. An act's answer is inked only
                once it is answered. On the phone `look` opens the window on the lit stage.
WORDS           the plate prints the chart's labels (English) or `words.ru`; `plate.check` carries the checker's
                summary with its computed numbers.
NOT DONE        a deeper chart (stages inside stages), parallel regions, guards, context; a ring with two
                spurs from one stage stands them on one place (refused by nothing yet: check the frames).
```
