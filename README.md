# Горгани — сайт меблевої фабрики

Статичний сайт для mebligorgany.com.ua. Генератор написаний на Node.js без залежностей, результат збирається в `docs/` для GitHub Pages.

## Структура

- `src/data/` — дані з оригінального сайту: товари, магазин, сторінки.
- `src/content.mjs` — тексти секцій.
- `src/lib.mjs` — контакти, навігація, хелпери.
- `src/layout.mjs`, `src/components.mjs` — шапка, футер, форми, модалки, картки.
- `src/pages/` — шаблони сторінок: головна, каталоги, товари, дизайн, партнери, блог, магазин.
- `src/assets/` — CSS, JS, шрифти, логотипи.
- `docs/` — зібраний сайт. Фото лежать у `docs/assets/img/` і генератор їх не перезаписує.
- `tools/` — службові скрипти:
  - `serve.mjs` — локальний сервер, що імітує GitHub Pages.
  - `favicons.mjs` — генерує іконки.
  - `fetch_images.py`, `normalize.py` — імпорт фото й даних з оригіналу.

## Команди

```bash
node src/build.mjs
```

Збирає сайт у `docs/`.

```bash
node tools/serve.mjs
```

Запускає перегляд на http://localhost:8080.

```bash
node tools/favicons.mjs
```

Перегенеровує favicon. Потрібен Chromium/Playwright.

## Заявки та аналітика

Форми надсилають POST JSON на Cloudflare Worker `gorgany-form.pachkovskiydanyil.workers.dev`, той самий, що й на поточному сайті. Поля:

- `kind`, `name`, `phone`, `comment`, `summary`, `page`, `source`;
- поле-пастка `website` (honeypot).

Після переїзду на новий домен перевірте, що Worker дозволяє CORS для нього.

GA4 і Meta Pixel підключаються ліниво після першої взаємодії. Події: `Lead`, `Contact`, `InitiateCheckout`, `ViewContent`.

## Деплой

Деплой виконує GitHub Actions (`.github/workflows/pages.yml`): збирає сайт з `BASE_PATH=/<назва-репозиторію>/` і публікує `docs/`. У Settings → Pages має бути обрано джерело «GitHub Actions». Для власного домену додайте `docs/CNAME`. Якщо сайт відкривається з підпапки, задайте `BASE_PATH` під час збирання, щоб сторінка 404 правильно працювала.
