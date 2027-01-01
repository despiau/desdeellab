# Genera las imagenes para compartir (1200 x 630) y el icono de iPhone. Uso: python3 tools/og.py
import os, base64
from playwright.sync_api import sync_playwright
from PIL import Image

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def b64(path): return base64.b64encode(open(os.path.join(WEB, path), 'rb').read()).decode()
FONT = b64('src/fonts/bricolage.woff2'); MONO = b64('src/fonts/geist-mono.woff2'); SANS = b64('src/fonts/geist.woff2')
def img(path, mime='image/webp'): return f'data:{mime};base64,{b64(path)}'

MOL = img('public/img/logo/mol-still.webp')
# negro con la luz azul del canal
BG = 'radial-gradient(760px 620px at 82% 4%, rgba(24,112,142,.62), rgba(16,78,100,.3) 46%, transparent 76%), radial-gradient(620px 480px at 0% 108%, rgba(18,86,110,.34), transparent 70%), #05080a'

def page(tag, l1, l2, foot, reels):
    cards = ''.join(f'<img src="{img("public/ig/t/" + r + ".webp")}" style="--r:{rot}deg;left:{left}px;top:{top}px;width:{w}px;z-index:{z}">' for r, rot, left, top, w, z in reels)
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(data:font/woff2;base64,{FONT}) format("woff2");font-weight:200 800}}
@font-face{{font-family:M;src:url(data:font/woff2;base64,{MONO}) format("woff2");font-weight:100 900}}
@font-face{{font-family:S;src:url(data:font/woff2;base64,{SANS}) format("woff2");font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:{BG};color:#f5f7f4;font-family:S;overflow:hidden;position:relative}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(214,238,247,.14) 1px,transparent 1.3px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse 70% 70% at 40% 40%,#000 20%,transparent 80%)}}
.pool{{position:absolute;left:380px;top:-170px;width:760px;height:640px;background:radial-gradient(closest-side,rgba(62,195,232,.24),rgba(62,195,232,.07) 60%,transparent)}}
.mol{{position:absolute;left:560px;top:22px;width:300px}}
.brand{{position:absolute;left:64px;top:50px;display:flex;align-items:center;gap:16px;font:700 36px/1 B;letter-spacing:-.03em}}.brand img{{width:92px;display:block}}
.tag{{position:absolute;left:72px;top:190px;font:500 19px/1 M;letter-spacing:.12em;text-transform:uppercase;color:#c6f24e;background:rgba(198,242,78,.13);border:1px solid rgba(198,242,78,.32);padding:11px 18px;border-radius:99px}}
h1{{position:absolute;left:72px;top:258px;width:700px;font:700 84px/.98 B;letter-spacing:-.04em}}h1 b{{color:#c6f24e;font-weight:700;display:block}}
.foot{{position:absolute;left:72px;bottom:56px;font:400 25px/1.3 S;color:#d0dde2}}
.reels img{{position:absolute;aspect-ratio:9/16;object-fit:cover;border-radius:24px;transform:rotate(var(--r));box-shadow:0 40px 90px -20px rgba(0,0,0,.9);border:1px solid rgba(214,238,247,.2)}}
</style></head><body><div class="dots"></div><div class="pool"></div><img class="mol" src="{MOL}">
<div class="brand"><img src="{MOL}">Desde El Lab</div><div class="tag">{tag}</div><h1>{l1}<b>{l2}</b></h1><div class="foot">{foot}</div>
<div class="reels">{cards}</div></body></html>'''

REELS = [('DgOhjUExzD1', -7, 782, 214, 186, 1), ('DgDIdZ7CDMI', 7, 984, 226, 186, 1), ('Df04ZnCieyL', 0, 862, 172, 226, 2)]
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
    pg.set_content(f'<body style="margin:0;background:radial-gradient(circle at 50% 42%,#10485a,#08161c 64%,#05080a);display:grid;place-items:center;height:180px"><img src="{MOL}" style="width:160px;display:block"></body>')
    pg.wait_for_timeout(200); pg.screenshot(path=os.path.join(WEB, 'src/app/apple-icon.png')); print('apple-icon.png')
    b.close()
