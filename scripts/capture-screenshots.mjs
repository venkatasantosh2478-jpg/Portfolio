// Captures real screenshots of the deployed projects using the locally installed Chrome.
// Only public (no-login) pages are visited. Output: optimised WebP in public/projects/<slug>/.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/projects');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// name -> [path, scrollY]
const plan = {
  gvmc: { base: 'https://gvmc-transparency-dashboard-copy-e81acbd5.base44.app', shots: { home: ['/', 0], compare: ['/compare', 0], complaints: ['/complaints', 0] } },
  'local-domains': { base: 'https://local-domains-1.base44.app', shots: { signin: ['/', 0] } },
  'bharat-heritage': { base: 'https://vegan-map-my-voyage.base44.app', shots: { home: ['/', 0], heritage: ['/heritage', 0], events: ['/events', 0], stories: ['/stories', 0] } },
  'skills-map': { base: 'https://sophisticated-skill-map-path.base44.app', shots: { home: ['/', 0], features: ['/', 1.0] } },
  'nuro-ai': { base: 'https://nuroai.base44.app', shots: { signin: ['/', 0] } },
};
const mobile = { gvmc: '/', 'bharat-heritage': '/', 'skills-map': '/' };

// Hides the third-party "Edit with Base44" editor badge (not part of the app's own UI).
const hideBadge = () => {
  const hide = (el) => { let n = el; while (n && n !== document.body) { if (getComputedStyle(n).position === 'fixed') { n.style.setProperty('display', 'none', 'important'); return; } n = n.parentElement; } };
  document.querySelectorAll('a,div,span,button,p').forEach((el) => { if (el.children.length < 4 && /Edit with\s*Base\s*44/i.test(el.textContent || '')) hide(el); });
  document.querySelectorAll('iframe,[id*="base44" i],[class*="base44" i]').forEach((el) => { if (getComputedStyle(el).position === 'fixed') el.style.setProperty('display', 'none', 'important'); });
};

const save = async (buf, file, w) => {
  await sharp(buf).resize({ width: w }).webp({ quality: 82 }).toFile(file);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const report = {};
const only = process.argv.slice(2);
for (const [slug, cfg] of Object.entries(plan)) {
  if (only.length && !only.includes(slug)) continue;
  const dir = path.join(OUT, slug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  report[slug] = [];
  for (const [name, [p, sc]] of Object.entries(cfg.shots)) {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
      await page.goto(cfg.base + p, { waitUntil: 'networkidle2', timeout: 60000 });
      await sleep(3500);
      await page.evaluate(hideBadge);
      if (sc) { await page.evaluate((y) => window.scrollTo(0, innerHeight * y), sc); await sleep(1500); await page.evaluate(hideBadge); }
      const buf = await page.screenshot();
      await save(buf, path.join(dir, `${name}.webp`), 1800);
      report[slug].push({ name, url: cfg.base + p, final: page.url() });
    } catch (e) {
      report[slug].push({ name, error: e.message });
    }
    await page.close();
  }
  if (mobile[slug]) {
    const m = await browser.newPage();
    await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await m.goto(cfg.base + mobile[slug], { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(3500);
    await m.evaluate(hideBadge);
    await save(await m.screenshot(), path.join(dir, 'mobile.webp'), 780);
    report[slug].push({ name: 'mobile' });
    await m.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(ROOT, 'public/projects/capture-report.json'), JSON.stringify({ capturedAt: new Date().toISOString(), report }, null, 2));
console.log(JSON.stringify(report, null, 1));
