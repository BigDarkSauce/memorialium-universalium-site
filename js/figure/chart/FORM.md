# Figure type chart

The statechart capstone as a textbook plate (plan 3.13). Read `js/figure/dot-plot/FORM.md` first.

| file | answers | exports |
|---|---|---|
| `words.js` | what the plate prints: labels in the learner's language, guards in plain words | `stateLabel`, `eventLabel`, `eventButton`, `guardWords`, `transitionLines`, `rangeWords`, `wrap`, `statesOf` |
| `words-ru.js` | Russian for the derived chart's English labels, keyed by the English label | `RU`, `JOIN` |
| `layout.js` | where everything stands, computed once at authoring time with elkjs (`tools/chart-layout.mjs`) | `layoutChart`, `elkGraphs`, `ladder`, `chartHash`, `PLATE`, `COMPACT` |
| `model.js` | the plate as a mu-fig/1 description, a step as one beat, which part fits a stage | `pictureOf`, `figOf`, `viewsFor`, `markOf` |
| tests | `tests/chart-plate-words`, `chart-plate-layout`, `fig-chart-model`, `chart-plate-sim` | |

```
UNIT            figure type / chart
SERVES          plan 3.13: "Drawn as a textbook plate, 2D by default ... The whole chart is shown with the
                unexplored region in pencil"; "the properties, paths and bounds checked are stated on the plate".
PERCEPTUAL CLAIM The learner sees the machine's parallel parts side by side, which states are true now (lit),
                which have been reached (inked) and which not yet (pencil), and the move just made pulse.
DATA            { chart, layout, lang, active: Set, visited: Set, taken: [key], diff: [entry], regions?, summary? }
                layout: assets/charts/<chart>.<lang>.<wide|compact>.layout.json; refused by the page when its
                hash is not the chart's.
OBJECTS         root (rounded box, title), divider-<region> (dashed), region-<id>.t0, init-<region> (dot, edge,
                head), state-<id> (rounded box, .t<i> label lines, .cap range), tr-<key> (polyline, .head,
                .t<i> label lines), diff.<n> (numbered mark, .n), root.check (the checker's summary).
SCALE           sheet units; text 13 (15 for the title). The page picks the part that keeps text at 12 px:
                the whole wide plate, the whole compact one, pairs of regions, then one region (viewsFor).
PLACES          from the stored layout only; a part of the plate closes its regions up under the title.
FREE INPUTS     none: events are buttons on the page, fired through js/core/chart step().
ENTERS          figOf: marks whose ink, fill, dash or width changed ease over (lag of become), the moves
                taken are indicated.
FAILS WHEN      a chart deeper than root, regions, plain states (refused by name); a guard that reads more
                than which states are active (no words yet).
BUDGET          about 90 marks for the shipped chart.
NEVER           raw guard syntax shown to a learner; a position computed in the page; a colour.
```
