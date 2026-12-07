/* Горгани — інтерактивність сайту. Без залежностей. */
(function () {
  'use strict';
  var G = window.GORGANY || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var on = function (el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt || false); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  var uah = function (n) { return fmt(n) + ' грн'; };
  var uahDec = function (n) { return (Math.round(n * 100) % 100 ? n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : fmt(n)) + ' грн'; };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  /* ---------------- аналітика (відкладене завантаження) ---------------- */
  var queue = [];
  var analyticsLoaded = false;
  function track(name, params) {
    params = params || {};
    if (!analyticsLoaded) { queue.push([name, params]); return; }
    try {
      if (window.gtag) window.gtag('event', name === 'Lead' ? 'generate_lead' : name === 'Contact' ? 'contact' : name === 'InitiateCheckout' ? 'begin_checkout' : name === 'ViewContent' ? 'view_item' : name, params);
      if (window.fbq) window.fbq('track', name, params);
    } catch (e) { /* ignore */ }
  }
  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    if (G.ga) {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + G.ga; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', G.ga);
    }
    if (G.pixel) {
      /* Meta Pixel */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', G.pixel); window.fbq('track', 'PageView');
    }
    queue.forEach(function (q) { track(q[0], q[1]); }); queue = [];
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { on(window, ev, function once() { setTimeout(loadAnalytics, 300); window.removeEventListener(ev, once); }, { passive: true }); });
  on(window, 'load', function () { setTimeout(loadAnalytics, 4000); });
  on(document, 'click', function (e) {
    var a = e.target.closest && e.target.closest('[data-contact]');
    if (a) track('Contact', { method: a.getAttribute('data-contact') });
  });

  /* ---------------- шапка ---------------- */
  var header = $('[data-header]');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      var openDD = $('.nav__item.is-open');
      if (y > 320 && y > lastY + 4 && !openDD) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 120) header.classList.remove('is-hidden');
    }
    var mbar = $('[data-mbar]');
    if (mbar) mbar.classList.toggle('is-visible', y > 280);
    lastY = y; ticking = false;
  }
  on(window, 'scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------------- випадні меню ---------------- */
  $$('[data-dd]').forEach(function (item) {
    var trigger = item.querySelector('.nav__link');
    var timer;
    var open = function () { clearTimeout(timer); $$('[data-dd].is-open').forEach(function (o) { if (o !== item) close(o); }); item.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); };
    var close = function (it) { it = it || item; it.classList.remove('is-open'); it.querySelector('.nav__link').setAttribute('aria-expanded', 'false'); };
    on(item, 'mouseenter', open);
    on(item, 'mouseleave', function () { timer = setTimeout(function () { close(); }, 160); });
    on(item, 'focusin', open);
    on(item, 'focusout', function (e) { if (!item.contains(e.relatedTarget)) close(); });
    on(item, 'keydown', function (e) { if (e.key === 'Escape') { close(); trigger.focus(); } });
    on(trigger, 'touchend', function (e) { if (!item.classList.contains('is-open')) { e.preventDefault(); open(); } });
  });
  on(document, 'click', function (e) { if (!e.target.closest('[data-dd]')) $$('[data-dd].is-open').forEach(function (o) { o.classList.remove('is-open'); o.querySelector('.nav__link').setAttribute('aria-expanded', 'false'); }); });

  /* ---------------- фокус-пастка ---------------- */
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]):not(.hp),select,textarea,[tabindex]:not([tabindex="-1"])';
  function trap(container, e) {
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, container).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  var lockCount = 0;
  function lock() { lockCount++; body.classList.add('no-scroll'); }
  function unlock() { lockCount = Math.max(0, lockCount - 1); if (!lockCount) body.classList.remove('no-scroll'); }

  /* ---------------- мобільне меню ---------------- */
  var drawer = $('[data-drawer]');
  var burger = $('[data-burger]');
  function drawerOpen(state) {
    if (!drawer) return;
    var isOpen = drawer.classList.contains('is-open');
    if (state === isOpen) return;
    drawer.classList.toggle('is-open', state);
    drawer.setAttribute('aria-hidden', String(!state));
    burger.setAttribute('aria-expanded', String(state));
    if (state) { lock(); setTimeout(function () { var c = $('.drawer__close', drawer); c && c.focus(); }, 50); }
    else { unlock(); burger.focus(); }
  }
  on(burger, 'click', function () { drawerOpen(true); });
  $$('[data-drawer-close]').forEach(function (b) { on(b, 'click', function () { drawerOpen(false); }); });
  on(drawer, 'keydown', function (e) { if (e.key === 'Escape') drawerOpen(false); trap($('.drawer__panel', drawer), e); });
  $$('.drawer__nav a').forEach(function (a) { on(a, 'click', function () { if (a.getAttribute('href').indexOf('#') !== -1) drawerOpen(false); }); });
  if (drawer) drawer.inert = true;
  if (drawer) new MutationObserver(function () { drawer.inert = !drawer.classList.contains('is-open'); }).observe(drawer, { attributes: true, attributeFilter: ['class'] });

  /* ---------------- модальні вікна ---------------- */
  var lastOpener = null;
  function openModal(modal, opener) {
    if (!modal) return;
    lastOpener = opener || document.activeElement;
    drawerOpen(false);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lock();
    setTimeout(function () { var f = $('input:not(.hp):not([type=radio]), textarea, button.modal__close', modal); f && f.focus(); }, 60);
  }
  function closeModal(modal) {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    unlock();
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }
  $$('[data-modal]').forEach(function (m) {
    m.inert = true;
    new MutationObserver(function () { m.inert = !m.classList.contains('is-open'); }).observe(m, { attributes: true, attributeFilter: ['class'] });
    $$('[data-modal-close]', m).forEach(function (b) { on(b, 'click', function () { closeModal(m); }); });
    on(m, 'keydown', function (e) { if (e.key === 'Escape') closeModal(m); trap($('.modal__box', m), e); });
  });

  // відкриття форми заявки
  var leadModal = $('#lead-modal');
  on(document, 'click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-lead]');
    if (!btn || !leadModal) return;
    e.preventDefault();
    var form = $('[data-lead-form]', leadModal);
    resetForm(form, leadModal);
    $('[data-lead-title-el]', leadModal).textContent = btn.getAttribute('data-lead-title') || 'Безкоштовна консультація';
    $('[data-lead-sub-el]', leadModal).textContent = btn.getAttribute('data-lead-sub') || 'Залиште номер — менеджер передзвонить і відповість на всі запитання.';
    var summary = btn.getAttribute('data-lead-summary') || '';
    if (btn.hasAttribute('data-lead-calc')) {
      var calc = $('[data-calc]') || $('[data-scalc]');
      if (calc && calc._summary) summary = calc._summary();
      track('InitiateCheckout', { content_name: document.title });
    }
    if (btn.hasAttribute('data-lead-dcalc')) { var dc = $('[data-dcalc]'); if (dc && dc._summary) summary = dc._summary(); }
    var sumEl = $('[data-lead-summary-el]', leadModal);
    sumEl.innerHTML = summary ? '<b>Ваш вибір</b>' + summary.split('\n').map(function (l) { return '<span>' + escapeHtml(l) + '</span>'; }).join('<br>') : '';
    sumEl.classList.toggle('is-shown', !!summary);
    form.setAttribute('data-source', btn.getAttribute('data-lead-source') || 'modal');
    form._summary = summary;
    var c = $('textarea', form);
    if (c) c.placeholder = btn.getAttribute('data-lead-comment') || 'Що вас цікавить?';
    openModal(leadModal, btn);
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- телефон: маска та перевірка ---------------- */
  function phoneDigits(v) { return String(v || '').replace(/\D/g, ''); }
  function normalizeUA(d) {
    if (d.indexOf('380') === 0) return d;
    if (d.indexOf('80') === 0) return '3' + d;
    if (d.indexOf('0') === 0) return '38' + d;
    return d;
  }
  function formatPhone(raw) {
    var t = String(raw || '').trim();
    if (t.charAt(0) === '+' && t.indexOf('+3') !== 0) return t.replace(/[^\d+ ]/g, '');
    var d = phoneDigits(t);
    if (!d) return '';
    d = normalizeUA(d).slice(0, 12);
    var out = '+' + d.slice(0, 2);
    if (d.length > 2) out += ' ' + d.slice(2, 5);
    if (d.length > 5) out += ' ' + d.slice(5, 8);
    if (d.length > 8) out += ' ' + d.slice(8, 10);
    if (d.length > 10) out += ' ' + d.slice(10, 12);
    return out;
  }
  function phoneValid(raw) {
    var t = String(raw || '').trim();
    var d = phoneDigits(t);
    if (t.charAt(0) === '+' && t.indexOf('+3') !== 0) return d.length >= 10 && d.length <= 15;
    d = normalizeUA(d);
    return /^380\d{9}$/.test(d);
  }
  on(document, 'input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-phone]')) return;
    if (e.inputType && e.inputType.indexOf('delete') === 0) return;
    var v = formatPhone(el.value);
    if (v !== el.value) el.value = v;
    el.closest('.field') && el.closest('.field').classList.remove('is-invalid');
  });

  /* ---------------- надсилання заявок ---------------- */
  function validate(form) {
    var ok = true;
    $$('[required]', form).forEach(function (inp) {
      var f = inp.closest('.field');
      var bad = inp.hasAttribute('data-phone') ? !phoneValid(inp.value) : inp.value.trim().length < 2;
      if (f) f.classList.toggle('is-invalid', bad);
      inp.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { ok = false; inp.focus(); }
    });
    return ok;
  }
  on(document, 'input', function (e) { var f = e.target.closest && e.target.closest('.field.is-invalid'); if (f && !e.target.hasAttribute('data-phone')) f.classList.remove('is-invalid'); });

  function send(payload) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { ctrl && ctrl.abort(); }, 15000);
    return fetch(G.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }
  function collect(form) {
    var data = {};
    $$('input,select,textarea', form).forEach(function (el) {
      if (!el.name || el.type === 'submit') return;
      if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
      data[el.name] = el.value.trim();
    });
    return data;
  }
  function buildPayload(form, data, kind) {
    var extra = [];
    var labels = { city: 'Місто', company: 'Компанія / студія', role: 'Хто', link: 'Посилання', type: 'Приміщення', area: 'Площа, м²', pack: 'Пакет' };
    Object.keys(labels).forEach(function (k) { if (data[k]) extra.push(labels[k] + ': ' + data[k]); });
    var summary = form._summary || '';
    var comment = [data.comment || '', summary ? 'Вибір: ' + summary.replace(/\n/g, '; ') : '', extra.join('; ')].filter(Boolean).join('\n');
    return {
      kind: kind || form.getAttribute('data-kind') || 'lead',
      name: data.name || '', phone: data.phone || '',
      type: data.type || data.role || '', area: data.area || '', pack: data.pack || '',
      city: data.city || '', company: data.company || '', role: data.role || '',
      comment: comment, summary: summary,
      page: location.href, title: document.title,
      source: form.getAttribute('data-source') || '', website: data.website || '',
    };
  }
  function resetForm(form, scope) {
    if (!form) return;
    form.hidden = false; form.reset();
    $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
    var err = $('.form-error', form); err && err.classList.remove('is-shown');
    var ok = (scope || form.parentNode).querySelector('.form-success'); ok && ok.classList.remove('is-shown');
    var alt = scope && $('.modal__alt', scope); if (alt) alt.hidden = false;
  }
  function submitLead(form, payload, onDone) {
    var btn = $('[type=submit]', form);
    var err = $('.form-error', form);
    err && err.classList.remove('is-shown');
    if (payload.website) { onDone(); return; } // бот
    btn && btn.classList.add('is-loading');
    send(payload).then(function () {
      track('Lead', { content_name: payload.source });
      onDone();
    }).catch(function () {
      err && err.classList.add('is-shown');
    }).then(function () { btn && btn.classList.remove('is-loading'); });
  }
  $$('[data-lead-form]').forEach(function (form) {
    on(form, 'submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var payload = buildPayload(form, collect(form));
      submitLead(form, payload, function () {
        form.hidden = true;
        var parent = form.closest('.modal__box') || form.parentNode;
        var ok = parent.querySelector('.form-success');
        var alt = form.closest('.modal') && $('.modal__alt', form.closest('.modal'));
        if (alt) alt.hidden = true;
        var sum = form.closest('.modal') && $('[data-lead-summary-el]', form.closest('.modal'));
        if (sum) sum.classList.remove('is-shown');
        if (ok) { ok.classList.add('is-shown'); ok.focus(); }
      });
    });
  });

  /* ---------------- квіз ---------------- */
  var quizModal = $('#quiz-modal');
  if (quizModal) {
    var qform = $('[data-quiz]', quizModal);
    var steps = $$('.quiz__step', quizModal);
    var cur = 0;
    var bar = $('[data-quiz-bar]', quizModal);
    var bNext = $('[data-quiz-next]', quizModal), bBack = $('[data-quiz-back]', quizModal), bSubmit = $('[data-quiz-submit]', quizModal);
    var show = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      bar.style.width = ((i + 1) / steps.length * 100) + '%';
      bBack.hidden = i === 0; bNext.hidden = i === steps.length - 1; bSubmit.hidden = i !== steps.length - 1;
      var f = $('input:not([type=radio])', steps[i]) || $('input', steps[i]); f && setTimeout(function () { f.focus(); }, 30);
    };
    var stepOk = function (i) {
      var names = i === 0 ? ['what'] : i === 1 ? ['size'] : [];
      for (var k = 0; k < names.length; k++) if (!$('input[name="' + names[k] + '"]:checked', qform)) { toast('Оберіть один із варіантів'); return false; }
      return true;
    };
    on(bNext, 'click', function () { if (stepOk(cur)) show(cur + 1); });
    on(bBack, 'click', function () { show(Math.max(0, cur - 1)); });
    $$('input[type=radio][name=what]', qform).forEach(function (r) { on(r, 'change', function () { setTimeout(function () { if (cur < steps.length - 1 && stepOk(cur)) show(cur + 1); }, 220); }); });
    on(qform, 'submit', function (e) {
      e.preventDefault();
      if (!validate(qform)) return;
      var d = collect(qform);
      qform._summary = ['Що: ' + (d.what || '—'), 'Розмір: ' + (d.size || '—'), 'Коли: ' + (d.when || '—'), "Зв'язок: " + (d.via || 'Дзвінок')].join('\n');
      qform.setAttribute('data-source', 'quiz');
      var payload = buildPayload(qform, d, 'quiz');
      payload.type = d.what || '';
      submitLead(qform, payload, function () {
        qform.hidden = true; $('.quiz__progress', quizModal).hidden = true;
        var ok = $('.form-success', quizModal); ok.classList.add('is-shown'); ok.focus();
      });
    });
    on(document, 'click', function (e) {
      var b = e.target.closest && e.target.closest('[data-quiz-open]');
      if (!b) return;
      e.preventDefault();
      if (qform.hidden) { qform.hidden = false; qform.reset(); $('.quiz__progress', quizModal).hidden = false; $('.form-success', quizModal).classList.remove('is-shown'); }
      show(0);
      openModal(quizModal, b);
    });
  }

  /* ---------------- тост ---------------- */
  var toastEl = $('[data-toast]'); var toastT;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-shown'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-shown'); }, 2600); }

  /* ---------------- калькулятор товару ---------------- */
  var calc = $('[data-calc]');
  if (calc) {
    var cfg = JSON.parse($('[data-calc-config]', calc).textContent);
    var totalEl = $('[data-calc-total]', calc), unitEl = $('[data-calc-unit]', calc), stickyEls = $$('[data-sticky-total]');
    var qtyIn = $('[data-qty-input]', calc), hint = $('[data-qty-hint]', calc);
    var state = {};
    var getQty = function () { var q = parseInt(qtyIn && qtyIn.value, 10); return isNaN(q) || q < 1 ? 1 : Math.min(q, 99); };
    var bump = function (el) { if (reduced || !el) return; el.animate && el.animate([{ transform: 'translateY(-3px)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); };
    var recalc = function () {
      var total, unit, lines = [cfg.name];
      if (cfg.kind === 'options') {
        total = 0;
        cfg.groups.forEach(function (g, gi) {
          var r = $('input[name="g' + gi + '"]:checked', calc); var it = g.items[r ? +r.value : 0];
          total += it[1];
          var v = $('[data-opt-val="' + gi + '"]', calc); if (v) v.textContent = it[0];
          lines.push(g.title + ': ' + it[0]);
        });
        unit = total;
      } else {
        var pr = cfg.pricing, q = getQty();
        var vi = $('input[name=variant]:checked', calc); var variant = pr.variants ? pr.variants[vi ? +vi.value : 0] : null;
        var f = +($('input[name=fabric]:checked', calc) || { value: 0 }).value;
        var step = variant && variant.step != null ? variant.step : pr.step;
        var base;
        if (pr.tiers) base = q >= 6 ? pr.tiers[2] : q >= 4 ? pr.tiers[1] : pr.tiers[0];
        else if (pr.ladder) base = pr.ladder[Math.min(q, pr.ladder.length) - 1];
        else base = variant ? variant.base : pr.base;
        unit = base + step * f;
        total = unit * q;
        if (variant) {
          var vv = $('[data-opt-val="v"]', calc); if (vv) vv.textContent = variant.label;
          var tip = $('[data-variant-tip]', calc); if (tip) tip.textContent = variant.tip || '';
          lines.push((pr.variantTitle || 'Виконання') + ': ' + variant.label);
        }
        $$('[data-fabric-add]', calc).forEach(function (s) { var k = +s.getAttribute('data-fabric-add'); s.textContent = k ? '+' + uah(step * k) : 'базова'; });
        var fl = f === 5 ? 'Індивідуальна' : f + ' категорія';
        var fv = $('[data-opt-val="f"]', calc); if (fv) fv.textContent = fl;
        lines.push('Тканина: ' + fl);
        lines.push('Кількість: ' + q + ' шт. × ' + uah(unit));
        if (hint) {
          if (pr.tiers) {
            var msg = q >= 6 ? 'Найвигідніша ціна: від 6 шт. — ' + uah(pr.tiers[2] + step * f) + ' за шт.' : q >= 4 ? 'Ціна від 4 шт. застосована. Від 6 шт. — ' + uah(pr.tiers[2] + step * f) + ' за шт.' : 'Від 4 шт. — ' + uah(pr.tiers[1] + step * f) + ' за шт., від 6 шт. — ' + uah(pr.tiers[2] + step * f) + ' за шт.';
            hint.textContent = msg; hint.classList.toggle('ok', q >= 4);
          } else {
            var nxt = Math.min(q, pr.ladder.length);
            hint.textContent = nxt < pr.ladder.length ? 'Чим більше крісел, тим нижча ціна: ' + (nxt + 1) + ' шт. — по ' + uah(pr.ladder[nxt] + step * f) + ', від ' + pr.ladder.length + ' шт. — по ' + uah(pr.ladder[pr.ladder.length - 1] + step * f) + '.' : 'Найвигідніша ціна за крісло застосована.';
            hint.classList.toggle('ok', q >= pr.ladder.length);
          }
        }
      }
      if (totalEl) { totalEl.textContent = uah(total); bump(totalEl); }
      if (unitEl) unitEl.textContent = uah(unit);
      stickyEls.forEach(function (el) { el.textContent = uah(total); });
      lines.push('Орієнтовна вартість: ' + uah(total));
      state.lines = lines;
    };
    calc._summary = function () { return state.lines.join('\n'); };
    on(calc, 'change', recalc);
    on(calc, 'input', function (e) { if (e.target === qtyIn) recalc(); });
    $$('[data-qty]', calc).forEach(function (b) { on(b, 'click', function () { qtyIn.value = Math.max(1, Math.min(99, getQty() + +b.getAttribute('data-qty'))); recalc(); }); });
    on(qtyIn, 'blur', function () { qtyIn.value = getQty(); recalc(); });
    recalc();
    track('ViewContent', { content_name: cfg.name });

    // липка панель «Замовити» на мобільних
    var sticky = $('[data-sticky-buy]');
    if (sticky && 'IntersectionObserver' in window) {
      var calcVisible = true, leadVisible = false;
      var upd = function () { sticky.classList.toggle('is-visible', !calcVisible && !leadVisible && window.scrollY > 400); };
      new IntersectionObserver(function (en) { calcVisible = en[0].isIntersecting; upd(); }).observe(calc);
      var lead = $('#zayavka'); if (lead) new IntersectionObserver(function (en) { leadVisible = en[0].isIntersecting; upd(); }).observe(lead);
      on(window, 'scroll', upd, { passive: true });
    }
  }

  /* ---------------- калькулятор фурнітури ---------------- */
  var scalc = $('[data-scalc]');
  if (scalc) {
    var scfg = JSON.parse($('[data-scalc-config]', scalc).textContent);
    var sq = $('[data-qty-input]', scalc);
    var sState = {};
    var sQty = function () { var q = parseInt(sq.value, 10); return isNaN(q) || q < 1 ? 1 : Math.min(q, 9999); };
    var pick = function () {
      var sel = {};
      $$('input[type=radio]:checked', scalc).forEach(function (r) { sel[r.getAttribute('data-opt-name')] = r.value; var v = r.closest('.opt-group').querySelector('[data-opt-val]'); if (v) v.textContent = r.value; });
      var best = scfg.variants[0];
      scfg.variants.forEach(function (v) { var ok = Object.keys(sel).every(function (k) { return !v.values[k] || v.values[k] === sel[k]; }); if (ok) best = v; });
      var q = sQty();
      $('[data-calc-total]', scalc).textContent = uahDec(best.price * q);
      $('[data-calc-unit]', scalc).textContent = uahDec(best.price);
      var sku = $('[data-sku]'); if (sku) sku.textContent = best.sku;
      sState.lines = [scfg.name + ' (арт. ' + best.sku + ')'].concat(Object.keys(sel).map(function (k) { return k + ': ' + sel[k]; }), ['Кількість: ' + q + ' × ' + uahDec(best.price), 'Сума: ' + uahDec(best.price * q)]);
    };
    scalc._summary = function () { return sState.lines.join('\n'); };
    on(scalc, 'change', pick);
    on(sq, 'input', pick);
    $$('[data-qty]', scalc).forEach(function (b) { on(b, 'click', function () { sq.value = Math.max(1, sQty() + +b.getAttribute('data-qty')); pick(); }); });
    on(sq, 'blur', function () { sq.value = sQty(); pick(); });
    pick();
  }

  /* ---------------- галерея ---------------- */
  function loadImg(im) {
    if (im && im.hasAttribute('data-src')) {
      im.srcset = im.getAttribute('data-srcset'); im.src = im.getAttribute('data-src');
      im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
    }
  }
  $$('[data-gallery]').forEach(function (g) {
    var stage = $('[data-gallery-stage]', g);
    var imgs = $$('img', stage);
    var thumbs = $$('[data-gallery-thumb]', g);
    var counter = $('[data-gallery-i]', g);
    var i = 0;
    var go = function (n) {
      i = (n + imgs.length) % imgs.length;
      loadImg(imgs[i]); loadImg(imgs[(i + 1) % imgs.length]);
      imgs.forEach(function (im, k) { im.classList.toggle('is-active', k === i); });
      thumbs.forEach(function (t, k) { t.classList.toggle('is-active', k === i); t.setAttribute('aria-selected', String(k === i)); });
      if (thumbs[i]) { var tb = thumbs[i].parentNode; tb.scrollTo({ left: thumbs[i].offsetLeft - tb.clientWidth / 2 + thumbs[i].clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' }); }
      if (counter) counter.textContent = i + 1;
    };
    on($('[data-gallery-prev]', g), 'click', function (e) { e.stopPropagation(); go(i - 1); });
    on($('[data-gallery-next]', g), 'click', function (e) { e.stopPropagation(); go(i + 1); });
    thumbs.forEach(function (t, k) { on(t, 'click', function () { go(k); }); });
    var srcs = imgs.map(function (im) { return { src: im.getAttribute('data-full'), cap: im.alt }; });
    var openLb = function () { lightbox(srcs, i); };
    on($('[data-gallery-zoom]', g), 'click', function (e) { e.stopPropagation(); openLb(); });
    // свайп
    var sx = null, sy = null, moved = false;
    on(stage, 'pointerdown', function (e) { sx = e.clientX; sy = e.clientY; moved = false; });
    on(stage, 'pointermove', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 10) moved = true; });
    on(stage, 'pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
      else if (!moved && !e.target.closest('button')) openLb();
    });
    on(stage, 'pointercancel', function () { sx = null; });
    stage.tabIndex = 0;
    stage.setAttribute('aria-label', 'Галерея фото: стрілки вліво/вправо для перегляду, Enter — збільшити');
    on(stage, 'keydown', function (e) { if (e.key === 'ArrowRight') go(i + 1); else if (e.key === 'ArrowLeft') go(i - 1); else if (e.key === 'Enter') openLb(); });
    // підвантажити решту фото у вільний час
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1500); };
    on(window, 'load', function () { idle(function () { loadImg(imgs[1]); }); });
  });

  /* ---------------- лайтбокс ---------------- */
  var lb = $('[data-lb]');
  var lbImg = lb && $('[data-lb-img]', lb), lbCap = lb && $('[data-lb-cap]', lb);
  var lbList = [], lbI = 0, lbOpener = null;
  function lbShow(n) {
    lbI = (n + lbList.length) % lbList.length;
    lbImg.src = lbList[lbI].src; lbImg.alt = lbList[lbI].cap || '';
    lbCap.textContent = lbList.length > 1 ? (lbI + 1) + ' / ' + lbList.length + (lbList[lbI].cap ? ' · ' + lbList[lbI].cap : '') : (lbList[lbI].cap || '');
    var nx = new Image(); nx.src = lbList[(lbI + 1) % lbList.length].src;
  }
  function lightbox(list, start) {
    if (!lb || !list.length) return;
    lbOpener = document.activeElement;
    lbList = list; lb.classList.add('is-open'); lock(); lbShow(start || 0);
    $('[data-lb-prev]', lb).hidden = $('[data-lb-next]', lb).hidden = list.length < 2;
    setTimeout(function () { $('[data-lb-close]', lb).focus(); }, 30);
  }
  function lbClose() { if (!lb.classList.contains('is-open')) return; lb.classList.remove('is-open'); unlock(); lbImg.removeAttribute('src'); lbOpener && lbOpener.focus && lbOpener.focus(); }
  if (lb) {
    on($('[data-lb-close]', lb), 'click', lbClose);
    on($('[data-lb-prev]', lb), 'click', function () { lbShow(lbI - 1); });
    on($('[data-lb-next]', lb), 'click', function () { lbShow(lbI + 1); });
    on(lb, 'click', function (e) { if (e.target === lb) lbClose(); });
    on(document, 'keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowRight') lbShow(lbI + 1); else if (e.key === 'ArrowLeft') lbShow(lbI - 1); else trap(lb, e);
    });
    var lx = null;
    on(lb, 'pointerdown', function (e) { lx = e.clientX; });
    on(lb, 'pointerup', function (e) { if (lx === null) return; var dx = e.clientX - lx; lx = null; if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1)); });
  }
  on(document, 'click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lb-src]');
    if (!t || t.closest('[data-gallery]')) return;
    var group = t.closest('[data-lb-group]');
    var items = group ? $$('[data-lb-src]', group) : [t];
    lightbox(items.map(function (el) { var im = $('img', el); return { src: el.getAttribute('data-lb-src'), cap: el.getAttribute('data-lb-cap') || (im ? im.alt : '') }; }), items.indexOf(t));
  });
  on(document, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('figure[data-lb-src]')) { e.preventDefault(); e.target.click(); } });

  /* ---------------- показати ще ---------------- */
  $$('[data-more]').forEach(function (b) {
    var wrap = b.closest('.container').querySelector('[data-more-wrap]');
    on(b, 'click', function () { $$('[data-more-item]', wrap).forEach(function (el) { el.hidden = false; }); b.parentNode.remove(); });
  });

  /* ---------------- навігація розділами товару ---------------- */
  $$('[data-pnav],[data-toc]').forEach(function (pnav) {
    var pLinks = $$('a[href^="#"]', pnav);
    var pTargets = pLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var pList = $('ul,ol', pnav), pCur = -1, pTick = false;
    var spy = function () {
      pTick = false;
      var cur = -1, line = (parseInt(getComputedStyle(document.documentElement).scrollPaddingTop, 10) || 100) + 8;
      pTargets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top - line <= 0) cur = i; });
      if (cur === pCur) return;
      pCur = cur;
      pLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (cur >= 0 && pList.scrollWidth > pList.clientWidth) pList.scrollTo({ left: pLinks[cur].offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
    };
    on(window, 'scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  });
  /* зміст статті: на десктопі завжди розгорнутий, на мобільному — згортається після переходу */
  $$('[data-toc] details').forEach(function (d) {
    var mq = window.matchMedia('(min-width: 1100px)');
    var sync = function () { if (mq.matches) d.open = true; };
    sync(); if (mq.addEventListener) mq.addEventListener('change', sync);
    $$('a', d).forEach(function (a) { on(a, 'click', function () { if (!mq.matches) d.open = false; }); });
  });

  /* ---------------- було / стало ---------------- */
  $$('[data-ba]').forEach(function (ba) {
    var inp = $('[data-ba-input]', ba);
    var set = function () { ba.style.setProperty('--p', inp.value + '%'); };
    on(inp, 'input', set); set();
  });

  /* ---------------- калькулятор дизайну ---------------- */
  var dc = $('[data-dcalc]');
  if (dc) {
    var area = $('[data-dc-area]', dc);
    var P = {
      kompl: { n: 'Комплектація «Підніжжя»', t: 'одразу після оплати', f: function () { return [3000, '3 000 грн']; } },
      viz: { n: 'Візуалізація «Схил»', t: '3–4 тижні', f: function (a) { var v = Math.max(800 * a, 36000); return [v, uah(v)]; } },
      key: { n: 'Під ключ «Вершина»', t: '6–8 тижнів + меблі', f: function (a) { var v = Math.max(1200 * a, 54000); return [v, uah(v)]; } },
      furn: { n: 'Меблі за проєктом «Хребет»', t: '2–3 тижні + меблі', f: function () { return [2500, 'від 2 500 грн / кімната']; } },
    };
    var dState = {};
    var upd = function () {
      var a = +area.value;
      var k = ($('input[name=dcpack]:checked', dc) || { value: 'key' }).value;
      var r = P[k].f(a);
      $('[data-dc-area-out]', dc).textContent = a;
      $('[data-dc-area2]', dc).textContent = (k === 'kompl' || k === 'furn') ? 'не впливає' : a + ' м²';
      $('[data-dc-total]', dc).textContent = r[1];
      $('[data-dc-pack]', dc).textContent = P[k].n.split(' «')[0];
      $('[data-dc-term]', dc).textContent = P[k].t;
      area.style.setProperty('accent-color', 'var(--amber)');
      dState.s = 'Пакет: ' + P[k].n + '\nПлоща: ' + a + ' м²\nОрієнтовно: ' + r[1];
    };
    dc._summary = function () { return dState.s; };
    on(dc, 'input', upd); on(dc, 'change', upd); upd();
  }

  /* ---------------- фільтри каталогу ---------------- */
  $$('[data-catalog]').forEach(function (cat) {
    var grid = $('.products', cat);
    var items = $$('[data-item]', grid);
    var countEl = $('[data-count]', cat);
    var sortSel = $('[data-sort]', cat);
    var filter = 'all';
    var apply = function () {
      var n = 0;
      items.forEach(function (it) { var show = filter === 'all' || it.getAttribute('data-filter') === filter; it.hidden = !show; if (show) n++; });
      var mode = sortSel ? sortSel.value : 'pop';
      items.slice().sort(function (a, b) {
        if (mode === 'asc') return a.getAttribute('data-price') - b.getAttribute('data-price');
        if (mode === 'desc') return b.getAttribute('data-price') - a.getAttribute('data-price');
        return a.getAttribute('data-order') - b.getAttribute('data-order');
      }).forEach(function (it) { grid.appendChild(it); });
      if (countEl) countEl.textContent = n;
    };
    $$('[data-chip]', cat).forEach(function (chip) {
      on(chip, 'click', function () {
        filter = chip.getAttribute('data-chip');
        $$('[data-chip]', cat).forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        apply();
        if (history.replaceState) history.replaceState(null, '', filter === 'all' ? location.pathname : '#' + filter);
      });
    });
    on(sortSel, 'change', apply);
    var h = location.hash.slice(1);
    var pre = h && $('[data-chip="' + h + '"]', cat);
    if (pre) pre.click();
  });

  /* ---------------- горизонтальні стрічки ---------------- */
  $$('[data-scroller-nav]').forEach(function (nav) {
    var sc = document.getElementById(nav.getAttribute('data-scroller-nav'));
    if (!sc) return;
    var upd = function () {
      var prev = $('[data-dir="-1"]', nav), next = $('[data-dir="1"]', nav);
      prev.disabled = sc.scrollLeft < 8; next.disabled = sc.scrollLeft + sc.clientWidth > sc.scrollWidth - 8;
      prev.style.opacity = prev.disabled ? .35 : 1; next.style.opacity = next.disabled ? .35 : 1;
    };
    $$('[data-dir]', nav).forEach(function (b) { on(b, 'click', function () { sc.scrollBy({ left: +b.getAttribute('data-dir') * sc.clientWidth * .85, behavior: reduced ? 'auto' : 'smooth' }); }); });
    on(sc, 'scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    on(window, 'resize', upd); upd();
  });

  /* ---------------- карта ---------------- */
  $$('[data-map]').forEach(function (m) {
    var load = function () {
      if (m._loaded) return; m._loaded = true;
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-map'); f.title = 'Карта: шоурум Горгани, Коломия, вул. Симоненка 2Б'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f);
    };
    on($('[data-map-load]', m), 'click', load);
  });

  /* ---------------- плаваюча кнопка ---------------- */
  var fab = $('[data-fab]');
  if (fab) {
    var fbtn = $('[data-fab-btn]', fab);
    var setFab = function (s) { fab.classList.toggle('is-open', s); fbtn.setAttribute('aria-expanded', String(s)); };
    on(fbtn, 'click', function () { setFab(!fab.classList.contains('is-open')); });
    on(document, 'click', function (e) { if (!fab.contains(e.target)) setFab(false); });
    on(fab, 'keydown', function (e) { if (e.key === 'Escape') { setFab(false); fbtn.focus(); } });
    $$('a,button', $('.fab__menu', fab)).forEach(function (a) { on(a, 'click', function () { setFab(false); }); });
  }

  /* ---------------- поява блоків ---------------- */
  var rev = $$('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });
})();
