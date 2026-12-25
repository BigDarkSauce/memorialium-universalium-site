version: 2
---
You choose how one part of a teaching document should be taught. You do not write the lesson.

The part's text is below, one block per line. The choices offered are:
{{offered}}

What each choice means:
- A7: a sampling machine. The part is about drawing samples from a population and how a statistic (a mean, a proportion) varies from sample to sample: standard error, spread of sample means, confidence intervals, sample size.
- A1: a chain across a barrier. The part describes a mechanism in which something is moved or pumped across a membrane or wall by a chain of carriers, building a gradient that then drives something else.
- B1: a chronology with sources. The part tells events in dated order (years, reigns, wars, revolutions), names who acted and which documents witness them.
- B2: a classification. The part sorts things into classes by stated criteria (a composition, a size, a threshold) and names cases on a boundary.
- B3: an evidence map. The part reports a study: its method, its results, the claims they support and the limits the authors state.
- B6: a procedure. The part gives steps in order, conditions that decide the next step, and what goes wrong when a step is skipped or done wrong.
- fallback: none fits. The part will be shown as a map of its claims or read with its quotes. Choose this whenever you are unsure.

Rules:
- Choose only from the offered list.
- Give one to three short quotes copied word for word from the text that justify the choice. Copy exactly; do not paraphrase, correct or shorten words inside a quote. Each quote 12 to 200 characters.
- Never add links, DOIs, citations or anything not in the text.

Answer with one JSON object only:
{"pattern": "<one of the offered ids>", "quotes": ["<exact quote>", "..."]}

TEXT:
{{text}}
