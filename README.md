# Memorialium Universalium

A personal library of memory palaces. Each book is studied in depth, then built into a palace of short films in which
every idea is acted out by concrete, elemental matter: sand, water, brass, glass, thread. Each palace also has deep
dives, interactive moments, study notes beside every scene, and lessons walked step by step.

Static site, plain ES modules, no build step, nothing loaded from a CDN.

**Live site:** https://bigdarksauce.github.io/memorialium-universalium-site/home.html

**Start here:** [`docs/GUIDE.md`](docs/GUIDE.md) (in the private source repository; the public site repository holds only the built pages) covers what the project is, what it has stopped being, the bars every
piece of work must meet, and how a book becomes a palace.

## What is in it
- **The library** (`library.html`): a theatre of memory at night, a ring of up to eight theatre wings round a rotunda.
  Every book is a bell jar in a niche, and opening one shows its palace, lessons, films, concept index and study.
- **The palace of films** (`cinema.html?book=<id>`):
  - stations on boards, one main film per station, and deep dives that branch from a scene and return to it;
  - every frame is a pure function of time, so a film can be paused, scrubbed, unwound, sped up or viewed freely (F);
  - grains gather, settle, solidify into real materials, act, and dissolve;
  - every number on screen is computed by a tested module, and every proof counts only cases that could fail.
- **The cinematic lesson room** (`lesson.html?course=geb&unit=u8`): a lesson walked on the film stage, where an open
  question never shows its answer.
- **Textbook diagrams over real data** (`docs/rebuild/look/`) for proteins, membranes and molecules in 3D.

Books so far:
- *Gödel, Escher, Bach*: 16 stations and 186 films, with 1,259 study questions answered in our own words.
- *Conscious Mind, Resonant Brain*: 22 stations with their deep dives, and 26 more on its foundations.
- *Foundations of Gödel, Escher, Bach* and *Grossberg's works* (the papers behind the second book): being built, station by station.

The facts come from open sources. No book text, dialogue or copyrighted figure is copied.

## Make your own with any Claude, free accounts included
[`kit/`](kit/) needs no install and no repository: give Claude [`kit/README.md`](kit/README.md), [`kit/starter.html`](kit/starter.html) and a text, and it builds a film
that explains one idea, step by step, with a check after each step.
[See the starter film](https://bigdarksauce.github.io/memorialium-universalium-site/kit/starter.html).

## Run it
```bash
npm install
npm run vendor
npm run serve
```
Then open http://localhost:8137.

## Check it
```bash
npm test
```
Browser checks drive the real pages in headless Edge through playwright-core (`tools/shots-cinema.mjs`,
`tools/shots-lesson3.mjs`, `tools/shots-library.mjs`; see the guide).

## Publish
`npm run site && npm run site:check && npm run site:deploy` copies only what the pages load, from the last commit, checks
every linked page, and pushes one ordinary commit to `BigDarkSauce/memorialium-universalium-site` (GitHub Pages). Source
documents and the private workshop never leave the private repository.

## Older designs
The repository still holds the code of earlier designs, because their tests still run:
- the engraved-plate lessons with a 2D-to-3D lift;
- the CSS hall of bookcases;
- the S0-S4 slices;
- the 25 domain prototypes;
- the PDF-to-lesson compiler.

The owner rejected those designs or replaced them, so don't build from them or imitate their look. Their notes are in
`docs/legacy/CLAUDE-legacy.md`. The dated record of everything is `PROGRESS.md`, newest first.
