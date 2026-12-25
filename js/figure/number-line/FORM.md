# Figure type number-line

Copied from the exemplar `js/figure/dot-plot` (read its FORM.md first). Same file name, same exports, plus
`derivesOf`. Pure: data in, objects of a `mu-fig/1` description out.

| file | answers | exports |
|---|---|---|
| `model.js` | where a value sits on the line, which objects there are, how the marker follows a tracker | `ID`, `scaleOf`, `placesOf`, `objectsOf`, `derivesOf` |
| `tests/fig-types-s2.test.mjs` | written first, seen failing (the module did not exist) | |

```
UNIT            figure type / number-line
SERVES          plan 3.7: "Each separates free inputs, which the learner drags, from dependants."
PERCEPTUAL CLAIM The learner sees one quantity as a place on a line between its least and greatest value, and
                sees the named values it can take as ticks.
DATA            { min, max, ticks: [values], value, r }
OBJECTS         group <id>; members <id>.track (line), <id>.ticks (path), <id>.tick.<value> (text), <id>.label
                (text, when a label is given); then <id>.marker (dot), which is not a member.
SCALE           linear: toX(value) = box.x + (value - min) × box.w / (max - min). The line is the box's bottom edge.
PLACES          marker and every tick: on the line, no stacking.
FREE INPUTS     the marker, when opts.free = { tracker, step, label }: it gets
                free: { tracker, axis: 'x', min, max, step, from, to, label } with from and to from the scale.
DEPENDANTS      derivesOf(data, box, { id, tracker, template }): the marker's x follows the tracker; with a
                template ('size {v}') the label says the tracker's whole value. A label that is a group member
                cannot be animated by a verb, so a number line that changes always says its value this way.
ENTERS          the caller's verbs. Usual: fade(<id>), fade(<id>.marker).
FAILS WHEN      min is not below max; the value or a tick lies off the line or is not a number.
BUDGET          4 marks plus one per tick.
NEVER           a colour; a value the caller did not give; a DOM call.
```
