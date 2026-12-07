"""Завантажує фото з маніфестів (*.src.json), оптимізує у WebP (2 розміри) і пише src/data/images.json.
Використання: python3 tools/fetch_images.py <scrape_dir_with_assets_b64> """
import json, os, re, sys, io, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

SCRAPE = sys.argv[1]
OUT = 'docs/assets/img'
os.makedirs(OUT, exist_ok=True)
man = {}
for f in ('src/data/images.src.json', 'src/data/site_images.src.json'):
    man.update(json.load(open(f)))

def norm(url):
    if 'res2.weblium.site' in url:
        url = re.sub(r'(_optimized).*$', r'\1', url)
        if '_optimized' not in url:
            pass
    return url

def load(item):
    if item.get('file'):
        return open(os.path.join(SCRAPE, item['file']), 'rb').read()
    url = norm(item['src'])
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for attempt in range(3):
        try:
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            err = e
    raise err

SIZES = {'': 1400, '-sm': 640}
SHOP_SIZES = {'': 1000, '-sm': 480}

def work(kv):
    key, item = kv
    target = f'{OUT}/{key}.webp'
    if os.path.exists(target) and os.path.exists(f'{OUT}/{key}-sm.webp'):
        im = Image.open(target)
        return key, im.size
    raw = load(item)
    im = Image.open(io.BytesIO(raw))
    im = ImageOps.exif_transpose(im)
    if im.mode in ('P', 'LA', 'RGBA'):
        im = im.convert('RGBA')
        has_alpha = im.getchannel('A').getextrema()[0] < 250
        if not has_alpha:
            im = im.convert('RGB')
    else:
        im = im.convert('RGB')
    sizes = SHOP_SIZES if key.startswith('shop-') and not key.startswith('shop-review') else SIZES
    dims = None
    for suf, w in sizes.items():
        x = im.copy()
        if x.width > w:
            x = x.resize((w, round(x.height * w / x.width)), Image.LANCZOS)
        x.save(f'{OUT}/{key}{suf}.webp', 'WEBP', quality=74 if suf == '' else 70, method=6)
        if suf == '':
            dims = x.size
    return key, dims

meta = {}
errors = []
with ThreadPoolExecutor(12) as ex:
    futs = {ex.submit(work, kv): kv[0] for kv in man.items()}
    for f in futs:
        k = futs[f]
        try:
            key, (w, h) = f.result()
            meta[key] = {'alt': man[key]['alt'], 'w': w, 'h': h}
        except Exception as e:
            errors.append((k, str(e)[:120]))
json.dump(dict(sorted(meta.items())), open('src/data/images.json', 'w'), ensure_ascii=False, indent=0)
print('ok', len(meta), 'errors', len(errors))
for e in errors: print('ERR', e)
