// OVERLAY CHECK: is the 3D textbook view the approved 2D drawing? For each complex, the 3D viewer renders its textbook bodies
// in an orthographic front view over the same nm window as the 2D drawing (diagram.js body only: no marks, labels, membrane),
// and the two pictures are compared pixel by pixel:
//   iou     area drawn in both / area drawn in either (what is drawn = differs from the paper by more than 40 in RGB)
//   colour  mean RGB distance (0..441) where both draw
// One Edge under the shared lock, hard timeout. Writes 3d-shots/overlay-<id>.png (2D | 3D | difference) and overlay.json.
//   EDGE_LOCK=<dir> node 3d/overlay.mjs [--gpu]
import { chromium } from 'file:///C:/Users/anton/OneDrive/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9%20%D1%81%D1%82%D0%BE%D0%BB/Memorialium%20Universalium/node_modules/playwright-core/index.mjs';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rmdir } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { diagram, U } from '../diagram.js';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const REPO = resolve(HERE, '../../../../../');
const OUT = resolve(HERE, '../3d-shots');
const LOCK = process.env.EDGE_LOCK || resolve(REPO, '.edge.lock');
const GPU = process.argv.includes('--gpu');
const IDS = ['psii', 'cytb6f', 'psi', 'atp-synthase'];
const PAPER = '#f1e7d3';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.bin': 'application/octet-stream' };
const measured = JSON.parse(await readFile(resolve(HERE, '../measured.json'), 'utf8'));
const data = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, JSON.parse(await readFile(resolve(HERE, `data/${id}.json`), 'utf8'))])));

/** The nm window the drawing occupies: every recorded shape's extent, padded. */
function windowOf(id) {
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  const take = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const s of data[id].drawing.shapes) {
    if (s.k === 'rect') { take(s.x0, s.y0); take(s.x1, s.y1); }
    if (s.k === 'tube') for (const q of s.rows) { take(q.x0, q.y); take(q.x1, q.y); }
    if (s.k === 'disc') { take(-s.r, s.y0); take(s.r, s.y1); }
  }
  return [x0 - 0.6, x1 + 0.6, y0 - 0.6, y1 + 0.6];
}

const server = createServer(async (req, res) => {
  const file = resolve(join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(REPO + sep)) { res.writeHead(403); res.end(); return; }
  try { res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(await readFile(file)); } catch { res.writeHead(404); res.end(); }
});
await new Promise((done) => server.listen(8373, '127.0.0.1', done));
for (let i = 0; ; i += 1) { try { await mkdir(LOCK); break; } catch { if (i > 60) throw new Error('lock busy'); await new Promise((r) => setTimeout(r, 5000)); } }
const kill = setTimeout(() => { rmdir(LOCK).finally(() => process.exit(2)); }, 300000);
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: GPU ? ['--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = {};
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:8373/docs/rebuild/look/probe-real/3d.html');
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  const canvas = await page.$('canvas');
  const cb = await canvas.boundingBox();
  for (const id of IDS) {
    // widen the window to the canvas's aspect, so both pictures cover the same nm
    let [x0, x1, y0, y1] = windowOf(id); const aspect = cb.width / cb.height;
    if ((x1 - x0) / (y1 - y0) < aspect) { const w = (y1 - y0) * aspect; const c = (x0 + x1) / 2; x0 = c - w / 2; x1 = c + w / 2; } else { const hgt = (x1 - x0) / aspect; const c = (y0 + y1) / 2; y0 = c - hgt / 2; y1 = c + hgt / 2; }
    await page.evaluate(({ id, box }) => {
      const m = window.__mu3d; const { A, S } = m; m.instant(true);
      A.setFocus(id); A.select(null); S.diagram = 'textbook'; A.setReal(A.allSubs(), 0); for (const c of A.cxs) c.memReal.value = 0;
      if (S.explodeOn) A.setExplodeOn(false); if (S.layout !== 'exact') A.setLayout('exact'); A.returnToSetup();
      S.section.on = false; S.show.slab = false; S.show.marks = false; S.show.labels = false; S.show.scale = false; S.show.path = false;
      A.refreshVisibility(); A.updateSection(); m.overlay(id, box);
    }, { id, box: [x0, x1, y0, y1] });
    await page.waitForTimeout(1500);
    const shot3d = await canvas.screenshot();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 * U} ${-y1 * U} ${(x1 - x0) * U} ${(y1 - y0) * U}" width="${cb.width}" height="${cb.height}"><rect x="${x0 * U}" y="${-y1 * U}" width="${(x1 - x0) * U}" height="${(y1 - y0) * U}" fill="${PAPER}"/>${diagram(id, measured).body}</svg>`;
    const cmp = await browser.newPage({ viewport: { width: Math.ceil(cb.width) * 3, height: Math.ceil(cb.height) } });
    await cmp.setContent('<html><body style="margin:0"><canvas id="c"></canvas></body></html>');
    const result = await cmp.evaluate(async ({ svg, png, w, h }) => {
      const load = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
      const a = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`); const b = await load(`data:image/png;base64,${png}`);
      const c = document.getElementById('c'); c.width = w * 3; c.height = h; const g = c.getContext('2d');
      g.drawImage(a, 0, 0, w, h); g.drawImage(b, w, 0, w, h);
      const A = g.getImageData(0, 0, w, h).data; const B = g.getImageData(w, 0, w, h).data; const D = g.createImageData(w, h);
      const bgA = [A[0], A[1], A[2]]; const bgB = [B[0], B[1], B[2]];
      const dist = (d, i, bg) => Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
      let both = 0; let either = 0; let col = 0; let onlyA = 0; let onlyB = 0;
      for (let i = 0; i < A.length; i += 4) {
        const ia = dist(A, i, bgA) > 40; const ib = dist(B, i, bgB) > 40;
        if (ia || ib) either += 1; if (ia && ib) { both += 1; col += Math.hypot(A[i] - B[i], A[i + 1] - B[i + 1], A[i + 2] - B[i + 2]); }
        if (ia && !ib) onlyA += 1; if (ib && !ia) onlyB += 1;
        D.data[i] = ia && !ib ? 200 : ib && !ia ? 40 : 235; D.data[i + 1] = ia && ib ? 200 : 225; D.data[i + 2] = ib && !ia ? 200 : 215; D.data[i + 3] = 255;
      }
      g.putImageData(D, w * 2, 0);
      return { iou: both / Math.max(1, either), colour: col / Math.max(1, both), only2d: onlyA / Math.max(1, either), only3d: onlyB / Math.max(1, either) };
    }, { svg, png: shot3d.toString('base64'), w: Math.round(cb.width), h: Math.round(cb.height) });
    await cmp.screenshot({ path: join(OUT, `overlay-${id}.png`) });
    await cmp.close();
    report[id] = Object.fromEntries(Object.entries(result).map(([k, v]) => [k, Math.round(v * 1000) / 1000]));
    console.log(id, JSON.stringify(report[id]));
  }
  await page.evaluate(() => window.__mu3d.overlay(null, null));
} finally { await browser.close(); clearTimeout(kill); await rmdir(LOCK).catch(() => {}); server.close(); }
await writeFile(join(OUT, 'overlay.json'), JSON.stringify(report, null, 1));
