// Сторінка товару: дивани, ліжка (калькулятор опцій), крісла, стільці (калькулятор кількості)
import { SITE, IMAGES, esc, fmt, uah, link, img, icon, arrow, imgUrl, absImg } from '../lib.mjs';
import { crumbs, crumbsLd, faqBlock, faqLd, leadSection } from '../layout.mjs';
import { typeOf, CAT_PAGE, PREPAY_FOR, orderTerms, prepayGrid, deliveryHtml, monoNote, scrollerSection } from '../components.mjs';
import { SOFTNESS } from '../content.mjs';

// ---------- розбір опису з оригіналу ----------
export function parseDesc(text = '') {
  const out = { intro: [], specs: [], perks: [], perksTitle: 'Переваги моделі', cta: '' };
  let mode = 'intro';
  let para = [];
  const flush = () => { if (para.length) { out.intro.push(para.join(' ')); para = []; } };
  for (const raw of text.replace(/\*\*/g, '').split('\n')) {
    const cont = /^\s+\S/.test(raw);
    const line = raw.replace(/^\s*\*\s+/, '').trim();
    if (!line) { if (mode === 'intro') flush(); continue; }
    if (/^Основні характеристики:?$/i.test(line)) { flush(); mode = 'specs'; continue; }
    if (/^Переваги( моделі)?:?$/i.test(line)) { flush(); mode = 'perks'; continue; }
    if (/^Залиште свій номер/i.test(line)) { flush(); out.cta = line; mode = 'end'; continue; }
    if (mode === 'intro') para.push(line);
    else if (mode === 'specs') {
      const m = line.match(/^([^:]{2,48}):\s*(.+)$/);
      if (m && !cont) out.specs.push([m[1].trim(), m[2].trim()]);
      else if (out.specs.length) out.specs[out.specs.length - 1][1] += '; ' + line;
    } else if (mode === 'perks') {
      const m = line.match(/^([^:]{3,40}):\s*(.+)$/);
      out.perks.push(m ? { b: m[1], t: m[2] } : { t: line });
    }
  }
  flush();
  return out;
}

export function parseSoftness(text = '') {
  if (!text) return null;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const m = lines[0].match(/\(([^)]+)\)/);
  const key = m ? m[1].trim().toLowerCase().replace(/\s+/g, '') : '';
  const idx = SOFTNESS.findIndex((s) => s.k.toLowerCase() === key);
  if (idx < 0) return null;
  const bullets = lines.slice(1).filter((l) => l.startsWith('-')).map((l) => l.replace(/^-\s*/, '')).filter((l) => !/^Приклад/i.test(l));
  const example = lines.find((l) => /^-\s*Приклад/i.test(l));
  return { idx, level: SOFTNESS[idx], bullets, example: example ? example.replace(/^-\s*Приклад:\s*/i, '') : '' };
}

// ---------- галерея ----------
function gallery(p) {
  const ids = p.gallery.length ? p.gallery : [p.cover];
  const sizes = '(min-width: 1024px) 56vw, 100vw';
  return `<div class="gallery" data-gallery>
    <div class="gallery__stage" data-gallery-stage>
      ${ids.map((id, i) => img(id, { sizes, eager: i === 0, defer: i > 0, cls: i === 0 ? 'is-active' : '', attrs: `data-full="${imgUrl(id)}"` })).join('')}
      ${ids.length > 1 ? `<button class="gallery__nav gallery__prev" type="button" aria-label="Попереднє фото" data-gallery-prev>${icon('arrowL')}</button><button class="gallery__nav gallery__next" type="button" aria-label="Наступне фото" data-gallery-next>${icon('arrow')}</button>` : ''}
      <span class="gallery__count" aria-live="polite"><span data-gallery-i>1</span> / ${ids.length}</span>
      <button class="gallery__zoom" type="button" aria-label="Відкрити фото на весь екран" data-gallery-zoom>${icon('zoom')}</button>
    </div>
    ${ids.length > 1 ? `<div class="gallery__thumbs" role="tablist" aria-label="Фото моделі">${ids.map((id, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="Фото ${i + 1}"${i === 0 ? ' class="is-active"' : ''} data-gallery-thumb="${i}">${img(id, { sizes: '96px', alt: '' })}</button>`).join('')}</div>` : ''}
  </div>`;
}

// ---------- калькулятор: опції (дивани, ліжка) ----------
function calcOptions(p) {
  const cfg = { kind: 'options', name: p.name, groups: p.groups.map((g) => ({ title: g.title, role: g.role, items: g.items.map((i) => [i.label, i.value]) })) };
  const minOf = (g) => Math.min(...g.items.map((i) => i.value));
  const groupHtml = p.groups.map((g, gi) => {
    const sel = g.role === 'size' ? g.items.findIndex((i) => i.value === minOf(g)) : g.items.findIndex((i) => i.value === 0) >= 0 ? g.items.findIndex((i) => i.value === 0) : 0;
    const tip = g.role === 'size' ? (p.cat === 'sofa' && g.title === 'Розмір' ? 'Потрібен інший розмір або конфігурація? Виготовимо під ваш простір — напишіть у коментарі до заявки.' : p.cat === 'bed' ? 'Розмір спального місця: ширина × довжина (190 або 200 см).' : '')
      : g.role === 'fabric' ? 'Не знаєте, яку категорію обрати? Надішлемо відеопрезентацію та взірці тканин додому.' : '';
    return `<fieldset class="opt-group" style="border:0;margin:0;padding:0;min-width:0">
      <legend class="opt__title" style="width:100%"><span>${esc(g.title)}</span><small data-opt-val="${gi}">${esc(g.items[sel].label)}</small></legend>
      <div class="opts">${g.items.map((it, ii) => {
        const id = `o-${gi}-${ii}`;
        const price = g.role === 'size' ? uah(it.value) : it.value ? `+${uah(it.value)}` : 'без доплати';
        return `<div class="opt"><input type="radio" name="g${gi}" id="${id}" value="${ii}"${ii === sel ? ' checked' : ''}><label for="${id}">${esc(it.label)}<small>${price}</small></label></div>`;
      }).join('')}</div>
      ${tip ? `<p class="opt__tip">${esc(tip)}</p>` : ''}
    </fieldset>`;
  }).join('');
  return calcShell(p, cfg, groupHtml);
}

// ---------- калькулятор: кількість (крісла, стільці) ----------
function calcQty(p) {
  const pr = p.pricing;
  const cfg = { kind: 'qty', name: p.name, cat: p.cat, pricing: pr };
  const variants = pr.variants;
  let html = '';
  if (variants) {
    html += `<fieldset class="opt-group" style="border:0;margin:0;padding:0;min-width:0">
      <legend class="opt__title" style="width:100%"><span>${esc(pr.variantTitle || 'Виконання')}</span><small data-opt-val="v">${esc(variants[0].label)}</small></legend>
      <div class="opts">${variants.map((v, i) => `<div class="opt"><input type="radio" name="variant" id="v-${i}" value="${i}"${i === 0 ? ' checked' : ''}><label for="v-${i}">${esc(v.label)}<small>${uah(v.base)}</small></label></div>`).join('')}</div>
      <p class="opt__tip" data-variant-tip>${esc(variants[0].tip || '')}</p>
    </fieldset>`;
  }
  const step0 = variants ? (variants[0].step ?? pr.step) : pr.step;
  const fabrics = [0, 1, 2, 3, 4, 5];
  html += `<fieldset class="opt-group" style="border:0;margin:0;padding:0;min-width:0">
    <legend class="opt__title" style="width:100%"><span>Категорія тканини</span><small data-opt-val="f">0 категорія</small></legend>
    <div class="opts">${fabrics.map((f) => `<div class="opt"><input type="radio" name="fabric" id="f-${f}" value="${f}"${f === 0 ? ' checked' : ''}><label for="f-${f}">${f === 5 ? 'Індивідуальна' : `${f} категорія`}<small data-fabric-add="${f}">${f ? `+${uah(step0 * f)}` : 'базова'}</small></label></div>`).join('')}</div>
    <p class="opt__tip">${p.advice ? esc(p.advice) + ' ' : ''}Індивідуальна тканина рахується як 5 категорія. Взірці покажемо у <a href="${SITE.social.telegram}" target="_blank" rel="noopener" style="text-decoration:underline">Telegram-каналі</a> або надішлемо додому.</p>
  </fieldset>
  <div class="opt-group">
    <div class="opt__title"><span>Кількість</span><small>${p.cat === 'chair' ? 'стільців' : 'крісел'}</small></div>
    <div class="flex"><div class="qty"><button type="button" aria-label="Менше" data-qty="-1">−</button><input type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Кількість" data-qty-input><button type="button" aria-label="Більше" data-qty="1">+</button></div></div>
    ${pr.tiers || pr.ladder ? `<p class="calc__hint mt-2" data-qty-hint></p>` : ''}
  </div>`;
  return calcShell(p, cfg, html);
}

function calcShell(p, cfg, inner) {
  const prepay = PREPAY_FOR(p);
  return `<div class="calc" data-calc id="calc">
    <script type="application/json" data-calc-config>${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
    <div class="calc__body">${inner}</div>
    <div class="calc__total">
      <div class="calc__sum">
        <div><span>Вартість у вибраній комплектації</span><b data-calc-total>${uah(p.priceFrom)}</b></div>
        ${p.kind === 'qty' ? `<div class="calc__unit"><span>За одиницю</span><b data-calc-unit>${uah(p.priceFrom)}</b></div>` : prepay ? `<div class="calc__unit"><span>Завдаток для запуску</span><b>${uah(prepay)}</b></div>` : ''}
      </div>
      <div class="calc__actions">
        <button class="btn btn--primary btn--lg" type="button" data-lead data-lead-calc data-lead-source="product-calc" data-lead-title="Замовлення: ${esc(p.name)}" data-lead-sub="Залиште номер — менеджер підтвердить вартість, терміни й допоможе з тканиною.">Замовити ${arrow()}</button>
        <button class="btn btn--ghost btn--lg" type="button" data-lead data-lead-calc data-lead-source="product-question" data-lead-title="Питання щодо моделі ${esc(p.short)}" data-lead-sub="Підкажемо щодо розміру, тканини й механізму. Передзвонимо в робочий час.">Консультація</button>
      </div>
      <div class="calc__links">
        <a href="${SITE.social.telegram}" target="_blank" rel="noopener" data-contact="telegram">${icon('swatch')}Взірці тканин</a>
        ${p.model3d ? `<a href="${p.model3d}" target="_blank" rel="noopener" data-contact="3d">${icon('cube')}3D-моделі для дизайнерів</a>` : ''}
        ${p.dims.length ? `<a href="#rozmiry">${icon('ruler')}Розміри</a>` : ''}
        <a href="${SITE.social.viber}" data-contact="viber">${icon('viber')}Viber</a>
      </div>
      <p class="calc__note">Ціна орієнтовна для обраних параметрів. Остаточну вартість, терміни й дату доставки погоджуємо з менеджером перед договором.</p>
    </div>
  </div>`;
}

const specTable = (rows) => `<table class="spec"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;

function softnessCard(s) {
  return `<div class="card" style="gap:.5rem">
    <span class="eyebrow eyebrow--plain">Рівень м'якості</span>
    <h3 class="h4">${esc(s.level.t)} <span class="muted" style="font-weight:600">· ${esc(s.level.k)}</span></h3>
    <div class="softness" role="img" aria-label="М'якість ${s.idx + 1} з 5">${SOFTNESS.map((_, i) => `<span${i <= s.idx ? ' class="on"' : ''}></span>`).join('')}</div>
    <div class="softness-legend"><span>Жорсткий</span><span>Ультрам'який</span></div>
    ${s.bullets.length ? `<div class="rich small mt-1"><ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>` : ''}
  </div>`;
}

const lbButtons = (ids, sizes) => ids.map((id) => `<button type="button" data-lb-src="${imgUrl(id)}" data-lb-cap="${esc(IMAGES[id]?.alt.replace(/\s+/g, ' ') || '')}" aria-label="Збільшити фото">${img(id, { sizes })}</button>`).join('');

export function productPage(p, all, cats) {
  const [catHref, catTitle] = CAT_PAGE[p.cat];
  const crumbItems = [['Головна', '/'], ['Каталог', '/catalog'], [catTitle, catHref], [p.name, '/' + p.slug]];
  const d = p.kind === 'options' ? parseDesc(p.description) : null;
  const soft = p.kind === 'options' ? parseSoftness(p.softness) : null;
  const unit = p.cat === 'chair' ? ' за шт.' : '';

  const badges = [['factory', 'Власне виробництво'], ['shield', 'Гарантія 24 міс.'], p.kind === 'options' ? ['ruler', 'Індивідуальні розміри'] : ['clock', 'Виготовлення 30 днів'], ['truck', 'Доставка по Україні']];

  const head = `<section class="section section--tight" style="padding-top:0">
  <div class="container">
    ${crumbs(crumbItems)}
    <div class="product">
      ${gallery(p)}
      <div class="pinfo">
        <span class="pinfo__type">${typeOf(p)}${p.top ? ' · хіт продажів' : ''}</span>
        <h1>${esc(p.name)}</h1>
        <p class="pinfo__sub">${esc(p.subtitle)}</p>
        <p class="pinfo__from"><span>від</span> <b>${uah(p.priceFrom)}</b>${unit ? `<span>${unit}</span>` : ''}${PREPAY_FOR(p) ? `<span class="muted"> · завдаток ${uah(PREPAY_FOR(p))}, решта після доставки</span>` : ''}</p>
        <div class="pinfo__badges">${badges.map(([i, t]) => `<span class="badge">${icon(i)}${t}</span>`).join('')}</div>
        ${p.kind === 'options' ? calcOptions(p) : calcQty(p)}
        <div class="pperks"><div><b>24 міс.</b>гарантія</div><div><b>з 2003</b>виробляємо меблі</div><div><b>вся Україна</b>доставка</div></div>
        ${monoNote()}
      </div>
    </div>
  </div></section>`;

  // ---- опис ----
  let about = '';
  if (p.kind === 'options') {
    const specs = d.specs.filter(([k]) => !/^Розміри$/i.test(k) || true);
    about = `<section class="section section--cream" id="opys">
    <div class="container ptabs">
      <div class="stack" style="--stack:1.25rem">
        <span class="eyebrow">Про модель</span>
        <h2 class="h2">${esc(p.short)}: <em>що варто знати</em></h2>
        <div class="rich">${d.intro.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
        ${d.perks.length ? `<h3 class="h4 mt-3">${esc(d.perksTitle)}</h3><div class="rich"><ul>${d.perks.map((x) => `<li>${x.b ? `<b>${esc(x.b)}.</b> ` : ''}${esc(x.t)}</li>`).join('')}</ul></div>` : ''}
      </div>
      <div class="stack" style="--stack:1.25rem">
        ${specs.length ? `<div class="card"><h3 class="h4">Основні характеристики</h3>${specTable(specs)}</div>` : ''}
        ${soft ? softnessCard(soft) : ''}
      </div>
    </div></section>`;
  } else {
    about = `<section class="section section--cream" id="opys">
    <div class="container ptabs">
      <div class="stack" style="--stack:1.25rem">
        <span class="eyebrow">Про модель</span>
        <h2 class="h2">${esc(p.introTitle || p.short)}</h2>
        <div class="rich">${p.intro.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
        ${p.features.length ? `<div class="cards mt-3" style="grid-template-columns:1fr">${p.features.map((f) => `<div class="card"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div>` : ''}
      </div>
      <div class="stack" style="--stack:1.25rem">
        ${p.specs.length ? `<div class="card"><h3 class="h4">Характеристики</h3>${specTable(p.specs)}</div>` : ''}
        ${p.review ? `<a class="link" href="${p.review}" target="_blank" rel="noopener">Дивитись відгук ${icon('arrowUR')}</a>` : ''}
      </div>
    </div></section>`;
  }

  // ---- розміри та ракурси ----
  const dims = p.dims.length ? `<section class="section section--tight" id="rozmiry">
    <div class="container">
      ${p.views.length ? `<div class="section-head"><span class="eyebrow">Розміри й ракурси</span><h2 class="h2">${esc(p.viewsTitle || `${p.short} з усіх боків`)}</h2>${p.viewsText ? `<p class="lead">${esc(p.viewsText)}</p>` : ''}</div>` : `<div class="section-head"><span class="eyebrow">Розміри</span><h2 class="h2">Габарити моделі</h2><p class="lead">${p.kind === 'options' ? 'Розміри на схемі — для стандартного виконання. Виготовимо в інших розмірах під ваш простір.' : 'Розміри на схемі — для стандартного виконання моделі.'}</p></div>`}
      <div class="grid" style="--gap:1rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr))" data-lb-group>
        ${p.dims.map((id) => `<button class="dims" type="button" data-lb-src="${imgUrl(id)}" data-lb-cap="${esc(IMAGES[id].alt.replace(/\s+/g, ' '))}" aria-label="Збільшити схему розмірів">${img(id, { sizes: '(min-width: 1024px) 45vw, 100vw' })}</button>`).join('')}
      </div>
      ${p.views.length ? `<div class="views mt-3" data-lb-group>${p.views.map((id) => `<figure data-lb-src="${imgUrl(id)}" tabindex="0" role="button" aria-label="Збільшити фото">${img(id, { sizes: '(min-width: 1100px) 16vw, 45vw' })}<figcaption>${esc(IMAGES[id].alt.replace(p.name, '').replace(/^[,\s]+/, '') || p.short)}</figcaption></figure>`).join('')}</div>` : ''}
    </div></section>` : '';

  // ---- інтер'єри / колаж ----
  const interior = p.interior.length ? `<section class="section" id="interiery">
    <div class="container">
      <div class="section-head section-head--row"><div class="stack" style="--stack:1rem"><span class="eyebrow">Реальні фото</span><h2 class="h2">${esc(p.short)} <em>в інтер'єрах</em></h2><p class="lead">Фото виготовлених нами меблів. Колір і тканину підберемо під ваш простір.</p></div>
      <button class="btn btn--dark" type="button" data-lead data-lead-source="interior" data-lead-title="Хочу ${esc(p.short)} у своєму інтер'єрі" data-lead-sub="Підберемо розмір і тканину під вашу кімнату. Можете додати фото кімнати в месенджері.">Підібрати під мій інтер'єр ${arrow()}</button></div>
      <div class="masonry ${p.interior.length > 8 ? 'masonry--4' : ''}" data-lb-group data-more-wrap>${lbButtons(p.interior, '(min-width: 1240px) 25vw, (min-width: 900px) 33vw, 50vw').split('</button>').filter(Boolean).map((b, i) => (i >= 8 ? b.replace('<button type="button"', '<button type="button" data-more-item hidden') : b) + '</button>').join('')}</div>
      ${p.interior.length > 8 ? `<div class="center mt-3"><button class="btn btn--ghost" type="button" data-more>Показати всі ${p.interior.length} фото</button></div>` : ''}
    </div></section>` : '';
  const collage = p.collage.length ? `<section class="section section--dark" id="nestandart">
    <div class="container">
      <div class="section-head section-head--row"><div class="stack" style="--stack:1rem"><span class="eyebrow">Нестандартні рішення</span><h2 class="h2">${esc((p.collageTitle || '').replace(/\s*!$/, '!').replace(/\s+/g, ' ')) || `Нестандартний ${esc(p.short)}`}</h2><p class="lead">Інші розміри, тканини та конфігурації цієї моделі, які ми вже виготовили.</p></div>
      <button class="btn btn--primary" type="button" data-lead data-lead-source="collage" data-lead-title="Нестандартний ${esc(p.short)}" data-lead-sub="Опишіть бажаний розмір чи конфігурацію — порахуємо вартість.">Обговорити свій варіант ${arrow()}</button></div>
      <div class="masonry masonry--4" data-lb-group>${lbButtons(p.collage, '(min-width: 1240px) 25vw, (min-width: 900px) 33vw, 50vw')}</div>
    </div></section>` : '';

  // ---- умови ----
  const prepay = PREPAY_FOR(p);
  const terms = `<section class="section${p.collage.length ? '' : ' section--cream'}" id="umovy">
    <div class="container faq-grid">
      <div class="stack" style="--stack:1.25rem">
        <span class="eyebrow">Замовлення й доставка</span>
        <h2 class="h2">Прозоро: від <em>завдатку</em> до доставки</h2>
        <p class="lead">${prepay ? `Для запуску у виробництво — фіксований завдаток ${uah(prepay)}. ` : ''}Решту оплачуєте після отримання меблів.</p>
        ${prepayGrid()}
      </div>
      <div class="acc">
        <details open><summary>Як ми працюємо з замовленням<span class="pm" aria-hidden="true"></span></summary><div class="acc__body">${orderTerms()}</div></details>
        <details><summary>Доставка по Україні<span class="pm" aria-hidden="true"></span></summary><div class="acc__body rich">${deliveryHtml()}</div></details>
        <details><summary>Гарантія та обслуговування<span class="pm" aria-hidden="true"></span></summary><div class="acc__body"><p>Гарантія на меблі — 24 місяці з моменту покупки. Ми залишаємося поруч і після завершення гарантійного терміну: обслуговуємо меблі власного виробництва.</p></div></details>
        <details><summary>Як обрати тканину<span class="pm" aria-hidden="true"></span></summary><div class="acc__body"><p>Надсилаємо відеопрезентацію та взірці тканини додому, щоб ви побачили колір і відчули фактуру до замовлення. Взірці також можна переглянути в нашому <a href="${SITE.social.telegram}" target="_blank" rel="noopener" style="text-decoration:underline">Telegram-каналі</a>.</p></div></details>
        <details><summary>Оплата частинами<span class="pm" aria-hidden="true"></span></summary><div class="acc__body"><p>Доступна безвідсоткова покупка частинами з monobank. Щоб скористатися послугою, напишіть менеджеру.</p></div></details>
      </div>
    </div></section>`;

  const faq = p.kind === 'qty' && p.faq.length ? faqBlock(p.faq, { title: `Питання про ${esc(p.short)}` }) : '';

  const related = all.filter((x) => x.slug !== p.slug && (x.cat === p.cat || (p.cat === 'armchair' && x.cat === 'sofa' && x.top))).sort((a, b) => (b.top - a.top)).slice(0, 8);
  const relatedHtml = scrollerSection({ id: 'shozhi', eyebrow: 'Варто подивитися', title: p.cat === 'sofa' ? 'Інші <em>дивани</em>' : p.cat === 'bed' ? 'Інші <em>ліжка</em>' : p.cat === 'chair' ? 'Інші <em>стільці</em>' : 'Інші <em>крісла</em>', items: related, more: [catHref, 'Увесь каталог'], cls: 'section--tight' });

  const lead = leadSection({
    id: 'zayavka', eyebrow: 'Безкоштовна консультація', title: `Порахуємо ${esc(p.short)} <em>під ваш простір</em>`,
    lead: d?.cta && !/^Залиште свій номер — наш менеджер зв.яжеться/.test(d.cta) ? esc(d.cta.replace(/^Залиште свій номер\s*—\s*/, 'Залиште номер — ')) : 'Залиште номер — менеджер зв’яжеться, уточнить розмір, тканину й комплектацію та запропонує зручний час доставки.',
    source: 'product-form', fields: ['name', 'phone', 'comment'], button: 'Отримати розрахунок', o: { commentPh: 'Розмір, тканина, колір або інші побажання', productName: p.name },
  });

  const sticky = `<div class="sticky-buy" data-sticky-buy><div><small>${esc(p.short)}</small><b data-sticky-total>від ${uah(p.priceFrom)}${unit}</b></div><button class="btn btn--primary btn--sm" type="button" data-lead data-lead-calc data-lead-source="sticky-buy" data-lead-title="Замовлення: ${esc(p.name)}">Замовити</button></div>`;

  const body = head + about + dims + interior + collage + terms + faq + relatedHtml + lead + sticky;

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.subtitle,
      image: [p.cover, ...p.gallery.slice(0, 4)].map(absImg), brand: { '@type': 'Brand', name: 'Горгани' },
      manufacturer: { '@type': 'Organization', name: 'Меблі Горгани' }, category: typeOf(p),
      offers: { '@type': 'AggregateOffer', priceCurrency: 'UAH', lowPrice: p.priceFrom, offerCount: 1, url: SITE.domain + '/' + p.slug, seller: { '@type': 'Organization', name: 'Меблі Горгани' } },
    },
    crumbsLd(crumbItems),
  ];
  if (faq) jsonld.push(faqLd(p.faq));
  const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const title = `${p.name} від ${fmt(p.priceFrom)} грн${unit} — ${typeOf(p).toLowerCase()} від виробника | Горгани`;
  const description = `${p.name} від ${fmt(p.priceFrom)} грн${unit}: ${lower(p.subtitle).replace(/\.$/, '')}. ${p.kind === 'options' ? 'Індивідуальні розміри, ' : ''}тканина на вибір, власне виробництво в Коломиї, гарантія 24 місяці, доставка по Україні.`;
  return { title, description, canonical: '/' + p.slug, active: 'catalog', body, cats, jsonld, ogImage: absImg(p.cover) };
}
