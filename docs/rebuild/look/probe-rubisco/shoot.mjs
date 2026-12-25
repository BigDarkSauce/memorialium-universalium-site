// Shots and the overlay check of the Rubisco probe, with ONE headless Edge under the shared lock and a hard timeout
// (the pattern of probe-real/3d/shoot.mjs). Software GL by default.
//   EDGE_LOCK=<dir> node docs/rebuild/look/probe-rubisco/shoot.mjs [--gpu] [--only=name,name] [--timeout=600] [--no-overlay]
// Shots land in shots/; the overlay check writes shots/overlay-<view>.png (diagram | real | both) and shots/overlay.json.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rmdir, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const REPO = resolve(HERE, '../../../../');
const PAGE = 'docs/rebuild/look/probe-rubisco/index.html';
const OUT = resolve(HERE, 'shots');
const LOCK = process.env.EDGE_LOCK || resolve(REPO, 'rb/edge.lock');
const args = process.argv.slice(2); const flag = (n) => args.includes(`--${n}`); const opt = (n, d) => (args.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).split('=')[1];
const GPU = flag('gpu'); const ONLY = opt('only', '').split(',').filter(Boolean); const HARD = Number(opt('timeout', 600)) * 1000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png', '.woff2': 'font/woff2' };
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
await new Promise((done) => server.listen(8373, '127.0.0.1', done));
await mkdir(OUT, { recursive: true });
await takeLock();
const kill = setTimeout(() => { console.log('HARD TIMEOUT'); rmdir(LOCK).catch(() => {}).finally(() => process.exit(2)); }, HARD);

const RESET = `(() => { const m = window.__mu3d; const A = m.A; const S = m.S; m.instant(true); m.ortho(null);
  A.select(null); S.isolate = false; S.diagram = 'textbook'; S.view = 'whole'; A.setReal(A.allSubs(), 0); S.show.labels = true; S.show.marks = true; S.show.allSites = false;
  if (S.explodeOn) A.setExplodeOn(false); if (S.layout !== 'exact') A.setLayout('exact'); A.returnToSetup(); S.section.on = false; S.section.auto = false; A.refreshGhost(); A.updateSection(); A.notes(); })()`;
const theme = (t) => `window.__mu3d.setTheme('${t}');`;
const JOBS = {
  'whole-light': `${RESET}; ${theme('day')} window.__mu3d.home('home');`,
  'whole-night': `${RESET}; ${theme('night')} window.__mu3d.home('home');`,
  'top-light': `${RESET}; ${theme('day')} window.__mu3d.home('top');`,
  'site-light': `${RESET}; ${theme('day')} window.__mu3d.site('A');`,
  'site-night': `${RESET}; ${theme('night')} window.__mu3d.site('A');`,
  'site-real-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.site('A'); m.A.setReal([m.sub('A'), m.sub("E'")], 1); }`,
  'site-half-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.site('A'); m.A.setReal([m.sub('A'), m.sub("E'")], 0.5); }`,
  'pulled-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setLayout('pulled'); m.home('home'); }`,
  'pulled-night': `${RESET}; ${theme('night')} { const m = window.__mu3d; m.A.setLayout('pulled'); m.home('home'); }`,
  'exploded-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setExplodeOn(true); m.home('home'); }`,
  'section-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; const A = m.A; A.setReal(A.allSubs(), 1); m.S.section.on = true; m.S.section.axis = 'y'; m.S.section.pos = 0.5; A.updateSection(); A.refreshVisibility(); A.notes(); m.home('top'); }`,
  'section-diagram-night': `${RESET}; ${theme('night')} { const m = window.__mu3d; const A = m.A; m.S.section.on = true; m.S.section.axis = 'z'; m.S.section.pos = 0.5; A.updateSection(); A.refreshVisibility(); A.notes(); m.home('oblique'); }`,
  'fold-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.diagram = 'fold'; m.A.refreshVisibility(); m.A.notes(); m.home('home'); }`,
  'real-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.home('home'); }`,
  'half-light': `${RESET}; ${theme('day')} { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 0.5); m.home('home'); }`,
};

// The overlay: an orthographic view along each axis, diagram alone (marks and tags off) and every atom alone; masks are the pixels
// that are not paper. Reported: the share of diagram pixels that fall on atoms, and the share of atom pixels the diagram covers.
const OVERLAY_DIRS = { top: [0, 1, 0], side: [0, 0, 1], end: [1, 0, 0] };
async function maskOf(page) {
  const b64 = (await page.locator('#gl').screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data; const bg = [px[0], px[1], px[2]]; const m = new Array(c.width * c.height);
    for (let i = 0; i < m.length; i += 1) m[i] = Math.abs(px[i * 4] - bg[0]) + Math.abs(px[i * 4 + 1] - bg[1]) + Math.abs(px[i * 4 + 2] - bg[2]) > 24 ? 1 : 0;
    return { w: c.width, h: c.height, m, png: data };
  }, b64);
}

let browser; const overlay = {};
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: GPU ? [] : ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  await page.goto(`http://127.0.0.1:8373/${PAGE}?dpr=1`);
  await page.waitForFunction(() => window.__ready === true || document.body.dataset.error, null, { timeout: 180000 }).catch(() => errs.push('not ready'));
  const bootErr = await page.evaluate(() => document.body.dataset.error ?? null); if (bootErr) errs.push(`boot: ${bootErr}`);
  for (const [name, code] of Object.entries(JOBS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const t0 = Date.now(); await page.evaluate(code); await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(300);
    await page.screenshot({ path: join(OUT, `${name}.png`) });
    const hid = await page.evaluate(() => document.getElementById('hidden-count').textContent);
    console.log(`${name} ${Date.now() - t0} ms ${hid}`);
  }
  if (!flag('no-overlay') && (!ONLY.length || ONLY.includes('overlay'))) {
    for (const [vname, dir] of Object.entries(OVERLAY_DIRS)) {
      const shot = async (r) => { await page.evaluate(`${RESET}; ${theme('day')} { const m = window.__mu3d; m.S.show.marks = false; m.S.show.labels = false; m.A.refreshVisibility(); m.A.setReal(m.A.allSubs(), ${r}); m.ortho(${JSON.stringify(dir)}); }`); await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(200); return maskOf(page); };
      const D = await shot(0); const R = await shot(1);
      let d = 0; let r = 0; let both = 0; for (let i = 0; i < D.m.length; i += 1) { d += D.m[i]; r += R.m[i]; both += D.m[i] & R.m[i]; }
      overlay[vname] = { diagramPx: d, atomPx: r, diagramOnAtoms: +(both / d).toFixed(3), atomsCoveredByDiagram: +(both / r).toFixed(3), iou: +(both / (d + r - both)).toFixed(3) };
      // the picture: diagram | real | difference (ink where both, accent where only the diagram, grey where only atoms)
      const png = await page.evaluate(async ([a, b, ma, mb, w, h]) => {
        const load = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); return i; };
        const c = document.createElement('canvas'); c.width = w * 3; c.height = h; const g = c.getContext('2d'); g.drawImage(await load(a), 0, 0); g.drawImage(await load(b), w, 0);
        const im = g.createImageData(w, h); for (let i = 0; i < w * h; i += 1) { const x = ma[i]; const y = mb[i]; const col = x && y ? [29, 26, 38] : x ? [209, 67, 43] : y ? [190, 184, 176] : [241, 231, 211]; im.data.set([...col, 255], i * 4); }
        g.putImageData(im, w * 2, 0); return c.toDataURL('image/png').split(',')[1];
      }, [D.png, R.png, D.m, R.m, D.w, D.h]);
      await writeFile(join(OUT, `overlay-${vname}.png`), Buffer.from(png, 'base64'));
      console.log('overlay', vname, JSON.stringify(overlay[vname]));
    }
    await page.evaluate(() => window.__mu3d.ortho(null));
    await writeFile(join(OUT, 'overlay.json'), JSON.stringify({ note: 'orthographic views over the exact layout; masks = pixels not paper; diagram without marks', views: overlay }, null, 1));
  }
  console.log(errs.length ? `ERR ${errs.slice(0, 6).join(' | ')}` : 'no console errors');
  await page.close();
} finally {
  if (browser) await browser.close().catch(() => {});
  await rmdir(LOCK).catch(() => {});
  server.close(); clearTimeout(kill);
}
