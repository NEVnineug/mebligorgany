// Спільні хелпери, іконки та компоненти генератора сайту «Горгани»
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const IMAGES = readJSON('src/data/images.json');

export const SITE = {
  name: 'Горгани',
  legal: 'Меблі Горгани',
  domain: 'https://mebligorgany.com.ua',
  phone: '+380999580972',
  phoneView: '+38 099 958 09 72',
  email: 'gorgany.mebli@gmail.com',
  address: 'Івано-Франківська обл., м. Коломия, вул. Симоненка 2Б',
  city: 'Коломия',
  street: 'вул. Симоненка 2Б',
  hours: [['Пн–Пт', '09:00–19:00'], ['Сб', '10:00–16:00'], ['Нд', 'вихідний']],
  hoursShort: 'Пн–Пт 9:00–19:00, Сб 10:00–16:00',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Коломия, вул. Симоненка 2Б'),
  mapsEmbed: 'https://www.google.com/maps?q=' + encodeURIComponent('Коломия, вулиця Симоненка, 2Б') + '&z=16&output=embed',
  social: {
    instagram: 'https://www.instagram.com/mebli_gorgany/',
    telegram: 'https://t.me/mebligorganychannel',
    instock: 'https://t.me/gorgany_vsi_mebli',
    youtube: 'https://www.youtube.com/@%D0%9C%D0%B5%D0%B1%D0%BB%D1%96%D0%93%D0%BE%D1%80%D0%B3%D0%B0%D0%BD%D0%B8',
    tiktok: 'https://www.tiktok.com/@mebli.gorgany',
    facebook: 'https://www.facebook.com/profile.php?id=100081778621874',
    viber: 'viber://chat?number=%2B380999580972',
    whatsapp: 'https://api.whatsapp.com/send?phone=380999580972',
  },
  drive3d: 'https://drive.google.com/drive/folders/1zx5sc4KR0Vk58hrW6m7amz0lOw4Rhis_?usp=sharing',
  pdf: {
    sofas: { view: 'https://drive.google.com/file/d/14MQ81s3AU-jOH4BU-xi_r1ZG4U5KxD_E/view', dl: 'https://drive.google.com/uc?export=download&id=14MQ81s3AU-jOH4BU-xi_r1ZG4U5KxD_E' },
    beds: { view: 'https://drive.google.com/file/d/14SeABMuHmGX0TSZ8vbJEladzvsgyRb9X/view', dl: 'https://drive.google.com/uc?export=download&id=14SeABMuHmGX0TSZ8vbJEladzvsgyRb9X' },
    chairs: { view: 'https://drive.google.com/file/d/1tCw2WGCaso8f4oxEw96aCMNJW8BD1O-R/view', dl: 'https://drive.google.com/uc?export=download&id=1tCw2WGCaso8f4oxEw96aCMNJW8BD1O-R' },
  },
  formEndpoint: 'https://gorgany-form.pachkovskiydanyil.workers.dev',
  ga: 'G-JTFSBNZCQT',
  pixel: '1191774829019423',
};

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const uah = (n) => `${fmt(n)} грн`;
export const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
};

// ---------- посилання: відносні, щоб сайт працював з будь-якого кореня ----------
let DEPTH = 0;
export const setDepth = (d) => { DEPTH = d; };
export const P = () => (DEPTH ? '../'.repeat(DEPTH) : '');
export function link(to) {
  if (/^(https?:|tel:|mailto:|viber:|#)/.test(to)) return to;
  const [p, hash] = to.split('#');
  let clean = p.replace(/^\//, '');
  let out = P() + clean;
  if (out === '') out = './';
  if (clean === '' && DEPTH) out = P();
  return hash !== undefined ? `${out}#${hash}` : out;
}
export const asset = (p) => P() + 'assets/' + p;

// ---------- зображення ----------
export function img(id, { sizes = '(min-width: 1024px) 50vw, 100vw', cls = '', eager = false, alt, fit = '', attrs = '', defer = false } = {}) {
  const m = IMAGES[id];
  if (!m) { console.warn('⚠ немає фото', id); return ''; }
  const a = esc(String(alt ?? m.alt).replace(/\s+/g, ' ').trim());
  const src = asset(`img/${id}.webp`);
  const sm = asset(`img/${id}-sm.webp`);
  const smW = id.startsWith('shop-') && !id.startsWith('shop-review') && !['shop-hero', 'shop-own'].includes(id) ? 480 : 640;
  const set = m.w > smW ? `${sm} ${smW}w, ${src} ${m.w}w` : `${src} ${m.w}w`;
  if (defer) return `<img data-src="${src}" data-srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${a}"${cls ? ` class="${cls}"` : ''} decoding="async"${attrs ? ' ' + attrs : ''}>`;
  return `<img src="${src}" srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${a}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${fit ? ` style="object-position:${fit}"` : ''}${attrs ? ' ' + attrs : ''}>`;
}
export const imgUrl = (id, small = false) => asset(`img/${id}${small ? '-sm' : ''}.webp`);
export const absImg = (id) => `${SITE.domain}/assets/img/${id}.webp`;

// ---------- іконки ----------
const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  factory: '<path d="M3 21V10l6 3V9l6 3V5h6v16z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  swatch: '<rect x="3" y="3" width="8" height="18" rx="1"/><path d="M11 7.5 15.5 3l5 5-9.5 9.5M11 17h10v4H7"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6.3-6.3a4 4 0 0 1-5-5L13 5z"/><path d="M3 21l6-6"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M12 22V12M3 7l9 5 9-5"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  sofa: '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z"/><path d="M5 18v2M19 18v2"/>',
  bed: '<path d="M3 18V6M3 13h18v5M21 18v-6a3 3 0 0 0-3-3h-7v4"/><circle cx="7" cy="10.5" r="1.8"/>',
  armchair: '<path d="M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><path d="M4 11a2 2 0 0 1 2 2v2h12v-2a2 2 0 0 1 4 0v5H2v-5a2 2 0 0 1 2-2z"/><path d="M5 18v2M19 18v2"/>',
  chair: '<path d="M7 3h10v8H7zM6 11h12v3H6zM8 14l-1 7M16 14l1 7"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pencil: '<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 5"/>',
  store: '<path d="M4 9 5.5 4h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 2A3 3 0 0 1 12 14a3 3 0 0 1-2.7-1A3 3 0 0 1 4 11z"/><path d="M5 13v7h14v-7"/>',
  heart: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  feather: '<path d="M20 4c-8 0-14 6-14 14v2"/><path d="M6 14h7M9 10h8"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M15 11c3.3 0 6 1.3 6 3v4c0 1.7-2.7 3-6 3s-6-1.3-6-3"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
};
const B = {
  telegram: '<path fill="currentColor" stroke="none" d="M21.9 4.3 18.8 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.9 13 2.3 11.6c-1-.3-1-1 .2-1.5l18-6.9c.8-.3 1.6.2 1.4 1.1z"/>',
  viber: '<path fill="currentColor" stroke="none" d="M11.4 2c-2.3 0-6.6.3-8 2.5C2.3 6 2 8.2 2 11c0 2.7.1 6.6 3.4 7.9V22l2.6-2.7c.6.1 1.4.1 2.4.1h1.2c3.6 0 6.9-.3 8.5-2.2 1.3-1.5 1.6-3.6 1.6-6.3 0-2.6-.2-5-1.7-6.5C18 2.4 14 2 11.4 2zm.3 1.8c2.2 0 5.5.3 6.7 1.5 1.1 1.1 1.3 3 1.3 5.5 0 2.2-.2 4-1.1 5.1-1.1 1.3-3.9 1.5-7 1.5h-1.3c-.8 0-1.7 0-2.4-.2l-1.6 1.7v-2.3c-2.6-.8-2.7-4-2.7-5.6 0-2.5.2-4.4 1.1-5.5 1-1.5 4.7-1.7 7-1.7zM8.3 6.3c-.3 0-.6.1-.8.4-.5.5-1 1.1-.8 1.9.5 1.9 1.6 3.6 3 5 1.5 1.4 3.2 2.5 5.1 3 .7.2 1.4-.3 1.9-.8.4-.4.3-1-.1-1.3l-1.6-1.2c-.4-.3-1-.2-1.3.2l-.4.6c-.2.2-.5.3-.8.2a6.6 6.6 0 0 1-3.3-3.3c-.1-.3 0-.6.2-.8l.6-.4c.4-.3.5-.9.2-1.3L9.2 6.7c-.2-.3-.5-.4-.9-.4zm4 .2a.4.4 0 0 0 0 .8c2.1.2 3.6 1.7 3.8 3.8a.4.4 0 0 0 .8 0c-.2-2.5-2.1-4.4-4.6-4.6zm.2 1.6a.4.4 0 0 0-.1.8c1 .1 1.8.9 1.9 1.9a.4.4 0 0 0 .8-.1 3 3 0 0 0-2.6-2.6z"/>',
  whatsapp: '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 0 1 12 3.8zM8.6 7.3c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4l-.5-.3-1.8-.9c-.3-.1-.5-.1-.7.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.5-1.8-.1-.3 0-.4.1-.5l.4-.5.3-.5v-.5l-.8-2c-.2-.5-.4-.5-.6-.5z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  youtube: '<path fill="currentColor" stroke="none" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  tiktok: '<path fill="currentColor" stroke="none" d="M16.6 3h-3.1v12.4a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.6a5.9 5.9 0 1 0 5 5.8V9.2a7.6 7.6 0 0 0 4.4 1.4V7.5A4.5 4.5 0 0 1 16.6 3z"/>',
  facebook: '<path fill="currentColor" stroke="none" d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3A22 22 0 0 0 14.6 2C12.2 2 10.6 3.5 10.6 6.2v2.3H8v3.6h2.6V22H14v-9.9h2.7l.4-3.6z"/>',
  mono: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
};
export function icon(name, cls = 'ico') {
  const body = I[name] || B[name];
  if (!body) return '';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
export const arrow = () => icon('arrow', 'arrow');

export const MARK_SVG = fs.readFileSync(path.join(ROOT, 'docs/assets/logo-mark.svg'), 'utf8')
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" ');

// ---------- навігація ----------
export const NAV = [
  { label: 'Каталог', href: '/catalog', key: 'catalog', mega: true },
  { label: "Дизайн інтер'єру", href: '/dizayn-inter-ieru', key: 'design' },
  { label: 'Співпраця', href: '/spivpratsia-hub', key: 'partners', children: [
    { label: 'Дизайнерам інтер\'єру', sub: 'Знижка від 7%, зразки тканин', href: '/dyzayneram' },
    { label: 'Дилерам і салонам', sub: 'Оптовий прайс після заявки', href: '/dyleram' },
    { label: 'Усі умови співпраці', sub: 'Формати роботи з виробником', href: '/spivpratsia-hub' },
  ] },
  { label: 'Про нас', href: '/about-us', key: 'about' },
  { label: 'Блог', href: '/blog/', key: 'blog' },
  { label: 'Контакти', href: '/contacts', key: 'contacts' },
];

export function messengers({ light = false, compact = false } = {}) {
  const S = SITE.social;
  const items = [
    ['viber', 'Viber', S.viber, ''],
    ['telegram', 'Telegram', S.telegram, 'target="_blank" rel="noopener"'],
    ['whatsapp', 'WhatsApp', S.whatsapp, 'target="_blank" rel="noopener"'],
    ['instagram', 'Instagram', S.instagram, 'target="_blank" rel="noopener"'],
  ];
  return `<div class="msgs${light ? ' msgs--light' : ''}">${items.map(([i, l, h, a]) => `<a class="msg" href="${h}" ${a} data-contact="${i}">${icon(i)}${compact ? `<span class="sr-only">${l}</span>` : l}</a>`).join('')}</div>`;
}
