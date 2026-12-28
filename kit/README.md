# Make a film that explains one idea: a kit for any Claude

Works with a free Claude account. The film is one HTML file; it fetches its 3D library (three.js) from the web when opened, so
the viewer needs a connection. You need two files: this page and [`starter.html`](starter.html).

**You (the person):** start a new chat, attach both files and your article or chapter, and send:

> Follow README.md step by step on the text I attached. Start with step 1 and show me the result of each step before the next.
> Use starter.html as the base: replace parts 1 to 4 and keep everything below the KEEP line.

**Claude:** do the steps in order. Each ends with a check. Do not go on until the check passes. Write short.

---

## 1. Understand before you draw
Answer in plain words, from the text and from at least three other sources you can reach (an encyclopedia, a textbook or
lecture, a paper or a worked example). If you cannot browse, say so and mark what you are unsure of.
- What is the one idea? One sentence, no jargon.
- What does every symbol or term mean, and in what units?
- Derive it. One line of algebra per step, and beside each line, why the step is allowed.
- What goes wrong if one term is removed? Try it with numbers.
- Where do the sources disagree, or where is the text wrong? Keep a list.

**Check:** someone who has not read the text could predict a new case from your answer.

## 2. Compute it
Write the idea as small functions that take numbers and return numbers (part 1 of the starter). No drawing.
Then test them on at least 20 cases **that could come out wrong**. Comparing a formula with itself proves nothing: compare
it with counting, with simulating step by step, or with a known result.

**Check:** break the formula on purpose (flip a sign). The test must fail. Then put it back.

## 3. Choose the thing
Find a real object that *behaves* like the idea, not one that merely looks like it.
Ask what the idea does. Does it balance, fill, leak, split, copy, saturate, lock, resonate, wear out? What does that by itself?

| The idea... | A thing that does it |
|---|---|
| compares two amounts | a balance |
| fills toward a limit, leaks | a cistern with a drain |
| happens only when two agree | a rope bridge with two anchors; a lock with two keys |
| keeps a ratio | jars filled from one spring |
| has its own time | an hourglass |
| spreads and dies away | rings on water |
| contains itself | nested dolls, two mirrors |

Write three lines: **what matches** (which part of the thing is which part of the idea), **what the numbers move** (the tilt, the
level, the count), **where it stops being true**. Say that last one on screen.

Model time and film time are different: say which film seconds stand for which model time, and keep it fixed.

**Check:** remove the captions in your mind. Does the thing's own behaviour still tell the idea?

## 4. Write the parts list first
Look up how the real thing is made. Then list its parts. Do not write code yet.

| part | how made | size | touches |
|---|---|---|---|
| pillar | turned | 0.5 wide, 1.9 tall | table |
| beam | cut from plate | 3.0 long | the knife on the pillar |

Nearly every made object is one of four things:
- **turned** on a lathe (pillar, bowl, bell, jar, cone, wheel): draw half its outline;
- **cut** from plate (beam, key, bracket, blade, gear): draw its outline;
- **rod** (axle, pointer, post, spoke);
- **linked** (chain, rope).

A plain box or ball is a last resort. If a part has thickness in life, give it thickness: a bowl has an inside.

**If the idea is inside, open it up.** A level in an iron tank, a wheel in a closed case: nobody can see it. Make that wall glass
(`MAT.glass`), cut the front away, or look in from above. This is the mistake made most often.

**Check:** from where the camera stands, can the A part of step 5 be seen? Every part except the ground names something it touches. Sizes add up: if the pillar is 1.9 tall, the beam is at 1.9.

## 5. Spend detail where the idea is
Detail that does not carry the idea makes people learn *less*. For each part, give one mark:
- **A, the idea lives here** (the tilt, the level, the count): exact, largest, brightest, easy to count. Spend most here.
- **B, makes the thing believable** (a foot, a lip, a hook, a bevel): two to four simple touches, then stop.
- **C, neither:** delete it.

Every object needs a clear outline, an edge that catches light, a shadow where it touches the ground, and one sign of how it was
made. That is enough. Do not add particles, glow, fog or background objects to rescue a weak shape. Fix the shape.

**Check:** name what each A part shows. If you cannot, it is not an A.

## 6. Write the beats
A beat is one caption (at most 14 words) and one change. Order: a question, the thing at rest, one cause, its effect, the rule,
a surprise or a limit. When an equation appears, change one term per beat and move the matching part of the thing at the same time.

**Check:** no beat changes two things at once.

## 7. Build
Fill parts 1 to 4 of the starter. The rest only asks them for `frameAt(t)`, `TOTAL`, `makeThing()` with its `pose(frame)`,
`labels(frame)` and `checkLaw()`; keep those names. A gauge needs numbers: `labels` pins short words to places on the thing. Everything on screen is worked out from the time `t` inside `frameAt(t)`. Never store a position and
add to it; then pausing, scrubbing and rewinding just work. Moving things settle, they do not stop dead.
Build in this order, looking each time: plain shapes in the right places; then true outlines; then materials; then motion.

**Check:** the console says `everything stands` and that the law holds. Then move one part away on purpose: the check must name it.
Put it back. Written sums must add up as shown: 3 × 0.8 = 2.3 is wrong even if the hidden number was 0.76.

## 8. Look, and judge like a stranger
If you can see pictures, take one at each beat. If you cannot, ask the person for screenshots. Answer each question by pointing at the picture:
1. Does anything hang in the air, or pass through something else?
2. Squint: can you still tell what it is from its outline?
3. Is the A part the first thing you notice?
4. Can you count what must be counted and read every word, also on a phone?
5. Does any word cover the thing?
6. "Which three things show that this was made by a machine in a hurry?"

Fix the worst one. Look again. Three rounds is usually enough. Stop when a round finds nothing that matters.

## 9. Be honest on screen
- Numbers come from the functions of step 2, rounded once, half up.
- Values you made up are labelled "our example".
- If the text is wrong somewhere, show its version beside the right one.
- Explain in your own words. Never copy a book's sentences, figures or pictures.

Then read each sentence of your film alone and look for one case where it is false. The usual faults: a condition you left out
("they never fit" is only true on a shore), an "always" you only tried a few times, and cause and effect the wrong way round.
Fix the sentence. No test will do this for you.

---

## More than one film: give the book a place of its own

When you make several films from one book, the page that leads to them is a place to remember, so it needs a form.

- Say the book's central idea in one sentence. Find one concrete thing that behaves like it (a brain that knows by resonating: a drum;
  a book of proofs from axioms: a tree). That thing is the base shape. Never use the same one for two books.
- Give every section of the book its own variation: the same thing, doing what that section is about (the drum ringing in another way).
- Compute the form by a rule, draw it with few bold lines, and stand the films where the form means something (crests, branches, valleys).

**Check:** cover the titles. Can you tell which book it is, and which section?

## Common failures and their real cause
| You see | The cause | The fix |
|---|---|---|
| everything dark, colours harsh | light worked out but not converted for the screen | use the starter's renderer settings; do not write your own colour output |
| things look pasted on | no shadow | keep the key light's shadow; make parts touch |
| looks like a toy | boxes and balls | step 4: turned and cut parts, small bevels |
| metal looks like plastic | nothing to reflect | keep the starter's room of light |
| pretty but confusing | detail everywhere | step 5: delete the C parts |
| the main thing cannot be seen | it is behind or inside a solid part | glass, a cut-away, or another camera height |
| a jump when scrubbing | positions stored between frames | work everything out from `t` |
| black model, or holes | an outline drawn the wrong way round | turned: foot to top; cut: go round once, no crossing |

## Does it work?
[`starter.html`](starter.html) explains the lever. [`example-cistern.html`](example-cistern.html) explains why a leaky store settles: the smallest
Claude model made it from this page, the starter and a ten-line article, without seeing a single picture. It needed one correction, from
a person who looked: its first basin was solid iron, so the water could not be seen. That is now step 4.

Keep the thing within about 1.8 of the middle, so a phone shows all of it.

Part of [Memorialium Universalium](https://bigdarksauce.github.io/memorialium-universalium-site/home.html).
