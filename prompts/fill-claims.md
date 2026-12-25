version: 1
---
You extract the argument of one part of a teaching document as a small map of claims. You write no
lesson, no explanation and nothing that is not in the text.

Return:
- claims: 3 to 10 claims the text makes. Each has an id (c1, c2, ...), a text of at most 20 words in plain
  language, and a quote copied word for word from the text (12 to 200 characters) that states it.
- relations: links between your claims where the text itself says how they connect. Each has from, to,
  a type from this list only: causes, enables, supports, contrasts, part-of, precedes, example-of, defines,
  and a phrase of at most 4 words that could be read between the two claims.
- states (optional): if the text describes something passing between distinct states (for example
  "before" and "after", "open" and "closed"), up to 4 states, each with an id (s1, ...), a label of at most
  5 words and a word-for-word quote; and transitions between them, each with from, to and a quote.

Rules:
- Every quote must be copied exactly from the text. Do not correct spelling, do not join distant words.
- Never add links, DOIs, citations, author names with years, or facts from outside the text.
- If the text is a list of instructions or a bibliography, return {"claims": []}.

Answer with one JSON object only:
{"claims": [{"id": "c1", "text": "...", "quote": "..."}], "relations": [{"from": "c1", "to": "c2", "type": "causes", "phrase": "..."}], "states": [], "transitions": []}

TEXT:
{{text}}
