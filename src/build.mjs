// Генератор статичного сайту «Горгани» → docs/
// Запуск: node src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, setDepth, fmt } from './lib.mjs';
import { page } from './layout.mjs';
import { productPage } from './pages/product.mjs';
import { home, catalogAll, catalogCategory, about, contacts, design, hub, designers, dealers, blogIndex, blogPost, notFound, POST } from './pages/site.mjs';
import { shopIndex, shopCategory, shopProduct } from './pages/shop.mjs';

const OUT = path.join(ROOT, 'docs');
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const products = readJSON('src/data/products.json');
const shop = readJSON('src/data/shop.json');

// ---------- категорії для меню ----------
const minP = (f) => Math.min(...products.filter(f).map((p) => p.priceFrom));
const cnt = (f) => products.filter(f).length;
const models = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'модель' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'моделі' : 'моделей'}`;
const isSofa = (p) => p.cat === 'sofa', isBed = (p) => p.cat === 'bed', isArm = (p) => p.cat === 'armchair', isChair = (p) => p.cat === 'chair';
const cats = [
  { key: 'sofa', href: '/sofas-catalog', title: 'Дивани', img: 'home-sofas', count: cnt(isSofa), meta: `${models(cnt(isSofa))} · від ${fmt(minP(isSofa))} грн` },
  { key: 'bed', href: '/bed-catalog', title: 'Ліжка', img: 'cat-beds', count: cnt(isBed), meta: `${models(cnt(isBed))} · від ${fmt(minP(isBed))} грн` },
  { key: 'armchair', href: '/krisla-catalog', title: 'Крісла та стільці', img: 'cat-armchairs', count: cnt(isArm) + cnt(isChair), meta: `${models(cnt(isArm) + cnt(isChair))} · від ${fmt(minP((p) => isArm(p) || isChair(p)))} грн`,
    metaA: `${models(cnt(isArm))} · від ${fmt(minP(isArm))} грн`, metaC: `${models(cnt(isChair))} · від ${fmt(minP(isChair))} грн/шт.` },
  { key: 'shop', href: '/shop/', title: 'Фурнітура', img: 'home-hardware', count: shop.length, meta: 'Опори, стрічки, ґудзики' },
];

// ---------- запис ----------
const written = [];
function write(file, data, { sitemap = true, priority = '0.7' } = {}) {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, data);
  if (sitemap) written.push({ file, priority });
}
function render(file, fn, opts) {
  const depth = file.split('/').length - 1;
  setDepth(depth);
  const p = fn();
  write(file, page(p), opts);
}

// очищаємо згенеровані html (asset-и залишаємо)
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) fs.rmSync(path.join(OUT, f));
for (const d of ['shop', 'blog']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });

const ctx = { products, shop, cats };
render('index.html', () => home(ctx), { priority: '1.0' });
render('catalog.html', () => catalogAll(ctx), { priority: '0.9' });
render('sofas-catalog.html', () => catalogCategory('sofas', ctx), { priority: '0.9' });
render('bed-catalog.html', () => catalogCategory('beds', ctx), { priority: '0.9' });
render('krisla-catalog.html', () => catalogCategory('chairs', ctx), { priority: '0.9' });
for (const p of products) render(`${p.slug}.html`, () => productPage(p, products, cats), { priority: '0.8' });
render('about-us.html', () => about(ctx));
render('contacts.html', () => contacts(ctx));
render('dizayn-inter-ieru.html', () => design(ctx), { priority: '0.8' });
render('spivpratsia-hub.html', () => hub(ctx));
render('dyzayneram.html', () => designers(ctx));
render('dyleram.html', () => dealers(ctx));
render('blog/index.html', () => blogIndex(ctx), { priority: '0.5' });
render(`blog/${POST.slug}.html`, () => blogPost(ctx), { priority: '0.6' });
render('shop/index.html', () => shopIndex(ctx), { priority: '0.6' });
render('shop/cat/meblevi-opori.html', () => shopCategory(ctx), { priority: '0.6' });
for (const s of shop) render(`shop/${s.slug}.html`, () => shopProduct(s, shop, cats), { priority: '0.5' });
// 404 віддається з будь-якої глибини, тому корінь задаємо явно
setDepth(0);
{
  const p = notFound(ctx);
  const base = process.env.BASE_PATH || '/';
  write('404.html', page({ ...p, extraHead: `<base href="${base}">` }), { sitemap: false });
}

// ---------- sitemap / robots ----------
const today = new Date().toISOString().slice(0, 10);
const urlOf = (f) => '/' + f.replace(/index\.html$/, '').replace(/\.html$/, '');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((w) => `  <url><loc>${SITE.domain}${urlOf(w.file)}</loc><lastmod>${today}</lastmod><priority>${w.priority}</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// ---------- статика ----------
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/css/main.css'), minCss(fs.readFileSync(path.join(ROOT, 'src/assets/css/main.css'), 'utf8')));
fs.copyFileSync(path.join(ROOT, 'src/assets/js/main.js'), path.join(OUT, 'assets/js/main.js'));
for (const f of fs.existsSync(path.join(ROOT, 'src/static')) ? fs.readdirSync(path.join(ROOT, 'src/static')) : []) fs.copyFileSync(path.join(ROOT, 'src/static', f), path.join(OUT, 'assets', f));

console.log(`✓ ${written.length + 1} сторінок → docs/`);
