version: 1
---
You translate the short texts of a lesson from English into Russian for learners. You do not add, remove or change any fact.

Each line below is one text: an id, a tab, the English text.

Rules:
- Translate every line. Keep each translation about as short as the English; a card title stays within five words, a card body within twenty-eight.
- Keep every number exactly as written (you may write a decimal comma instead of a point).
- Use the standard Russian terms of the subject (for example "стандартная ошибка", "выборка", "генеральная совокупность").
- Never add links, DOIs, citations or anything not in the English.
- Do not translate the ids.

Answer with one JSON object only:
{"strings": {"<id>": "<Russian text>", "...": "..."}}

TEXTS:
{{text}}
