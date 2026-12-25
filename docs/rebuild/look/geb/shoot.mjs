// Photographs the GEB look probe: every plate at one size and language, through the shared harness (one headless
// Edge behind the lock, under a time limit). Each shot is checked: no console error, no text under 12 px, no two
// texts overlapping, nothing outside the viewport's width.
//   node docs/rebuild/look/geb/shoot.mjs --size 1440|390 --lang en|ru --lock rb/edge.lock --timeout 240
import { runTool, SIZES } from '../../../../tools/room-harness.mjs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const PLATES = ['map', 'miu', 'godel', 'crab', 'figure', 'tribar'];
const opts = { out: join(HERE, 'shots'), lock: null, timeout: 240, headed: false, size: '1440', lang: 'en', theme: 'light' };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) if (['--size', '--lang', '--lock', '--timeout'].includes(argv[i])) opts[argv[i].slice(2)] = argv[i += 1];
opts.timeout = Number(opts.timeout);
const report = { failures: [], shots: [] };

await runTool('geb-look', opts, report, async (browser, base) => {
  const size = SIZES[opts.size];
  for (const plate of PLATES) {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, hasTouch: size.touch });
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(`${base}/docs/rebuild/look/geb/index.html?plate=${plate}&lang=${opts.lang}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 }).catch(() => errs.push('not ready'));
    await page.evaluate(() => document.fonts.ready);
    const faults = await page.evaluate(() => {
      const out = [];
      const texts = [...document.querySelectorAll('#plate text, .geb-card li, .geb-card h1, .geb-card p, .geb-plates a')].filter((t) => t.textContent.trim());
      const boxes = texts.map((t) => ({ t, r: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 30) }));
      for (const b of boxes) {
        const px = parseFloat(getComputedStyle(b.t).fontSize) * (b.t.closest('svg') ? b.t.closest('svg').getScreenCTM().a : 1);
        if (px < 11.5) out.push(`small ${px.toFixed(1)}px: ${b.s}`);
        if (b.r.left < -1 || b.r.right > innerWidth + 1) out.push(`off: ${b.s}`);
      }
      const svgBoxes = boxes.filter((b) => b.t.closest('svg'));
      for (let i = 0; i < svgBoxes.length; i += 1) for (let j = i + 1; j < svgBoxes.length; j += 1) {
        const a = svgBoxes[i].r, c = svgBoxes[j].r;
        const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
        if (ox > 2 && oy > 2) out.push(`overlap: ${svgBoxes[i].s} × ${svgBoxes[j].s}`);
      }
      return out;
    });
    const file = join(opts.out, `${plate}-${opts.size}-${opts.lang}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const shot = { plate, file: `${plate}-${opts.size}-${opts.lang}.png`, errors: errs, faults };
    report.shots.push(shot);
    for (const f of [...errs, ...faults]) report.failures.push(`${plate}: ${f}`);
    process.stdout.write(`${plate} ${errs.length || faults.length ? `FAULTS ${[...errs, ...faults].slice(0, 4).join(' ; ')}` : 'ok'}\n`);
    await page.close();
  }
});
process.stdout.write(`${report.failures.length} failure(s)\n`);
process.exitCode = report.failures.length ? 1 : 0;
