#!/usr/bin/env python3
"""Contraste real de las letras: mide cada texto contra los píxeles que tiene detrás.

El fondo del sitio es un degradado fijo con luces encima, así que el contraste no se puede calcular con los colores del CSS.
Por cada pantalla: se captura la página sin letras, se toma el color de fondo bajo cada texto y se compara con su color.
Uso: python3 tools/contrast.py [/ruta/ ...]      Falla si algún texto normal baja de 4.5 o un texto grande baja de 3.
"""
import io, os, sys, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snap import route

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = sys.argv[1:] or ['/', '/cursos/', '/videos/', '/peptidos/', '/peptidos/retatrutida/', '/cursos/basico/', '/cursos/basico/intro/', '/cursos/basico/1-1/', '/cursos/basico/1-2/',
                         '/cursos/basico/1-3/', '/cursos/basico/1-4/', '/estudios/panel-hormonal/', '/estudios/', '/noticias/', '/fuentes/', '/fuentes/vias/', '/fuentes/reta1/',
                         '/herramientas/', '/herramientas/reconstitucion/', '/comparativas/reta-vs-tirzepatida-vs-semaglutida/', '/guias/unidades-y-miligramos/', '/404.html']

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=os.path.join(WEB, 'out')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}'

COLLECT = r'''() => {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const alpha = el => { let a = 1; for (let e = el; e; e = e.parentElement) a *= parseFloat(getComputedStyle(e).opacity); return a; };
  while (w.nextNode()) {
    const n = w.currentNode, t = n.textContent.trim(); if (!t) continue;
    const el = n.parentElement; if (!el || el.closest('script,style,noscript,svg,canvas,option')) continue;
    const cs = getComputedStyle(el); if (cs.visibility !== 'visible' || cs.display === 'none') continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = [...r.getClientRects()].filter(x => x.width > 3 && x.height > 3)[0]; if (!b) continue;
    if (b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
    const cx = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 2), cy = Math.min(Math.max(b.top + b.height / 2, 1), innerHeight - 2);
    const top = document.elementFromPoint(cx, cy); if (!top || !(el === top || el.contains(top) || top.contains(el))) continue;
    if (cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text') continue;
    const m = cs.color.match(/[\d.]+/g); if (!m) continue;
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight);
    out.push({ t: t.slice(0, 48), x: b.left, y: b.top, w: b.width, h: b.height, c: cs.color, a: alpha(el), big: fs >= 24 || (fs >= 18.66 && fw >= 700), fs, tag: el.tagName.toLowerCase() + '.' + (el.className && el.className.baseVal === undefined ? String(el.className).split(' ').slice(0, 2).join('.') : '') });
  }
  return out;
}'''
TO_RGB = r'''c => { const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }'''

def lum(c):
    c = [v / 255 for v in c[:3]]; c = [v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4 for v in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)

bad = {}; seen = 0; worst = (99, '')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for width, height in ((390, 844), (1440, 900)):
        ctx = b.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': BASE}])
        pg = ctx.new_page(); cache = {}
        route(pg, ses=True)   # las lecciones se miden como las ve alguien con cuenta
        for path in PAGES:
            pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(500)
            pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true); document.querySelectorAll('[role=tabpanel]').forEach(d => d.hidden = false)")
            pg.wait_for_timeout(400)
            total = pg.evaluate('document.documentElement.scrollHeight'); y = 0
            while y < min(total, 14000):
                pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(160)
                items = pg.evaluate(COLLECT)
                st = pg.add_style_tag(content='*,*::before,*::after,::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}svg text{fill:transparent!important}')
                im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); st.evaluate('e => e.remove()')
                for it in items:
                    x0, y0 = max(0, int(it['x'])), max(0, int(it['y'])); x1, y1 = min(im.width, int(it['x'] + it['w']) + 1), min(im.height, int(it['y'] + it['h']) + 1)
                    if x1 - x0 < 3 or y1 - y0 < 3: continue
                    bg = im.crop((x0, y0, x1, y1)).resize((1, 1), Image.BOX).getpixel((0, 0))
                    if it['c'] not in cache: cache[it['c']] = pg.evaluate(TO_RGB, it['c'])
                    c = cache[it['c']]; a = c[3] / 255 * it['a']
                    if a < .05: continue
                    fg = [c[i] * a + bg[i] * (1 - a) for i in range(3)]; r = ratio(fg, bg); seen += 1
                    if r < worst[0]: worst = (r, f"{path}@{width} {it['t']!r}")
                    if r < (3 if it['big'] else 4.5):
                        k = (path, it['t']); 
                        if k not in bad or r < bad[k][0]: bad[k] = (r, width, it['tag'], it['c'], '#%02x%02x%02x' % bg, it['fs'])
                y += int(height * .8)
        ctx.close()
    b.close()
print(f'{seen} textos medidos en {len(PAGES)} páginas; el más bajo: {worst[0]:.2f} {worst[1]}')
for (path, t), (r, w, tag, c, bg, fs) in sorted(bad.items(), key=lambda k: k[1][0]): print(f'  {r:.2f}  {path}@{w}  {fs:.0f}px {c} sobre {bg}  <{tag}>  {t!r}')
print('CONTRASTE BIEN' if not bad else f'{len(bad)} TEXTOS POR DEBAJO'); sys.exit(1 if bad else 0)
