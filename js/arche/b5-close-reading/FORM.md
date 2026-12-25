# Pattern B5: close reading (passage, interpretation, frame)

Plan 3.2: the humanities shape. A document quotes a passage and reads it; the lesson sets the passage out as a
critical edition does and teaches the document's reading of it, span by span. Primary view: the annotated
passage (figure type `annotated-passage`). B5 never lifts.

## Model `mu-read/1` (model.js)

| part | what | checked |
|---|---|---|
| `passage` | `{ claim, lang, stanzas: [[line]] }`: the passage verbatim, in its lines | each stanza, joined, stands in the source as printed (`b5-passage-unquoted`) |
| `devices` | the closed list a learner may name, with labels in en and ru | a span's device is in the list (`b5-device`) |
| `frames` | the frames the document reads in (form, theme, historical context) | every reading names one, every frame is used (`b5-frame`) |
| `annotations` | spans: `{ line, text, nth?, device \| null, note?, sound?, claim }` | the text stands in its line exactly once or at `nth` (`b5-span`); a plain span has a note (`b5-note`); lemma at most 34 characters, note at most 24 (`b5-gloss-length`); a rhyme mark stands on its line's last word and names its sound (`b5-rhyme-end`) |
| `readings` | `{ claim, frame, by: document \| ours, spans, evaluative, computed? }` | rests on spans (`b5-reading-span`); the document's reading is a SOURCE claim, ours an INFERENCE (`b5-reading-by`); an evaluative reading of ours rests on two spans or more (`b5-evaluative`); a stated scheme equals the one counted from the rhyme marks (`b5-computed`) |

A span is computed (`spanOf`): the `nth` occurrence of its text in its line, an exact character range that cannot
drift. A stanza's rhyme scheme is counted from the rhyme marks (`schemeOf`), never asserted.

## Acts (acts.js): keys computed, never stored

| form | room type | the learner | key |
|---|---|---|---|
| `line` | derive | types the line a span stands on | the annotation's line |
| `count` | derive | types how many end sounds a stanza has | distinct letters of the counted scheme |
| `argument` | rebuild | orders the devices as the document presents them | their claims' anchors (page, block), checked against the quotes' places in the text (`b5-argument-order`) |
| `device` | transfer (pick) | names the device a span shows | the annotation's device |
| `frame` | transfer (pick) | names the frame a reading takes | the reading's frame |

Every question has a typed or ordered act (`b5-no-production`); picks are practice and earn no credit. The page
never gets a key: a line act keeps its span's gloss and wash off the page until answered, a device act its
gloss, a count act the rhyme letters; a gloss an act will ask for is never drawn in pencil beforehand.

## Pictures (figure.js)

- Wide: the whole passage, lines numbered every fifth line and on every marked line, marked lines washed,
  glosses (`7 Continuous as the stars] simile`) in the margin at their line, glosses still to come as pencil
  rules; the sheet is at least 1.3 times as wide as tall, with the margin column at its right.
- Phone: the node's stanza, glosses (without their lemma) listed under it, the sheet sized to the stanza.
- Stamp: the stanza as wordless bars, the node's own glosses as accent bars.
- The passage and its lemmas carry the passage's language (`lang`); notes are in the page's language.

## Cards

Titles at most 5 words, bodies at most 28, en and ru; a derive node has `<node>.ask`. A Russian card does not
quote the English passage: it names the line; the passage itself stands on the figure, marked as English.
