// Повторно використовувані блоки сторінок
import { SITE, esc, fmt, uah, plural, link, img, icon, arrow, imgUrl } from './lib.mjs';
import { ORDER_TERMS, PREPAY, DELIVERY } from './content.mjs';

export const TYPE_LABEL = { corner: 'Кутовий диван', straight: 'Прямий диван', bed: 'Ліжко', armchair: 'Крісло', chair: 'Стілець' };
export const typeOf = (p) => (p.cat === 'sofa' ? TYPE_LABEL[p.type] : TYPE_LABEL[p.cat]);
export const CAT_PAGE = { sofa: ['/sofas-catalog', 'Дивани'], bed: ['/bed-catalog', 'Ліжка'], armchair: ['/krisla-catalog', 'Крісла та стільці'], chair: ['/krisla-catalog', 'Крісла та стільці'] };
export const PREPAY_FOR = (p) => (p.cat === 'sofa' ? (p.type === 'corner' ? 8000 : 6000) : p.cat === 'bed' ? 8000 : p.cat === 'armchair' ? 1000 : null);

// ---------- картка товару ----------
export function pcard(p, { sizes = '(min-width: 1240px) 24vw, (min-width: 900px) 31vw, 48vw', i = 0 } = {}) {
  const altImg = p.gallery.find((g) => g !== p.cover) || p.interior[0];
  const filter = p.cat === 'sofa' ? p.type : p.cat;
  const unit = p.cat === 'chair' ? ' / шт' : '';
  return `<article class="pcard" data-item data-filter="${filter}" data-price="${p.priceFrom}" data-order="${i}">
    <div class="pcard__img">${img(p.cover, { sizes, alt: `${p.name} — ${typeOf(p).toLowerCase()} від виробника Горгани` })}${altImg ? img(altImg, { sizes, cls: 'alt', alt: '' }) : ''}${p.top ? '<span class="pcard__badge pcard__badge--amber">Хіт</span>' : ''}</div>
    <div class="pcard__body">
      <span class="pcard__type">${typeOf(p)}</span>
      <h3 class="pcard__name"><a href="${link('/' + p.slug)}">${esc(p.short)}</a></h3>
      <p class="pcard__desc">${esc(p.subtitle)}</p>
      <div class="pcard__foot"><span class="pcard__price price"><small>від</small>${uah(p.priceFrom)}${unit}</span><span class="pcard__cta" aria-hidden="true">Розрахувати ${icon('arrow')}</span></div>
    </div>
  </article>`;
}

export function scrollerSection({ id, eyebrow, title, lead, items, cls = '', more }) {
  return `<section class="section ${cls}" id="${id}">
  <div class="container">
    <div class="section-head section-head--row">
      <div class="stack" style="--stack:1rem">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h2 class="h2">${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>
      <div class="flex">${more ? `<a class="link" href="${link(more[0])}">${esc(more[1])}${icon('arrow')}</a>` : ''}<div class="scroller-nav" data-scroller-nav="${id}-s"><button class="icon-btn" type="button" aria-label="Гортати назад" data-dir="-1">${icon('arrowL')}</button><button class="icon-btn" type="button" aria-label="Гортати вперед" data-dir="1">${icon('arrow')}</button></div></div>
    </div>
    <div class="scroller" id="${id}-s" tabindex="0" aria-label="${esc(title.replace(/<[^>]+>/g, ''))}">${items.map((p, i) => pcard(p, { sizes: '(min-width: 900px) 24vw, 70vw', i })).join('')}</div>
  </div></section>`;
}

// ---------- сітка каталогу з фільтрами ----------
export function catalogGrid(list, { chips = [], id = 'grid' } = {}) {
  const counts = (f) => list.filter((p) => (p.cat === 'sofa' ? p.type : p.cat) === f).length;
  return `<div data-catalog>
    <div class="toolbar">
      ${chips.length ? `<div class="chips" role="group" aria-label="Фільтр за типом">
        <button class="chip" type="button" aria-pressed="true" data-chip="all">Усі <sup>${list.length}</sup></button>
        ${chips.map(([f, l]) => `<button class="chip" type="button" aria-pressed="false" data-chip="${f}">${l} <sup>${counts(f)}</sup></button>`).join('')}
      </div>` : `<span class="count"><b data-count>${list.length}</b> ${plural(list.length, 'модель', 'моделі', 'моделей')}</span>`}
      <div class="flex">${chips.length ? `<span class="count"><b data-count>${list.length}</b> ${plural(list.length, 'модель', 'моделі', 'моделей')}</span>` : ''}
        <label class="select"><span class="sr-only">Сортування</span><select data-sort><option value="pop">Спершу популярні</option><option value="asc">Спершу дешевші</option><option value="desc">Спершу дорожчі</option></select></label>
      </div>
    </div>
    <div class="products products--4" id="${id}">${list.map((p, i) => pcard(p, { i })).join('')}</div>
  </div>`;
}

// ---------- блок «індивідуальне виготовлення» ----------
export function customBand({ title = 'Не знайшли <em>ту саму</em> модель?', text = 'Надішліть фото з інтернету чи Pinterest — виготовимо ідентично, адже маємо власне виробництво. Розмір, тканину й наповнення підберемо під ваш простір.', source = 'custom-order', image = 'production' } = {}) {
  return `<section class="section section--tight"><div class="container">
    <div class="band reveal">
      <div class="band__img">${img(image, { sizes: '(min-width: 960px) 50vw, 100vw', alt: 'Власне виробництво меблів Горгани в Коломиї' })}</div>
      <div class="band__body on-dark">
        <span class="eyebrow">Індивідуальне виготовлення</span>
        <h2 class="h2">${title}</h2>
        <p class="lead">${text}</p>
        <div class="flex mt-1">
          <button class="btn btn--primary btn--lg" type="button" data-lead data-lead-source="${esc(source)}" data-lead-title="Виготовимо за вашим фото" data-lead-sub="Залиште номер і додайте посилання на фото в коментарі — менеджер порахує вартість і терміни." data-lead-comment="Посилання на фото / побажання">Надіслати фото моделі ${arrow()}</button>
          <a class="btn btn--ghost btn--lg" href="${SITE.social.viber}" data-contact="viber">${icon('viber')}Написати у Viber</a>
        </div>
      </div>
    </div>
  </div></section>`;
}

// ---------- умови замовлення ----------
export function orderTerms() {
  return `<ol class="order-terms">${ORDER_TERMS.map((t) => `<li><div><b>${esc(t.t)}</b><p>${esc(t.d)}</p></div></li>`).join('')}</ol>`;
}
export function prepayGrid(current = '') {
  return `<div class="prepay">${PREPAY.map(([k, v]) => `<div${k === current ? ' class="is-current" aria-current="true"' : ''}><b>${v}</b>${k}</div>`).join('')}</div>`;
}
export function deliveryHtml() {
  return `<p>${esc(DELIVERY.intro)}</p><ul>${DELIVERY.ways.map((w) => `<li>${esc(w)}</li>`).join('')}</ul><p>${esc(DELIVERY.terms)}</p><p>${esc(DELIVERY.price)}</p>`;
}
export function monoNote() {
  return `<div class="mono-note">${icon('mono')}<div><b>Безвідсоткова покупка частинами з monobank.</b> Щоб скористатися, напишіть менеджеру.</div></div>`;
}

// ---------- відгуки (скріншоти) ----------
export function reviewsGrid(ids, label = 'Відгук клієнта') {
  return `<div class="reviews" data-lb-group>${ids.map((id, i) => `<button type="button" data-lb-src="${imgUrl(id)}" aria-label="${esc(label)} ${i + 1}: збільшити">${img(id, { sizes: '(min-width: 1100px) 25vw, 70vw' })}</button>`).join('')}</div>`;
}

export function clientsGrid(clients) {
  return `<div class="clients reveal-stagger">${clients.map((c) => `<div class="client">${img(c.img, { sizes: '96px', alt: `${c.name} — меблі Горгани для закладу` })}<div><small>${esc(c.type)}</small><b>${esc(c.name)}</b><p>${esc(c.text)}</p></div></div>`).join('')}</div>`;
}

export function stepsBlock(steps, cls = 'steps--4') {
  return `<div class="steps ${cls} reveal-stagger">${steps.map((s) => `<div class="step"><h3>${esc(s.title || s[0])}</h3><p>${esc(s.text || s[1])}</p></div>`).join('')}</div>`;
}

export function catalogCards(pdf, cats) {
  return `<div class="catalogs reveal-stagger">${cats.map((c) => `<div class="catalog-card">${img(c.img, { sizes: '(min-width: 760px) 30vw, 100vw' })}<div class="catalog-card__b"><small>${esc(c.meta)}</small><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>
    <div class="catalog-card__a"><a class="btn btn--dark btn--sm" href="${pdf[c.key].view}" target="_blank" rel="noopener" data-contact="pdf-view">${icon('eye')}Дивитись</a><a class="btn btn--ghost btn--sm" href="${pdf[c.key].dl}" target="_blank" rel="noopener" data-contact="pdf-download">${icon('download')}Завантажити</a></div></div></div>`).join('')}</div>`;
}

export const fmtUah = uah;
export { fmt };
