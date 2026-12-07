// Генерує favicon.svg і PNG-іконки зі знаку логотипу (потрібен Playwright)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const mark = fs.readFileSync(path.join(ROOT, 'docs/assets/logo-mark.svg'), 'utf8');
const inner = mark.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0d0d0d"/><g transform="translate(19.3 6) scale(0.92)">${inner}</g></svg>`;
fs.writeFileSync(path.join(ROOT, 'src/static/favicon.svg'), svg);
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}`);
  await page.screenshot({ path: path.join(ROOT, 'src/static', name), omitBackground: true });
}
await browser.close();
console.log('✓ favicons');
