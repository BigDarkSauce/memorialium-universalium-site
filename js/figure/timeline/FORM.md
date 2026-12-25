# Figure type: timeline

Dated events on one axis. Read `js/figure/dot-plot/FORM.md` first; this type follows its shape: a pure model
with `scaleOf`, `placesOf` and `objectsOf`, whose objects are mu-fig/1 marks drawn by `js/figure/stage.js`.

- **Axis:** `min` to `max` in years, ticks where the data says.
- **Event:** a point (a dot) or a range (a thick line) at its dates, its label above on a thin lead.
- **Labels:** packed into lanes. A label first climbs straight above its date, and slides sideways only when every lane there is taken. `placesOf` throws when the labels cannot fit inside the box: a figure never draws off its sheet.
- **Relation:** an arc below the axis, between two events.
- **Source card:** a box below the arcs, tied to the year the source was made. Its ink tells primary (`c-ink`) from secondary (`ink-3`); an unknown kind is `ink-2`. Its tie ends on the axis at that year; where it passes the label of a tick of the same year, the year's paper slip (drawn after the cards) hides it, so no year is crossed by a tie.
- **Focus and dim:** a focused event is heavier and in the accent ink; a dimmed one is faint.
- **Years under the axis:** each tick year stands below the deepest thing an event draws on the axis (its dot, its bar, the focal ring; a range's ring is a capsule as deep as a point's), on a paper slip a little larger than its words. No event mark, ring or tie runs through a year's digits.
- **An empty label:** the event is its mark alone (compact sheets and thumbnails).

Label widths are estimated (0.56 of the size per character): the layout cannot measure text. The browser check
(`tools/shots-b1.mjs`) measures the drawn labels and fails on any overlap.
