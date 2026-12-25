# Figure type dot-plot

The exemplar figure type. To build another (`number-line`, `axes-curve`), copy this folder, rename it, and
change only the regions marked `// FILL` in `model.js`. Keep the file name, the export names and what each
returns. A figure type is pure: it turns data into objects of a `mu-fig/1` description (`js/core/fig`). It
never draws, never animates and never invents a value. Animation is the caller's: a pattern or a lesson
brings the objects in with verbs (`fade`, `draw`, `fromCopy` ...).

| file | answers | exports |
|---|---|---|
| `model.js` | where a value sits, where each mark rests, which objects there are | `ID`, `scaleOf(data, box)`, `placesOf(data, box)`, `objectsOf(data, box, opts)` |
| `FORM.md` | this form, filled | |
| `tests/fig-<id>.test.mjs` | written first, seen failing | |

## The form (primer section 6), filled for this type

```
UNIT            figure type / dot-plot
SERVES          plan 3.7: "Each separates free inputs, which the learner drags, from dependants."
PERCEPTUAL CLAIM The learner sees every value as one dot on the axis it was measured on, and a pile of dots as
                the shape of the set. A dot that came from elsewhere keeps its id, so it is seen arriving.
DATA            { min, max, step, tick, r, values: [{ id, value, ink?, stands? }] }
                min, max: the ends of the axis. step: the width of a bin, in the data's unit. tick: the distance
                between labelled ticks. r: the dot's radius on the sheet. values: in the order they stack.
OBJECTS         group <id>; members <id>.axis (line), <id>.ticks (one path), <id>.tick.<value> (text),
                <id>.label (text, when a label is given); then one dot per value under the id the caller gave.
                A dot is not a member of the group: it travels alone.
SCALE           linear: toX(value) = box.x + (value - min) × box.w / (max - min); toValue is its inverse.
                The axis is the bottom edge of the box.
PLACES          a value rests on the middle of its bin, round((value - min) / step), one pitch (2r + 1) above
                the dot before it in the same bin.
FREE INPUTS     none of its own. A caller makes a mark free by adding `free: { tracker, axis, min, max, step,
                from, to }` to an object, with from and to taken from scaleOf(...).toX.
DEPENDANTS      none of its own. A caller moves dots with derive(id, 'put', { props: { x, y } }) from a table
                of placesOf(...) results, one row per tracker value (see js/figure/demo.js).
ENTERS          the caller's verbs. Usual: fade(<id>) for the axis, then lag(ratio, ...dots.map(fade)).
FAILS WHEN      min is not below max; step is not above zero; a value is not a number or lies off the axis; an
                id is given twice; a column is taller than the box (the type never shrinks dots by itself and
                never drops a value).
BUDGET          one mark per value plus 3 + ticks. A figure holds at most 400 marks (js/core/fig validateFig).
NEVER           a colour (an ink is a token name of js/figure/_core/inks.js); a random number; a value the
                caller did not give; a DOM call.
```

## To copy it

1. Copy the folder to `js/figure/<new-id>/`. Set `ID`.
2. Write `tests/fig-<new-id>.test.mjs` from `tests/fig-dot-plot.test.mjs`: scale round trip, stable ids,
   refusals, `validateFig` passes, same data gives the same objects. Run it and see it fail.
3. Change the three `// FILL` regions: the scale, the places, the objects.
   - `number-line`: no stacking. `values` are markers (a tick and a label above the axis); an interval is a
     `path` between two values. `placesOf` returns `{ x, y }` on the axis.
   - `axes-curve`: `scaleOf` returns `toX` and `toY` (and `toValueX`, `toValueY`); `data.curve` is a list of
     `[x, y]` points and becomes one `path`; a point on the curve is a `dot`. `placesOf` maps point ids.
4. Fill this form for the new type. Do not add a renderer: `js/figure/stage.js` draws every type.
