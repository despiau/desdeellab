# Capturas del sitio compilado (out/). Uso:
#   python3 tools/snap.py salida.jpg "/ruta/@ancho[@y0-y1][@accion]" ...
#   y0-y1: recorta la pagina completa a ese tramo vertical (px). accion: y<px> (ventana a esa altura) | pop | menu | buscar:<texto> | video | vp (solo la ventana)
# Sirve out/ en local, simula Supabase (avisos_curso) y bloquea el resto de la red.
import sys, http.server, threading, os, json
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = os.environ.get('ROOT', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out'))

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def send_error(s, code, message=None, explain=None):
        if code == 404 and os.path.exists(os.path.join(ROOT, '404.html')):
            body = open(os.path.join(ROOT, '404.html'), 'rb').read()
            s.send_response(404); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(body))); s.end_headers(); s.wfile.write(body)
        else:
            super().send_error(code, message, explain)

def serve():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

# Cuenta simulada: reemplaza la librería de Supabase para ver el curso como lo ve alguien con sesión. No toca la base de datos real.
SESION = """window.supabase={createClient:function(){var ses={user:{id:'demo',email:'tunombre@email.com'},access_token:'x'};
return {auth:{getSession:function(){return Promise.resolve({data:{session:ses}});},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};},signOut:function(){return Promise.resolve({});}},
storage:{from:function(){return {createSignedUrl:function(p){return Promise.resolve({data:{signedUrl:'/__video/'+p}});}};}}};}};"""

def route(pg, posts=None, ses=False):
    def h(r):
        u = r.request.url
        if '/__video/' in u: return r.abort()
        if '127.0.0.1' in u: return r.continue_()
        if ses and 'supabase-js' in u: return r.fulfill(status=200, content_type='application/javascript', body=SESION)
        if 'supabase.co/rest/v1/avisos_curso' in u:
            if posts is not None: posts.append(r.request.post_data)
            return r.fulfill(status=201, body='')
        return r.abort()
    pg.route('**/*', h)

if __name__ == '__main__':
    srv = serve(); out = sys.argv[1]; ims = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for spec in sys.argv[2:]:
            a = spec.split('@'); path = a[0]; w = int(a[1]); crop = None; act = ''
            for x in a[2:]:
                if x and x[0].isdigit() and '-' in x: crop = tuple(int(v) for v in x.split('-'))
                else: act = x
            ctx = b.new_context(viewport={'width': w, 'height': 900 if w > 600 else 780}, device_scale_factor=1, reduced_motion='no-preference')
            if act != 'auto': ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': f'http://127.0.0.1:{srv.server_port}/'}])
            pg = ctx.new_page(); err = []
            pg.on('pageerror', lambda e: err.append('JS ' + str(e)[:200]))
            pg.on('console', lambda m: err.append('CON ' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load resource' not in m.text else None)
            pg.on('response', lambda r: err.append(str(r.status) + ' ' + r.url[-80:]) if r.status >= 400 and '127.0.0.1' in r.url else None)
            route(pg)
            pg.goto(f'http://127.0.0.1:{srv.server_port}{path}', wait_until='load'); pg.wait_for_timeout(1200)
            # recorre la pagina para que carguen las imagenes diferidas y entren las animaciones
            Ht = pg.evaluate('document.documentElement.scrollHeight')
            if act not in ('vp', 'pop', 'menu') and not act.startswith('buscar') and act != 'video':
                y = 0
                while y < Ht:
                    pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(140); y += 600
                pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(500)
            full = True
            if act == 'abrir':
                pg.evaluate("""()=>{document.querySelectorAll('[data-gated]').forEach(e=>e.hidden=false);document.querySelectorAll('[data-wall]').forEach(e=>e.hidden=true);document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')}"""); pg.wait_for_timeout(900)
            if act == 'pop':
                pg.click('header button:has-text("Avísame del curso")' if w > 420 else 'button[aria-controls="del-menu"]'); pg.wait_for_timeout(300)
                if w <= 420: pg.click('#del-menu button:has-text("Avísame del curso")')
                pg.wait_for_timeout(900); full = False
            elif act == 'menu':
                pg.click('button[aria-controls="del-menu"]'); pg.wait_for_timeout(500); full = False
            elif act.startswith('buscar'):
                pg.click('header button[aria-label="Buscar"]'); pg.wait_for_timeout(700)
                q = act.split(':', 1)[1] if ':' in act else ''
                if q: pg.keyboard.type(q, delay=20); pg.wait_for_timeout(500)
                full = False
            elif act == 'video':
                pg.click('a.vcard >> nth=0'); pg.wait_for_timeout(1100); full = False
            elif act == 'vp':
                full = False
            elif act.startswith('y') and act[1:].isdigit():
                pg.evaluate(f'window.scrollTo(0,{act[1:]})'); pg.wait_for_timeout(1100); full = False
            Ht = pg.evaluate('document.documentElement.scrollHeight'); ov = pg.evaluate('document.documentElement.scrollWidth')
            pg.screenshot(path='/tmp/_p.png', full_page=full); im = Image.open('/tmp/_p.png').convert('RGB')
            if crop: im = im.crop((0, crop[0], im.width, min(crop[1], im.height)))
            print(spec, 'alto', Ht, 'desborde_x', ov - w, 'ERR', err[:6])
            ims.append(im); ctx.close()
        b.close()
    DW = int(os.environ.get('DW', '0'))
    if DW:
        ims = [i.resize((int(i.width * (DW if i.width > 600 else min(DW, 390)) / i.width), int(i.height * (DW if i.width > 600 else min(DW, 390)) / i.width)), Image.LANCZOS) for i in ims]
    W = sum(i.width for i in ims) + 12 * (len(ims) - 1); Hh = max(i.height for i in ims)
    S = Image.new('RGB', (W, Hh), (60, 60, 60)); x = 0
    for i in ims: S.paste(i, (x, 0)); x += i.width + 12
    S.save(out, quality=82); print(out, S.size)
