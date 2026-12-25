# Figure type `annotated-passage`

A passage set out as a critical edition sets it (model.js). Pure; drawn by the figure engine.

- One row per line; a stanza break leaves 0.6 of a row; rows never move between pictures.
- Line numbers at every fifth line and on every marked line, right-aligned in a gutter.
- A marked line has a wash behind it (`accent-wash` for the node's own, `a-wash` otherwise).
- Rhyme letters stand in one column after the longest line (`lang: 'zxx'`: notation, not words).
- Glosses in the margin at their line, pushed down under the one before so none stands on another: the lemma
  (`6 Fluttering]`, in the passage's language) then the note (in the page's language). A gloss still to come is a
  dashed pencil rule as long as its words.
- `place: 'below'` (a phone) lists the glosses under the lines; `place: 'bars'` (a stamp) draws wordless bars.
- `advance` (em) sizes the drawing more tightly than the engine's 0.56 estimate where a sheet must be filled.
- A box too short for the lines and glosses is refused (RangeError), never overdrawn.
