// Kontroll av sajten: node scripts/check.mjs
// Startar en lokal server, öppnar sidan i Chromium och kontrollerar
// konsolfel, lokala filer, interna ankare, bockar/medalj och mobilbredd.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const problems = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ytimg/.test(m.text())) problems.push('Konsolfel: ' + m.text()); });
page.on('pageerror', e => problems.push('JS-fel: ' + e.message));
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(500);

// Innehållet ska synas direkt
if (!(await page.locator('#ws1').isVisible())) problems.push('#ws1 syns inte');

// Lokala filer och ankare
const refs = await page.$$eval('[href],[src]', els => els.map(e => e.getAttribute('href') ?? e.getAttribute('src')));
for (const r of new Set(refs)) {
  if (/^(https?:|mailto:)/.test(r)) continue;
  if (r.startsWith('#')) {
    if (r.length > 1 && !(await page.$(r))) problems.push('Saknat ankare: ' + r);
    continue;
  }
  try { await access(join(root, r.split('?')[0])); } catch { problems.push('Saknad fil: ' + r); }
}

// Bockar och medalj
const boxes = page.locator('.task-done input');
const n = await boxes.count();
if (n !== 5) problems.push(`Väntade 5 bockar, hittade ${n}`);
for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true });
await page.waitForTimeout(800);
if (!(await page.locator('[data-medal-open]').isVisible())) problems.push('Medaljknappen syns inte vid 5/5');
if (!(await page.locator('#medal').evaluate(d => d.open))) problems.push('Grattisrutan öppnades inte');

// Mobil
const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(base, { waitUntil: 'domcontentloaded' });
await m.waitForTimeout(400);
const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
if (overflow > 0) problems.push(`Horisontell scroll på mobil: ${overflow}px`);

await browser.close();
server.close();
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('OK');
