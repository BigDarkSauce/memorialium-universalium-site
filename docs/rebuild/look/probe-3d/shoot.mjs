// One headless Edge at a time, under a lock shared with other workers, hard timeout 120 s.
//   node shoot.mjs shot "<query>" <out.png> ["<query>" <out.png> ...]
//   node shoot.mjs perf "<query>"
import { chromium } from 'file:///C:/Users/anton/OneDrive/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9%20%D1%81%D1%82%D0%BE%D0%BB/Memorialium%20Universalium/node_modules/playwright-core/index.mjs';
import { start } from './serve.mjs';
import { fileURLToPath } from 'node:url';
import { mkdirSync, rmdirSync, statSync, appendFileSync } from 'node:fs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const LOCK = fileURLToPath(new URL('../edge.lock', import.meta.url));
const [mode, ...rest] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function lock() {
  for (let i = 0; i < 60; i++) {
    try { mkdirSync(LOCK); return; } catch {
      try { if (Date.now() - statSync(LOCK).mtimeMs > 600000) { rmdirSync(LOCK); continue; } } catch { /* raced */ }
      await sleep(10000);
    }
  }
  throw new Error('lock not acquired');
}
let browser = null, server = null, locked = false, kill = null;
try {
  await lock(); locked = true;
  kill = setTimeout(async () => { console.log('TIMEOUT 120 s'); try { await browser?.close(); } catch { /* gone */ } try { rmdirSync(LOCK); } catch { /* gone */ } process.exit(2); }, 120000);
  server = await start(8361);
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] });
  const open = async (query) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(`http://127.0.0.1:8361/index.html?${query}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 40000 }).catch(() => errs.push('not ready'));
    await page.waitForTimeout(300);
    return { page, errs };
  };
  if (mode === 'shot') {
    for (let i = 0; i < rest.length; i += 2) {
      const { page, errs } = await open(rest[i]);
      const ids = await page.evaluate(() => window.__ids?.()).catch(() => null);
      const info = await page.evaluate(() => window.__info?.()).catch(() => null);
      await page.screenshot({ path: `${HERE}${rest[i + 1]}` });
      console.log(rest[i + 1], JSON.stringify(info), 'ids:', (ids ?? []).join(','), errs.length ? 'ERR ' + errs.slice(0, 3).join(' | ').slice(0, 500) : 'ok');
      await page.close();
    }
  } else if (mode === 'alive') {
    const { page, errs } = await open(rest[0]);
    for (let k = 0; k < 4; k++) { await page.waitForTimeout(1500); const r = await Promise.race([page.evaluate(() => ({ frames: window.__frames, last: window.__frameMs.slice(-6), t: performance.now() | 0 })), sleep(8000).then(() => 'evaluate did not answer in 8 s')]); console.log(JSON.stringify(r)); if (typeof r === 'string') break; }
    console.log(errs.join(' | ').slice(0, 300));
  } else if (mode === 'perf') {
    const { page, errs } = await open(rest[0]); await page.waitForTimeout(500);
    const r = await page.evaluate((n) => window.__perfSync(n), Number(process.env.N || 120)); r.query = rest[0];
    console.log(JSON.stringify(r)); appendFileSync(`${HERE}perf.jsonl`, JSON.stringify(r) + '\n');
    if (errs.length) console.log('ERR', errs.slice(0, 3).join(' | ').slice(0, 400));
    await page.close();
  }
} finally {
  if (kill) clearTimeout(kill);
  try { await browser?.close(); } catch { /* gone */ }
  try { server?.close(); } catch { /* gone */ }
  try { if (locked) rmdirSync(LOCK); } catch { /* gone */ }
}
