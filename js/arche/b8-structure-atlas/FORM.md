# B8 structure atlas: the form

A ladder of levels, each held inside the one above, each a side view of one structure compiled from ground
truth (js/parts, from PDB coordinates). The plate is a "zoom from membrane to molecule": the ladder down the left,
the measured view on the right, a scale bar in nanometres, the size the level is about, a key of identity inks.

## Model `mu-atlas3/1`

- `part`: a compiled part id (assets/parts). `geometry`: written by `node tools/b8-geometry.mjs <lesson>` from that
  part's own surface vertices; never by hand. A test recomputes it from the part files, so it cannot drift.
- `levels`: `{ id, inside, view, size, claim, label }`. One chain: exactly one level inside nothing. `view` is
  `membrane | complex | centre` or null (a level named, not drawn). `size` names a measurement or is null.
- `parts`: `{ id, group, ink, claim, label }`. One identity ink per part (`a`..`e`), the same at every level; plain
  parts share `ink-4`.
- `sites`: `{ id, claim, label }`, named places of the compiled part (P680, the Mn4CaO5 cluster, QB).

## What is measured, and how

Side view: x along the membrane, y its normal (+y the lumen), z dropped. A part's outline is the convex hull of its
compiled surface so projected (an envelope, said on the plate). Width and height are the extents of the complex's
outline; the membrane core is the part's own slab estimate from its transmembrane helices (not a published frame);
distances are between the stored sites.

## Acts

| form | type | learner | key |
|---|---|---|---|
| ratio | derive | types how many times one measured size is another | measured[num] / measured[den] |
| distance | derive | types a measured distance in nm | measured[of] |
| order | rebuild | puts the levels in order, holder first | the ladder |
| side | transfer | picks where a site stands against the membrane (practice) | the site's y against the slab |
| part | transfer | names the lit place (practice) | the act's site |

Every question has a ratio, distance or order act. A typed key is held back everywhere it could be read (the readout
and the ladder) until answered.

## Checks

`checkLesson`: quotes in the source; the model (`checkAtlas`: geometry present, one chain, every size measured, one
ink per part, sites and parts real); every number on a card quoted by its node or one of the measurements as shown
(digits inside names such as P680 or CP43 are names); words in both languages; acts with one computed key; and
every picture drawn inside its sheet on both sheets in both languages.

## View

A figure, not the 3D stage: the room's 3D stage today is driven only by the mechanism pattern's frames. The geometry
is the compiled part's own, so the same levels could become stage poses (see docs/rebuild/slices/S7-B8.md).
