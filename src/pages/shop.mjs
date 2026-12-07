// Магазин меблевої фурнітури
import { SITE, IMAGES, esc, link, img, icon, arrow, imgUrl, absImg } from '../lib.mjs';
import { crumbs, crumbsLd, leadSection, sectionHead } from '../layout.mjs';
import { reviewsGrid } from '../components.mjs';

export const isLeg = (s) => s.slug.startsWith('opora') || s.slug === 'double';
export const shopPrice = (n) => (Number.isInteger(n) ? `${n} грн` : `${n.toFixed(2).replace('.', ',')} грн`);
const minPrice = (s) => Math.min(...s.variants.map((v) => v.price));
const unitOf = (s) => (/strichka|moldung/.test(s.slug) ? 'за 100 см' : 'за шт.');

function scard(s) {
  const many = new Set(s.variants.map((v) => v.price)).size > 1;
  return `<article class="scard" data-item>
    <div class="scard__img">${img(s.images[0], { sizes: '(min-width: 1100px) 24vw, (min-width: 760px) 32vw, 48vw', alt: s.name })}</div>
    <span class="instock">В наявності</span>
    <h3><a href="${link('/shop/' + s.slug)}">${esc(s.name)}</a></h3>
    <span class="scard__meta">${esc(s.options.map((o) => o.values.join(' / ')).filter(Boolean).slice(0, 2).join(' · '))}</span>
    <span class="scard__price">${many ? '<small class="muted" style="font-weight:600;font-size:.8125rem">від </small>' : ''}${shopPrice(minPrice(s))} <small class="muted" style="font-weight:600;font-size:.8125rem">${unitOf(s)}</small></span>
  </article>`;
}

const shopHero = (ci, title, lead, extra = '') => `<section class="phero phero--media"><div class="container phero__in on-dark">
  ${crumbs(ci)}
  <div class="phero__grid"><div>
    <span class="eyebrow mt-3">Gorgany Furniture · фурнітура</span>
    <h1 class="h1 phero__title">${title}</h1>
    <p class="lead">${lead}</p>
    <div class="phero__actions"><a class="btn btn--primary btn--lg" href="#tovary">До товарів${arrow()}</a><button class="btn btn--ghost btn--lg" type="button" data-lead data-lead-source="shop-wholesale" data-lead-title="Опт і спецзапит по фурнітурі" data-lead-sub="Маєте унікальний запит по фурнітурі чи меблях — залиште номер, і ми передзвонимо.">Опт і спецзапит</button></div>
  </div><div class="phero__img">${img('shop-hero', { sizes: '(min-width: 1024px) 42vw, 100vw', eager: true })}</div></div>
  ${extra}
</div></section>`;

export function shopIndex({ shop, cats }) {
  const ci = [['Головна', '/'], ['Фурнітура', '/shop/']];
  const legs = shop.filter(isLeg), decor = shop.filter((s) => !isLeg(s));
  const body = shopHero(ci, 'Меблева фурнітура <em>для м’яких меблів</em>', 'Меблеві опори, цвяхова й молдингова стрічка, ґудзики Swarovski. Перевірили на власному виробництві, перш ніж пропонувати іншим.') +
  `<section class="section" id="tovary"><div class="container">
    ${sectionHead({ eyebrow: `${legs.length} моделей`, title: 'Меблеві опори', right: `<a class="link" href="${link('/shop/cat/meblevi-opori')}">Усі опори${icon('arrow')}</a>` })}
    <div class="shop-grid">${legs.map(scard).join('')}</div>
    ${sectionHead({ eyebrow: 'Декор', title: 'Стрічки та ґудзики' }).replace('class="section-head', 'class="section-head mt-6')}
    <div class="shop-grid">${decor.map(scard).join('')}</div>
  </div></section>
  <section class="section section--cream"><div class="container split">
    <div class="photo" style="aspect-ratio:4/5">${img('shop-own', { sizes: '(min-width: 960px) 45vw, 100vw' })}</div>
    <div class="stack" style="--stack:1.25rem">
      <span class="eyebrow">Ми меблевий виробник</span>
      <h2 class="h2">Перевірили свій товар, <em>перш ніж пропонувати іншим</em></h2>
      <p class="lead">Mebli Gorgany — постачальник меблевої фурнітури, де ви знайдете якісні комплектуючі для виробництва, оновлення та декорування меблів.</p>
      <div class="rich"><p>У каталозі — меблеві опори, декоративні цвяхові стрічки, молдингові стрічки, меблеві ґудзики та інші елементи, які допоможуть надати меблям завершеного вигляду. Ми постійно розширюємо асортимент, стежимо за сучасними тенденціями та обираємо продукцію, що поєднує якість, надійність і стильний дизайн.</p><p>Якість меблевих опор підтверджуємо власним досвідом: ми використовуємо їх у власному меблевому виробництві. Тому впевнені в їхній міцності й довговічності та пропонуємо лише ті вироби, які відповідають нашим вимогам.</p></div>
      <ul class="rich"><li>Працюємо з меблевими виробництвами, майстрами та приватними клієнтами</li><li>Ми виробник меблів понад 20 років — переконайтеся в нашій якості</li><li>Маєте унікальний запит по фурнітурі чи меблях — телефонуйте нам</li></ul>
      <div class="flex"><a class="btn btn--dark" href="tel:${SITE.phone}" data-contact="phone">${icon('phone')}${SITE.phoneView}</a><a class="link" href="${link('/catalog')}">Наші меблі${icon('arrow')}</a></div>
    </div>
  </div></section>
  <section class="section"><div class="container">
    ${sectionHead({ eyebrow: 'Відгуки', title: 'Що пишуть <em>покупці фурнітури</em>' })}
    ${reviewsGrid(['shop-review-1', 'shop-review-2', 'shop-review-3', 'shop-review-4'], 'Відгук покупця')}
  </div></section>` + leadSection({ title: 'Опт для виробництв <em>і спецзапити</em>', lead: 'Працюємо з меблевими виробництвами та майстрами. Залиште номер — підберемо фурнітуру й розповімо про умови.', source: 'shop-form', kind: 'shop', fields: [['name', 'phone'], 'comment'], button: 'Надіслати запит', o: { commentPh: 'Які позиції й кількість вас цікавлять?' } });
  return { title: 'Меблева фурнітура: опори, цвяхова стрічка, ґудзики Swarovski | Горгани', description: 'Меблеві опори й ніжки (хром, чорний, золото), цвяхова й молдингова стрічка, ґудзики Swarovski для м’яких меблів. Перевірено на власному виробництві. Опт і роздріб, доставка по Україні.', canonical: '/shop/', active: '', body, cats, jsonld: [crumbsLd(ci)], ogImage: absImg('shop-hero') };
}

export function shopCategory({ shop, cats }) {
  const ci = [['Головна', '/'], ['Фурнітура', '/shop/'], ['Меблеві опори', '/shop/cat/meblevi-opori']];
  const legs = shop.filter(isLeg);
  const body = shopHero(ci, 'Меблеві опори <em>й ніжки</em>', 'Опори для диванів, крісел, ліжок, пуфів, тумб і комодів: хром, чорний, золото. Висота від 10 до 30 см, кріплення болтом або саморізом.') +
    `<section class="section" id="tovary"><div class="container"><div class="toolbar"><span class="count"><b>${legs.length}</b> моделей опор</span><a class="link" href="${link('/shop/')}">Уся фурнітура${icon('arrow')}</a></div><div class="shop-grid">${legs.map(scard).join('')}</div></div></section>` +
    leadSection({ title: 'Потрібна партія опор? <em>Порахуємо опт</em>', lead: 'Залиште номер — підберемо модель і висоту під ваші меблі та розповімо про оптові умови.', source: 'shop-cat-form', kind: 'shop', fields: [['name', 'phone'], 'comment'], button: 'Надіслати запит' });
  return { title: 'Меблеві опори та ніжки для меблів — каталог і ціни | Горгани', description: 'Меблеві опори для м’яких і корпусних меблів: хром, чорний, золото, висота 10–30 см. Ніжки для дивана, крісла, ліжка, пуфа. Опт і роздріб, доставка по Україні.', canonical: '/shop/cat/meblevi-opori', active: '', body, cats, jsonld: [crumbsLd(ci)] };
}

export function shopProduct(s, shop, cats) {
  const ci = [['Головна', '/'], ['Фурнітура', '/shop/'], ...(isLeg(s) ? [['Меблеві опори', '/shop/cat/meblevi-opori']] : []), [s.name, '/shop/' + s.slug]];
  const opts = s.options.filter((o) => o.values.length);
  const cfg = { name: s.name, unit: unitOf(s), variants: s.variants.map((v) => ({ sku: v.sku, price: v.price, values: v.values })) };
  const desc = s.description.split('\n').map((l) => l.trim()).filter(Boolean);
  const related = shop.filter((x) => x.slug !== s.slug && isLeg(x) === isLeg(s)).slice(0, 4);
  const body = `<section class="section section--tight" style="padding-top:0"><div class="container">
    ${crumbs(ci)}
    <div class="product">
      <div class="gallery" data-gallery>
        <div class="gallery__stage" data-gallery-stage style="background:#f3f1ee">
          ${s.images.map((id, i) => img(id, { sizes: '(min-width: 1024px) 50vw, 100vw', eager: i === 0, defer: i > 0, cls: i === 0 ? 'is-active' : '', alt: `${s.name} — фото ${i + 1}`, attrs: `data-full="${imgUrl(id)}"` })).join('')}
          ${s.images.length > 1 ? `<button class="gallery__nav gallery__prev" type="button" aria-label="Попереднє фото" data-gallery-prev>${icon('arrowL')}</button><button class="gallery__nav gallery__next" type="button" aria-label="Наступне фото" data-gallery-next>${icon('arrow')}</button>` : ''}
          <span class="gallery__count"><span data-gallery-i>1</span> / ${s.images.length}</span>
          <button class="gallery__zoom" type="button" aria-label="Відкрити фото на весь екран" data-gallery-zoom>${icon('zoom')}</button>
        </div>
        ${s.images.length > 1 ? `<div class="gallery__thumbs">${s.images.map((id, i) => `<button type="button" aria-label="Фото ${i + 1}"${i === 0 ? ' class="is-active"' : ''} data-gallery-thumb="${i}">${img(id, { sizes: '96px', alt: '' })}</button>`).join('')}</div>` : ''}
      </div>
      <div class="pinfo">
        <span class="pinfo__type">${isLeg(s) ? 'Меблева опора' : 'Декор для меблів'} · арт. <span data-sku>${esc(s.variants[0].sku)}</span></span>
        <h1>${esc(s.name)}</h1>
        <div class="pinfo__badges"><span class="instock">В наявності</span>${s.ribbons.map((r) => `<span class="badge">${esc(r)}</span>`).join('')}</div>
        <div class="calc" data-scalc>
          <script type="application/json" data-scalc-config>${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
          <div class="calc__body">
            ${opts.map((o, oi) => `<fieldset class="opt-group" style="border:0;margin:0;padding:0;min-width:0"><legend class="opt__title" style="width:100%"><span>${esc(o.name)}</span><small data-opt-val="${oi}">${esc(o.values[0])}</small></legend><div class="opts">${o.values.map((v, vi) => `<div class="opt"><input type="radio" name="so${oi}" id="so-${oi}-${vi}" value="${esc(v)}" data-opt-name="${esc(o.name)}"${vi === 0 ? ' checked' : ''}${o.values.length === 1 ? ' disabled' : ''}><label for="so-${oi}-${vi}">${esc(v)}</label></div>`).join('')}</div></fieldset>`).join('')}
            <div class="opt-group"><div class="opt__title"><span>Кількість</span><small>${unitOf(s).replace('за ', '')}</small></div><div class="qty"><button type="button" aria-label="Менше" data-qty="-1">−</button><input type="number" min="1" max="9999" value="${isLeg(s) ? 4 : 1}" inputmode="numeric" aria-label="Кількість" data-qty-input><button type="button" aria-label="Більше" data-qty="1">+</button></div></div>
          </div>
          <div class="calc__total">
            <div class="calc__sum"><div><span>Сума</span><b data-calc-total>${shopPrice(s.variants[0].price * (isLeg(s) ? 4 : 1))}</b></div><div class="calc__unit"><span>Ціна ${unitOf(s)}</span><b data-calc-unit>${shopPrice(s.variants[0].price)}</b></div></div>
            <div class="calc__actions"><button class="btn btn--primary btn--lg" type="button" data-lead data-lead-calc data-lead-source="shop-order" data-lead-title="Замовлення: ${esc(s.name)}" data-lead-sub="Залиште номер — підтвердимо наявність і відправимо Новою Поштою.">Замовити${arrow()}</button><a class="btn btn--ghost btn--lg" href="${SITE.social.viber}" data-contact="viber">${icon('viber')}Viber</a></div>
            <p class="calc__note">Оптові ціни для виробництв — за запитом. Доставка по Україні.</p>
          </div>
        </div>
        ${s.attributes.length ? `<h2 class="h4 mt-4">Характеристики</h2><table class="spec mt-1"><tbody>${s.attributes.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
        <h2 class="h4 mt-4">Опис</h2>
        <div class="rich mt-1">${desc.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      </div>
    </div>
  </div></section>
  <section class="section section--cream section--tight"><div class="container">
    ${sectionHead({ eyebrow: 'Схожі товари', title: isLeg(s) ? 'Інші <em>опори</em>' : 'Інший <em>декор</em>', right: `<a class="link" href="${link('/shop/')}">Уся фурнітура${icon('arrow')}</a>` })}
    <div class="shop-grid">${related.map(scard).join('')}</div>
  </div></section>`;
  const jsonld = [crumbsLd(ci), { '@context': 'https://schema.org', '@type': 'Product', name: s.name, sku: s.variants[0].sku, image: s.images.slice(0, 3).map(absImg), description: desc.join(' ').slice(0, 500), brand: { '@type': 'Brand', name: 'Gorgany' }, offers: { '@type': 'AggregateOffer', priceCurrency: 'UAH', lowPrice: minPrice(s), highPrice: Math.max(...s.variants.map((v) => v.price)), offerCount: s.variants.length, availability: 'https://schema.org/InStock' } }];
  return { title: `${s.name} — ${shopPrice(minPrice(s))} ${unitOf(s)} | Фурнітура Горгани`, description: `${s.name}: ${desc[0] || ''}`.replace(/\s+/g, ' ').slice(0, 260), canonical: '/shop/' + s.slug, active: '', body, cats, jsonld, ogImage: absImg(s.images[0]) };
}
