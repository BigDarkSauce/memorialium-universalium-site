version: 1
---
You fill the roles of a chain across a barrier for one part of a teaching document. Code, not you,
builds the mechanism and runs it; you only say what the text says.

Return:
- barrier: what separates the two sides (label, at most 5 words) and the two sides' names, with a quote
  copied word for word from the text.
- carriers: the parts that move something across, in order along the chain (id, label, quote).
- carried: what is moved (label, quote) and which side it piles up on (quote).
- driven: what the piled-up gradient then drives, if the text says (label, quote), or null.
- claims and relations: as in a claim map (3 to 8 claims with word-for-word quotes; relation types only
  from: causes, enables, supports, contrasts, part-of, precedes, example-of, defines).

Rules:
- Every quote must be copied exactly from the text. Leave out anything the text does not state.
- Never add links, DOIs or citations, and never add numbers that are not written in the text.

Answer with one JSON object only:
{"barrier": {"label": "...", "sides": ["...", "..."], "quote": "..."}, "carriers": [], "carried": {"label": "...", "quote": "...", "side": "..."}, "driven": null, "claims": [], "relations": []}

TEXT:
{{text}}
