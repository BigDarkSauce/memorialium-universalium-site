// One headless Edge at a time (shared lock), hard 120 s limit, browser closed in finally.
//   EDGE_LOCK=<dir> node shoot.mjs "<query>|<out.png>|<WxH>" ...
import { chromium } from 'file:///C:/Users/anton/OneDrive/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9%20%D1%81%D1%82%D0%BE%D0%BB/Memorialium%20Universalium/node_modules/playwright-core/index.mjs';
import { createServer } from 'node:http';
import { readFile, mkdir, rmdir, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('./', import.meta.url));
const LOCK = process.env.EDGE_LOCK || resolve(ROOT, '..', 'edge.lock');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };
const PORT = 8371;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function takeLock() {
  for (let i = 0; i < 40; i++) {
    try { await mkdir(LOCK); return; } catch {
      try { const s = await stat(LOCK); if (Date.now() - s.mtimeMs > 600000) { await rmdir(LOCK); continue; } } catch { continue; }
      await sleep(10000);
    }
  }
  throw new Error('edge.lock busy');
}

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolve(join(ROOT, path === '/' ? 'index.html' : path));
  if (!file.startsWith(resolve(ROOT) + sep)) { res.writeHead(403); res.end(); return; }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((done) => server.listen(PORT, '127.0.0.1', done));
await takeLock();
const kill = setTimeout(() => { console.log('HARD TIMEOUT'); rmdir(LOCK).catch(() => {}).finally(() => process.exit(2)); }, 120000);
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-gpu'] });
  for (const job of process.argv.slice(2)) {
    const [query, out, size = '1280x800'] = job.split('|'); const [w, h] = size.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(`http://127.0.0.1:${PORT}/index.html?${query}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 }).catch(() => errs.push('not ready'));
    await page.waitForTimeout(300);
    // overlap check: any two visible text boxes that intersect by more than 2 px are reported
    const clash = await page.evaluate(() => {
      const ts = [...document.querySelectorAll('#stage text')].filter((t) => t.textContent.trim() && Number(getComputedStyle(t).opacity) > 0.3 && !(t.closest('[opacity]') && Number(t.closest('[opacity]').getAttribute('opacity')) < 0.3));
      const bs = ts.map((t) => ({ r: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 24) })); const out = [];
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i].r, b = bs[j].r; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 2 && oy > 2) out.push(`${bs[i].s} x ${bs[j].s}`); }
      const off = bs.filter((b) => b.r.left < 0 || b.r.top < 0 || b.r.right > innerWidth || b.r.bottom > innerHeight).map((b) => `OFF ${b.s}`);
      return [...out, ...off].slice(0, 8);
    });
    await page.screenshot({ path: join(ROOT, out) });
    console.log(out, errs.length ? `ERR ${errs.slice(0, 2).join(' | ').slice(0, 300)}` : 'ok', clash.length ? `CLASH ${clash.join(' ; ')}` : '');
    await page.close();
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  await rmdir(LOCK).catch(() => {});
  server.close(); clearTimeout(kill);
}
