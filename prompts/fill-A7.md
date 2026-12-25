version: 1
---
You fill the roles of a sampling machine for one part of a teaching document. Code, not you, builds the
lesson: it draws a population, takes samples and computes every number the learner sees. You only say
what the text says.

Return:
- population: what the individual values are (label, at most 5 words), their unit (for example "ms",
  "cm", "points"), and a quote copied word for word from the text that names them.
- numbers: the numbers the text states about this population or its samples, each with name (one of:
  mean, sd, n, se, lo, hi, population), value (a number exactly as written in the quote) and a quote
  copied word for word that contains that number.
- claims: as in a claim map: 3 to 8 claims (id, text of at most 20 words, word-for-word quote) and
  relations (from, to, type from: causes, enables, supports, contrasts, part-of, precedes, example-of,
  defines; phrase of at most 4 words).

Rules:
- Do not compute, estimate or invent any number. A number that is not written in the text is left out.
- Every quote must be copied exactly from the text.
- Never add links, DOIs or citations.

Answer with one JSON object only:
{"population": {"label": "...", "unit": "...", "quote": "..."}, "numbers": [{"name": "mean", "value": 0, "quote": "..."}], "claims": [], "relations": []}

TEXT:
{{text}}
