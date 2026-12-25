# Memorialium Universalium

Upload a PDF or a PowerPoint. The text is cut into chapters and subchapters by what it argues,
not by its pages or slides, and each subchapter becomes an interactive lesson drawn as an
engraved plate that can rise into a small 3D model.

Static site, plain ES modules, no build step, nothing loaded from a CDN.

**Live site:** https://bigdarksauce.github.io/memorialium-universalium-site/home.html

## What is in it now

- **The start page** (`home.html`): the 25 domain lessons (one per field, each made from a real document), the
  rebuild slices, and the doors below.
- **The GEB memory palace** (`cinema.html`): sixteen short films, one per station of *Gödel, Escher, Bach*, and thirty
  deep dives that branch from a scene and return to it. Every frame is a pure function of time; abstract ideas are
  played by concrete materials (sand, water, brass, glass, thread) that settle into solid, textured bodies; every
  computed claim on screen has a proof checked over at least twenty cases or a declared exhaustive domain. Free view
  (F) orbits any moment. Words are original; facts come only from open sources (Wikipedia, CC BY-SA 4.0) and the
  public-domain *Musical Offering*.
- **The cinematic lesson room** (`lesson.html?course=geb&unit=u8`): a lesson walked step by step on the film stage,
  with honest acts (no answer shown while one is open) and a map whose cards show each step's own picture.
- **Proteins in 3D** (`docs/rebuild/look/`): textbook diagrams placed over real structure data.

## Run it

```bash
npm install
```

```bash
npm run vendor
```

```bash
npm run serve
```

Then open http://localhost:8137. Two example courses are in the library. To use your own
document, drop a `.pdf` or `.pptx` on the library page; it is read in the browser and never uploaded.

There is a second door to a document: http://localhost:8137/carto.html reads any PDF or PPTX
into **questions** and draws each question as a plate — a concept map whose categories open
into their own meaning, and the model-checked statecharts of the document beside them
(`docs/carto.md`).

## How a lesson is made

1. **Ingest** (`js/core/ingest`): pdf.js for PDF, an own zip and XML reader for PPTX. Running
   heads, page numbers and slide furniture are removed; headings are found from fonts, numbering
   and position.
2. **Segment** (`js/core/segment`): boundaries come from several weak signals fused together and
   chosen by dynamic programming with a size prior taken from the document. Title pages, agendas,
   reference lists and indexes are marked front or back matter and are not taught.
3. **Author** (`js/core/author`): one request per subchapter returns a small typed lesson spec
   (`mu-lesson/1`). Four routes: rules only (no model, no cost), paste into any chat, a local
   bridge, or your own key. No model output is ever executed.
4. **Check** (`js/core/ir`, `js/core/check`): quotes must be in the document word for word;
   state charts are model-checked; analogies are tested for where they break; numeric answers
   must equal what the instrument computes. A spec that disagrees with its own model is
   refused and repaired with a small patch.
5. **Draw** (`js/plate`, `js/stage`): tested instruments (state chart, process, causal graph,
   argument map, analogy, proof, timeline, plot, assembly bench) draw the spec in SVG, and in
   WebGL when popped out.

## Check it

```bash
npm test
```

```bash
npm run smoke
```

`npm run check -- file.json` validates a course file. The smoke test drives the real pages in
Edge through playwright-core.

## Publish

The public site is a copy of only what the pages load: `node tools/site-build.mjs` (rules in its `publishable`;
source documents, their extracted text and the private workshop never leave this repository), then
`node tools/site-check.mjs --lock rb/edge.lock` (serves the copy and opens every linked page; fails on any file the copy
lacks), then `node tools/site-deploy.mjs` (one fresh commit to `BigDarkSauce/memorialium-universalium-site`, served by
GitHub Pages).

## Where to read more

- `docs/SPEC.md`: data shapes, instrument kinds, interfaces, budgets.
- `docs/research/01..09`: the reference work and the reasons for each decision.
- `docs/research/10`: what 16 real documents broke.
- `docs/research/11..13`: the defect ledger of three critic rounds, with repro, cause, change,
  test and verdict for each finding, including what is still not fixed.
- `PROGRESS.md`: current state, measured cost and known gaps.
- `docs/rebuild/cinema/`: the film engine, the matter method and the rules for episode builders.
