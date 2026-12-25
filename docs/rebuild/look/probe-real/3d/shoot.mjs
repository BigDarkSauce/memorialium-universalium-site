// One Edge at a time under the shared lock, hard timeout, software GL by default (the GPU path ran out of paging file once).
//   EDGE_LOCK=<dir> node 3d/shoot.mjs [--gpu] [--aa] [--only=name,name] [--sizes=1440x900,1024x700] [--bench=N]
import { chromium } from 'file:///C:/Users/anton/OneDrive/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9%20%D1%81%D1%82%D0%BE%D0%BB/Memorialium%20Universalium/node_modules/playwright-core/index.mjs';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rmdir, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const REPO = resolve(HERE, '../../../../../');
const PAGE = 'docs/rebuild/look/probe-real/3d.html';
const OUT = resolve(HERE, '../3d-shots');
const LOCK = process.env.EDGE_LOCK || resolve(REPO, '.edge.lock');
const args = process.argv.slice(2); const flag = (n) => args.includes(`--${n}`); const opt = (n, d) => (args.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).split('=')[1];
const GPU = flag('gpu'); const AA = flag('aa'); const ONLY = opt('only', '').split(',').filter(Boolean); const SIZES = opt('sizes', '1440x900,1024x700').split(','); const BENCH = Number(opt('bench', 12));
const HARD = Number(opt('timeout', 1500)) * 1000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function takeLock() {
  for (let i = 0; i < 60; i++) {
    try { await mkdir(LOCK); return; } catch {
      try { const s = await stat(LOCK); if (Date.now() - s.mtimeMs > 1800000) { await rmdir(LOCK); continue; } } catch { continue; }
      await sleep(10000);
    }
  }
  throw new Error('edge.lock busy');
}
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolve(join(REPO, path));
  if (!file.startsWith(REPO + sep)) { res.writeHead(403); res.end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((done) => server.listen(8372, '127.0.0.1', done));
await mkdir(OUT, { recursive: true });
await takeLock();
const kill = setTimeout(() => { console.log('HARD TIMEOUT'); rmdir(LOCK).catch(() => {}).finally(() => process.exit(2)); }, HARD);

// in-page helpers: every state is set instantly (no tween) so the shot is deterministic
const RESET = `(() => { const m = window.__mu3d; const A = m.A; const S = m.S; m.instant(true);
  A.setFocus('all'); A.select(null); S.isolate = false; S.diagram = 'textbook'; A.refreshGhost(); A.setReal(A.allSubs(), 0); for (const c of A.cxs) c.memReal.value = 0;
  if (S.explodeOn) A.setExplodeOn(false); if (S.layout !== 'exact') A.setLayout('exact'); A.returnToSetup(); S.section.on = false; S.section.auto = false; S.show.path = false; S.show.slab = true; S.show.marks = true; A.refreshVisibility(); A.updateSection(); A.notes(); })()`;
const SIDE = (id) => `{ const m = window.__mu3d; const A = m.A; A.setFocus('${id}'); A.setReal(A.allSubs(), 0); m.home('side'); }`;
const JOBS = {
  'diagram-exact': `${RESET}; window.__mu3d.home('home');`,
  'real-exact': `${RESET}; { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.home('home'); }`,
  'pulled-apart': `${RESET}; { const m = window.__mu3d; m.A.setFocus('psii'); m.A.setLayout('pulled'); m.home('home'); }`,
  'exploded': `${RESET}; { const m = window.__mu3d; m.A.setFocus('psii'); m.A.setExplodeOn(true); m.home('home'); }`,
  'exploded-again': `${RESET}; { const m = window.__mu3d; m.A.setFocus('psii'); m.A.setExplodeOn(true); m.home('home'); }`,
  'exploded-moved': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setExplodeOn(true); const s = m.sub('psii', 'B'); A.select(s); A.moveSub(s, new m.A.cxs[0].group.position.constructor(-3, 2.5, 3)); A.rotateSub(s, new s.user.constructor(0, 1, 0), 0.9); m.home('home'); }`,
  'exploded-returned': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setExplodeOn(true); const s = m.sub('psii', 'B'); A.select(s); A.moveSub(s, new s.user.constructor(-3, 2.5, 3)); A.rotateSub(s, new s.user.constructor(0, 1, 0), 0.9); A.returnToSetup(); A.select(null); m.home('home'); }`,
  'section-mid': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setReal(A.allSubs(), 1); m.S.section.on = true; m.S.section.axis = 'z'; m.S.section.pos = 0.5; A.updateSection(); A.notes(); m.home('home'); }`,
  'section-diagram': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('cytb6f'); m.S.section.on = true; m.S.section.axis = 'z'; m.S.section.pos = 0.5; A.updateSection(); A.notes(); m.home('oblique'); }`,
  'mixed': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setReal(A.byId.psii.subs, 0); for (const s of A.byId.psii.subs) if (['D1','D2','CP47','CP43'].includes(s.meta.group)) A.setReal([s], 1); for (const c of A.cxs) c.memReal.value = 0; m.home('home'); }`,
  'mixed-half': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setReal(A.allSubs(), 0.5); m.home('home'); }`,
  'mixed-membrane': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 0); A.byId['atp-synthase'].memReal.value = 1; A.refreshVisibility(); m.home('home'); }`,
  'close-atp': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 0); m.camera([13, 4, 14], [1.5, -1, 0]); }`,
  'close-head': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 0); m.camera([9, -8, 13], [0, -13, 0]); }`,
  'fold-close-psii': `${RESET}; { const m = window.__mu3d; const A = m.A; m.S.diagram = 'fold'; A.setFocus('psii'); A.setReal(A.allSubs(), 0); m.camera([5, 7, 12], [0.2, 1.2, 0.5]); }`,
  'fold-close-atp': `${RESET}; { const m = window.__mu3d; const A = m.A; m.S.diagram = 'fold'; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 0); m.camera([13, 4, 14], [1.5, -1, 0]); }`,
  'whole-atp': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 0); m.home('home'); }`,
  'side-atp': `${RESET}; ${SIDE('atp-synthase')}`,
  'side-b6f': `${RESET}; ${SIDE('cytb6f')}`,
  'side-psii': `${RESET}; ${SIDE('psii')}`,
  'close-atp-real': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('atp-synthase'); A.setReal(A.allSubs(), 1); m.camera([11, 5, 12], [1.5, -1, 0]); }`,
  'close-psii': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setReal(A.allSubs(), 0); A.byId.psii; m.camera([5, 7, 12], [0.2, 1.2, 0.5]); }`,
  'close-psii-real': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('psii'); A.setReal(A.allSubs(), 1); m.camera([5, 7, 12], [0.2, 1.2, 0.5]); }`,
  'path-b6f': `${RESET}; { const m = window.__mu3d; const A = m.A; A.setFocus('cytb6f'); m.S.show.path = true; m.home('oblique'); }`,
  'dark-diagram': `${RESET}; { const m = window.__mu3d; m.setTheme('night'); m.home('home'); }`,
  'dark-real': `${RESET}; { const m = window.__mu3d; m.setTheme('night'); m.A.setReal(m.A.allSubs(), 1); m.A.setFocus('psi'); }`,
};

let browser; const report = {};
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: GPU ? [] : ['--disable-gpu'] });
  for (const size of SIZES) {
    const [w, h] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    await page.goto(`http://127.0.0.1:8372/${PAGE}?dpr=${opt("dpr", 1)}${AA ? '' : '&aa=0'}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 }).catch(() => errs.push('not ready'));
    const info = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return { renderer: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a' }; });
    console.log(size, 'GL', info.renderer);
    let first = null; let equal = null;
    for (const [name, code] of Object.entries(JOBS)) {
      if (ONLY.length && !ONLY.includes(name)) continue;
      const t0 = Date.now();
      await page.evaluate(code); await page.evaluate(() => window.__mu3d.flush()); await page.waitForTimeout(250);
      const file = join(OUT, `${size}-${name}.png`); const buf = await page.screenshot({ path: file });
      const vb = await page.locator('#view').screenshot(); if (name === 'exploded') first = vb; if (name === 'exploded-again') console.log(size, 'exploded vs a second plain exploded (render noise baseline) identical =', Buffer.compare(first, vb) === 0); if (name === 'exploded')  first = vb; if (name === 'exploded-returned' && first) { equal = Buffer.compare(first, vb) === 0; if (!equal) { await writeFile(join(OUT, '_view-a.png'), first); await writeFile(join(OUT, '_view-b.png'), vb); } }
      console.log(`${size} ${name} ${Date.now() - t0} ms`);
    }
    if (equal !== null) console.log(size, 'exploded vs after Return to setup: identical PNG bytes of the 3D view =', equal);
    if (size === SIZES[0] && !ONLY.length) {
      // interaction test with the real mouse: select and drag a part in the exploded PSII
      await page.evaluate(`${RESET}; { const m = window.__mu3d; m.A.setFocus('psii'); m.A.setExplodeOn(true); m.home('home'); }`); await page.evaluate(() => window.__mu3d.flush());
      const pt = await page.evaluate(() => { const m = window.__mu3d; const s = m.sub('psii', 'B'); const THREE_V = s.user.constructor; const c = s.centroid.clone().add(s.base).add(m.A.byId.psii.group.position); m.A.camRight(); const r = document.getElementById('gl').getBoundingClientRect(); const cam = m.A; void cam; return { c: [c.x, c.y, c.z], r: [r.left, r.top, r.width, r.height], V: !!THREE_V }; });
      const proj = await page.evaluate((c) => { const m = window.__mu3d; const A = m.A; const v = new (A.S.sel?.user.constructor ?? A.cxs[0].group.position.constructor)(c[0], c[1], c[2]); return A.project ? A.project(v) : null; }, pt.c);
      report.drag = proj ? 'project available' : 'drag test: using programmatic projection';
      const xy = await page.evaluate((c) => { const m = window.__mu3d; const V = m.A.cxs[0].group.position.constructor; const v = new V(c[0], c[1], c[2]); const cam = m.cam; void cam; return m.projectXY(v); }, pt.c);
      if (xy) {
        await page.mouse.move(xy[0], xy[1]); await page.mouse.down(); await page.mouse.move(xy[0] - 60, xy[1] - 40, { steps: 6 }); await page.mouse.up();
        const moved = await page.evaluate(() => { const s = window.__mu3d.sub('psii', 'B'); return { user: s.user.toArray().map((v) => +v.toFixed(2)), selected: window.__mu3d.S.sel === s }; });
        console.log('mouse drag on CP47:', JSON.stringify(moved));
        await page.keyboard.press('Alt+ArrowRight'); await page.keyboard.press('Alt+Shift+ArrowUp');
        const kb = await page.evaluate(() => { const s = window.__mu3d.sub('psii', 'B'); return { user: s.user.toArray().map((v) => +v.toFixed(2)), quatW: +s.quat.w.toFixed(3) }; });
        console.log('after Alt+Right and Alt+Shift+Up:', JSON.stringify(kb));
        const c0 = await page.evaluate(() => window.__mu3d.A.camRight().toArray().map((v) => +v.toFixed(3)));
        await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
        const c1 = await page.evaluate(() => window.__mu3d.A.camRight().toArray().map((v) => +v.toFixed(3)));
        console.log('camera right vector before/after two ArrowLeft:', JSON.stringify(c0), JSON.stringify(c1));
        await page.evaluate(() => window.__mu3d.instant(false));
        await page.getByRole('button', { name: 'Return to setup' }).click(); await page.waitForTimeout(1500);
        const back = await page.evaluate(() => { const s = window.__mu3d.sub('psii', 'B'); return { user: s.user.toArray(), quat: s.quat.toArray() }; });
        console.log('after clicking Return to setup:', JSON.stringify(back));
      }
    }
    if (size === SIZES[0] && (!ONLY.length || ONLY.includes('bench'))) {
      for (const [label, code] of [['all four, diagram', `${RESET}; window.__mu3d.home('home');`], ['all four, real', `${RESET}; { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.home('home'); }`], ['close-up ATP synthase, real', `${RESET}; { const m = window.__mu3d; m.A.setFocus('atp-synthase'); m.A.setReal(m.A.allSubs(), 1); m.camera([11, 5, 12], [1.5, -1, 0]); }`], ['close-up PSII, real, section on', `${RESET}; { const m = window.__mu3d; m.A.setFocus('psii'); m.A.setReal(m.A.allSubs(), 1); m.S.section.on = true; m.S.section.axis = 'z'; m.S.section.pos = 0.5; m.A.updateSection(); m.camera([4, 5, 9], [0.2, 1.2, 0.5]); }`], ['all four, real, section on', `${RESET}; { const m = window.__mu3d; m.A.setReal(m.A.allSubs(), 1); m.S.section.on = true; m.S.section.pos = 0.5; m.home('home'); }`]]) {
        await page.evaluate(code); await page.evaluate(() => window.__mu3d.flush());
        const b = await page.evaluate((n) => window.__mu3d.bench(n, 3), BENCH); console.log('BENCH', label, JSON.stringify(b));
      }
    }
    console.log(size, errs.length ? `ERR ${errs.slice(0, 4).join(' | ')}` : 'no console errors');
    await page.close();
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  await rmdir(LOCK).catch(() => {});
  server.close(); clearTimeout(kill);
  await writeFile(join(OUT, 'last-run.json'), JSON.stringify({ gpu: GPU, aa: AA, report }, null, 1)).catch(() => {});
}
