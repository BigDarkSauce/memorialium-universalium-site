// Shots and checks of the KcsA probe, with ONE headless Edge under the shared lock and a hard timeout (the pattern of
// probe-rubisco/shoot.mjs). Software GL by default.
//   EDGE_LOCK=<repo>/rb/edge.lock node docs/rebuild/look/probe-kcsa/shoot.mjs [--gpu] [--only=name,...] [--timeout=600] [--out=rb/kcsa]
// Writes to --out (default rb/kcsa, gitignored):
//   <view>.png                   the standard views and states
//   drawing.png                  the 2D proof (drawing.svg) rendered
//   overlay-atoms-<view>.png     diagram | every atom | difference, orthographic (side, top, cut-away), and overlay.json
//   overlay-drawing.png          2D drawing | 3D textbook (front view, the two subunits of the drawing) | difference
//   compare-<id>.png             the approved probe-real textbook (cytb6f, psii) beside KcsA, same kind of view
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rmdir, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subunitSvg, U, TOKEN } from './kcsa.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const REPO = resolve(HERE, '../../../../');
const PAGE = 'docs/rebuild/look/probe-kcsa/index.html';
const args = process.argv.slice(2); const flag = (n) => args.includes(`--${n}`); const opt = (n, d) => (args.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).split('=')[1];
const OUT = resolve(REPO, opt('out', 'rb/kcsa'));
const LOCK = process.env.EDGE_LOCK || resolve(REPO, 'rb/edge.lock');
const GPU = flag('gpu'); const ONLY = opt('only', '').split(',').filter(Boolean); const HARD = Number(opt('timeout', 600)) * 1000;
const want = (n) => !ONLY.length || ONLY.includes(n);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function takeLock() {
  for (let i = 0; i < 60; i += 1) {
    try { await mkdir(LOCK); return; } catch {
      try { const s = await stat(LOCK); if (Date.now() - s.mtimeMs > 1800000) { await rmdir(LOCK); continue; } } catch { continue; }
      await sleep(10000);
    }
  }
  throw new Error('edge lock busy');
}
const server = createServer(async (req, res) => {
  const file = resolve(join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(REPO + sep)) { res.writeHead(403); res.end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((done) => server.listen(8374, '127.0.0.1', done));
await mkdir(OUT, { recursive: true });
await takeLock();
const kill = setTimeout(() => { console.log('HARD TIMEOUT'); rmdir(LOCK).catch(() => {}).finally(() => process.exit(2)); }, HARD);

const RESET = `(() => { const m = window.__mu3d; const A = m.A; const S = m.S; m.instant(true); m.ortho(null); m.ghostLevel(null);
  A.select(null); S.isolate = false; S.diagram = 'textbook'; A.setReal(A.allSubs(), 0); A.cx.memReal.value = 0; S.show.labels = true; S.show.marks = true; S.show.slab = true;
  if (S.explodeOn) A.setExplodeOn(false); if (S.layout !== 'exact') A.setLayout('exact'); A.returnToSetup(); S.section.on = false; S.section.auto = false; A.updateSection(); A.refreshVisibility(); A.notes(); })()`;
const theme = (t) => `window.__mu3d.setTheme('${t}');`;
const JOBS = {
  'whole-light': `${RESET}; ${theme('day')} window.__mu3d.view('whole');`,
  'whole-night': `${RESET}; ${theme('night')} window.__mu3d.view('whole');`,
  'top-light': `${RESET}; ${theme('day')} window.__mu3d.view('top');`,
  'cut-light': `${RESET}; ${theme('day')} window.__mu3d.view('cut');`,
  'filter-light': `${RESET}; ${theme('day')} window.__mu3d.view('filter');`,
  'debug-filter-noink': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.show.labels = false; m.S.show.marks = false; m.A.refreshVisibility(); m.view('filter'); m.inkOn(false); }`,
  'debug-filter-ink': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.show.labels = false; m.S.show.marks = false; m.S.show.slab = false; m.A.refreshVisibility(); m.view('filter'); m.inkOn(true); }`,
  'debug-top-noink': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.show.labels = false; m.S.show.marks = false; m.A.refreshVisibility(); m.view('top'); m.inkOn(false); }`,
  'debug-top-nolines': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.show.labels = false; m.S.show.marks = false; m.A.refreshVisibility(); m.view('top'); m.inkOn(true); m.linesOn(false); }`,
  'filter-night': `${RESET}; ${theme('night')} window.__mu3d.view('filter');`,
  'filter-real-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.view('filter'); m.A.setReal([m.sub('A'), m.sub('C'), m.sub('ions')], 1); }`,
  'filter-half-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.view('filter'); m.A.setReal([m.sub('A'), m.sub('C')], 0.5); }`,
  'half-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 0.5); m.view('whole'); }`,
  'real-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.view('whole'); }`,
  'fold-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.diagram = 'fold'; m.A.refreshVisibility(); m.A.notes(); m.view('whole'); }`,
  'pulled-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setLayout('pulled'); m.view('whole'); }`,
  'top-pulled-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setLayout('pulled'); m.view('top'); }`,
};

async function maskOf(page, png) {
  return page.evaluate(async (data) => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data; const bg = [px[0], px[1], px[2]]; const m = new Array(c.width * c.height);
    for (let i = 0; i < m.length; i += 1) m[i] = Math.abs(px[i * 4] - bg[0]) + Math.abs(px[i * 4 + 1] - bg[1]) + Math.abs(px[i * 4 + 2] - bg[2]) > 24 ? 1 : 0;
    return { w: c.width, h: c.height, m, png: data };
  }, png.toString('base64'));
}
async function triptych(page, D, R) {
  const png = await page.evaluate(async ([a, b, ma, mb, w, h]) => {
    const load = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); return i; };
    const c = document.createElement('canvas'); c.width = w * 3; c.height = h; const g = c.getContext('2d'); g.drawImage(await load(a), 0, 0, w, h); g.drawImage(await load(b), w, 0, w, h);
    const im = g.createImageData(w, h); for (let i = 0; i < w * h; i += 1) { const x = ma[i]; const y = mb[i]; const col = x && y ? [29, 26, 38] : x ? [209, 67, 43] : y ? [190, 184, 176] : [241, 231, 211]; im.data.set([...col, 255], i * 4); }
    g.putImageData(im, w * 2, 0); return c.toDataURL('image/png').split(',')[1];
  }, [D.png, R.png, D.m, R.m, D.w, D.h]);
  return Buffer.from(png, 'base64');
}
const stats = (D, R) => { let d = 0; let r = 0; let both = 0; for (let i = 0; i < D.m.length; i += 1) { d += D.m[i]; r += R.m[i]; both += D.m[i] & R.m[i]; } return { aPx: d, bPx: r, aOnB: +(both / d).toFixed(3), bCoveredByA: +(both / r).toFixed(3), iou: +(both / (d + r - both)).toFixed(3) }; };

let browser; const report = {};
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: GPU ? [] : ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  await page.goto(`http://127.0.0.1:8374/${PAGE}?dpr=1`);
  await page.waitForFunction(() => window.__ready === true || document.body.dataset.error, null, { timeout: 180000 }).catch(() => errs.push('not ready'));
  const bootErr = await page.evaluate(() => document.body.dataset.error ?? null); if (bootErr) errs.push(`boot: ${bootErr}`);
  for (const [name, code] of Object.entries(JOBS)) {
    if (!want(name)) continue;
    const t0 = Date.now(); await page.evaluate(code); await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
    console.log(`${name} ${Date.now() - t0} ms`);
  }
  if (want('bench')) {
    report.bench = {};
    for (const [name, code] of Object.entries({ 'whole-textbook': `${RESET}; ${theme('day')} window.__mu3d.view('whole');`, 'whole-real': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.view('whole'); }`, 'filter-real': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.view('filter'); m.A.setReal(m.A.allSubs(), 1); }` })) {
      await page.evaluate(code); await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(300);
      report.bench[name] = await page.evaluate(() => window.__mu3d.bench(90, 3));
      console.log('bench', name, JSON.stringify(report.bench[name]));
    }
    await writeFile(join(OUT, `bench${GPU ? '-gpu' : ''}.json`), JSON.stringify(report.bench, null, 1));
  }
  const cb = await page.locator('#gl').boundingBox(); const aspect = cb.width / cb.height;
  const boxOf = (R, yc = 0) => [-R * aspect, R * aspect, yc - R, yc + R];
  if (want('overlay')) {
    // 1. the diagram on the atoms: orthographic, diagram alone (marks, tags, membrane off) and every atom alone
    const VIEWS = { side: { dir: [0, 0, 1], ghost: 1 }, top: { dir: [0, 1, 0], ghost: 1 }, cut: { dir: [0, 0, 1], ghost: 0 } };
    report.atoms = {};
    for (const [vname, v] of Object.entries(VIEWS)) {
      const shot = async (r) => {
        await page.evaluate(`${RESET}; ${theme('day')} { const m = window.__mu3d; const S = m.S; S.show.marks = false; S.show.labels = false; S.show.slab = false; m.view('${vname === 'cut' ? 'cut' : 'whole'}'); m.ghostLevel(${v.ghost === 0 ? 0 : 0.12}); if (${v.ghost} === 1) { S.view = 'whole'; m.A.refreshGhost(); } m.A.setReal(m.A.allSubs(), ${r}); m.ortho(${JSON.stringify(v.dir)}, ${JSON.stringify(boxOf(3.6, vname === 'top' ? 0 : 0))}); }`);
        await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(250); return maskOf(page, await page.locator('#gl').screenshot());
      };
      const D = await shot(0); const R = await shot(1);
      const s = stats(D, R); report.atoms[vname] = { diagramPx: s.aPx, atomPx: s.bPx, diagramOnAtoms: s.aOnB, atomsCoveredByDiagram: s.bCoveredByA, iou: s.iou };
      await writeFile(join(OUT, `overlay-atoms-${vname}.png`), await triptych(page, D, R));
      console.log('overlay atoms', vname, JSON.stringify(report.atoms[vname]));
    }
    // 2. the 3D textbook against the 2D drawing it is built from: front view, the drawing's two subunits (A, C), bodies and lines
    const data = JSON.parse(await readFile(resolve(HERE, 'data/kcsa.json'), 'utf8'));
    const books = data.subunits.filter((s) => s.book).map((s) => s.book); const bA = books.find((b) => Math.cos(b.phi) > 0.9); const bC = books.find((b) => Math.cos(b.phi) < -0.9);
    const box = boxOf(3.6);
    await page.evaluate(`${RESET}; ${theme('day')} { const m = window.__mu3d; const S = m.S; S.show.marks = false; S.show.labels = false; S.show.slab = false; m.view('cut'); m.ghostLevel(0); m.ortho([0, 0, 1], ${JSON.stringify(box)}); }`);
    await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(250);
    const R3 = await maskOf(page, await page.locator('#gl').screenshot());
    const [x0, x1, y0, y1] = box;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 * U} ${-y1 * U} ${(x1 - x0) * U} ${(y1 - y0) * U}" width="${R3.w}" height="${R3.h}"><rect x="${x0 * U}" y="${-y1 * U}" width="${(x1 - x0) * U}" height="${(y1 - y0) * U}" fill="${TOKEN.paper}"/>${subunitSvg(bC, -1)}${subunitSvg(bA, 1)}</svg>`;
    const cmp = await browser.newPage({ viewport: { width: R3.w, height: R3.h }, deviceScaleFactor: 1 });
    await cmp.setContent(`<html><body style="margin:0;background:${TOKEN.paper}">${svg.replace('<svg ', '<svg style="display:block" ')}</body></html>`);
    const D2 = await maskOf(page, await cmp.screenshot()); await cmp.close();
    const s2 = stats(D2, R3);
    // colour where both draw
    const colour = await page.evaluate(async ([a, b]) => {
      const load = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const A = await load(a); const B = await load(b); let sum = 0; let k = 0; const bgA = [A[0], A[1], A[2]]; const bgB = [B[0], B[1], B[2]];
      for (let i = 0; i < A.length; i += 4) { const ia = Math.abs(A[i] - bgA[0]) + Math.abs(A[i + 1] - bgA[1]) + Math.abs(A[i + 2] - bgA[2]) > 24; const ib = Math.abs(B[i] - bgB[0]) + Math.abs(B[i + 1] - bgB[1]) + Math.abs(B[i + 2] - bgB[2]) > 24; if (ia && ib) { sum += Math.hypot(A[i] - B[i], A[i + 1] - B[i + 1], A[i + 2] - B[i + 2]); k += 1; } }
      return sum / Math.max(1, k);
    }, [D2.png, R3.png]);
    report.drawing = { drawingPx: s2.aPx, threeDPx: s2.bPx, iou: s2.iou, drawingCoveredBy3D: s2.aOnB, threeDOnDrawing: s2.bCoveredByA, meanColourDistance: +colour.toFixed(1) };
    await writeFile(join(OUT, 'overlay-drawing.png'), await triptych(page, D2, R3));
    console.log('overlay drawing', JSON.stringify(report.drawing));
    await page.evaluate(() => window.__mu3d.ortho(null));
    await writeFile(join(OUT, 'overlay.json'), JSON.stringify({ note: 'orthographic views over the exact layout; masks = pixels not paper; diagram without marks, tags or membrane. atoms: diagram vs every heavy atom. drawing: the 2D proof (A and C) vs the 3D textbook with B and D hidden', ...report }, null, 1));
  }
  if (want('drawing')) {
    const svg = await readFile(resolve(HERE, 'drawing.svg'), 'utf8');
    const p2 = await browser.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 });
    await p2.setContent(`<html><body style="margin:0;background:${TOKEN.paper}">${svg.replace(/^<svg ([^>]*?)width="\d+" height="\d+"/, '<svg $1width="900" height="700" style="display:block"')}</body></html>`);
    await p2.screenshot({ path: join(OUT, 'drawing.png') }); await p2.close();
  }
  if (want('compare')) {
    // the approved probe-real textbook, the same kind of view: side, then the default oblique, and KcsA's side and whole beside it
    const real = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await real.goto('http://127.0.0.1:8374/docs/rebuild/look/probe-real/3d.html?dpr=1');
    await real.waitForFunction(() => window.__ready === true || document.body.dataset.error, null, { timeout: 180000 });
    for (const [id, dir] of [['cytb6f', 'side'], ['psii', 'side'], ['cytb6f', 'home']]) {
      await real.evaluate(([fid, d]) => { const m = window.__mu3d; m.instant(true); m.setTheme('day'); m.A.setFocus(fid); m.A.select(null); m.S.diagram = 'textbook'; m.A.setReal(m.A.allSubs(), 0); m.A.refreshVisibility(); m.home(d); }, [id, dir]);
      await real.evaluate(() => window.__mu3d.flush()); await real.waitForTimeout(500);
      const left = await real.locator('#gl').screenshot();
      await page.evaluate(`${RESET}; ${theme('day')} window.__mu3d.view('${dir === 'side' ? 'cut' : 'whole'}');`);
      await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(400);
      const right = await page.locator('#gl').screenshot();
      const png = await page.evaluate(async ([a, b, la, lb]) => {
        const load = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); return i; };
        const A = await load(a); const B = await load(b); const w = 760; const h = Math.round((A.height / A.width) * w); const c = document.createElement('canvas'); c.width = w * 2 + 12; c.height = h + 30; const g = c.getContext('2d');
        g.fillStyle = '#f1e7d3'; g.fillRect(0, 0, c.width, c.height); g.drawImage(A, 0, 30, w, h); g.drawImage(B, w + 12, 30, w, h);
        g.fillStyle = '#1d1a26'; g.font = 'bold 15px sans-serif'; g.fillText(la, 10, 20); g.fillText(lb, w + 22, 20); return c.toDataURL('image/png').split(',')[1];
      }, [left.toString('base64'), right.toString('base64'), `approved: probe-real ${id}, textbook, ${dir === 'side' ? 'side' : 'default'} view`, `probe-kcsa: KcsA, textbook, ${dir === 'side' ? 'side view (cut-away: front and back subunits hidden)' : 'default view'}`]);
      await writeFile(join(OUT, `compare-${id}-${dir}.png`), Buffer.from(png, 'base64'));
      console.log('compare', id, dir);
    }
    await real.close();
  }
  if (want('embed')) {
    // the embed contract, as a lesson room or a film's panel uses it: a same-origin parent holds the frame; the probe boots, takes its view,
    // sets embedReady, its tags stay inside the frame and do not overlap, it speaks the asked language, and Escape posts { close: true }.
    // At 390 (a phone, touch) one finger drags across the picture and the camera must have turned.
    report.embed = [];
    for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) for (const lang of ['en', 'ru']) for (const view of ['cut', 'filter', 'whole', 'top']) {
      if (lang === 'ru' && w === 1440 && view !== 'cut') continue;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
      const pg = await ctx.newPage(); const perr = []; pg.on('pageerror', (e) => perr.push(String(e).slice(0, 200)));
      const src = `/docs/rebuild/look/probe-kcsa/index.html?embed=1&view=${view}&lang=${lang}&theme=day&dpr=1`;
      await pg.route('**/__kcsa-harness.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><iframe id="f" src="${src}" style="border:0;width:${w}px;height:${h}px"></iframe><script>window.got=[];addEventListener('message',(e)=>window.got.push(e.data));</script></body></html>` }));
      await pg.goto('http://127.0.0.1:8374/__kcsa-harness.html');
      const fr = await (await pg.waitForSelector('#f')).contentFrame();
      const res = { size: w, lang, view };
      try {
        await fr.waitForFunction(() => window.__ready === true && document.body.dataset.embedReady === '1', null, { timeout: 90000 });
        await fr.evaluate(() => window.__mu3d.flush()); await pg.waitForTimeout(700);
        Object.assign(res, await fr.evaluate(() => {
          const tags = [...document.querySelectorAll('.labels .tag')].filter((e) => e.style.display !== 'none').map((e) => e.getBoundingClientRect());
          const W = innerWidth; const H = innerHeight; const inside = tags.every((r) => r.left >= 0 && r.right <= W + 0.5 && r.top >= 0 && r.bottom <= H + 0.5);
          let overlap = 0; for (let i = 0; i < tags.length; i += 1) for (let j = i + 1; j < tags.length; j += 1) { const a = tags[i]; const b = tags[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap += 1; }
          const cv = document.getElementById('gl').getBoundingClientRect();
          return { lang: document.documentElement.lang, tags: tags.length, tagsInside: inside, tagOverlaps: overlap, bar: !!document.querySelector('.ebar'), viewButtons: [...document.querySelectorAll('.ebar__view')].map((b) => b.textContent), canvas: `${Math.round(cv.width)}x${Math.round(cv.height)}` };
        }));
        await pg.screenshot({ path: join(OUT, `embed-${w}-${lang}-${view}.png`) });
        if (touch && view === 'cut') {
          const before = await fr.evaluate(() => window.__mu3d.cameraState());
          const cdp = await ctx.newCDPSession(pg); const x0 = w / 2; const y0 = h * 0.55;
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
          for (let k = 1; k <= 12; k += 1) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + k * 10, y: y0 + k * 2 }] }); await pg.waitForTimeout(16); }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await pg.waitForTimeout(600);
          const after = await fr.evaluate(() => window.__mu3d.cameraState());
          const moved = Math.hypot(...after.p.map((v, i) => v - before.p[i])); const targetMoved = Math.hypot(...after.t.map((v, i) => v - before.t[i]));
          res.touchOrbit = { cameraMovedNm: +moved.toFixed(2), targetMovedNm: +targetMoved.toFixed(3), orbited: moved > 0.5 && targetMoved < 0.05 };
          await pg.screenshot({ path: join(OUT, `embed-${w}-${lang}-touch.png`) });
        }
        await fr.focus('#gl'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
        res.escapeCloses = (await pg.evaluate(() => window.got)).some((m) => m && m.type === 'mu-structure' && m.probe === 'kcsa' && m.close === true);
      } catch (e) { res.error = String(e).slice(0, 200); }
      res.pageErrors = perr;
      report.embed.push(res); console.log('embed', JSON.stringify(res));
      await ctx.close();
    }
    await writeFile(join(OUT, 'embed.json'), JSON.stringify(report.embed, null, 1));
  }
  console.log(errs.length ? `ERR ${errs.slice(0, 6).join(' | ')}` : 'no console errors');
  await page.close();
} finally {
  if (browser) await browser.close().catch(() => {});
  await rmdir(LOCK).catch(() => {});
  server.close(); clearTimeout(kill);
}
