// Smoke test: serves the production build, visits every route on desktop + mobile, records console errors,
// horizontal overflow and broken images, exercises the project filter / detail / contact validation, and saves screenshots.
import { preview } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'test-output');
fs.mkdirSync(OUT, { recursive: true });
const server = await preview({ root: ROOT, preview: { port: 4179, strictPort: true } });
const base = 'http://localhost:4179';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const routes = ['/', '/about', '/projects', '/projects/gvmc-transparency-dashboard', '/projects/ecotriage', '/skills', '/experience', '/achievements', '/resume', '/contact', '/admin', '/nope'];
const results = [];

for (const [label, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  for (const r of routes) {
    const page = await browser.newPage();
    await page.setViewport(vp);
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_INTERNET|ERR_NAME|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem('intro-seen-v1', '1'); } catch {} });
    await page.goto(base + r, { waitUntil: 'networkidle2', timeout: 40000 });
    await sleep(1800);
    // scroll through to trigger reveals
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await sleep(800);
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      brokenImgs: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
      footer: !!document.querySelector('footer'),
      h1: document.querySelector('h1')?.textContent?.slice(0, 60),
      title: document.title,
    }));
    results.push({ vp: label, route: r, errors, ...info });
    await page.screenshot({ path: path.join(OUT, `${label}${r.replace(/\//g, '_') || '_home'}.png`), fullPage: r !== '/' });
    await page.close();
  }
}

// interaction tests (desktop)
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.evaluateOnNewDocument(() => localStorage.setItem('intro-seen-v1', '1'));
await page.goto(base + '/projects', { waitUntil: 'networkidle2' });
await sleep(1500);
const count = () => page.$$eval('article', (a) => a.length);
const interactions = { all: await count() };
for (const f of ['Education', 'Government / Civic Tech', 'Social Impact', 'E-Commerce', 'Travel / Heritage']) {
  await page.evaluate((f) => [...document.querySelectorAll('button[aria-pressed]')].find((b) => b.textContent.startsWith(f))?.click(), f);
  await sleep(1200);
  interactions[f] = await count();
}
await page.evaluate(() => [...document.querySelectorAll('button[aria-pressed]')][0].click());
await sleep(1200);
interactions.liveLinks = await page.$$eval('a[target=_blank][href^=http]', (a) => a.filter((x) => x.textContent.includes('Live Demo')).map((x) => x.href));
interactions.pendingLabels = await page.$$eval('article span', (s) => s.filter((x) => x.textContent.includes('Live link pending')).length);
await page.click('article a[aria-label*="case study"]');
await sleep(1200);
interactions.detailUrl = page.url();
// contact validation + honest unconfigured state
await page.goto(base + '/contact', { waitUntil: 'networkidle2' });
await page.click('button[type=submit]');
await sleep(400);
interactions.contactErrors = await page.$$eval('[role=alert]', (e) => e.map((x) => x.textContent));
await page.type('#name', 'Test User'); await page.type('#email', 'test@example.com'); await page.type('#subject', 'Hello there'); await page.type('#message', 'This is a test message for the form.');
await sleep(3200);
await page.click('button[type=submit]');
await sleep(600);
interactions.contactUnconfigured = await page.$$eval('[role=alert]', (e) => e.map((x) => x.textContent));
// hidden admin shortcut
await page.goto(base + '/', { waitUntil: 'networkidle2' });
await page.keyboard.down('Control'); await page.keyboard.down('Shift'); await page.keyboard.press('K'); await page.keyboard.up('Shift'); await page.keyboard.up('Control');
await sleep(1200);
interactions.shortcutGoesTo = page.url();
interactions.adminText = await page.evaluate(() => document.body.innerText.slice(0, 120));
// reduced motion: no intro
const rm = await browser.newPage();
await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await rm.goto(base + '/', { waitUntil: 'networkidle2' });
await sleep(800);
interactions.reducedMotionIntroShown = await rm.evaluate(() => !!document.querySelector('[aria-label="Introduction"]'));
// intro for first-time visitors
const fresh = await browser.newPage();
await fresh.setViewport({ width: 1440, height: 900 });
await fresh.goto(base + '/', { waitUntil: 'domcontentloaded' });
await sleep(2500);
interactions.introShown = await fresh.evaluate(() => !!document.querySelector('[aria-label="Introduction"]'));
await fresh.screenshot({ path: path.join(OUT, 'intro.png') });
await fresh.click('button.rounded-full.border');
await sleep(1500);
interactions.introSkipped = await fresh.evaluate(() => !document.querySelector('[aria-label="Introduction"]'));

await browser.close();
await server.close();
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ results, interactions }, null, 1));
console.log(JSON.stringify({ interactions, issues: results.filter((r) => r.errors.length || r.overflow > 0 || r.brokenImgs.length || (!r.footer && !['/admin'].includes(r.route))) }, null, 1));
