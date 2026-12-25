# Pattern A6: cyclic pathway

A ring of steps that makes its starting molecule again: the Calvin cycle takes up carbon dioxide on ribulose
bisphosphate, reduces the product to a three-carbon sugar, lets one sugar in six leave and rebuilds ribulose
bisphosphate from the rest. The lesson's claims are counts: what a number of turns takes in, gives out and
spends, that carbon is kept at every step, and that the carrier comes round again. Note 27's "cyclic pathway";
plan 3.2.

## View

A figure (`view: 'figure'`), never a lift (plan 3.5: A6 is abstract). Figure type `cycle-ring`
(`js/figure/cycle-ring/`): on the wide sheet the stations (the carrier and what each step hands the next) stand
round a ring, each step an arrow along the ring with its name, what it spends and what it takes in from outside;
the product drops out of its station; the account for `basis` turns stands in the ring's middle; a caption names
the figure. On a phone the stations stand in a column, each step an arrow down with its words to the right, the
closing step running back up the left. A station or step not yet shown is a pencil outline in its own place.

## Model `mu-cycle/1` (`model.js`)

| part | holds |
|---|---|
| `element`, `basis`, `carrier` | the element followed (C), the turns the counts are written for (3), the species made again |
| `species` | `atoms` (whole numbers), labels, an optional `short` name for the account |
| `currencies` | what steps spend (ATP, NADPH): counted, not followed |
| `steps` | `in`, `out` (whole counts for `basis` turns), `uses`, `inferred` (counts the document does not state), `claims` |
| `behaviours` | totals stated for some turns (`fed`, `made`, `uses`), or a share ("one of every six leaves") |

Arithmetic is exact (A4's `rational.js`). The checker refuses: a step that does not balance the element; steps
that do not close into one ring starting with the carrier's uptake; a carrier not made again exactly; a stated
total or share the count does not give; an inferred count not backed by an INFERENCE claim; a step or behaviour
citing no claim of the lesson.

## Acts (`acts.js`)

| form | type | the learner | key |
|---|---|---|---|
| `order` | rebuild | puts the steps round the ring (the figure is put away while they do) | `chainOf` |
| `count` | derive | types what `turns` turns take in / give out / spend | `ledgerOf(turns)`, exact |
| `atoms` | derive | types the element on one side of a step over `turns` turns | Σ count × atoms, scaled |
| `carrier` | transfer (pick: practice) | picks the molecule the ring makes again | the carrier, when its net is zero |
| `fault` | transfer (pick: practice) | picks the step of a worked ring that loses the element | the one unbalanced step |

Every question needs a production act (`order`, `count`, `atoms`). A `fault` working is the lesson's own example:
its node cites an ILLUSTRATION claim.

## Not built

Branch points and side reactions (photorespiration), several elements followed at once, rates and time (A3's
stocks and flows do that), and a drag: nothing in a ring of counts honestly varies under a slider.
