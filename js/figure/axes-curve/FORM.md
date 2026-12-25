# Figure type axes-curve

Copied from the exemplar `js/figure/dot-plot` (read its FORM.md first). Same file name, same exports, plus
`bellPath` and `derivesOf`. Pure: data in, objects of a `mu-fig/1` description out.

| file | answers | exports |
|---|---|---|
| `model.js` | the two scales, the curve as one path, points on it, a bell as a dependant | `ID`, `scaleOf`, `placesOf`, `objectsOf`, `bellPath`, `derivesOf` |
| `tests/fig-types-s2.test.mjs` | written first, seen failing (the module did not exist) | |

```
UNIT            figure type / axes-curve
SERVES          plan 3.7: "dependants are pure functions, time-step updaters are forbidden."
PERCEPTUAL CLAIM The learner sees a relation as one line over an axis, and sees it change shape, as a whole,
                when a quantity it depends on changes.
DATA            { min, max, yMax, curve?: [[x, y]], bell?: { mean, sd, gain }, points?: [{ id, x, y, ink?, r? }] }
                bell: a normal curve drawn gain × density above the axis. Over a dot plot of N values with bin
                step s and rise p, gain = N × s × p makes the bell as tall as the pile is expected to be.
OBJECTS         with opts.axes: group <id>; members <id>.axis, <id>.ticks, <id>.tick.<value>. Then
                <id>.curve (path) and one dot per point under the id the caller gave. With axes: false the
                curve is laid over another figure's axis.
SCALE           toX as the dot plot; toY(value) = base - value × box.h / yMax; each with its inverse.
PLACES          a point: { x: toX(p.x), y: toY(p.y) }.
FREE INPUTS     none of its own. A caller makes a point free as on a dot plot.
DEPENDANTS      derivesOf(data, box, { id, steps }): the bell follows whatever its mean, sd and gain are given
                as (a number, a tracker, a table row, an operation). bellPath is the same sum as the engine's
                `normalCurve`, so the declared path and the dependant agree to the digit (tested).
ENTERS          the caller's verbs. Usual: draw(<id>.curve), left to right.
FAILS WHEN      min is not below max; a curve point or a point lies off the axis; a bell has no spread.
BUDGET          one mark for the curve, one per point, 2 + ticks for the axes.
NEVER           a colour; a smoothed or fitted curve the caller did not ask for; a DOM call.
```
