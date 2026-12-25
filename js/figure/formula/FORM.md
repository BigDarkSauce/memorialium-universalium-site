# Figure type formula

Copied from the exemplar `js/figure/dot-plot` (read its FORM.md first). Same file name and export names. A
thin model over `js/core/fig/formula.js`: it fits a compiled formula into a box. Pure.

| file | answers | exports |
|---|---|---|
| `model.js` | how large the formula is in its box, where each term's middle is, which objects there are | `ID`, `scaleOf`, `placesOf`, `objectsOf` |
| `tests/fig-types-s2.test.mjs` | written first, seen failing (the module did not exist) | |

```
UNIT            figure type / formula
SERVES          plan 3.7: "terms move and morph by id and are colour-keyed to the things they measure"
PERCEPTUAL CLAIM The learner sees each symbol arrive from the thing on the sheet it measures, in that thing's
                colour, so the formula reads as a sentence about the picture.
DATA            { compiled, inks: { termId: ink }, restInk }
                compiled: what tools/formula.mjs wrote to assets/formulas/<id>.json. It is never typeset at run
                time and never fetched by this model: the caller hands it in.
OBJECTS         one `term` per compiled term, id <formulaId>.<termId>; then <formulaId>._rest for the glyphs of
                no term (bars, radical, equals sign).
SCALE           the largest scale at which the formula's view box fits the box; placed at the box's top left.
PLACES          a term: the middle of its glyphs on the sheet, and its width and height there.
FREE INPUTS     none.
DEPENDANTS      none. A number that changes is written beside the formula as text (derive `say`), not typeset.
ENTERS          fromCopy(<label of the thing>, <formulaId>.<termId>) for each term, then fade(<formulaId>._rest).
                From one formula to the next: matchTerms (js/core/fig/formula.js).
FAILS WHEN      data.compiled is not a compiled formula; an ink is given for a term the formula does not have.
BUDGET          one mark per term plus one.
NEVER           a colour; TeX at run time; a term without an id.
```
