// Visual + overflow check across common widths. Saves screenshots to test-output/vis/.
import { preview } from 'vite';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
fs.mkdirSync('test-output/vis', { recursive: true });
const server = await preview({ preview: { port: 4181, strictPort: true } });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const widths = [[360, 740, true], [375, 667, true], [412, 915, true], [1024, 768, false], [1440, 900, false]];
const routes = ['/', '/projects', '/about', '/contact', '/resume'];
const out = [];
for (const [w, h, mob] of widths) {
  for (const r of routes) {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.evaluateOnNewDocument(() => localStorage.setItem('intro-seen-v1', '1'));
    await p.goto('http://localhost:4181' + r, { waitUntil: 'networkidle2', timeout: 40000 });
    await sleep(1500);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } scrollTo(0, 0); });
    await sleep(600);
    const info = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.right > vw + 1 && getComputedStyle(el).position !== 'fixed' && r.width > 0; }).slice(0, 5).map((el) => `${el.tagName}.${String(el.className).slice(0, 50)} r=${Math.round(el.getBoundingClientRect().right)}`);
      const btns = [...document.querySelectorAll('header button')].map((x) => { const r = x.getBoundingClientRect(); return r.width > 0 ? Math.round(r.width) + 'x' + Math.round(r.height) : null; }).filter(Boolean);
      return { scrollOverflow: document.documentElement.scrollWidth - vw, wide, btns };
    });
    out.push({ w, r, errs, ...info });
    if (r === '/' || r === '/projects') await p.screenshot({ path: `test-output/vis/${w}${r.replace(/\//g, '_')}.png`, fullPage: false });
    if (r === '/projects' && (w === 1440 || w === 375)) {
      await p.evaluate(() => scrollTo(0, innerHeight * 1.4));
      await sleep(900);
      await p.screenshot({ path: `test-output/vis/${w}_projects_scrolled.png` });
    }
    if (r === '/' && (w === 1440 || w === 375)) {
      const top = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find((x) => x.textContent.includes('Products')); return h ? h.getBoundingClientRect().top + scrollY : 0; });
      await p.evaluate((t) => scrollTo(0, t + innerHeight * 1.2), top);
      await sleep(900);
      await p.screenshot({ path: `test-output/vis/${w}_home_stack.png` });
    }
    await p.close();
  }
}
await b.close();
await server.close();
console.log(JSON.stringify(out.filter((o) => o.errs.length || o.scrollOverflow > 0 || o.wide.length), null, 1));
console.log('header buttons @360:', out.find((o) => o.w === 360).btns, '@1440:', out.find((o) => o.w === 1440).btns);
