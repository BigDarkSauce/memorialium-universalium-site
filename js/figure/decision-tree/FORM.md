# Figure type: decision-tree

A procedure as a flow (pattern B6). Pure model, `model.js`: `scaleOf`, `placesOf`, `objectsOf`.

- **data** `{ rows: { from, to }, steps, edges, marks, words: { yes, no } }`.
- **step** `{ id, kind: do | decide | clean | end, label, row, lane: 0 | 1, focus?, dim? }`. A row holds one
  step; two in one row are refused, so no two labels can meet.
- **Lanes:** lane 0 is centred at 36% of the box, lane 1 at 74%. A box wider than its lane is refused
  (`RangeError`), never drawn over its neighbour.
- **Decisions:** a diamond, with its question right-aligned to its left. The "yes" edge leaves the right corner
  and turns down into its target; the "no" edge leaves the bottom corner.
- **Edges:** an edge leaves the bottom of its source. Across lanes it runs down to the target's row, then
  sideways into the target's side. An edge on the run's path is drawn in accent, wider.
- **Marks:** an issue mark is a dot and its words, beside the step, on whichever side has room. Words that fit
  on neither side on one line (a phone's sheet, Russian) are broken on their spaces over two to four lines beside
  the step (right first, then left), on the first slip that stays inside the box (or column) and meets no box,
  line or word already drawn; lines after the first are `<id>.label.2`, `<id>.label.3`. Words that fit keep their
  one-line place unchanged.
- **Ids:** a step's id is its mark id, `<id>.label` its words, `<from>>⁠<to>` an edge,
  `<from>>⁠<to>.word` its yes or no.
- **Inks:** do steps are ink-2 on paper-lit, hand hygiene c on c-wash, decisions b on b-wash, the end ink on
  paper-2, focus accent on accent-wash.
