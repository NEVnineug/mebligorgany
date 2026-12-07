"""Нормалізує дані, зібрані з оригінального сайту mebligorgany.com.ua, у JSON для генератора.

Вхід (каталог зі скрейпом, аргумент 1):
  pages.json       — секції кожної сторінки (tools/extract_pages.py)
  imgtags.json     — <img> по сторінках, base64-фото вже розпаковані
  clean/*.txt      — чисті текстові дампи кастомних сторінок
  shop_products_raw.json — дані магазину фурнітури
Вихід (аргумент 2 = каталог src/data):
  products.json, shop.json, images.json (маніфест фото для завантаження)
"""
import json, re, sys, os, collections

SRC, OUT = sys.argv[1], sys.argv[2]
pages = json.load(open(f'{SRC}/pages.json'))
imgtags = json.load(open(f'{SRC}/imgtags.json'))
shop_raw = json.load(open(f'{SRC}/shop_products_raw.json'))

images = {}  # id -> {src|file, alt}


def add_img(pid, src, alt, kind=''):
    if not src:
        return None
    if src.startswith('//'):
        src = 'https:' + src
    key = f'{pid}'
    images[key] = {'src': src, 'alt': alt.strip(), 'kind': kind}
    return key


def clean_label(t):
    t = (t or '').strip()
    t = re.sub(r'\s*[-–]\s*[\d][\d.,\s]*\s*грн\.?$', '', t)
    t = re.sub(r'\s*\+\s*[\d][\d.,\s]*\s*грн\.?$', '', t)
    t = re.sub(r'\s+', ' ', t)
    t = t.replace('ТІк', 'Тік').replace('двійного', 'подвійного')
    return t.strip()


# ---------- каталоги: порядок, обкладинки -------------------------------------------------
def catalog_cards(slug):
    secs = pages[slug]['sections']
    sec = max(secs, key=lambda s: len(s['imgs']))
    order = []
    for l in sec['links']:
        h = l['href'].replace('https://mebligorgany.com.ua', '')
        if h.startswith('/') and h != '/' and h.strip('/') not in order:
            order.append(h.strip('/'))
    return order, sec['imgs']


sofa_order, sofa_imgs = catalog_cards('sofas-catalog')
bed_order, bed_imgs = catalog_cards('bed-catalog')
covers = {}
for o, im in zip(sofa_order, sofa_imgs):
    covers[o] = im
for o, im in zip(bed_order, bed_imgs):
    covers[o] = im

# крісла/стільці — обкладинки з base64 у krisla-catalog
chair_cover_by_name = {}
for t in imgtags['krisla-catalog']:
    if 'file' in t and '—' in t['alt']:
        chair_cover_by_name[t['alt'].split('—')[0].strip()] = t
armchair_order = ['krislo-shpytsi', 'krislo-vinson', 'krislo-perlyna', 'krislo-everest', 'krislo-monvizo', 'krislo-petros']
chair_order = ['stilets-luna', 'stilets-milano', 'stilets-orlando', 'stilets-rivano', 'stilets-royal', 'stilets-runa']

TOP = ['sofa-vinson', 'kyt-monvizo', 'kyt-petros', 'sofa-kailas', 'sofa-petros-mini']


# ---------- стандартні сторінки (дивани, ліжка) ----------------------------------------------
def parse_standard(slug, cat):
    v = pages[slug]
    secs = v['sections']
    h1 = next(h['text'] for s in secs for h in s['heads'] if h['tag'] == 'h1')
    lines = [x.strip() for x in h1.split('\n') if x.strip()]
    name = lines[0]
    subtitle = ' '.join(lines[1:])
    # опції калькулятора
    groups = []
    for f in v['calc'] or []:
        if f['type'] != 'dropDown':
            continue
        title = f['title'].strip()
        if title == 'Оберіть':
            title = 'Виконання'
        items = []
        for it in f['items'] or []:
            val = it.get('value') or 0
            try:
                val = int(str(val).replace(' ', ''))
            except ValueError:
                val = 0
            items.append({'label': clean_label(it['title']), 'value': val})
        role = 'size' if title in ('Розмір', 'Виконання') else ('fabric' if title == 'Тканина' else 'extra')
        groups.append({'title': title, 'role': role, 'items': items})
    base_group = next((g for g in groups if g['role'] == 'size'), None)
    price_from = min(i['value'] for i in base_group['items']) if base_group else None
    # для «Індивідуальний» розміру не беремо як мінімум
    if base_group:
        vals = [i['value'] for i in base_group['items'] if 'ндивідуал' not in i['label']]
        price_from = min(vals)
    # галерея
    hero = next((s for s in secs if any(h['tag'] == 'h1' for h in s['heads'])), None)
    gallery = []
    if hero:
        gallery = hero['imgs']
    if not gallery:
        gallery = next((s['imgs'] for s in secs if s['imgs']), [])
    interior, collage, dims = [], [], []
    collage_title = ''
    desc = delivery = softness = order_terms = ''
    for s in secs:
        ps = s['ps']
        heads = [h['text'] for h in s['heads']]
        if "В ІНТЕР'ЄРІ" in ps and s is not hero:
            interior = s['imgs']
        if any(p in ('РОЗМІРИ', 'ХАРАКТЕРИСТИКИ', 'Опис') for p in ps):
            dims = s['imgs']
            for i, h in enumerate(heads):
                nxt = heads[i + 1] if i + 1 < len(heads) else ''
                if h == 'Доставка':
                    delivery = nxt
                elif h.startswith("Рівень м'якості"):
                    softness = nxt
                elif h.startswith('Умови оформлення'):
                    order_terms = nxt
            long = [h for h in heads if len(h) > 200]
            if long:
                desc = long[0]
        if any('нестандартн' in h.lower() or 'ще не робили' in h.lower() for h in heads):
            collage = s['imgs']
            collage_title = next((h for h in heads if 'нестандартн' in h.lower()), '')
    if interior and gallery and interior == gallery:
        interior = []
    # «Інтер'єр» на ліжках інколи окремою секцією одразу після героя
    if not interior:
        for s in secs:
            if s is not hero and s['imgs'] and "В ІНТЕР'ЄРІ" in s['ps']:
                interior = s['imgs']
    links = {}
    for s in secs:
        for l in s['links']:
            if 'Скачати 3D' in l['text'] or '3D' in l['text']:
                links['model3d'] = l['href']
    p = {
        'slug': slug, 'cat': cat, 'name': name, 'subtitle': subtitle,
        'kind': 'options', 'groups': groups, 'priceFrom': price_from,
        'description': desc.strip(), 'softness': softness.strip(),
        'metaTitle': v['meta']['title'], 'metaDesc': v['meta']['desc'],
        'model3d': links.get('model3d', ''),
        'collageTitle': collage_title,
    }
    return p, gallery, interior, collage, dims


# ---------- кастомні сторінки (крісла, стільці) ----------------------------------------------
CUSTOM_PRICING = {
    'krislo-everest': {'variants': None, 'base': 18000, 'step': 450},
    'krislo-shpytsi': {'step': 250, 'ladder': [6800, 6500, 6000, 5700, 5700, 5500]},
    'krislo-perlyna': {'step': 300, 'variants': [
        {'id': 'black', 'label': 'Чорні матові опори', 'base': 9300, 'tip': 'Металеві опори, чорні матові, висота 30 см.'},
        {'id': 'chrome', 'label': 'Опори хром', 'base': 9300, 'tip': 'Металеві опори в хромі, висота 30 см.'},
        {'id': 'gold', 'label': 'Золоті опори', 'base': 9900, 'tip': 'Металеві золоті опори, висота 30 см. +600 грн до базової ціни.'}],
        'variantTitle': 'Опори'},
    'krislo-vinson': {'variants': [
        {'id': 'non', 'label': 'Нерозкладне', 'base': 15900, 'step': 400, 'tip': "Без механізму. Наповнення м'якше, ніж у розкладного на Алеко. Виглядає так само, як розкладне на Тік-Так."},
        {'id': 'tik', 'label': 'Розкладне, Тік-Так', 'base': 17100, 'step': 500, 'tip': 'Механізм Тік-Так перетворює крісло на спальне місце. Розмір спального місця уточнить менеджер.'},
        {'id': 'alek', 'label': 'Розкладне, Алеко', 'base': 17100, 'step': 500, 'tip': 'Механізм Алеко: спальне місце 200 × 70 см. Наповнення твердіше, ніж у нерозкладного.'}],
        'variantTitle': 'Виконання'},
    'krislo-monvizo': {'variants': [
        {'id': 'non', 'label': 'Нерозкладне', 'base': 15900, 'step': 400, 'tip': "Без механізму. Наповнення м'якше, ніж у розкладного на Алеко. Виглядає так само, як розкладне у складеному вигляді."},
        {'id': 'alek', 'label': 'Розкладне, Алеко', 'base': 17100, 'step': 500, 'tip': 'Механізм Алеко: спальне місце 200 × 70 см. Наповнення твердіше, ніж у нерозкладного.'}],
        'variantTitle': 'Виконання'},
    'krislo-petros': {'variants': [
        {'id': 'non', 'label': 'Нерозкладне', 'base': 17000, 'step': 450, 'tip': "Без механізму. Наповнення м'якше, ніж у розкладного на Алеко. Виглядає так само, як розкладне у складеному вигляді."},
        {'id': 'alek', 'label': 'Розкладне, Алеко', 'base': 19000, 'step': 550, 'tip': 'Механізм Алеко: спальне місце 200 × 70 см. Наповнення твердіше, ніж у нерозкладного.'}],
        'variantTitle': 'Виконання'},
    'stilets-luna': {'tiers': [5525, 5025, 4725], 'step': 60},
    'stilets-milano': {'tiers': [5330, 4830, 4530], 'step': 60},
    'stilets-orlando': {'tiers': [5600, 5100, 4800], 'step': 60},
    'stilets-rivano': {'tiers': [5600, 5200, 4900], 'step': 60},
    'stilets-royal': {'tiers': [5460, 4960, 4660], 'step': 60},
    'stilets-runa': {'tiers': [5685, 5285, 4985], 'step': 60},
}


def parse_custom(slug, cat):
    lines = open(f'{SRC}/clean/{slug}.txt').read().split('\n')
    # обрізаємо футер
    cut = next((i for i, l in enumerate(lines) if l.startswith('p: Горгани, -')), len(lines))
    lines = lines[:cut]
    name = next(l[4:] for l in lines if l.startswith('h1: '))
    i_h1 = lines.index('h1: ' + name)
    subtitle = lines[i_h1 + 1][3:].strip() if lines[i_h1 + 1].startswith('p: ') else ''
    subtitle = subtitle[:1].upper() + subtitle[1:]
    specs = []
    for l in lines:
        if l.startswith('tr: '):
            parts = [x.strip() for x in l[4:].split('|')]
            if len(parts) == 2 and parts[0]:
                specs.append(parts)
    faq = []
    for i, l in enumerate(lines):
        if l.startswith('summary: '):
            q = re.sub(r'^\(?\d+\)?\s*', '', l[9:]).strip()
            a = []
            j = i + 1
            while j < len(lines) and lines[j].startswith('p: '):
                a.append(lines[j][3:])
                j += 1
            faq.append({'q': q, 'a': ' '.join(a)})
    # інтро: перший h2 після калькулятора + абзаци до таблиці
    intro_title, intro = '', []
    features = []
    views_title, views_text = '', ''
    i = i_h1
    h2s = [k for k, l in enumerate(lines) if l.startswith('h2: ')]
    if h2s:
        k = h2s[0]
        intro_title = lines[k][4:]
        j = k + 1
        while j < len(lines) and not lines[j].startswith(('tr: ', 'h2: ', 'small: ')):
            if lines[j].startswith('p: '):
                intro.append(lines[j][3:])
            j += 1
    for k, l in enumerate(lines):
        if l.startswith('h3: ') and l[4:] in ('Під вас', 'Красиво', 'Зручно в житті'):
            txt = lines[k + 1][3:] if k + 1 < len(lines) and lines[k + 1].startswith('p: ') else ''
            features.append({'title': l[4:], 'text': txt})
        if l.startswith('h2: ') and ('з усіх боків' in l or 'в русі' in l.lower() or 'виглядає' in l.lower()):
            views_title = l[4:]
            if k + 1 < len(lines) and lines[k + 1].startswith('p: '):
                views_text = lines[k + 1][3:]
    # підказка під калькулятором (напр. «Радимо букле»)
    advice = ''
    for l in lines[i_h1:i_h1 + 30]:
        if l.startswith('p: Радимо'):
            advice = l[3:]
    # instagram огляд
    review = ''
    for l in lines:
        m = re.search(r'->(https://www\.instagram\.com/reel/[^ ]+|https://youtu\.be/[^ ]+)', l)
        if m:
            review = m.group(1)
    # фото
    tags = [t for t in imgtags[slug] if 'file' in t]
    gallery, dims, views, other = [], [], [], []
    for t in tags:
        a = t['alt']
        if re.search(r'Розміри|Креслення', a):
            dims.append(t)
        elif re.search(r'вигляд (спереду|під кутом|збоку|ззаду)', a) and slug.startswith('stilets'):
            views.append(t)
        else:
            gallery.append(t)
    pr = CUSTOM_PRICING[slug]
    step = pr.get('step')
    if pr.get('variants'):
        price_from = min(v['base'] for v in pr['variants'])
    elif pr.get('ladder'):
        price_from = min(pr['ladder'])
    elif pr.get('tiers'):
        price_from = min(pr['tiers'])
    else:
        price_from = pr['base']
    meta = pages[slug]['meta']
    p = {
        'slug': slug, 'cat': cat, 'name': name, 'subtitle': subtitle,
        'kind': 'qty', 'pricing': pr, 'priceFrom': price_from,
        'introTitle': intro_title, 'intro': intro, 'specs': specs, 'features': features,
        'faq': faq, 'viewsTitle': views_title, 'viewsText': views_text, 'advice': advice,
        'review': review,
        'metaTitle': meta['title'], 'metaDesc': meta['desc'],
    }
    return p, gallery, dims, views


def rec(t):
    return {'file': t['file'], 'alt': t['alt']} if 'file' in t else t


products = []
SOFA_CORNER = lambda s: s.startswith(('kut-', 'kyt-'))
for slug in sofa_order:
    p, gal, inter, col, dims = parse_standard(slug, 'sofa')
    p['type'] = 'corner' if SOFA_CORNER(slug) else 'straight'
    products.append((p, gal, inter, col, dims, []))
for slug in bed_order:
    p, gal, inter, col, dims = parse_standard(slug, 'bed')
    products.append((p, gal, inter, col, dims, []))
for slug in armchair_order:
    p, gal, dims, views = parse_custom(slug, 'armchair')
    products.append((p, gal, [], [], dims, views))
for slug in chair_order:
    p, gal, dims, views = parse_custom(slug, 'chair')
    products.append((p, gal, [], [], dims, views))

NAME_FIX = {
    'kyt-kailas': ('Кутовий Кайлас', 'розкладний диван з лежанкою та великою нішою для речей'),
    'kyt-shpitsi': ('Кутовий Шпиці', 'модульний диван з комбінованими секціями і повноцінним спальним місцем'),
    'kyt-monblan': ('Кутовий Монблан', None),
    'kyt-montebello': (None, 'розкладний диван на металевих золотих опорах у стилі неокласики'),
    'sofa-maliutka': ('Прямий Малютка', None),
    'goverla-bed': ('Ліжко Говерла', "з м'якими подушками, підйомним механізмом та відкривною нішою для речей"),
    'bed-trivor': ('Ліжко Трівор', 'ліжко з ефектом левітації, підйомним механізмом та відкривною нішою для речей'),
    'aipetri-2-bed': ('Ліжко Ай-Петрі II', 'без жатки, із підйомним механізмом та відкривною нішою для речей'),
}
SHORT = {'aipetri-bed': 'Ай-Петрі', 'aipetri-2-bed': 'Ай-Петрі II'}

out_products = []
for p, gal, inter, col, dims, views in products:
    slug = p['slug']
    seen = set()

    def take(lst, prefix, limit):
        res = []
        for t in lst:
            k = t.get('src') or t.get('file')
            if k in seen:
                continue
            seen.add(k)
            if len(res) >= limit:
                break
            iid = f'{slug}-{prefix}{len(res) + 1}'
            images[iid] = {'src': t.get('src'), 'file': t.get('file'), 'alt': t['alt']}
            res.append(iid)
        return res

    # обкладинка картки
    cov = covers.get(slug)
    cover_id = None
    if cov:
        cover_id = f'{slug}-cover'
        images[cover_id] = {'src': cov['src'], 'alt': cov['alt'] if cov['alt'] not in ('Illustration', '') else p['name']}
    elif p['name'] in chair_cover_by_name:
        t = chair_cover_by_name[p['name']]
        cover_id = f'{slug}-cover'
        images[cover_id] = {'file': t['file'], 'alt': p['name']}
    p['gallery'] = take(gal, 'g', 12)
    p['interior'] = take(inter, 'i', 12)
    p['collage'] = take(col, 'c', 10)
    p['dims'] = take(dims, 'd', 3)
    p['views'] = take(views, 'v', 6)
    if not cover_id and p['gallery']:
        cover_id = p['gallery'][0]
    p['cover'] = cover_id
    for k in ('gallery', 'interior', 'collage', 'dims', 'views'):
        for iid in p[k]:
            if not images[iid]['alt'] or images[iid]['alt'] in ('Illustration', 'М'):
                images[iid]['alt'] = f"{p['name']} — фото"
    p['top'] = slug in TOP
    if slug in NAME_FIX:
        n, sub = NAME_FIX[slug]
        if n: p['name'] = n
        if sub: p['subtitle'] = sub
    p['subtitle'] = p['subtitle'][:1].upper() + p['subtitle'][1:]
    short = p['name']
    for pre, rep in (('Кутовий ', 'Кут '), ('Ліжко ', ''), ('Крісло ', ''), ('Стілець ', '')):
        if short.startswith(pre):
            short = rep + short[len(pre):]
    p['short'] = SHORT.get(slug, short)
    out_products.append(p)

# ---------- магазин фурнітури ----------------------------------------------------------------
def strip_html(h):
    h = re.sub(r'<br\s*/?>', '\n', h or '')
    h = re.sub(r'</span>\s*</span>', '\n', h)
    h = re.sub(r'<[^>]+>', '', h)
    h = h.replace('&nbsp;', ' ').replace('&#x27;', "'").replace('&quot;', '"').replace('&amp;', '&')
    return '\n'.join(x.strip() for x in h.split('\n') if x.strip())


shop = []
for x in shop_raw:
    pr = x['product']
    variants = []
    for v in pr.get('variants', []):
        variants.append({'sku': v.get('sku'), 'price': (v.get('amount') or 0) / 100,
                         'values': {vv['name']: vv['value'] for vv in v.get('values', [])},
                         'inStock': bool(v.get('formatted', {}).get('in_stock'))})
    imgs = []
    for i, r in enumerate(sorted(pr.get('resources', []), key=lambda r: r.get('sort_order', 0))):
        iid = f"shop-{pr['slug']}-{i + 1}"
        images[iid] = {'src': 'https:' + r['image_url'] if r['image_url'].startswith('//') else r['image_url'],
                       'alt': f"{pr['name'].strip()} — фото {i + 1}"}
        imgs.append(iid)
    ribbons = [r['value'] for r in (pr.get('meta_data') or {}).get('ribbons', [])]
    shop.append({
        'slug': pr['slug'], 'name': re.sub(r'\s+', ' ', pr['name']).strip(),
        'sku': (pr.get('variant') or {}).get('sku'),
        'price': min(v['price'] for v in variants) if variants else 0,
        'variants': variants,
        'options': [{'name': o['name'], 'values': o['values']} for o in pr.get('options', [])],
        'attributes': [[a['name'], a['value']] for a in pr.get('attributes', [])],
        'description': strip_html(pr.get('description')),
        'images': imgs, 'ribbons': ribbons,
        'metaTitle': pr.get('meta_seo_title') or pr['name'],
        'metaDesc': pr.get('meta_description') or '',
    })

os.makedirs(OUT, exist_ok=True)
json.dump(out_products, open(f'{OUT}/products.json', 'w'), ensure_ascii=False, indent=1)
json.dump(shop, open(f'{OUT}/shop.json', 'w'), ensure_ascii=False, indent=1)
json.dump(images, open(f'{OUT}/images.src.json', 'w'), ensure_ascii=False, indent=1)
cnt = collections.Counter(p['cat'] for p in out_products)
print('products', len(out_products), dict(cnt), 'shop', len(shop), 'images', len(images))
for p in out_products:
    print(f"{p['slug']:<18} {p['name'][:22]:<22} від {p['priceFrom']}  g{len(p['gallery'])} i{len(p['interior'])} c{len(p['collage'])} d{len(p['dims'])} v{len(p['views'])} cover={'Y' if p['cover'] else '-'} desc={len(p.get('description',''))}")
