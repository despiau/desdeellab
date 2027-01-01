# Recortes reales de las lecciones para el landing del curso. Uso: python3 tools/shots.py (con out/ ya compilado)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snap import serve, route
from playwright.sync_api import sync_playwright
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'img', 'curso')
SHOTS = [
    ('datos-1', '/cursos/basico/1-1/', 1120, "document.querySelectorAll('#panel-datos .kv')[0]"),
    ('datos-2', '/cursos/basico/1-3/', 620, "[...document.querySelectorAll('#panel-datos .kv')].find(e=>/llega a la sangre/i.test(e.textContent))"),
    ('datos-3', '/cursos/basico/1-2/#preguntas', 620, "document.querySelector('[data-quiz]')"),
]
srv = serve()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, path, w, sel in SHOTS:
        ctx = b.new_context(viewport={'width': w, 'height': 1000}, device_scale_factor=2)
        ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': f'http://127.0.0.1:{srv.server_port}/'}])
        pg = ctx.new_page(); route(pg)
        pg.goto(f'http://127.0.0.1:{srv.server_port}{path}', wait_until='load'); pg.wait_for_timeout(1200)
        pg.evaluate("""()=>{document.querySelectorAll('[data-gated]').forEach(e=>e.hidden=false);document.querySelectorAll('[data-wall]').forEach(e=>e.hidden=true);document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');document.querySelector('header').style.display='none'}""")
        pg.wait_for_timeout(900)
        h = pg.evaluate_handle(sel)
        el = h.as_element()
        if not el: print('NO ENCONTRADO', name); ctx.close(); continue
        el.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        el.screenshot(path=f'/tmp/{name}.png')
        im = Image.open(f'/tmp/{name}.png').convert('RGB')
        im.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
        print(name, im.size, os.path.getsize(os.path.join(OUT, name + '.webp')))
        ctx.close()
    b.close()
