import { SITE, NAV, esc, link, asset, icon, img, messengers, MARK_SVG, uah } from './lib.mjs';

// ---------- форма заявки ----------
// fields: масив ключів: name, phone, city, company, role, comment, link, room, area, pack
const FIELD = {
  name: (o) => `<div class="field"><label for="${o.id}-name">Ваше ім'я</label><input class="input" id="${o.id}-name" name="name" autocomplete="name" required placeholder="Як до вас звертатись"><span class="err">Вкажіть ім'я</span></div>`,
  phone: (o) => `<div class="field"><label for="${o.id}-phone">Телефон</label><input class="input" id="${o.id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 0__ ___ __ __" data-phone><span class="err">Перевірте номер телефону</span></div>`,
  city: (o) => `<div class="field"><label for="${o.id}-city">Місто</label><input class="input" id="${o.id}-city" name="city" autocomplete="address-level2" placeholder="Напр., Львів"></div>`,
  company: (o) => `<div class="field"><label for="${o.id}-company">${esc(o.companyLabel || 'Студія або салон')}</label><input class="input" id="${o.id}-company" name="company" placeholder="${esc(o.companyPh || 'Назва або Instagram')}"></div>`,
  role: (o) => `<div class="field"><label for="${o.id}-role">Хто ви</label><select id="${o.id}-role" name="role">${['Дизайнер інтер\'єру', 'Дилер / салон меблів', 'Інше'].map((r) => `<option${r === o.role ? ' selected' : ''}>${r}</option>`).join('')}</select></div>`,
  comment: (o) => `<div class="field"><label for="${o.id}-comment">${esc(o.commentLabel || 'Коментар (необов\'язково)')}</label><textarea id="${o.id}-comment" name="comment" rows="3" placeholder="${esc(o.commentPh || 'Що вас цікавить?')}"></textarea></div>`,
  link: (o) => `<div class="field"><label for="${o.id}-link">Посилання на фото (необов'язково)</label><input class="input" id="${o.id}-link" name="link" inputmode="url" placeholder="Pinterest, Instagram або інше"></div>`,
  room: (o) => `<div class="field"><label for="${o.id}-room">Тип приміщення</label><select id="${o.id}-room" name="type"><option value="">Оберіть</option><option>Квартира</option><option>Будинок</option><option>Окрема кімната</option><option>Інше приміщення</option></select></div>`,
  area: (o) => `<div class="field"><label for="${o.id}-area">Площа, м²</label><input class="input" id="${o.id}-area" name="area" inputmode="numeric" placeholder="Напр., 60"></div>`,
  pack: (o) => `<div class="field"><label for="${o.id}-pack">Пакет</label><select id="${o.id}-pack" name="pack"><option value="Допоможіть обрати">Допоможіть обрати</option><option>Комплектація</option><option>Візуалізація</option><option>Під ключ</option><option>Меблі за проєктом</option></select></div>`,
};

export function leadForm(o) {
  const id = o.id;
  const fields = o.fields || ['name', 'phone'];
  const rows = [];
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (Array.isArray(f)) rows.push(`<div class="form__row form__row--2">${f.map((k) => FIELD[k](o)).join('')}</div>`);
    else rows.push(FIELD[f](o));
  }
  return `<form class="form" data-lead-form data-source="${esc(o.source)}" data-kind="${esc(o.kind || 'lead')}"${o.type ? ` data-type="${esc(o.type)}"` : ''} novalidate>
    ${rows.join('\n')}
    <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn--primary btn--lg btn--block" type="submit">${esc(o.button || 'Надіслати заявку')}${icon('arrow', 'arrow')}</button>
    <p class="form__note">Натискаючи кнопку, ви погоджуєтесь на обробку персональних даних для зв'язку з вами. Передзвонимо в робочий час: ${SITE.hoursShort}.</p>
    <div class="form-error" role="alert">Не вдалося надіслати заявку. Зателефонуйте нам: <a href="tel:${SITE.phone}">${SITE.phoneView}</a> або напишіть у <a href="${SITE.social.viber}">Viber</a>.</div>
  </form>
  <div class="form-success" role="status" tabindex="-1"><b>Дякуємо! Заявку отримано.</b>Менеджер зв'яжеться з вами найближчим часом${o.successExtra ? '. ' + esc(o.successExtra) : '.'}</div>`;
}

// ---------- шапка ----------
function megaMenu(cats) {
  return `<div class="dropdown dropdown--mega" role="menu">
    ${cats.map((c) => `<a class="dd-card" href="${link(c.href)}" role="menuitem">${img(c.img, { sizes: '190px', alt: '' })}<div><b>${esc(c.title)}</b><span>${esc(c.meta)}</span></div></a>`).join('')}
    <div class="dd-foot"><a href="${link('/catalog')}">Увесь каталог →</a><a href="${SITE.social.instock}" target="_blank" rel="noopener">Меблі в наявності ↗</a><a href="${link('/dizayn-inter-ieru')}">Дизайн інтер'єру →</a></div>
  </div>`;
}

export function header(active, cats) {
  const items = NAV.map((n) => {
    const cur = n.key === active ? ' aria-current="page"' : '';
    if (n.mega || n.children) {
      const dd = n.mega ? megaMenu(cats) : `<div class="dropdown" role="menu">${n.children.map((c) => `<a class="dd-link" href="${link(c.href)}" role="menuitem"><span>${esc(c.label)}<small>${esc(c.sub)}</small></span>${icon('arrow', 'ico')}</a>`).join('')}</div>`;
      return `<li class="nav__item" data-dd><a class="nav__link" href="${link(n.href)}"${cur} aria-haspopup="true" aria-expanded="false">${esc(n.label)}${icon('chev')}</a>${dd}</li>`;
    }
    return `<li class="nav__item"><a class="nav__link" href="${link(n.href)}"${cur}>${esc(n.label)}</a></li>`;
  }).join('');
  return `<a class="skip" href="#main">Перейти до змісту</a>
<header class="header" data-header>
  <div class="container header__in">
    <a class="logo" href="${link('/')}" aria-label="Горгани — на головну"><img src="${asset('logo-light.svg')}" alt="Горгани" width="160" height="34"></a>
    <nav class="nav" aria-label="Головна навігація"><ul class="nav__list">${items}</ul></nav>
    <div class="header__actions">
      <div class="header__phone"><a href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneView}</a><small>${SITE.hoursShort}</small></div>
      <button class="btn btn--primary btn--sm header__cta" type="button" data-lead data-lead-source="header" data-lead-title="Безкоштовна консультація" data-lead-sub="Залиште номер — менеджер передзвонить, підбере модель, розмір і тканину.">Консультація</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-controls="drawer" aria-expanded="false" data-burger><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" data-drawer aria-hidden="true">
  <div class="drawer__bg" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__top"><img src="${asset('logo-light.svg')}" alt="Горгани" width="140" height="30"><button class="drawer__close" type="button" aria-label="Закрити меню" data-drawer-close>${icon('close')}</button></div>
    <nav class="drawer__nav" aria-label="Мобільна навігація">
      <details open><summary>Каталог ${icon('chev')}</summary>
        ${cats.map((c) => `<a href="${link(c.href)}">${esc(c.title)}<span class="muted small">${esc(c.meta)}</span></a>`).join('')}
        <a href="${link('/catalog')}">Увесь каталог</a>
        <a href="${SITE.social.instock}" target="_blank" rel="noopener">Меблі в наявності ↗</a>
      </details>
      <a href="${link('/dizayn-inter-ieru')}">Дизайн інтер'єру</a>
      <details><summary>Співпраця ${icon('chev')}</summary>
        <a href="${link('/dyzayneram')}">Дизайнерам</a><a href="${link('/dyleram')}">Дилерам і салонам</a><a href="${link('/spivpratsia-hub')}">Усі умови</a>
      </details>
      <a href="${link('/about-us')}">Про нас</a>
      <a href="${link('/blog/')}">Блог</a>
      <a href="${link('/contacts')}">Контакти</a>
    </nav>
    <div class="drawer__foot">
      <a class="phone" href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneView}</a>
      <span class="muted small">${SITE.hoursShort}</span>
      ${messengers({ compact: false })}
    </div>
    <div class="drawer__sticky">
      <a class="drawer__call" href="tel:${SITE.phone}" data-contact="phone" aria-label="Подзвонити ${SITE.phoneView}">${icon('phone')}</a>
      <button class="btn btn--primary btn--block" type="button" data-lead data-lead-source="drawer" data-lead-title="Безкоштовна консультація">Залишити заявку${icon('arrow')}</button>
    </div>
  </div>
</div>`;
}

// ---------- підвал ----------
export function footer(cats) {
  const S = SITE.social;
  const soc = [['instagram', S.instagram, 'Instagram'], ['telegram', S.telegram, 'Telegram-канал'], ['youtube', S.youtube, 'YouTube'], ['tiktok', S.tiktok, 'TikTok'], ['facebook', S.facebook, 'Facebook']];
  return `<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <img src="${asset('logo-light.svg')}" alt="Горгани" width="180" height="38" loading="lazy">
        <p>Горгани — комфорт і спокій Карпат у вашому домі. Відчуйте тепло гірського затишку.</p>
        <div class="socials">${soc.map(([i, h, l]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${l}">${icon(i)}</a>`).join('')}</div>
      </div>
      <div><h2>Каталог</h2><ul>
        ${cats.map((c) => `<li><a href="${link(c.href)}">${esc(c.title)}</a></li>`).join('')}
        <li><a href="${S.instock}" target="_blank" rel="noopener">Меблі в наявності ↗</a></li>
      </ul></div>
      <div><h2>Компанія</h2><ul>
        <li><a href="${link('/about-us')}">Про нас</a></li>
        <li><a href="${link('/dizayn-inter-ieru')}">Дизайн інтер'єру</a></li>
        <li><a href="${link('/spivpratsia-hub')}">Співпраця</a></li>
        <li><a href="${link('/dyzayneram')}">Дизайнерам</a></li>
        <li><a href="${link('/dyleram')}">Дилерам</a></li>
        <li><a href="${link('/blog/')}">Блог та рекомендації</a></li>
        <li><a href="${link('/contacts')}">Контакти</a></li>
      </ul></div>
      <div class="footer__contacts"><h2>Шоурум і виробництво</h2>
        <a class="big" href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneView}</a>
        <a href="mailto:${SITE.email}" data-contact="email">${SITE.email}</a>
        <a href="${SITE.mapsUrl}" target="_blank" rel="noopener">${esc(SITE.address)}</a>
        <span>${SITE.hours.map(([d, h]) => `${d}: ${h}`).join('<br>')}</span>
      </div>
    </div>
    <div class="footer__bottom"><span>© ${new Date().getFullYear()} Горгани. Всі права захищено.</span><span>Український виробник м'яких і корпусних меблів · з 2003 року</span></div>
  </div>
</footer>`;
}

// ---------- глобальні модалки, плаваючі елементи ----------
function globalUI() {
  const S = SITE.social;
  return `
<div class="modal" id="lead-modal" data-modal aria-hidden="true">
  <div class="modal__bg" data-modal-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
    <button class="modal__close" type="button" aria-label="Закрити" data-modal-close>${icon('close')}</button>
    <h2 class="modal__title" id="lead-modal-title" data-lead-title-el>Безкоштовна консультація</h2>
    <p class="modal__sub" data-lead-sub-el>Залиште номер — менеджер передзвонить і відповість на всі запитання.</p>
    <div class="modal__summary" data-lead-summary-el></div>
    ${leadForm({ id: 'm', source: 'modal', button: 'Чекаю на дзвінок', fields: ['name', 'phone', 'comment'] })}
    <div class="modal__alt">Або напишіть нам у месенджер — відповідаємо в робочий час:${messengers({ light: true })}</div>
  </div>
</div>

<div class="modal modal--quiz" id="quiz-modal" data-modal aria-hidden="true">
  <div class="modal__bg" data-modal-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="quiz-title">
    <button class="modal__close" type="button" aria-label="Закрити" data-modal-close>${icon('close')}</button>
    <h2 class="modal__title" id="quiz-title">Підберемо меблі під ваш інтер'єр</h2>
    <p class="modal__sub">3 короткі питання — і менеджер підготує варіанти моделей, тканин і розрахунок.</p>
    <div class="quiz__progress" aria-hidden="true"><span data-quiz-bar></span></div>
    <form data-quiz novalidate>
      <div class="quiz__step is-active" data-step="1">
        <p class="quiz__q">Що плануєте замовити?</p>
        <div class="quiz__opts quiz__opts--3">
          ${[['sofa', 'Диван', 'прямий, кутовий, модульний'], ['bed', 'Ліжко', 'з підйомним механізмом'], ['armchair', 'Крісло', 'розкладне чи нерозкладне'], ['chair', 'Стільці', 'для кухні та їдальні'], ['layers', 'Комплект', 'кілька меблів разом'], ['pencil', 'Дизайн інтер\'єру', 'проєкт під ключ']].map(([ic, t, s], i) => `<div class="quiz__opt"><input type="radio" name="what" id="qw${i}" value="${t}"><label for="qw${i}">${icon(ic)}${t}<small>${s}</small></label></div>`).join('')}
        </div>
      </div>
      <div class="quiz__step" data-step="2">
        <p class="quiz__q">Який розмір вам потрібен?</p>
        <div class="quiz__opts">
          ${[['Стандартний розмір з каталогу', 'оберемо з наявних розмірів моделі'], ['Індивідуальні розміри', 'виготовимо під ваш простір'], ['Повторити модель за фото', 'Pinterest, Instagram тощо'], ['Ще не знаю — потрібна порада', 'менеджер підкаже']].map(([t, s], i) => `<div class="quiz__opt"><input type="radio" name="size" id="qs${i}" value="${t}"><label for="qs${i}">${t}<small>${s}</small></label></div>`).join('')}
        </div>
        <p class="quiz__q mt-4">Коли плануєте покупку?</p>
        <div class="seg">${['Найближчим часом', 'Протягом 1–2 місяців', 'Поки обираю'].map((t, i) => `<input type="radio" name="when" id="qt${i}" value="${t}"><label for="qt${i}">${t}</label>`).join('')}</div>
      </div>
      <div class="quiz__step" data-step="3">
        <p class="quiz__q">Куди надіслати підбірку?</p>
        <div class="form">
          <div class="form__row form__row--2">
            <div class="field"><label for="qz-name">Ваше ім'я</label><input class="input" id="qz-name" name="name" autocomplete="name" required><span class="err">Вкажіть ім'я</span></div>
            <div class="field"><label for="qz-phone">Телефон</label><input class="input" id="qz-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 0__ ___ __ __" data-phone><span class="err">Перевірте номер телефону</span></div>
          </div>
          <div class="field"><span class="label">Зручний спосіб зв'язку</span>
            <div class="seg">${['Дзвінок', 'Viber', 'Telegram', 'WhatsApp'].map((t, i) => `<input type="radio" name="via" id="qv${i}" value="${t}"${i === 0 ? ' checked' : ''}><label for="qv${i}">${t}</label>`).join('')}</div>
          </div>
          <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="form__note">Натискаючи кнопку, ви погоджуєтесь на обробку персональних даних для зв'язку з вами.</p>
          <div class="form-error" role="alert">Не вдалося надіслати заявку. Зателефонуйте: <a href="tel:${SITE.phone}">${SITE.phoneView}</a>.</div>
        </div>
      </div>
      <div class="quiz__nav">
        <button class="btn btn--ghost" type="button" data-quiz-back hidden>${icon('arrowL')} Назад</button>
        <button class="btn btn--primary" type="button" data-quiz-next style="margin-left:auto">Далі ${icon('arrow', 'arrow')}</button>
        <button class="btn btn--primary" type="submit" data-quiz-submit hidden style="margin-left:auto">Отримати підбірку ${icon('arrow', 'arrow')}</button>
      </div>
    </form>
    <div class="form-success" role="status" tabindex="-1"><b>Дякуємо! Заявку отримано.</b>Менеджер зв'яжеться з вами найближчим часом і надішле варіанти під ваш запит.</div>
  </div>
</div>

<div class="lb" data-lb role="dialog" aria-modal="true" aria-label="Перегляд фото">
  <button class="lb__btn lb__close" type="button" aria-label="Закрити" data-lb-close>${icon('close')}</button>
  <button class="lb__btn lb__prev" type="button" aria-label="Попереднє фото" data-lb-prev>${icon('arrowL')}</button>
  <img alt="" data-lb-img>
  <button class="lb__btn lb__next" type="button" aria-label="Наступне фото" data-lb-next>${icon('arrow')}</button>
  <p class="lb__cap" data-lb-cap></p>
</div>

<div class="fab" data-fab>
  <div class="fab__menu" id="fab-menu">
    <p>Зв'язатися з нами</p>
    <a href="tel:${SITE.phone}" data-contact="phone">${icon('phone')}Подзвонити</a>
    <a href="${S.viber}" data-contact="viber">${icon('viber')}Viber</a>
    <a href="${S.telegram}" target="_blank" rel="noopener" data-contact="telegram">${icon('telegram')}Telegram</a>
    <a href="${S.whatsapp}" target="_blank" rel="noopener" data-contact="whatsapp">${icon('whatsapp')}WhatsApp</a>
    <button type="button" data-lead data-lead-source="fab" data-lead-title="Передзвонимо вам">${icon('chat')}Замовити дзвінок</button>
  </div>
  <button class="fab__btn" type="button" aria-label="Зв'язатися з нами" aria-expanded="false" aria-controls="fab-menu" data-fab-btn>${icon('chat', 'chat')}${icon('close', 'x')}</button>
</div>

<nav class="mbar" data-mbar aria-label="Швидкий зв'язок">
  <a href="tel:${SITE.phone}" data-contact="phone">${icon('phone')}Дзвінок</a>
  <a href="${S.viber}" data-contact="viber">${icon('viber')}Viber</a>
  <a href="${S.telegram}" target="_blank" rel="noopener" data-contact="telegram">${icon('telegram')}Telegram</a>
  <button class="mbar__cta" type="button" data-lead data-lead-source="mobile-bar" data-lead-title="Безкоштовна консультація">${icon('chat')}Заявка</button>
</nav>
<div class="toast" data-toast role="status" aria-live="polite"></div>`;
}

// ---------- сторінка ----------
export function page({ title, description, canonical, active, body, cats, jsonld = [], ogImage, robots, extraHead = '' }) {
  const url = SITE.domain + canonical;
  const og = ogImage || `${SITE.domain}/assets/img/home-hero.webp`;
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">${extraHead ? '\n' + extraHead : ''}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${robots ? `<meta name="robots" content="${robots}">` : ''}
<meta name="theme-color" content="#0d0d0d">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Меблі Горгани">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${asset('apple-touch-icon.png')}">
<link rel="preload" href="${asset('fonts/manrope-cyrillic-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/kyivtype-sans-medium.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/main.css')}?v=${BUILD_ID}">

<script>document.documentElement.classList.add('js');window.GORGANY={endpoint:${JSON.stringify(SITE.formEndpoint)},ga:${JSON.stringify(SITE.ga)},pixel:${JSON.stringify(SITE.pixel)},phone:${JSON.stringify(SITE.phoneView)}};</script>
${ld}
</head>
<body class="on-dark">
${header(active, cats)}
<main id="main">
${body}
</main>
${footer(cats)}
${globalUI()}
<script src="${asset('js/main.js')}?v=${BUILD_ID}" defer></script>
</body>
</html>`;
}
export const BUILD_ID = Date.now().toString(36);

// ---------- секційні блоки ----------
export function sectionHead({ eyebrow, title, lead, right = '', center = false, tag = 'h2' }) {
  return `<div class="section-head${right ? ' section-head--row' : ''}"${center ? ' style="margin-inline:auto;text-align:center;justify-items:center"' : ''}>
    <div class="stack" style="--stack:1rem">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<${tag} class="h2">${title}</${tag}>${lead ? `<p class="lead">${lead}</p>` : ''}</div>${right}</div>`;
}

export function crumbs(items) {
  return `<nav aria-label="Хлібні крихти"><ol class="crumbs">${items.map(([l, h], i) => i === items.length - 1 ? `<li aria-current="page">${esc(l)}</li>` : `<li><a href="${link(h)}">${esc(l)}</a></li>`).join('')}</ol></nav>`;
}
export function crumbsLd(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, h], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.domain + (h === '/' ? '/' : h) })) };
}

export function faqBlock(items, { eyebrow = 'Питання та відповіді', title = 'Відповідаємо на те, що питають <em>найчастіше</em>', dark = false, aside = '', help = true } = {}) {
  return `<section class="section ${dark ? 'section--dark' : ''}" id="faq">
  <div class="container faq-grid">
    <div class="stack" style="--stack:1.25rem"><span class="eyebrow">${eyebrow}</span><h2 class="h2">${title}</h2>${aside}</div>
    <div class="acc">${items.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><div class="acc__body">${f.html || `<p>${esc(f.a)}</p>`}</div></details>`).join('')}</div>
    ${help ? `<div class="card phelp faq-help"><h3 class="h4">Не знайшли відповіді?</h3><p class="small muted">Напишіть або зателефонуйте — підкажемо з моделлю, розміром і тканиною. ${SITE.hoursShort}.</p><a class="phelp__tel" href="tel:${SITE.phone}" data-contact="phone">${icon('phone')}${SITE.phoneView}</a>${messengers({ light: true })}</div>` : ''}
  </div></section>`;
}
export function faqLd(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a || f.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })) };
}

export function leadSection({ id = 'zayavka', eyebrow = 'Безкоштовна консультація', title, lead, source, fields, button, kind, type, extraLeft = '', formTitle = 'Залишити заявку', formSub = 'Передзвонимо протягом робочого дня', o = {} }) {
  return `<section class="section" id="${id}">
  <div class="container">
    <div class="lead-panel">
      <div class="on-dark">
        <span class="eyebrow">${esc(eyebrow)}</span>
        <h2 class="h2 mt-2">${title}</h2>
        ${lead ? `<p class="lead mt-2">${lead}</p>` : ''}
        ${extraLeft}
        <div class="lead-panel__contacts">
          <div class="contact-line">${icon('phone')}<a href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneView}</a></div>
          <div class="contact-line">${icon('mail')}<a href="mailto:${SITE.email}" data-contact="email">${SITE.email}</a></div>
          <div class="contact-line">${icon('pin')}<span>${esc(SITE.address)}</span></div>
        </div>
        ${messengers()}
      </div>
      <div class="form-card">
        <h3 class="h3">${esc(formTitle)}</h3>
        <p class="muted small mt-1">${esc(formSub)}</p>
        <div class="mt-3">${leadForm({ id: 'f-' + id + '-' + source, source, fields, button, kind, type, ...o })}</div>
      </div>
    </div>
  </div></section>`;
}

export function priceFromLabel(n) { return `від ${uah(n)}`; }
export { MARK_SVG };
