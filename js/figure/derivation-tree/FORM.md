# Figure type derivation-tree

The honest other capstone (plan 3.13, P4.4) of a lesson with no persisting states. Read
`js/figure/dot-plot/FORM.md` first.

| file | answers | exports |
|---|---|---|
| `steps.js` | the steps, their numbers from the sampling kernel, the claim of each, the arithmetic on printed numbers | `stepsOf`, `fmt` |
| `model.js` | the tree as a mu-fig/1 description: spread, or one column when spread text would fall under 12 px | `pictureOf`, `ID` |
| tests | `tests/fig-dtree-model.test.mjs` | |

```
UNIT            figure type / derivation-tree
SERVES          plan 3.13: "Subjects without persisting states get an honestly named other capstone."
PERCEPTUAL CLAIM The learner sees the conclusion (the interval for one sample) resting on the sample's mean
                and the standard error, the standard error on the population's spread and the size, and,
                beside it, the rule turned round; each with the model's number at the size chosen.
DATA            { tree: stepsOf(lesson, { n, lang }), folded: Set, selected, formulas: { id: compiled }, narrow }
OBJECTS         step-<id> (rounded box; dashed for a consequence), .title, .expr or the compiled formula's
                terms (<formula>.<term>), .value, .claim<i>, .more when folded; link-<a>-<b>.
SCALE           sheet units; titles 13, values 15, claims 12. The page fits the tree to the stage's width
                (scrolling up and down) and switches to the column when spread text would fall under 12 px.
PLACES          spread: rows by depth, centred; column: depth-first, indented.
FREE INPUTS     none: the size is chosen by the page's buttons.
FAILS WHEN      the lesson lacks a claim a step names, or its Russian words.
BUDGET          about 60 marks.
NEVER           a number the kernel did not compute; arithmetic that does not close on the printed numbers.
```
