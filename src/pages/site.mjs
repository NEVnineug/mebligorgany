// Статичні сторінки сайту
import { SITE, esc, fmt, uah, plural, link, img, icon, arrow, imgUrl, absImg, MARK_SVG } from '../lib.mjs';
import { crumbs, crumbsLd, faqBlock, faqLd, leadSection, sectionHead } from '../layout.mjs';
import { pcard, scrollerSection, catalogGrid, customBand, stepsBlock, clientsGrid, reviewsGrid, catalogCards, prepayGrid, monoNote, orderTerms, deliveryHtml } from '../components.mjs';
import { BENEFITS, PATH_STEPS, HOME_FAQ, CLIENTS, TIMELINE, PARTNER_FACTS, DESIGNER_FAQ, DEALER_FAQ, PDF_CATALOGS, DESIGN } from '../content.mjs';

const ORG_LD = {
  '@context': 'https://schema.org', '@type': 'FurnitureStore', name: 'Меблі Горгани', alternateName: 'Gorgany',
  url: SITE.domain + '/', telephone: SITE.phone, email: SITE.email, image: absImg('home-hero'), logo: SITE.domain + '/assets/logo-dark.svg',
  foundingDate: '2003', priceRange: '₴₴',
  address: { '@type': 'PostalAddress', streetAddress: 'вул. Симоненка 2Б', addressLocality: 'Коломия', addressRegion: 'Івано-Франківська обл.', addressCountry: 'UA' },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '16:00' },
  ],
  sameAs: [SITE.social.instagram, SITE.social.telegram, SITE.social.youtube, SITE.social.tiktok, SITE.social.facebook],
};

const facts = (list, light = false) => `<div class="facts${light ? ' facts--light' : ''}">${list.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>`;
const TRUST = [['з 2003', 'власне виробництво'], ['50 000+', 'диванів виготовлено'], ['24 міс.', 'гарантія на меблі'], ['вся Україна', 'доставка']];

function phero({ crumbItems, eyebrow, title, lead, actions = '', media = '', after = '', light = false }) {
  return `<section class="phero${light ? ' phero--light' : ''}${media ? ' phero--media' : ''}">
  <div class="container phero__in${light ? '' : ' on-dark'}">
    ${crumbs(crumbItems)}
    <div class="phero__grid">
      <div>
        ${eyebrow ? `<span class="eyebrow mt-3">${esc(eyebrow)}</span>` : ''}
        <h1 class="h1 phero__title">${title}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ''}
        ${actions ? `<div class="phero__actions">${actions}</div>` : ''}
      </div>
      ${media ? `<div class="phero__img">${media}</div>` : ''}
    </div>
    ${after}
  </div></section>`;
}

const quizBtn = (label = 'Підібрати меблі за 1 хвилину', cls = 'btn btn--primary btn--lg') => `<button class="${cls}" type="button" data-quiz-open>${label}${arrow()}</button>`;

// =====================================================================
// ГОЛОВНА
// =====================================================================
export function home({ products, cats }) {
  const by = (s) => products.find((p) => p.slug === s);
  const top = products.filter((p) => p.top).concat(['kut-vinson', 'petros-bed', 'krislo-vinson', 'krislo-everest', 'stilets-luna'].map(by));
  const cat = Object.fromEntries(cats.map((c) => [c.key, c]));
  const vinson = by('sofa-vinson');

  const hero = `<section class="hero">
  <div class="hero__bg" aria-hidden="true"></div>
  <div class="hero__mark" aria-hidden="true">${MARK_SVG}</div>
  <div class="container hero__grid on-dark">
    <div>
      <span class="eyebrow"><span>Власне виробництво в Коломиї · <span class="nowrap">з 2003 року</span></span></span>
      <h1 class="h1 hero__title">Меблі від виробника, <em>зроблені під ваш простір</em></h1>
      <p class="lead hero__lead">Дивани, ліжка, крісла й корпусні меблі в потрібному розмірі та тканині, а також дизайн інтер'єру під ключ. Усе виготовляємо самі й доставляємо по всій Україні.</p>
      <div class="hero__actions">
        ${quizBtn()}
        <a class="btn btn--ghost btn--lg" href="${link('/catalog')}">Перейти до каталогу</a>
      </div>
      <div class="hero__trust">${TRUST.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    </div>
    <div class="hero__media">
      <div class="m1">${img('home-sofas', { sizes: '(min-width: 1024px) 30vw, 60vw', eager: true })}</div>
      <div class="m2">${img('cat-beds', { sizes: '(min-width: 1024px) 18vw, 38vw', eager: true })}</div>
      <div class="m3">${img('home-hero', { sizes: '(min-width: 1024px) 18vw, 38vw' })}</div>
      <a class="hero__tag" href="${link('/sofa-vinson')}"><div><small>Хіт продажів</small><b>${esc(vinson.name)} · від ${uah(vinson.priceFrom)}</b></div><span class="go">${icon('arrowUR')}</span></a>
    </div>
  </div>
</section>`;

  const tile = (c, cls, sizes, extra = '') => `<a class="tile ${cls} reveal" href="${link(c.href)}">${img(c.tileImg || c.img, { sizes })}<span class="tile__title">${esc(c.title)}</span><span class="tile__meta"><span>${esc(c.meta)}</span><span class="tile__go">${icon('arrowUR')}</span></span>${extra}</a>`;
  const bento = `<section class="section" id="kataloh">
  <div class="container">
    ${sectionHead({ eyebrow: 'Каталог', title: 'З чого почнемо <em>ваш затишок</em>?', right: `<a class="link" href="${link('/catalog')}">Усі ${products.length} моделей${icon('arrow')}</a>` })}
    <div class="bento">
      ${tile({ ...cat.sofa, tileImg: 'sofa-vinson-cover' }, 'b1', '(min-width: 1024px) 40vw, (min-width: 700px) 50vw, 100vw')}
      ${tile({ ...cat.bed, tileImg: 'home-beds' }, 'b2', '(min-width: 1024px) 58vw, (min-width: 700px) 50vw, 100vw')}
      ${tile({ ...cat.armchair, title: 'Крісла', meta: cat.armchair.metaA, href: '/krisla-catalog#krisla', tileImg: 'cat-armchairs' }, 'b3', '(min-width: 1024px) 33vw, 50vw')}
      ${tile({ ...cat.armchair, title: 'Стільці', meta: cat.armchair.metaC, href: '/krisla-catalog#stiltsi', tileImg: 'cat-chairs' }, 'b4', '(min-width: 1024px) 25vw, 50vw')}
      <a class="tile tile--wide b5 reveal" href="${link('/dizayn-inter-ieru')}">${img('design-hero', { sizes: '100vw', fit: 'center 60%' })}<span><span class="eyebrow" style="color:var(--sand)">Новий напрям</span><span class="tile__title" style="display:block;margin-top:.5rem">Дизайн інтер'єру під ключ</span><span class="tile__meta" style="justify-content:flex-start">Одна компанія відповідає за все: дизайн, виконання, меблі</span></span><span class="tile__go">${icon('arrowUR')}</span></a>
    </div>
  </div></section>`;

  const hits = scrollerSection({ id: 'hity', eyebrow: 'Найчастіше замовляють', title: 'Хіти, які <em>обирають</em> наші клієнти', lead: 'Кожну модель виготовимо у вашому розмірі та тканині. Ціну під свою комплектацію порахуєте на сторінці моделі.', items: top, more: ['/catalog', 'Увесь каталог'], cls: 'section--cream' });

  const why = `<section class="section" id="chomu-my">
  <div class="container">
    ${sectionHead({ eyebrow: 'Чому Горгани', title: 'Виробник, а не посередник: <em>відповідаємо за кожен шов</em>', lead: 'Понад 20 років виготовляємо м’які меблі в Коломиї. Ми пишаємося тим, що зробили понад 50 тисяч диванів, гарантуючи якість і довговічність кожного виробу.' })}
    <div class="features features--4 reveal-stagger">${BENEFITS.map((b, i) => `<div class="feature"><span class="feature__n">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div></div>`).join('')}</div>
  </div></section>`;

  const process = `<section class="section section--graphite" id="yak-pratsiuiemo">
  <div class="container">
    ${sectionHead({ eyebrow: 'Як ми працюємо', title: 'Від повідомлення <em>до меблів у вашому домі</em>', lead: 'Ви завжди знаєте, що відбувається із замовленням: перед відправкою надсилаємо фото й відео готового виробу.' })}
    ${stepsBlock(PATH_STEPS)}
    <div class="split mt-6" style="align-items:start">
      <div class="stack" style="--stack:.75rem"><h3 class="h3">Фіксований завдаток — решта після доставки</h3><p class="muted">Для запуску у виробництво вноситься завдаток на офіційні реквізити компанії. Другу частину вартості ви сплачуєте після отримання меблів.</p></div>
      <div>${prepayGrid().replace('class="prepay"', 'class="prepay" style="background:var(--line-dark);border-color:var(--line-dark)"').replace(/<div><b>/g, '<div style="background:var(--graphite-2);color:var(--muted-dark)"><b style="color:#fff">')}
        <p class="small muted mt-2">${icon('mono', 'ico')} </p></div>
    </div>
  </div></section>`.replace(`<p class="small muted mt-2">${icon('mono', 'ico')} </p>`, `<p class="small mt-2" style="display:flex;gap:.6rem;align-items:center;color:#cfc9c0">${icon('mono', 'ico')}<span>Безвідсоткова покупка частинами з monobank — напишіть менеджеру.</span></p>`);

  const horeca = `<section class="section section--dark" id="horeca">
  <div class="container">
    <div class="stat-row">
      <div class="stat reveal"><b class="num">50 000+</b><p>диванів виготовили за понад 20 років роботи — для квартир, будинків, готелів і ресторанів.</p></div>
      <div class="stat reveal"><b class="num">23 роки</b><p>власного виробництва. У 2024 році відкрили шоурум у Коломиї, де можна оцінити меблі наживо.</p></div>
    </div>
    <div class="section-head section-head--row mt-6"><div class="stack" style="--stack:1rem"><span class="eyebrow">HoReCa</span><h2 class="h2">Нам довіряють <em>готелі, ресторани й кафе</em></h2><p class="lead">Заклади, яким меблі потрібні щодня: красиві, зручні й такі, що служать довго.</p></div><a class="btn btn--ghost" href="${link('/spivpratsia-hub')}">Умови співпраці ${arrow()}</a></div>
    ${clientsGrid(CLIENTS)}
  </div></section>`;

  const reviews = `<section class="section" id="vidguky">
  <div class="container">
    ${sectionHead({ eyebrow: 'Відгуки', title: 'Що пишуть клієнти <em>після доставки</em>', right: `<a class="link" href="${SITE.social.instagram}" target="_blank" rel="noopener">Більше в Instagram${icon('arrowUR')}</a>` })}
    ${reviewsGrid(['review-1', 'review-2', 'review-3', 'review-4'])}
  </div></section>`;

  const more = `<section class="section section--cream" id="poslugy">
  <div class="container">
    ${sectionHead({ eyebrow: 'Більше, ніж каталог', title: 'Ще кілька способів <em>працювати з нами</em>' })}
    <div class="role-cards reveal-stagger">
      <a class="role role--dark" href="${link('/dizayn-inter-ieru')}"><span class="eyebrow">Дизайн інтер'єру</span><h3>Проєкт під ключ і меблі точно за проєктом</h3><ul><li>Візуалізація від 800 грн/м²</li><li>Комплектація — 3 000 грн</li><li>Одна команда від обміру до готових меблів</li></ul><span class="link" style="align-self:flex-start">Пакети й ціни${icon('arrow')}</span></a>
      <a class="role" href="${link('/spivpratsia-hub')}"><span class="eyebrow">Дизайнерам і дилерам</span><h3>Окремі умови для партнерів</h3><ul><li>Знижка дизайнерам від 7%</li><li>Оптовий прайс для салонів після заявки</li><li>Зразки тканин і відео додому</li></ul><span class="link" style="align-self:flex-start">Умови співпраці${icon('arrow')}</span></a>
      <a class="role" href="${SITE.social.instock}" target="_blank" rel="noopener"><span class="eyebrow">Меблі в наявності</span><h3>Складська програма за смачними цінами</h3><ul><li>Багато моделей диванів і ліжок завжди в наявності</li><li>Доставка з наявності — до 14 днів</li></ul><span class="link" style="align-self:flex-start">Дивитися в Telegram${icon('arrowUR')}</span></a>
      <a class="role" href="${link('/shop/')}"><span class="eyebrow">Фурнітура</span><h3>Опори, цвяхова стрічка та декор для меблів</h3><ul><li>Перевірено на власному виробництві</li><li>Для виробників, майстрів і приватних клієнтів</li></ul><span class="link" style="align-self:flex-start">До магазину фурнітури${icon('arrow')}</span></a>
    </div>
  </div></section>`;

  const lead = leadSection({ title: 'Розкажіть, що шукаєте — <em>підберемо й порахуємо</em>', lead: 'Залиште заявку: обговоримо ваші побажання, підберемо модель, розмір і тканину та зробимо перший крок до інтер’єру, який повністю відповідатиме вашим очікуванням.', source: 'home-form', fields: ['name', 'phone', 'comment'], button: 'Отримати консультацію' });

  const body = hero + bento + hits + why + customBand({ source: 'home-custom' }) + process + horeca + reviews + more + faqBlock(HOME_FAQ) + lead;
  return {
    title: 'Меблі від виробника Горгани — дивани, ліжка, крісла на замовлення',
    description: 'Горгани — український виробник меблів з 2003 року. Дивани, ліжка, крісла й стільці на замовлення: індивідуальні розміри, тканина на вибір, гарантія 24 місяці, доставка по Україні. Дизайн інтер’єру під ключ.',
    canonical: '/', active: '', body, cats, jsonld: [ORG_LD, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Меблі Горгани', url: SITE.domain + '/' }, faqLd(HOME_FAQ)],
  };
}

// =====================================================================
// КАТАЛОГИ
// =====================================================================
export function catalogAll({ products, cats }) {
  const ci = [['Головна', '/'], ['Каталог', '/catalog']];
  const order = ['sofa', 'bed', 'armchair', 'chair'];
  const list = [...products].sort((a, b) => (b.top - a.top) || order.indexOf(a.cat) - order.indexOf(b.cat));
  const body = phero({
    crumbItems: ci, eyebrow: 'Каталог меблів', title: 'Меблі, які виготовимо <em>саме для вас</em>',
    lead: `${products.length} моделей диванів, ліжок, крісел і стільців власного виробництва. Кожну виготовимо у вашому розмірі та тканині — ціну для своєї комплектації порахуєте на сторінці моделі.`,
    after: `<div class="chips mt-4" aria-label="Категорії">${cats.map((c) => `<a class="chip" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.25)" href="${link(c.href)}">${esc(c.title)} <sup>${c.count ?? ''}</sup></a>`).join('')}<a class="chip" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.25)" href="${SITE.social.instock}" target="_blank" rel="noopener">Меблі в наявності ↗</a></div>`,
  }) + `<section class="section section--tight"><div class="container">${catalogGrid(list, { chips: [['corner', 'Кутові дивани'], ['straight', 'Прямі дивани'], ['bed', 'Ліжка'], ['armchair', 'Крісла'], ['chair', 'Стільці']] })}</div></section>`
    + customBand({ source: 'catalog-custom' })
    + faqBlock(HOME_FAQ.slice(0, 5))
    + leadSection({ title: 'Не знаєте, що обрати? <em>Підкажемо</em>', lead: 'Менеджер допоможе з моделлю, розміром і тканиною та порахує вартість під ваш простір.', source: 'catalog-form', fields: ['name', 'phone', 'comment'], button: 'Отримати консультацію' });
  return {
    title: 'Каталог меблів від виробника — дивани, ліжка, крісла, стільці | Горгани',
    description: 'Усі моделі Горгани: кутові й прямі дивани, ліжка з підйомним механізмом, крісла та стільці. Індивідуальні розміри, тканина на вибір, ціни від виробника, доставка по Україні.',
    canonical: '/catalog', active: 'catalog', body, cats, jsonld: [crumbsLd(ci), itemList(list)],
  };
}

function itemList(list) {
  return { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.domain}/${p.slug}`, name: p.name })) };
}

export function catalogCategory(kind, { products, cats }) {
  const C = {
    sofas: {
      slug: '/sofas-catalog', crumb: 'Дивани', filter: (p) => p.cat === 'sofa', chips: [['corner', 'Кутові'], ['straight', 'Прямі']],
      eyebrow: 'Дивани на замовлення', title: 'Дивани, які <em>впишуться саме у ваш простір</em>',
      lead: 'Кутові, прямі та розкладні дивани різних розмірів, стилів і механізмів. Незалежно від потреб чи бюджету ви знайдете модель, яка ідеально підійде, а ми виготовимо її у вашому розмірі й тканині.',
      img: 'home-sofas', band: 'Не знайшли <em>той самий</em> диван?',
      meta: ['Дивани від виробника: кутові, прямі, розкладні — каталог і ціни | Горгани', 'Каталог диванів Горгани: кутові, прямі й розкладні дивани від виробника. Індивідуальні розміри, тканина на вибір, гарантія 24 місяці, доставка по Україні.'],
    },
    beds: {
      slug: '/bed-catalog', crumb: 'Ліжка', filter: (p) => p.cat === 'bed', chips: [],
      eyebrow: 'Ліжка на замовлення', title: 'Ліжка з нішею, <em>підйомним механізмом</em> і матрацом',
      lead: 'Ліжка різних розмірів, стилів і функціональних рішень: з підйомним механізмом, нішею для речей і матрацом на вибір. Виготовимо в потрібному розмірі й тканині.',
      img: 'cat-beds', band: 'Не знайшли <em>те саме</em> ліжко?',
      meta: ['Ліжка на замовлення від виробника: з підйомним механізмом і матрацом | Горгани', 'Каталог ліжок Горгани: з підйомним механізмом, нішею для речей і матрацом. Індивідуальні розміри, тканина на вибір, гарантія 24 місяці, доставка по Україні.'],
    },
    chairs: {
      slug: '/krisla-catalog', crumb: 'Крісла та стільці', filter: (p) => p.cat === 'armchair' || p.cat === 'chair', chips: [['armchair', 'Крісла'], ['chair', 'Стільці']],
      eyebrow: 'Крісла та стільці', title: 'Крісла й стільці <em>у тканині під ваш інтер’єр</em>',
      lead: 'Нерозкладні й розкладні крісла, реклайнер і стільці для кухні та їдальні. Тканину, колір і комплектацію обираєте ви, а ми виготовимо за 30 днів і доставимо по всій Україні.',
      img: 'armchairs-hero', band: 'Не знайшли <em>потрібну</em> модель?',
      meta: ['Крісла та стільці на замовлення від виробника | Горгани', 'Крісла (нерозкладні, розкладні, реклайнер) і стільці для кухні та їдальні від виробника Горгани. Тканина на вибір, виготовлення 30 днів, гарантія 24 місяці.'],
    },
  }[kind];
  const ci = [['Головна', '/'], ['Каталог', '/catalog'], [C.crumb, C.slug]];
  const list = products.filter(C.filter).sort((a, b) => b.top - a.top);
  const min = Math.min(...list.map((p) => p.priceFrom));
  let grid;
  if (kind === 'chairs') {
    const arm = list.filter((p) => p.cat === 'armchair'), ch = list.filter((p) => p.cat === 'chair');
    grid = `<section class="section section--tight" id="krisla"><div class="container">${sectionHead({ eyebrow: `${arm.length} моделей`, title: 'Крісла: нерозкладні, розкладні та реклайнер', tag: 'h2' })}${catalogGrid(arm, { id: 'grid-a' })}</div></section>
      <section class="section section--tight section--cream" id="stiltsi"><div class="container">${sectionHead({ eyebrow: `${ch.length} моделей`, title: 'Стільці для кухні та їдальні', lead: 'Чим більше стільців у замовленні, тим нижча ціна за кожен: окрема ціна від 4 і від 6 штук.' })}${catalogGrid(ch, { id: 'grid-c' })}</div></section>`;
  } else {
    grid = `<section class="section section--tight"><div class="container">${catalogGrid(list, { chips: C.chips })}</div></section>`;
  }
  const body = phero({
    crumbItems: ci, eyebrow: C.eyebrow, title: C.title, lead: C.lead,
    media: img(C.img, { sizes: '(min-width: 1024px) 42vw, 100vw', eager: true }),
    actions: `<a class="btn btn--primary btn--lg" href="#${kind === 'chairs' ? 'krisla' : 'grid'}">Дивитися ${list.length} ${plural(list.length, 'модель', 'моделі', 'моделей')}${arrow()}</a>${quizBtn('Допоможіть обрати', 'btn btn--ghost btn--lg')}`,
    after: facts([[`від ${fmt(min)} грн`, kind === 'chairs' ? 'ціна стільця від 6 шт.' : 'ціна моделі'], kind === 'chairs' ? ['30 днів', 'виготовлення'] : ['будь-який', 'розмір під ваш простір'], ['24 міс.', 'гарантія'], ['вся Україна', 'доставка']]),
  }) + grid + customBand({ title: C.band, source: `${kind}-custom` }) + faqBlock(HOME_FAQ.slice(0, 5)) +
    leadSection({ title: 'Допоможемо обрати й <em>порахуємо вартість</em>', lead: 'Менеджер підбере модель, розмір і тканину під ваш простір і бюджет.', source: `${kind}-form`, fields: ['name', 'phone', 'comment'], button: 'Отримати консультацію' });
  return { title: C.meta[0], description: C.meta[1], canonical: C.slug, active: 'catalog', body, cats, jsonld: [crumbsLd(ci), itemList(list), faqLd(HOME_FAQ.slice(0, 5))], ogImage: absImg(C.img) };
}

// =====================================================================
// ПРО НАС
// =====================================================================
export function about({ cats }) {
  const ci = [['Головна', '/'], ['Про нас', '/about-us']];
  const values = [
    ['factory', 'Власне виробництво', 'Контролюємо кожен етап створення, щоб забезпечити найкращу якість.'],
    ['sparkle', 'Унікальні моделі', 'Меблі, яких не знайти більше ніде, за власною технологією виготовлення.'],
    ['ruler', 'Індивідуальне виготовлення', 'Створюємо меблі, які ідеально відповідають вашим побажанням.'],
    ['truck', 'Адресна доставка', 'Доставимо ваше замовлення по всій Україні.'],
    ['shield', 'Гарантія 24 місяці', 'Ми впевнені в якості наших меблів — надаємо 2 роки гарантії.'],
    ['wrench', 'Післягарантійне обслуговування', 'Завжди поруч, навіть після завершення гарантійного терміну.'],
  ];
  const body = phero({
    crumbItems: ci, eyebrow: 'Про компанію', title: 'Горгани — <em>комфорт і спокій Карпат</em> у вашому домі',
    lead: 'Український виробник м’яких меблів з 2003 року. Виготовляємо дивани, ліжка й крісла в Коломиї, а з 2026 року запускаємо цех корпусних меблів.',
    media: img('production', { sizes: '(min-width: 1024px) 42vw, 100vw', eager: true }),
    actions: `<a class="btn btn--primary btn--lg" href="${link('/catalog')}">Перейти до каталогу${arrow()}</a><a class="btn btn--ghost btn--lg" href="${link('/contacts')}">Завітати в шоурум</a>`,
    after: facts(TRUST),
  }) + `<section class="section" id="istoriia">
  <div class="container split split--wide-right" style="align-items:start">
    <div class="stack" style="--stack:1.25rem;position:sticky;top:calc(var(--header-h) + 2rem)">
      <span class="eyebrow">Історія</span>
      <h2 class="h2">23 роки <em>власного виробництва</em></h2>
      <p class="lead">Ми пишаємося тим, що за понад 20 років існування виготовили понад 50 тисяч диванів, зберігаючи високу якість і комфорт у кожній деталі.</p>
      <a class="link" href="${link('/spivpratsia-hub')}">Співпраця з закладами та партнерами${icon('arrow')}</a>
    </div>
    <ol class="timeline timeline--light reveal-stagger">${TIMELINE.map(([y, t]) => `<li><b>${y}</b><p>${esc(t)}</p></li>`).join('')}</ol>
  </div></section>
  <section class="section section--cream" id="tsinnosti">
  <div class="container">
    ${sectionHead({ eyebrow: 'Що для нас важливо', title: 'Відповідаємо за меблі <em>до і після доставки</em>' })}
    <div class="cards cards--3 reveal-stagger">${values.map(([i, t, d]) => `<div class="card"><span class="card__ico">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  <section class="section section--graphite"><div class="container">
    ${sectionHead({ eyebrow: 'Як ми працюємо', title: 'Чотири кроки <em>до нових меблів</em>' })}
    ${stepsBlock(PATH_STEPS)}
  </div></section>
  <section class="section section--dark"><div class="container">
    ${sectionHead({ eyebrow: 'HoReCa', title: 'Наші меблі працюють <em>у готелях і ресторанах</em>' })}
    ${clientsGrid(CLIENTS)}
  </div></section>
  <section class="section"><div class="container">
    ${sectionHead({ eyebrow: 'Відгуки', title: 'Що пишуть <em>наші клієнти</em>', right: `<a class="link" href="${SITE.social.instagram}" target="_blank" rel="noopener">Більше в Instagram${icon('arrowUR')}</a>` })}
    ${reviewsGrid(['review-1', 'review-2', 'review-3', 'review-4'])}
  </div></section>` + leadSection({ title: 'Обговорімо ваші <em>майбутні меблі</em>', lead: 'Залиште номер — менеджер зв’яжеться, підбере модель, розмір і тканину.', source: 'about-form', fields: ['name', 'phone', 'comment'], button: 'Отримати консультацію' });
  return { title: 'Про Горгани — виробника меблів в Україні з 2003 року', description: 'Горгани — український виробник м’яких меблів з 2003 року: понад 50 тисяч виготовлених диванів, власна технологія, шоурум у Коломиї, гарантія 24 місяці, доставка по Україні.', canonical: '/about-us', active: 'about', body, cats, jsonld: [ORG_LD, crumbsLd(ci)], ogImage: absImg('production') };
}

// =====================================================================
// КОНТАКТИ
// =====================================================================
export function contacts({ cats }) {
  const ci = [['Головна', '/'], ['Контакти', '/contacts']];
  const body = phero({
    crumbItems: ci, eyebrow: 'Шоурум і виробництво', title: 'Приїжджайте подивитися <em>і посидіти</em>',
    lead: 'У шоурумі в Коломиї можна оцінити асортимент і якість з перших рук. Або напишіть нам у зручний месенджер — відповідаємо в робочий час.',
  }) + `<section class="section section--tight"><div class="container">
    <div class="map-card">
      <div class="map-card__info">
        <div><span class="eyebrow">Адреса</span><p class="h4 mt-1">${esc(SITE.address)}</p></div>
        <div><span class="eyebrow">Графік роботи</span><dl class="hours mt-1">${SITE.hours.map(([d, h]) => `<dt>${d}</dt><dd>${h}</dd>`).join('')}</dl></div>
        <div><span class="eyebrow">Зв'язок</span>
          <div class="stack mt-1" style="--stack:.5rem">
            <a class="h4" href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneView}</a>
            <a href="mailto:${SITE.email}" data-contact="email" style="text-decoration:underline">${SITE.email}</a>
          </div>
        </div>
        ${messengers({ light: true })}
        <div class="flex"><a class="btn btn--primary" href="${SITE.mapsUrl}" target="_blank" rel="noopener">${icon('pin')}Прокласти маршрут</a><a class="btn btn--ghost" href="tel:${SITE.phone}" data-contact="phone">${icon('phone')}Подзвонити</a></div>
      </div>
      <div class="map-card__map" data-map="${esc(SITE.mapsEmbed)}">
        <div class="map-pattern" aria-hidden="true"></div>
        <div class="ph">${icon('pin')}<b>Коломия, вул. Симоненка 2Б</b><button class="btn btn--light btn--sm" type="button" data-map-load>Показати карту</button><span class="xs" style="color:var(--muted-dark)">Карта завантажиться з Google Maps</span></div>
      </div>
    </div>
    ${monoNote()}
  </div></section>` + leadSection({ title: 'Напишіть нам — <em>відповімо швидко</em>', lead: 'Залиште ім’я, телефон і коментар: менеджер передзвонить у робочий час.', source: 'contacts-form', fields: ['name', 'phone', 'comment'], button: 'Надіслати' });
  return { title: 'Контакти Горгани: шоурум у Коломиї, тел. +38 099 958 09 72', description: 'Шоурум і виробництво меблів Горгани: Коломия, вул. Симоненка 2Б. Пн–Пт 9:00–19:00, Сб 10:00–16:00. Телефон +38 099 958 09 72, Viber, Telegram, WhatsApp, gorgany.mebli@gmail.com.', canonical: '/contacts', active: 'contacts', body, cats, jsonld: [ORG_LD, crumbsLd(ci)] };
}
import { messengers } from '../lib.mjs';

// =====================================================================
// ДИЗАЙН ІНТЕР'ЄРУ
// =====================================================================
export function design({ cats }) {
  const D = DESIGN;
  const ci = [['Головна', '/'], ["Дизайн інтер'єру", '/dizayn-inter-ieru']];
  const packs = `<section class="section section--cream" id="pakety"><div class="container">
    ${sectionHead({ eyebrow: '02 · Пакети та ціни', title: 'Оберіть, скільки <em>допомоги вам потрібно</em>', lead: 'Що входить, чого немає й для кого кожен пакет. Без «додаткових платежів» у кінці.' })}
    <div class="packages reveal-stagger">${D.packs.map((p) => `<article class="pack${p.hl ? ' pack--hl' : ''}">${p.hl ? '<span class="pack__flag">Рекомендуємо</span>' : ''}
      <span class="pack__code">${p.code}</span><h3>${esc(p.name)}</h3><p class="${p.hl ? '' : 'muted '}small">${esc(p.short)}</p>
      <div class="pack__price">${p.price}<small>${p.priceNote}</small></div>
      <ul>${p.inc.map((x) => `<li>${esc(x)}</li>`).join('')}${p.exc.map((x) => `<li class="no">${esc(x)}</li>`).join('')}</ul>
      <div class="pack__meta"><span><b>Для кого:</b> ${esc(p.who)}</span><span><b>Термін:</b> ${esc(p.term)}</span></div>
      <button class="btn ${p.hl ? 'btn--primary' : 'btn--dark'} btn--block" type="button" data-lead data-lead-source="design-pack" data-lead-title="Пакет «${esc(p.name)}»" data-lead-sub="Залиште номер — обговоримо задачу, підтвердимо вартість і домовимось про обмір." data-lead-summary="Пакет: ${esc(p.name)} ${esc(p.code)} · ${esc(p.price)}">Обрати пакет</button>
    </article>`).join('')}</div>
    <h3 class="h3 mt-6">Порівняння пакетів</h3>
    <p class="table-hint" aria-hidden="true">Гортайте таблицю вбік →</p><div class="table-wrap mt-2"><table class="ptable"><thead><tr>${D.compare.head.map((h, i) => `<th scope="col"${i === 3 ? ' class="hl"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${D.compare.rows.map((r) => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${i === 3 ? ' class="hl"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  </div></section>`;

  const calc = `<section class="section" id="vartist"><div class="container">
    ${sectionHead({ eyebrow: '03 · Орієнтовна вартість', title: 'Порахуйте проєктування <em>свого приміщення</em>', lead: 'Вкажіть площу й пакет. Це вартість дизайн-проєкту; меблі рахуємо окремо після затвердження проєкту. Для «Комплектації» й «Меблів за проєктом» ціна не залежить від площі.' })}
    <div class="dcalc" data-dcalc>
      <div class="stack" style="--stack:1.5rem">
        <div><label class="opt__title" for="dc-area"><span>Площа приміщення</span><small><b data-dc-area-out>60</b> м²</small></label><input class="range" id="dc-area" type="range" min="10" max="250" step="1" value="60" data-dc-area></div>
        <div><span class="opt__title">Пакет</span><div class="seg" role="radiogroup">${[['kompl', 'Комплектація'], ['viz', 'Візуалізація'], ['key', 'Під ключ'], ['furn', 'Меблі за проєктом']].map(([v, l]) => `<input type="radio" name="dcpack" id="dc-${v}" value="${v}"${v === 'key' ? ' checked' : ''}><label for="dc-${v}">${l}</label>`).join('')}</div></div>
        <p class="small muted">Візуалізація: 800 грн/м², мінімум 36 000 грн. Під ключ: 1 200 грн/м², мінімум 54 000 грн. Комплектація: 3 000 грн фіксовано. Меблі за проєктом: від 2 500 грн за кімнату.</p>
      </div>
      <div class="dcalc__out">
        <span class="xs" style="letter-spacing:.12em;text-transform:uppercase;color:var(--sand);font-weight:800">Орієнтовна вартість проєкту</span>
        <b data-dc-total>72 000 грн</b>
        <dl><dt>Пакет</dt><dd data-dc-pack>Під ключ</dd><dt>Площа</dt><dd data-dc-area2>60 м²</dd><dt>Термін</dt><dd data-dc-term>6–8 тижнів + меблі</dd></dl>
        <p class="xs mt-2" style="color:var(--muted-dark)">Остаточну суму підтвердимо після обміру й затвердження складу проєкту.</p>
        <button class="btn btn--primary btn--block mt-3" type="button" data-lead data-lead-dcalc data-lead-source="design-calc" data-lead-title="Точний розрахунок дизайн-проєкту" data-lead-sub="Залиште номер — уточнимо задачу й підтвердимо вартість.">Отримати точний розрахунок${arrow()}</button>
      </div>
    </div>
  </div></section>`;

  const body = phero({
    crumbItems: ci, eyebrow: "Дизайн інтер'єру від виробника меблів", title: "Дизайн інтер'єру під ключ і <em>меблі точно за проєктом</em>",
    lead: 'Спроєктуємо інтер’єр і самі виготовимо меблі. Одна команда відповідає за все: від обміру до готової кімнати.',
    media: img('design-hero', { sizes: '(min-width: 1024px) 42vw, 100vw', eager: true }),
    actions: `<a class="btn btn--primary btn--lg" href="#zayavka">Безкоштовна консультація${arrow()}</a><a class="btn btn--ghost btn--lg" href="#pakety">Пакети й ціни</a>`,
    after: facts([['від 3 000 грн', 'комплектація'], ['від 800 грн/м²', 'візуалізація'], ['24 міс.', 'гарантія на меблі'], ['Захід України', 'Івано-Франківська, Львівська, Чернівецька обл.']]),
  }) + `<section class="section" id="chomu"><div class="container">
    ${sectionHead({ eyebrow: '01 · Чому Горгани', title: 'Дизайнер малює, <em>а ми це виготовляємо</em>', lead: 'У звичайній схемі дизайнер, виробник і монтажники не пов’язані між собою, тому проєкт часто розходиться з реальністю. У нас усе в одних руках.' })}
    <div class="cards cards--4 reveal-stagger">${D.why.map((w, i) => `<div class="card"><span class="feature__n">0${i + 1}</span><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p></div>`).join('')}</div>
    <div class="rooms mt-5" data-lb-group style="grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))">${D.works.map(([id, c]) => `<figure data-lb-src="${imgUrl(id)}" data-lb-cap="${esc(c)}" tabindex="0" role="button">${img(id, { sizes: '(min-width: 900px) 33vw, 100vw' })}<figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
  </div></section>
  <section class="section section--sand section--tight"><div class="container">
    ${sectionHead({ eyebrow: 'Чого бояться клієнти', title: 'І чому з нами <em>цього не станеться</em>' })}
    <div class="fears reveal-stagger">${D.fears.map(([h, p]) => `<div class="fear"><small>Страх</small><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
  </div></section>` + packs + calc + `<section class="section section--graphite" id="kroky"><div class="container">
    ${sectionHead({ eyebrow: '04 · Як ми працюємо', title: 'Вісім кроків <em>від дзвінка до готових меблів</em>', lead: 'Кроки показані для пакета «Під ключ». В інших пакетах їх менше: наприклад, у «Комплектації» ви просто отримуєте готовий файл.' })}
    ${stepsBlock(D.steps)}
  </div></section>
  <section class="section" id="pryklad"><div class="container">
    <div class="split" style="align-items:start">
      <div class="ba" data-ba>
        ${img('design-before', { sizes: '(min-width: 960px) 45vw, 100vw', alt: 'Приміщення до ремонту: чорнова обробка' })}
        ${img('design-after', { sizes: '(min-width: 960px) 45vw, 100vw', cls: 'ba__after' })}
        <span class="ba__lbl ba__lbl--l">Було</span><span class="ba__lbl ba__lbl--r">Стало</span>
        <span class="ba__line" aria-hidden="true"></span><span class="ba__handle" aria-hidden="true">${icon('arrowL')}</span>
        <input type="range" min="0" max="100" value="50" aria-label="Порівняти: було і стало" data-ba-input>
      </div>
      <div class="stack" style="--stack:1.25rem">
        <span class="eyebrow">05 · Приклад проєкту</span>
        <h2 class="h2">Що ви отримуєте <em>в пакеті «Під ключ»</em></h2>
        <p class="lead">Реальний проєкт: квартира 68 м² в Івано-Франківську. Від чорнового ремонту до готових візуалізацій і креслень.</p>
        ${facts([['68 м²', 'квартира, Івано-Франківськ'], ['6', 'приміщень: дві спальні, кухня, санвузол, коридор, гардероб'], ['≈2 міс.', 'від обміру до проєкту']], true).replace('class="facts facts--light"', 'class="facts facts--light" style="grid-template-columns:repeat(3,1fr);margin-top:0"')}
        <div class="rich"><ul>${D.example.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <p class="small muted">Перетягніть повзунок на фото, щоб побачити приміщення без меблів і з меблями за проєктом.</p>
        <div><button class="btn btn--primary btn--lg" type="button" data-lead data-lead-source="design-case" data-lead-title="Хочу такий проєкт" data-lead-summary="Пакет: Під ключ «Вершина»">Хочу такий проєкт${arrow()}</button></div>
      </div>
    </div>
    <div class="rooms mt-5" data-lb-group>${D.rooms.map(([id, c]) => `<figure data-lb-src="${imgUrl(id)}" data-lb-cap="${esc(c)}" tabindex="0" role="button">${img(id, { sizes: '(min-width: 900px) 25vw, 50vw' })}<figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
  </div></section>
  <section class="section section--cream" id="porivniannia"><div class="container">
    ${sectionHead({ eyebrow: '06 · Порівняйте', title: 'Звичайна схема <em>чи все в одному місці</em>' })}
    <p class="table-hint" aria-hidden="true">Гортайте таблицю вбік →</p><div class="table-wrap mt-2"><table class="ptable"><thead><tr><th scope="col"></th><th scope="col">Дизайнер + окремий виробник</th><th scope="col" class="hl">Горгани</th></tr></thead><tbody>${D.vs.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td class="hl">${esc(c)}</td></tr>`).join('')}</tbody></table></div>
  </div></section>` + faqBlock(D.faq, { eyebrow: '07 · Питання та відповіді' }) +
    leadSection({ eyebrow: '08 · Безкоштовна консультація', title: 'Розкажіть <em>про своє приміщення</em>', lead: 'Залиште заявку, і ми зв’яжемося з вами, щоб обговорити задачу, підібрати пакет і домовитися про обмір.', source: 'design-form', kind: 'design', fields: ['name', 'phone', ['room', 'area'], 'pack', 'comment'], button: 'Отримати консультацію', formSub: 'Працюємо в Івано-Франківській, Львівській та Чернівецькій областях' });
  return { title: "Дизайн інтер'єру під ключ: проєкт і меблі від виробника | Горгани", description: "Дизайн інтер'єру від виробника меблів: комплектація 3 000 грн, візуалізація від 800 грн/м², проєкт під ключ від 1 200 грн/м², меблі за проєктом. Івано-Франківська, Львівська, Чернівецька області.", canonical: '/dizayn-inter-ieru', active: 'design', body, cats, jsonld: [crumbsLd(ci), faqLd(D.faq), { '@context': 'https://schema.org', '@type': 'Service', name: "Дизайн інтер'єру під ключ", provider: { '@type': 'Organization', name: 'Меблі Горгани' }, areaServed: ['Івано-Франківська область', 'Львівська область', 'Чернівецька область'], offers: D.packs.map((p) => ({ '@type': 'Offer', name: p.name, description: p.short, priceCurrency: 'UAH', price: String(p.price).replace(/[^\d]/g, '') })) }], ogImage: absImg('design-hero') };
}

// =====================================================================
// СПІВПРАЦЯ
// =====================================================================
const partnersBlock = () => `<section class="section section--dark"><div class="container">
  ${sectionHead({ eyebrow: 'Партнери', title: 'Нам довіряють <em>готелі, ресторани й кафе</em>', lead: 'З нами працюють заклади, яким меблі потрібні щодня: красиві, зручні й такі, що служать довго.' })}
  ${clientsGrid(CLIENTS)}
</div></section>`;
const catalogsBlock = (n) => `<section class="section" id="katalohy"><div class="container">
  ${sectionHead({ eyebrow: `${n} · Каталоги`, title: 'Подивіться <em>наші моделі</em>', lead: 'Відкрийте каталог і гортайте його або завантажте собі. Усі моделі з фото та описом, ціни не вказані.' })}
  ${catalogCards(SITE.pdf, PDF_CATALOGS)}
</div></section>`;

export function hub({ cats }) {
  const ci = [['Головна', '/'], ['Співпраця', '/spivpratsia-hub']];
  const body = phero({
    crumbItems: ci, eyebrow: 'Співпраця з виробником', title: 'Меблі, які <em>виготовляємо під вас</em>',
    lead: 'Власне виробництво м’яких і корпусних меблів: ліжка, дивани, крісла й корпусні меблі. Тканини, взірці, розмір і дизайн на вибір, тому меблі точно вписуються в проєкт.',
    actions: `<a class="btn btn--primary btn--lg" href="${link('/dyzayneram')}">Я дизайнер${arrow()}</a><a class="btn btn--ghost btn--lg" href="${link('/dyleram')}">Я дилер або салон</a>`,
    after: facts(PARTNER_FACTS),
  }) + `<section class="section"><div class="container">
    ${sectionHead({ eyebrow: '01 · Оберіть формат', title: 'Як ви хочете <em>працювати з нами</em>' })}
    <div class="role-cards">
      <a class="role role--dark" href="${link('/dyzayneram')}"><span class="eyebrow">Для дизайнерів інтер'єру</span><h3>Меблі для вашого проєкту</h3><p class="muted">Виготовляємо ліжка, дивани, крісла й корпусні меблі під конкретний інтер’єр вашого клієнта.</p><ul><li>Знижка для дизайнерів від 7%</li><li>Тканини, взірці, розмір і дизайн на вибір</li><li>Зразки тканин і відео надсилаємо додому</li></ul><span class="btn btn--primary" style="align-self:flex-start">Умови для дизайнерів${arrow()}</span></a>
      <a class="role" href="${link('/dyleram')}"><span class="eyebrow">Для дилерів і салонів</span><h3>Оптові умови</h3><p class="muted">Власне виробництво без посередників, тому можемо запропонувати оптові ціни.</p><ul><li>Оптовий прайс надсилаємо після заявки</li><li>Каталоги ліжок, диванів і крісел</li><li>Доставка по всій Україні</li></ul><span class="btn btn--dark" style="align-self:flex-start">Умови для дилерів${arrow()}</span></a>
    </div>
  </div></section>
  <section class="section section--cream"><div class="container">
    ${sectionHead({ eyebrow: '02 · Чому з нами', title: 'Під вас, красиво <em>й зручно в житті</em>', lead: 'Три речі, які ми тримаємо разом у кожному замовленні.' })}
    <div class="cards cards--3 reveal-stagger">${[['ruler', 'Під вас', 'Тканини, взірці, розмір і дизайн обираєте ви. Виготовляємо індивідуально, а не віддаємо готовий диван зі складу.'], ['sparkle', 'Красиво', 'Меблі вписуються в конкретний інтер’єр: колір, фактура й пропорції підбираються під проєкт.'], ['sofa', 'Зручно в житті', 'Продумані механізми, комфортне сидіння й міцний каркас. Гарантія на меблі 24 місяці.']].map(([i, t, d]) => `<div class="card"><span class="card__ico">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>` + catalogsBlock('03') + `<section class="section section--graphite"><div class="container">
    ${sectionHead({ eyebrow: '04 · Як це працює', title: 'Від заявки <em>до першого замовлення</em>' })}
    ${stepsBlock([['Залишаєте заявку', 'Обираєте, хто ви: дизайнер чи дилер. Зв’язуємося й уточнюємо задачу.'], ['Умови й прайс', 'Дизайнеру розповідаємо про знижку, дилеру надсилаємо оптовий прайс.'], ['Зразки й відео', 'Надсилаємо зразки тканин додому, показуємо відео готових меблів.'], ['Замовлення', 'Виготовляємо, надсилаємо фото й відео, доставляємо по Україні.']])}
  </div></section>` + partnersBlock() + leadSection({ eyebrow: '06 · Заявка', title: 'Розкажіть, <em>як працюєте</em>', lead: 'Залиште заявку, і ми зв’яжемося з вами: розповімо про умови для дизайнерів або надішлемо оптові ціни для дилерів.', source: 'partners-hub', kind: 'partner', fields: [['name', 'phone'], 'role', ['city', 'company'], 'comment'], button: 'Надіслати заявку', formTitle: 'Заявка на співпрацю', o: { role: '' } });
  return { title: "Співпраця з виробником м'яких і корпусних меблів | Горгани", description: 'Дизайнерам і дилерам: ліжка, дивани й крісла власного виробництва під ваш проєкт чи салон. Знижка дизайнерам від 7%, оптові умови для дилерів, каталоги PDF.', canonical: '/spivpratsia-hub', active: 'partners', body, cats, jsonld: [crumbsLd(ci)] };
}

export function designers({ cats }) {
  const ci = [['Головна', '/'], ['Співпраця', '/spivpratsia-hub'], ['Дизайнерам', '/dyzayneram']];
  const body = phero({
    crumbItems: ci, eyebrow: "Дизайнерам інтер'єру", title: 'Меблі, які точно <em>вписуються у ваш проєкт</em>',
    lead: 'Ліжка, дивани й крісла власного виробництва. Тканина, розмір і дизайн під ваш інтер’єр, а не готова модель зі складу.',
    actions: `<a class="btn btn--primary btn--lg" href="#zayavka">Залишити заявку${arrow()}</a><a class="btn btn--ghost btn--lg" href="#umovy">Що ми пропонуємо</a>`,
    after: facts(PARTNER_FACTS),
  }) + `<section class="section" id="umovy"><div class="container split">
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">01 · Для вашого клієнта</span>
      <div class="big-discount"><b class="num">7%</b><span class="h4">від — мінімальна<br>знижка дизайнеру</span></div>
    </div>
    <div class="stack" style="--stack:1.25rem">
      <h2 class="h2">Знижка на меблі для проєктів, <em>які ви ведете</em></h2>
      <p class="lead">Розрахунок робимо під ваш проєкт. Надішліть розміри чи планування, і ми виконаємо все точно за проєктом.</p>
      <div class="flex"><a class="btn btn--dark" href="#zayavka">Отримати умови${arrow()}</a><a class="link" href="${SITE.drive3d}" target="_blank" rel="noopener">3D-моделі наших меблів${icon('arrowUR')}</a></div>
    </div>
  </div></section>
  <section class="section section--cream"><div class="container">
    ${sectionHead({ eyebrow: '02 · Що ви отримуєте', title: 'Усе, щоб меблі <em>вписались у проєкт</em>' })}
    <div class="cards cards--3 reveal-stagger">${[['swatch', 'Тканини, взірці, розмір і дизайн на вибір', 'Підганяємо габарити під планування, а тканини та взірці під колірне рішення вашого проєкту.'], ['box', 'Зразки тканин додому', 'Надсилаємо фізичні зразки, щоб ви й клієнт могли побачити колір і фактуру наживо.'], ['play', 'Відео готових меблів', 'Показуємо відео моделі й виготовленого виробу, щоб погодити все до відправки.'], ['factory', 'Власне виробництво', 'Контролюємо кожен етап самі, тому відповідаємо за якість і гарантію 24 місяці.'], ['truck', 'Доставка по Україні', 'Привозимо готові меблі туди, де їх чекає ваш клієнт.'], ['cube', '3D-моделі', 'Готові 3D-моделі наших меблів для ваших візуалізацій.']].map(([i, t, d]) => `<div class="card"><span class="card__ico">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>` + catalogsBlock('03') + `<section class="section section--graphite"><div class="container">
    ${sectionHead({ eyebrow: '04 · Як працюємо', title: 'Від вашого проєкту <em>до готових меблів</em>' })}
    ${stepsBlock([['Заявка', 'Залишаєте контакти й коротко описуєте проєкт.'], ['Підбір', 'Обираємо модель, розмір, тканини й взірці під інтер’єр, надсилаємо зразки.'], ['Виготовлення', 'Виготовляємо меблі й надсилаємо фото та відео готового виробу.'], ['Доставка', 'Доставляємо по Україні й передаємо клієнту.']])}
  </div></section>` + partnersBlock() + faqBlock(DESIGNER_FAQ, { eyebrow: '06 · Питання', title: 'Часті <em>питання</em>', aside: `<p class="muted">Ви дилер чи салон? <a class="link" href="${link('/dyleram')}">Умови для дилерів${icon('arrow')}</a></p>` }) +
    leadSection({ eyebrow: '07 · Заявка', title: 'Розкажіть <em>про ваш проєкт</em>', lead: 'Залиште заявку, і ми зв’яжемося з вами: розповімо про умови, надішлемо зразки тканин і порахуємо меблі під проєкт.', source: 'designers', kind: 'partner', fields: [['name', 'phone'], ['city', 'company'], 'comment'], button: 'Надіслати заявку', formTitle: 'Заявка дизайнера', o: { companyLabel: 'Студія або Instagram', companyPh: '@studio' } });
  return { title: "Співпраця з дизайнерами інтер'єру: знижка від 7% | Горгани", description: 'Виготовляємо м’які меблі під ваш проєкт: тканина, розмір, дизайн на вибір. Знижка дизайнеру від 7%, зразки тканин і відео надсилаємо додому, 3D-моделі меблів.', canonical: '/dyzayneram', active: 'partners', body, cats, jsonld: [crumbsLd(ci), faqLd(DESIGNER_FAQ)] };
}

export function dealers({ cats }) {
  const ci = [['Головна', '/'], ['Співпраця', '/spivpratsia-hub'], ['Дилерам', '/dyleram']];
  const body = phero({
    crumbItems: ci, eyebrow: 'Дилерам і салонам', title: 'Оптові ціни <em>від виробника</em> м’яких меблів',
    lead: 'Виготовляємо ліжка, дивани й крісла самі, без посередників. Оптовий прайс і каталоги надсилаємо після заявки.',
    actions: `<a class="btn btn--primary btn--lg" href="#zayavka">Отримати оптовий прайс${arrow()}</a><a class="btn btn--ghost btn--lg" href="#umovy">Що ми пропонуємо</a>`,
    after: facts(PARTNER_FACTS),
  }) + `<section class="section" id="umovy"><div class="container">
    ${sectionHead({ eyebrow: '01 · Що ви отримуєте', title: 'Умови для <em>салонів і магазинів</em>' })}
    <div class="features reveal-stagger">${[['Власне виробництво без посередників', 'Виготовляємо меблі самі, тому пропонуємо оптові ціни напряму від виробника.'], ['Оптовий прайс після заявки', 'Залишаєте заявку, і ми надсилаємо актуальний прайс та умови співпраці.'], ['Каталоги ліжок, диванів і крісел', 'Каталоги з фото й описом моделей можна переглянути просто на цій сторінці. Ціни в них не вказані.'], ['Тканини, взірці, розмір і дизайн на вибір', 'Ваш покупець обирає тканини, взірці й розмір, а ми виготовляємо меблі під нього.'], ['Гарантія 24 місяці та доставка по Україні', 'Відповідаємо за якість і привозимо меблі в будь-яке місто.']].map(([t, d], i) => `<div class="feature"><span class="feature__n">0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
  </div></section>` + catalogsBlock('02').replace('class="section"', 'class="section section--cream"') + `<section class="section section--graphite"><div class="container">
    ${sectionHead({ eyebrow: '03 · Як почати', title: 'Від заявки <em>до першого замовлення</em>' })}
    ${stepsBlock([['Заявка', 'Залишаєте контакти, місто й назву салону.'], ['Оптовий прайс', 'Надсилаємо актуальний оптовий прайс.'], ['Умови', 'Узгоджуємо умови співпраці й зразки тканин.'], ['Перше замовлення', 'Виготовляємо, надсилаємо фото й відео, доставляємо.']])}
  </div></section>` + partnersBlock() + faqBlock(DEALER_FAQ, { eyebrow: '05 · Питання', title: 'Часті <em>питання</em>', aside: `<p class="muted">Ви дизайнер інтер’єру? <a class="link" href="${link('/dyzayneram')}">Умови для дизайнерів${icon('arrow')}</a></p>` }) +
    leadSection({ eyebrow: '06 · Заявка', title: 'Отримайте <em>оптовий прайс</em>', lead: 'Залиште заявку, і ми надішлемо оптові ціни, каталоги та умови співпраці.', source: 'dealers', kind: 'partner', fields: [['name', 'phone'], ['city', 'company'], 'comment'], button: 'Отримати прайс', formTitle: 'Заявка дилера', o: { companyLabel: 'Салон або магазин', companyPh: 'Назва салону' } });
  return { title: "Оптові ціни на м'які меблі для дилерів і салонів | Горгани", description: 'Виробник ліжок, диванів і крісел: каталоги PDF на сайті, оптовий прайс надсилаємо після заявки. Власне виробництво без посередників, гарантія 24 місяці, доставка по Україні.', canonical: '/dyleram', active: 'partners', body, cats, jsonld: [crumbsLd(ci), faqLd(DEALER_FAQ)] };
}

// =====================================================================
// БЛОГ
// =====================================================================
export const POST = {
  slug: 'yak-doglyadaty-za-velurovym-divanom', title: 'Як доглядати за велюровим диваном',
  lead: 'Велюровий диван потребує м’якого, але регулярного догляду: раз на тиждень проходьте по ньому пилососом із м’якою насадкою, плями промокайте серветкою, а не розтирайте, і чистіть лише тими засобами, які дозволяє маркування тканини. Нижче розповідаємо докладно, як це робити крок за кроком.',
  cover: 'blog-velur-cover', date: '2025',
};

export function blogIndex({ cats }) {
  const ci = [['Головна', '/'], ['Блог', '/blog/']];
  const body = phero({ crumbItems: ci, eyebrow: 'Блог та рекомендації', title: 'Поради виробника: <em>догляд і вибір меблів</em>', lead: 'Догляд за тканинами, вибір дивана, ліжка й крісла, розміри та механізми — пишемо з досвіду власного виробництва.' }) +
    `<section class="section"><div class="container">
      <a class="post-card" href="${link('/blog/' + POST.slug)}">${img('blog-velur-1', { sizes: '(min-width: 900px) 55vw, 100vw' })}<div class="post-card__b"><span class="eyebrow">Догляд за тканинами</span><h2 class="h2">${esc(POST.title)}</h2><p class="muted">${esc(POST.lead)}</p><span class="link" style="align-self:flex-start">Читати статтю${icon('arrow')}</span></div></a>
      <p class="muted center mt-5">Нові статті з’являться найближчим часом. Маєте питання про догляд чи вибір меблів? <button class="link" type="button" data-lead data-lead-source="blog" data-lead-title="Питання про меблі">Запитайте нас</button></p>
    </div></section>` + customBand({ source: 'blog-custom' });
  return { title: 'Блог про меблі: поради з догляду й вибору | Горгани', description: 'Корисні поради від виробника меблів Горгани: догляд за тканинами, вибір дивана, ліжка й крісла, розміри та механізми.', canonical: '/blog/', active: 'blog', body, cats, jsonld: [crumbsLd(ci)] };
}

export function blogPost({ products, cats }) {
  const ci = [['Головна', '/'], ['Блог', '/blog/'], [POST.title, '/blog/' + POST.slug]];
  const fig = (n) => `<figure>${img('blog-velur-' + n, { sizes: '(min-width: 800px) 760px, 100vw' })}<figcaption>${esc(imgAlt('blog-velur-' + n))}</figcaption></figure>`;
  const article = `<article class="article">
    <p style="font-size:1.1875rem">${esc(POST.lead)}</p>
    ${fig(1)}
    <h2>Чому велюр потребує особливого догляду?</h2>
    <p>Велюр — це тканина з коротким густим ворсом, яка приємна на дотик і красиво переливається на світлі. Саме ворс робить її м’якою, але й чутливою: він збирає пил, пом’ятається від тертя та змінює відтінок залежно від напрямку, у якому його розгладили. Тому догляд за велюром будується на двох правилах: діяти обережно та не допускати зайвої вологи.</p>
    ${fig(2)}
    <h2>Як щотижня доглядати за велюровим диваном?</h2>
    <p>Щоб диван довго виглядав охайно, достатньо кількох простих звичок:</p>
    <ul><li>Раз на тиждень проходьте по поверхні пилососом із м’якою насадкою, без сильного тиску.</li><li>Після прибирання розгладжуйте ворс сухою м’якою щіткою або чистою долонею за напрямком ворсу.</li><li>Не ставте диван упритул до батареї та не залишайте під прямим сонцем: тканина може вигоріти, а ворс — пересохнути.</li><li>Якщо подушки знімні, час від часу міняйте їх місцями, щоб тканина зношувалась рівномірно.</li></ul>
    ${fig(3)}${fig(4)}
    <h2>Як дізнатися, чим можна чистити вашу тканину?</h2>
    <p>Шукайте на бирці дивана або в документах до тканини літерний код догляду. Найчастіше трапляються чотири позначки:</p>
    <div class="codes"><div><b>W</b><span>можна чистити засобами на водній основі</span></div><div><b>S</b><span>лише сухе чищення спеціальними розчинниками, без води</span></div><div><b>WS</b><span>підходять і водні засоби, і розчинники</span></div><div><b>X</b><span>тільки пилосос і суха щітка, будь-які рідини заборонені</span></div></div>
    <p>Якщо маркування немає, чистіть найобережнішим способом — пилососом і сухою щіткою, а для рідких засобів зробіть пробу, про яку йдеться нижче. Якщо ви замовляли диван у Горганів, запитайте менеджера про догляд саме за вашою тканиною.</p>
    ${fig(5)}
    <h2>Як вивести пляму з велюру?</h2>
    <p>Чим швидше ви почнете, тим легше її прибрати. Цей спосіб підходить для тканин із кодом W або WS. Дійте за порядком:</p>
    <ol><li>Промокніть розлиту рідину чистою сухою серветкою. Не розтирайте: пляма розійдеться, а ворс пом’ятиться.</li><li>Змішайте теплу воду з краплею м’якого миючого засобу без хлору й відбілювачів.</li><li>Змочіть чисту серветку в розчині та добре відіжміть її.</li><li>Промокайте пляму від країв до центру, не заливаючи тканину водою.</li><li>Зберіть вологу сухою серветкою й залиште диван висихати природно, без фена та обігрівача.</li><li>Коли тканина висохне, розгладьте ворс м’якою щіткою за напрямком.</li></ol>
    ${fig(6)}
    <h2>Як перевірити засіб, щоб не зіпсувати тканину?</h2>
    <p>Нанесіть трохи засобу на непомітне місце, наприклад на нижню або задню частину дивана, і зачекайте, поки воно висохне. Якщо колір, структура та ворс не змінилися, можна чистити видиму частину.</p>
    ${fig(7)}
    <h2>Як відновити ворс на велюрі?</h2>
    <p>Якщо ворс пом’ятий або «залежаний», розгладьте його сухою м’якою щіткою за напрямком ворсу. На нерівних місцях допомагає відпарювач: тримайте його на відстані від тканини, не торкаючись її, і одразу розгладжуйте ворс. Користуйтеся цим способом лише тоді, коли маркування не забороняє вологу (коди W і WS).</p>
    <h2>Чого не можна робити з велюром?</h2>
    <ul><li>Використовувати хлорні засоби, відбілювачі та розчинники без перевірки на непомітній ділянці.</li><li>Терти пляму щіткою з жорстким ворсом.</li><li>Сушити диван феном або поруч з обігрівачем.</li><li>Заливати тканину водою — волога потрапляє в наповнювач і каркас.</li></ul>
    <h2>Чи можна прати велюровий диван?</h2>
    <p>Знімні чохли можна прати лише тоді, коли це дозволяє бирка, зазвичай у делікатному режимі та в холодній воді. Диван зі стаціонарною обшивкою прати не можна: чистити його потрібно локально або звернутися до професійної хімчистки меблів.</p>
    <h2>Як часто потрібно чистити велюровий диван?</h2>
    <p>Пилососом — раз на тиждень. Глибоке чищення потрібне раз-два на рік або після помітного забруднення. Якщо тканина має код S або X, довіряйте глибоке чищення спеціалістам.</p>
    <h2>Чи підходить велюр, якщо вдома є тварини?</h2>
    <p>Велюр збирає шерсть, а кігті можуть чіпляти ворс, тому за домашніх тварин прибирати доведеться частіше. Шерсть зручно знімати сухою гумовою щіткою або липким роликом. Обираючи диван, звертайте увагу на щільність і тип тканини: велюр буває різним.</p>
    <div class="callout"><p style="margin:0">Не впевнені, яка тканина підійде саме вам? Розкажіть, хто живе у вашому домі, і ми підкажемо варіант під ваш побут і бюджет.</p><button class="btn btn--dark btn--sm mt-2" type="button" data-lead data-lead-source="blog-fabric" data-lead-title="Допоможемо обрати тканину" data-lead-sub="Розкажіть про свій побут — підберемо тканину й надішлемо взірці додому.">Підібрати тканину</button></div>
    <h2>Чому тканини поділяють на категорії і як це впливає на ціну дивана?</h2>
    <p>Під час замовлення дивана тканини поділяються на цінові категорії: від першої до четвертої, а найпрестижніші колекції стоять ще вище. Категорія — це не просто цифра в прайсі. Вона показує, наскільки якісна тканина: з чого вона зроблена, наскільки щільна, як витримує щоденне навантаження та як довго зберігає вигляд. Тому чим вища категорія, тим вища й ціна дивана.</p>
    <ul><li><b>Нижчі категорії</b> — доступний старт. Гарний вигляд і практичність за помірну ціну, добре підходять для гостьових кімнат і рідкісного користування.</li><li><b>Середні категорії</b> — щільніші й приємніші на дотик тканини, які довше зберігають вигляд за щоденного користування.</li><li><b>Вищі категорії та понад</b> — складніші у виробництві тканини з багатшою фактурою та більшим запасом зносостійкості, їх обирають для дивана, який служитиме роками.</li></ul>
    <p>Ціна дивана складається з розміру, моделі та категорії тканини, тому один і той самий диван у різних тканинах коштує по-різному. Важливо й те, що в межах категорії є велюри різних кольорів і фактур, тож обрати «дорожче» не завжди означає «краще для вас». Найкращий варіант — той, що відповідає вашому способу життя й бюджету, і саме в цьому ми допомагаємо.</p>
    ${fig(8)}
    <h2>Як ми допоможемо обрати тканину та диван?</h2>
    <p>Горгани виготовляють м’які меблі вже понад 20 років, і за цей час ми зробили понад 50 тисяч диванів. Ми добре знаємо, як поводяться різні тканини в реальному житті: що витримає дітей і домашніх тварин, що найкраще виглядатиме в світлому інтер’єрі, а де доцільно доплатити за вищу категорію. Ми не тиснемо на вибір, а допомагаємо знайти варіант під вашу кімнату й бюджет.</p>
    <p>Як це відбувається: ви розповідаєте про свій простір і побут, ми підбираємо тканину та розмір, надсилаємо відеопрезентацію й фізичні зразки тканин додому, щоб ви побачили колір і відчули фактуру до замовлення. Далі виготовляємо диван під ваші розміри та дизайн, а на нього діє гарантія 24 місяці. Доставка по всій Україні.</p>
    <p>Хочете диван, який легко доглядати і який буде вам до вподоби кожного дня? Подивіться наші моделі в <a href="${link('/sofas-catalog')}">каталозі диванів</a>, наприклад <a href="${link('/kut-vinson')}">кутовий диван Вінсон</a>, або напишіть нам: підберемо тканину, розмір і модель під ваш інтер’єр.</p>
  </article>`;
  // зміст: id для кожного h2 + оцінка часу читання з фактичної кількості слів
  const toc = [];
  const articleHtml = article.replace(/<h2>(.*?)<\/h2>/g, (m, t) => { const id = 'r' + (toc.length + 1); toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const words = article.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  const tocHtml = `<nav class="toc" aria-label="Зміст статті" data-toc><details><summary>Зміст статті <span class="muted">· ${toc.length} розділів</span></summary><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></details>
      <div class="toc__cta"><p class="small muted">Не впевнені, яка тканина підійде саме вам?</p><button class="btn btn--primary btn--sm" type="button" data-lead data-lead-source="blog-toc" data-lead-title="Допоможемо обрати тканину" data-lead-sub="Розкажіть про свій побут — підберемо тканину й надішлемо взірці додому.">Підібрати тканину${icon('arrow')}</button></div></nav>`;
  const sofas = products.filter((p) => p.cat === 'sofa' && p.top);
  const body = `<section class="phero phero--light"><div class="container phero__in">${crumbs(ci)}<div class="post-head"><span class="eyebrow">Догляд за тканинами</span><h1 class="h1 phero__title" style="max-width:none;font-size:clamp(2.25rem,1.6rem + 2.6vw,3.75rem)">${esc(POST.title)}</h1><p class="post-meta">${icon('clock')}≈ ${mins} хв читання<span aria-hidden="true">·</span>Поради виробника</p></div></div></section>
    <section class="section section--tight"><div class="container post-layout">${tocHtml}${articleHtml}</div></section>` +
    scrollerSection({ id: 'dyvany', eyebrow: 'З каталогу', title: 'Дивани, які <em>легко доглядати</em>', items: sofas, more: ['/sofas-catalog', 'Усі дивани'], cls: 'section--cream' }) +
    leadSection({ title: 'Підберемо тканину <em>під ваш побут</em>', lead: 'Надішлемо відеопрезентацію й зразки тканин додому, щоб ви побачили колір і відчули фактуру до замовлення.', source: 'blog-form', fields: ['name', 'phone', 'comment'], button: 'Отримати консультацію' });
  return {
    title: 'Як доглядати за велюровим диваном: поради виробника | Горгани', description: 'Як чистити велюровий диван: щотижневий догляд, коди маркування W, S, WS, X, виведення плям, відновлення ворсу та що не можна робити з велюром. Поради від виробника меблів Горгани.',
    canonical: '/blog/' + POST.slug, active: 'blog', body, cats, ogImage: absImg(POST.cover),
    jsonld: [crumbsLd(ci), { '@context': 'https://schema.org', '@type': 'Article', headline: POST.title, image: absImg(POST.cover), author: { '@type': 'Organization', name: 'Меблі Горгани' }, publisher: { '@type': 'Organization', name: 'Меблі Горгани', logo: { '@type': 'ImageObject', url: SITE.domain + '/assets/logo-dark.svg' } }, mainEntityOfPage: SITE.domain + '/blog/' + POST.slug }],
  };
}
import { IMAGES } from '../lib.mjs';
const imgAlt = (id) => (IMAGES[id]?.alt || '').replace(/\s+/g, ' ');

// =====================================================================
// =====================================================================
// 404 — «креслення» дивана, де на подушках написано 404, а «0» з’їхала
// =====================================================================
const NF_CSS = `
.gn404{position:relative;overflow:hidden;padding-block:clamp(2.5rem,1.5rem + 4vw,5.5rem) clamp(3rem,2rem + 4vw,6rem);background:radial-gradient(70% 60% at 78% 30%,rgba(246,161,44,.08) 0%,transparent 70%)}
.gn404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(2rem,4vw,4.5rem);align-items:center}
.gn404__text{display:grid;justify-items:start;gap:1.1rem}
.gn404 .h1{font-size:clamp(2rem,1.4rem + 2.6vw,3.5rem)}
.gn404 .lead{max-width:46ch}
.gn404__cta{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:.35rem}
.gn404__call{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .6rem;margin-top:.4rem;color:var(--muted);font-size:var(--fs-sm)}
.gn404__call .ico{width:18px;height:18px;color:var(--amber)}
.gn404__call a{color:var(--text);font-weight:700;font-size:1.0625rem;white-space:nowrap}
.gn404__call a:hover{color:var(--amber)}
.gn404__hours{flex-basis:100%;padding-left:calc(18px + .6rem);font-size:var(--fs-xs)}
.gn404 .msgs{margin-top:0}
.gn404__art{position:relative;width:100%;max-width:640px;justify-self:center}
.gn404__sheet{position:relative;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--cream);box-shadow:var(--shadow-lg);overflow:hidden}
.gn404__sheet svg{display:block;width:100%;height:auto}
.gn404__draw{stroke-dasharray:1400;stroke-dashoffset:1400;animation:gn404Draw 2.2s var(--ease) .2s forwards}
.gn404__fade{opacity:0;animation:gn404Fade .8s ease 1.6s forwards}
.gn404__zero{transform-box:fill-box;transform-origin:50% 0;animation:gn404Sway 4.5s ease-in-out 2s infinite}
.gn404__ghost{animation:gn404Ants 1.4s linear infinite}
.gn404__pencil{animation:gn404Pencil 3.2s ease-in-out infinite}
.gn404__more{margin-top:clamp(2.5rem,4vw,4rem);display:grid;gap:1rem}
.gn404__label{font-size:.75rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.gn404 .nf-cats{max-width:none;margin-top:0}
.gn404__links{display:flex;flex-wrap:wrap;gap:.5rem}
.gn404__links a{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:0 1.1rem;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-weight:700;font-size:.875rem;transition:background-color .2s var(--ease),color .2s var(--ease),border-color .2s var(--ease)}
.gn404__links a:hover{background:var(--light);color:var(--ink);border-color:var(--light)}
.gn404__links .ico{width:18px;height:18px}
@keyframes gn404Draw{to{stroke-dashoffset:0}}
@keyframes gn404Fade{to{opacity:1}}
@keyframes gn404Sway{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(-4deg)}}
@keyframes gn404Ants{to{stroke-dashoffset:-16}}
@keyframes gn404Pencil{0%,100%{transform:translate(0,0)}50%{transform:translate(-10px,4px)}}
@media (max-width:960px){.gn404__grid{grid-template-columns:1fr}.gn404__art{order:-1;max-width:560px}}
@media (max-width:560px){.gn404__cta .btn{flex:1 1 100%}.gn404__tb,.gn404__note{display:none}}
@media (prefers-reduced-motion:reduce){.gn404 *{animation:none!important;transition:none!important}.gn404__draw{stroke-dashoffset:0}.gn404__fade{opacity:1}.gn404__zero{transform:rotate(-7deg)}}
`.replace(/\n/g, '');

const NF_ART = `<svg viewBox="0 0 600 420" aria-hidden="true" focusable="false">
<defs>
<pattern id="gn404Grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#f1d1af" stroke-opacity=".06"/></pattern>
<pattern id="gn404Grid5" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#f1d1af" stroke-opacity=".1"/></pattern>
<linearGradient id="gn404Cush" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#323235"/><stop offset="1" stop-color="#252527"/></linearGradient>
</defs>
<rect width="600" height="420" fill="url(#gn404Grid)"/><rect width="600" height="420" fill="url(#gn404Grid5)"/>
<path d="M0 214 L58 166 L92 188 L150 120 L196 168 L232 140 L300 92 L352 150 L388 128 L446 176 L492 136 L548 178 L600 150" fill="none" stroke="#f6a12c" stroke-opacity=".22" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M276 110 L300 92 L322 118" fill="none" stroke="#f6a12c" stroke-opacity=".35" stroke-width="1.5" stroke-linejoin="round"/>
<g class="gn404__fade" font-family="Manrope,system-ui,sans-serif">
<path d="M90 58V82M510 58V82M90 70H510" stroke="#f6a12c" stroke-width="1.4"/>
<path d="M90 70l10-4v8zM510 70l-10-4v8z" fill="#f6a12c"/>
<rect x="262" y="58" width="76" height="24" rx="4" fill="#19191b"/>
<text x="300" y="75" text-anchor="middle" fill="#f6a12c" font-size="15" font-weight="800" letter-spacing=".06em">404 см</text>
</g>
<g fill="none" stroke="#f1d1af" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path class="gn404__draw" d="M140 250V146a22 22 0 0 1 22-22h276a22 22 0 0 1 22 22V250"/>
<path class="gn404__draw" d="M140 330H112a22 22 0 0 1-22-22V196a26 26 0 0 1 52 0V330M460 330h28a22 22 0 0 0 22-22V196a26 26 0 0 0-52 0V330"/>
<path class="gn404__draw" d="M140 330V264a14 14 0 0 1 14-14h132a14 14 0 0 1 14 14v66M300 330V264a14 14 0 0 1 14-14h132a14 14 0 0 1 14 14v66M112 330h376"/>
</g>
<g class="gn404__fade">
<path d="M108 330h16l-4 22h-8zM476 330h16l-4 22h-8z" fill="#f6a12c"/>
<path d="M60 353H540" stroke="#f1d1af" stroke-opacity=".35" stroke-width="1.2"/>
<rect x="150" y="142" width="96" height="100" rx="18" fill="url(#gn404Cush)" stroke="#f1d1af" stroke-width="1.6"/>
<rect x="354" y="142" width="96" height="100" rx="18" fill="url(#gn404Cush)" stroke="#f1d1af" stroke-width="1.6"/>
<rect class="gn404__ghost" x="252" y="142" width="96" height="100" rx="18" fill="none" stroke="#f6a12c" stroke-opacity=".65" stroke-width="1.4" stroke-dasharray="6 10"/>
<g font-family="'KyivType Sans',Manrope,system-ui,sans-serif" font-weight="500" font-size="64" text-anchor="middle" fill="#f1d1af"><text x="198" y="215">4</text><text x="402" y="215">4</text></g>
<g class="gn404__zero"><g transform="translate(262 168)"><rect width="96" height="100" rx="18" fill="url(#gn404Cush)" stroke="#f6a12c" stroke-width="1.8"/><text x="48" y="73" text-anchor="middle" font-family="'KyivType Sans',Manrope,system-ui,sans-serif" font-weight="500" font-size="64" fill="#f6a12c">0</text><path d="M14 10c4 3 8 3 12 0M70 10c4 3 8 3 12 0" stroke="#f1d1af" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/></g></g>
<g class="gn404__note"><path d="M340 160 L388 104 H452" fill="none" stroke="#aaa49c" stroke-width="1" stroke-dasharray="3 4"/>
<circle cx="340" cy="160" r="3" fill="#aaa49c"/>
<text x="456" y="100" fill="#aaa49c" font-family="Manrope,system-ui,sans-serif" font-size="12" font-weight="700">поз. 0 — з’їхала</text>
<text x="456" y="116" fill="#aaa49c" font-family="Manrope,system-ui,sans-serif" font-size="11">сторінку не знайдено</text></g>
<text x="24" y="398" fill="#aaa49c" font-family="Manrope,system-ui,sans-serif" font-size="11" letter-spacing=".08em">М 1:404 · ФРОНТ</text>
</g>
<g class="gn404__tb gn404__fade" font-family="Manrope,system-ui,sans-serif">
<rect x="346" y="364" width="236" height="44" fill="#121213" stroke="#f1d1af" stroke-opacity=".4"/>
<path d="M346 386H582M474 364V408" stroke="#f1d1af" stroke-opacity=".3"/>
<text x="354" y="379" fill="#f6a12c" font-size="10.5" font-weight="800" letter-spacing=".08em">КРЕСЛЕННЯ № 404</text>
<text x="482" y="379" fill="#ece7df" font-size="10.5">Виріб: сторінка</text>
<text x="354" y="401" fill="#aaa49c" font-size="10.5">Горгани · Коломия</text>
<text x="482" y="401" fill="#aaa49c" font-size="10.5">Статус: немає</text>
</g>
<g class="gn404__pencil"><g transform="translate(40 24) rotate(18)"><rect width="78" height="10" rx="2" fill="#f6a12c"/><rect x="62" width="16" height="10" fill="#d47a12"/><path d="M0 0L-14 5L0 10Z" fill="#f1d1af"/><path d="M-9 3.2L-14 5L-9 6.8Z" fill="#252527"/></g></g>
</svg>`;

export function notFound({ cats }) {
  const extra = [
    ['/dizayn-inter-ieru', "Дизайн інтер'єру", 'swatch'],
    ['/about-us', 'Про фабрику', 'factory'],
    ['/blog/', 'Блог', 'feather'],
    ['/contacts', 'Контакти', 'pin'],
  ];
  const body = `<style>${NF_CSS}</style>
<section class="gn404" aria-labelledby="gn404-t"><div class="container">
  <div class="gn404__grid">
    <div class="gn404__text">
      <span class="eyebrow">Помилка 404</span>
      <h1 class="h1" id="gn404-t">Такої сторінки немає <em>навіть на кресленні</em></h1>
      <p class="lead">Схоже, сторінку перемістили або в адресі закралася помилка. Зате дивани, ліжка й крісла на місці, а будь-яку модель ми виготовимо під ваші розміри.</p>
      <div class="gn404__cta"><a class="btn btn--primary btn--lg" href="${link('/')}">На головну${arrow()}</a><a class="btn btn--ghost btn--lg" href="${link('/catalog')}">Каталог меблів</a></div>
      <p class="gn404__call">${icon('phone')}<span>Підкажемо телефоном:</span><a href="tel:${SITE.phone}">${SITE.phoneView}</a><span class="gn404__hours">${SITE.hoursShort}</span></p>
      ${messengers()}
    </div>
    <div class="gn404__art"><div class="gn404__sheet">${NF_ART}</div></div>
  </div>
  <div class="gn404__more">
    <p class="gn404__label">Каталог фабрики</p>
    <div class="nf-cats">${cats.map((c) => `<a class="dd-card" href="${link(c.href)}">${img(c.img, { sizes: '(min-width: 900px) 300px, 45vw', alt: '' })}<div><b>${esc(c.title)}</b><span>${esc(c.meta)}</span></div></a>`).join('')}</div>
    <nav class="gn404__links" aria-label="Інші розділи">${extra.map(([h, t, i]) => `<a href="${link(h)}">${icon(i)}${esc(t)}</a>`).join('')}</nav>
  </div>
</div></section>`;
  return { title: 'Сторінку не знайдено | Горгани', description: 'Сторінку не знайдено. Перейдіть до каталогу меблів Горгани.', canonical: '/404', active: '', body, cats, robots: 'noindex' };
}
