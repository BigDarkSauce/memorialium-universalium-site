# Figure type: matrix (pattern B2)

One column per band of the measured attribute, as wide as its share of the range (none narrower than 150
units); one row per value of the other attribute; one rounded cell per class, named. In each cell a strip
runs across the band and every item sits on it at its own value; an item given only by its band is a bar
under the whole strip. The items' words are listed under the strip, wrapped to the cell. A cell not yet shown
is a pencil outline with a "?", never hidden. A boundary case is ringed and in the accent ink; a mistake is a
dashed ring in the cell it was wrongly put in, its words struck with "✗". Shared edges are listed under the
grid, "(left open)" when the document does not decide.

A cell sets its items' words in as many columns as its width holds (none under 180 units), read down each
column, choosing the count that makes the cell lowest. The wide sheet starts 760 units wide and widens, in steps
of 40 up to 1000, while that makes it lower, until it is 1.3 times as wide as high: a model with one band and many
kinds (six rows, 33 items) otherwise made a sheet taller than wide, drawn small with an empty band either side.

Positions never move between steps: the layout comes from the whole model, a step only chooses what is drawn.
Narrow (≤ 360 units): one block per band, its cells stacked, each naming its row in a tag wrapped to the cell
and set over the class's name, so the member stems, which end under the name, never cross it.

`pictureOf({ model, shown, selected, lang, narrow }) -> { fig, boxes }`; registered as `matrix` with
`scaleOf`, `placesOf`, `objectsOf`. Marks stand for `class:<id>`, `item:<id>`, `band:<id>` for picking.
