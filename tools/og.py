# Genera las imagenes para compartir (1200 x 630) y el icono de iPhone. Uso: python3 tools/og.py
import os, base64
from playwright.sync_api import sync_playwright
from PIL import Image

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def b64(path): return base64.b64encode(open(os.path.join(WEB, path), 'rb').read()).decode()
FONT = b64('src/fonts/bricolage.woff2'); MONO = b64('src/fonts/geist-mono.woff2'); SANS = b64('src/fonts/geist.woff2')
def img(path, mime='image/webp'): return f'data:{mime};base64,{b64(path)}'

MARK = '<svg width="64" height="64" viewBox="0 0 30 30"><rect width="30" height="30" rx="9" fill="#c6f24e"/><rect x="10.5" y="5" width="9" height="3.6" rx="1.2" fill="#0b1000"/><rect x="12" y="8.2" width="6" height="2.4" fill="#0b1000"/><rect x="8.6" y="10.2" width="12.8" height="15" rx="3.4" fill="#0b1000"/><path d="M10.6 19.4h8.8v2.6a1.6 1.6 0 0 1-1.6 1.6h-5.6a1.6 1.6 0 0 1-1.6-1.6z" fill="#c6f24e"/></svg>'

def page(tag, l1, l2, foot, reels):
    cards = ''.join(f'<img src="{img("public/ig/t/" + r + ".webp")}" style="--r:{rot}deg;left:{left}px;top:{top}px;width:{w}px;z-index:{z}">' for r, rot, left, top, w, z in reels)
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT}) format("woff2");font-weight:200 800}}
@font-face{{font-family:M;src:url(data:font/woff2;base64,{MONO}) format("woff2");font-weight:100 900}}
@font-face{{font-family:S;src:url(data:font/woff2;base64,{SANS}) format("woff2");font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#070808;color:#f5f7f4;font-family:S;overflow:hidden;position:relative}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.3px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse 70% 70% at 40% 40%,#000 20%,transparent 80%)}}
.glow{{position:absolute;left:-160px;top:-260px;width:980px;height:700px;background:radial-gradient(closest-side,rgba(198,242,78,.26),rgba(198,242,78,.06) 55%,transparent);filter:blur(10px)}}
.glow2{{position:absolute;right:-120px;top:60px;width:640px;height:560px;background:radial-gradient(closest-side,rgba(198,242,78,.2),transparent);filter:blur(10px)}}
.brand{{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:18px;font:700 34px/1 B;letter-spacing:-.03em}}
.tag{{position:absolute;left:72px;top:196px;font:500 19px/1 M;letter-spacing:.12em;text-transform:uppercase;color:#c6f24e;background:rgba(198,242,78,.13);border:1px solid rgba(198,242,78,.32);padding:11px 18px;border-radius:99px}}
h1{{position:absolute;left:72px;top:262px;width:680px;font:700 84px/.98 B;letter-spacing:-.04em}}h1 b{{color:#c6f24e;font-weight:700;display:block}}
.foot{{position:absolute;left:72px;bottom:62px;font:400 25px/1.3 S;color:#c9d0ca}}
.reels img{{position:absolute;aspect-ratio:9/16;object-fit:cover;border-radius:24px;transform:rotate(var(--r));box-shadow:0 40px 90px -20px rgba(0,0,0,.95),inset 0 0 0 1px rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.14)}}
</style></head><body><div class="dots"></div><div class="glow"></div><div class="glow2"></div>
<div class="brand">{MARK}Desde El Lab</div><div class="tag">{tag}</div><h1>{l1}<b>{l2}</b></h1><div class="foot">{foot}</div>
<div class="reels">{cards}</div></body></html>'''

REELS = [('DgOhjUExzD1', -7, 770, 150, 200, 1), ('DgDIdZ7CDMI', 7, 985, 170, 200, 1), ('Df04ZnCieyL', 0, 850, 96, 250, 2)]
JOBS = [
    ('public/og.jpg', page('Péptidos en español', 'Entiende los péptidos', 'de verdad.', 'Videos, explicaciones y herramientas. Cada dato con su estudio.', REELS)),
    ('public/og-curso.jpg', page('Curso básico · Pronto', 'El curso básico', 'de péptidos.', '6 módulos y 20 lecciones en video. Cada dato con su estudio.', REELS)),
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for out, html in JOBS:
        pg.set_content(html); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/_og.png')
        Image.open('/tmp/_og.png').convert('RGB').save(os.path.join(WEB, out), quality=86, optimize=True, progressive=True)
        print(out, os.path.getsize(os.path.join(WEB, out)))
    pg.set_viewport_size({'width': 180, 'height': 180})
    pg.set_content('<body style="margin:0;background:#c6f24e;display:grid;place-items:center;height:180px"><svg width="180" height="180" viewBox="0 0 30 30"><rect width="30" height="30" fill="#c6f24e"/><rect x="10.5" y="5" width="9" height="3.6" rx="1.2" fill="#0b1000"/><rect x="12" y="8.2" width="6" height="2.4" fill="#0b1000"/><rect x="8.6" y="10.2" width="12.8" height="15" rx="3.4" fill="#0b1000"/><path d="M10.6 19.4h8.8v2.6a1.6 1.6 0 0 1-1.6 1.6h-5.6a1.6 1.6 0 0 1-1.6-1.6z" fill="#c6f24e"/></svg></body>')
    pg.wait_for_timeout(200); pg.screenshot(path=os.path.join(WEB, 'src/app/apple-icon.png')); print('apple-icon.png')
    b.close()
