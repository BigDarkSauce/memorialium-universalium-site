// Screenshot + measure the prototypes with the repo's Edge launch settings (headless msedge, ANGLE D3D11).
//   node shoot.mjs shots [suffix]     -> shots/<subject>-<look><suffix>.png
//   node shoot.mjs perf               -> prints JSON lines
//   node shoot.mjs one "<query>" out.png
import { chromium } from 'file:///C:/Users/anton/OneDrive/%D0%A0%D0%B0%D0%B1%D0%BE%D1%87%D0%B8%D0%B9%20%D1%81%D1%82%D0%BE%D0%BB/Memorialium%20Universalium/node_modules/playwright-core/index.mjs';
import { start } from './serve.mjs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const [mode = 'shots', a1 = '', a2 = ''] = process.argv.slice(2);
const server = await start(8357);
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] });
async function open(query) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const errs = []; page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e))); page.on('crash', () => console.log('CRASH', query)); 
  await page.goto(`http://127.0.0.1:8357/index.html?${query}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { page, errs };
}
try {
  if (mode === 'shots') {
    for (const s of ['A', 'B']) for (const look of ['pbr', 'painted', 'plate']) {
      const { page, errs } = await open(`subject=${s}&look=${look}&t=2.4`);
      await page.screenshot({ path: `${HERE}shots/${s}-${look}${a1}.png` });
      console.log(s, look, errs.length ? errs.slice(0, 2).join(' | ').slice(0, 400) : 'ok'); await page.close();
    }
  } else if (mode === 'one') {
    const { page, errs } = await open(a1); await page.screenshot({ path: `${HERE}${a2}` }); console.log(errs.join(' | ') || 'ok'); await page.close();
  } else if (mode === 'perf') {
    const looks = a1 ? a1.split(',') : ['pbr', 'painted', 'plate'];
    for (const s of ['A', 'B']) for (const look of looks) for (const dpr of [1, 1.5]) for (const shadow of a2 === 'noshadow' ? [1, 0] : [1]) {
      const { page } = await open(`subject=${s}&look=${look}&dpr=${dpr}&shadow=${shadow}`);
      await page.waitForTimeout(800);
      const r = await page.evaluate(() => window.__perf(300));
      console.log(JSON.stringify(r)); await page.close();
    }
  }
} finally { await browser.close(); server.close(); }
