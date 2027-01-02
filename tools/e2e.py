# Pruebas de comportamiento sobre el sitio compilado (out/). Uso: python3 tools/e2e.py
# Supabase está simulado: se comprueba lo que el sitio ENVÍA, no que la base de datos lo guarde.
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snap import serve, route
from playwright.sync_api import sync_playwright
N_VIDEOS = len(json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'data', 'videos.lite.json'), encoding='utf-8')))  # los de la biblioteca: crece con cada reel

srv = serve(); BASE = f'http://127.0.0.1:{srv.server_port}'
res = []
def ok(name, cond, extra=''):
    res.append((name, bool(cond), extra)); print(('  OK   ' if cond else '  FALLA') + ' ' + name + (f'  [{extra}]' if extra and not cond else ''))

def new(b, w=1280, h=800, cookie=None, clock=False, ses=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500)
    if cookie: ctx.add_cookies([{'name': 'del_pop', 'value': cookie, 'url': BASE + '/'}])
    pg = ctx.new_page(); posts = []; errs = []
    route(pg, posts, ses)
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    if clock: pg.clock.install()
    return ctx, pg, posts, errs

def tick(pg, ms):
    pg.clock.run_for(ms); pg.wait_for_timeout(220)

def dialog_open(pg, label):
    return pg.evaluate("(l)=>{const d=[...document.querySelectorAll('dialog')].find(x=>x.getAttribute('aria-label')===l);return !!(d&&d.open)}", label)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

    print('\n== Cabecera derecha y logo que gira')
    HDR = """() => { const br = document.querySelector('header > div > div').getBoundingClientRect(), mid = br.top + br.height / 2;
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility === 'visible'; };
      const els = [...document.querySelectorAll('header .mol, header a, header button, header nav a span')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.top < br.bottom; });
      const name = [...document.querySelectorAll('header span')].find(e => e.children.length === 0 && e.textContent.trim() === 'Desde El Lab').getBoundingClientRect();
      const off = els.filter(e => !(e.tagName === 'SPAN' && !e.classList.contains('mol'))).map(e => { const r = e.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid); });
      const right = Math.max(...els.map(e => e.getBoundingClientRect().right));
      return { n: els.length, off: Math.max(...off), name: Math.abs(name.top + name.height / 2 - mid), nameH: name.height, over: right - br.right, page: document.documentElement.scrollWidth - innerWidth }; }"""
    for path in ('/', '/cursos/', '/videos/'):
        bad = []
        ctx, pg, posts, errs = new(b, cookie='x'); pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(500)
        for w in (320, 360, 390, 416, 430, 480, 560, 768, 1023, 1024, 1100, 1280, 1440, 1920):
            pg.set_viewport_size({'width': w, 'height': 800}); pg.wait_for_timeout(120); r = pg.evaluate(HDR)
            if r['off'] > .6 or r['name'] > 1 or r['nameH'] > 28 or r['over'] > 0 or r['page'] > 0 or r['n'] < 3: bad.append((w, r))
        ok(f'{path} en 14 anchos: todo centrado en la barra, el nombre en una línea y nada se sale', not bad, str(bad[:2])); ctx.close()
    ctx, pg, posts, errs = new(b, cookie='x'); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(300)
    T = "getComputedStyle(document.querySelector('header .mol img')).transform"
    t = set()
    for _ in range(6): t.add(pg.evaluate(T)); pg.wait_for_timeout(130)
    ok('la molécula de la cabecera gira', len(t) >= 5, str(t))
    try: pg.wait_for_selector('canvas[data-live]', timeout=8000); live = True
    except Exception: live = False
    SIG = "(() => { const c = document.querySelector('canvas[data-live]'); if (!c) return ''; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0, n = 0; for (let i = 3; i < d.length; i += 52) { h = (h * 31 + d[i] + d[i - 1]) >>> 0; n += d[i] > 40; } return h + ':' + n; })()"
    t = set()
    for _ in range(6): t.add(pg.evaluate(SIG)); pg.wait_for_timeout(130)
    ok('la molécula grande de la portada gira y nunca queda vacía', live and len(t) >= 5 and all(int(x.split(':')[1]) > 200 for x in t if x), str(t))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 800}, reduced_motion='reduce'); ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': BASE + '/'}]); pg = ctx.new_page(); route(pg); reqs = []
    pg.on('request', lambda r: reqs.append(r.url)); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(1500)
    a1 = pg.evaluate(T); pg.wait_for_timeout(400)
    ok('con "reducir movimiento" se queda quieta y no descarga los cuadros', a1 == pg.evaluate(T) and pg.locator('canvas[data-live]').count() == 0 and not [u for u in reqs if 'mol-d' in u or 'mol-m' in u]); ctx.close()

    print('\n== Aviso del curso (reglas de aparición y cookies)')
    ctx, pg, posts, errs = new(b, clock=True)
    pg.goto(BASE + '/videos/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 400)
    ok('no sale al cargar', not dialog_open(pg, 'Aviso del curso'))
    pg.evaluate('window.scrollTo(0, document.documentElement.scrollHeight*0.7)'); tick(pg, 600)
    ok('no sale con scroll antes de 4 s', not dialog_open(pg, 'Aviso del curso'))
    tick(pg, 3000); pg.evaluate('window.scrollBy(0, 40)'); tick(pg, 600)
    ok('sale al pasar la mitad de la página después de 4 s', dialog_open(pg, 'Aviso del curso'))
    foc = pg.evaluate("document.activeElement && document.activeElement.getAttribute('type')")
    ok('el foco cae en el campo de email', foc == 'email', foc)
    pg.keyboard.press('Escape'); tick(pg, 600)
    ok('Escape lo cierra', not dialog_open(pg, 'Aviso del curso'))
    ck = {c['name']: c['value'] for c in ctx.cookies()}
    ok('al cerrarlo guarda la cookie del_pop=x', ck.get('del_pop') == 'x', str(ck))
    pg.goto(BASE + '/peptidos/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 20000); pg.evaluate('window.scrollTo(0, 99999)'); tick(pg, 800)
    ok('no vuelve a salir en otra página', not dialog_open(pg, 'Aviso del curso'))
    pg.click('header button:has-text("Avísame del curso")'); tick(pg, 600)
    ok('el botón de la cabecera lo abre aunque exista la cookie', dialog_open(pg, 'Aviso del curso'))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    ctx, pg, posts, errs = new(b, clock=True)
    pg.goto(BASE + '/peptidos/retatrutida/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 12500)
    ok('a los 12 s todavía no sale', not dialog_open(pg, 'Aviso del curso'))
    tick(pg, 3500)
    ok('a los 14 s sale solo', dialog_open(pg, 'Aviso del curso'))
    pg.fill('dialog[open] input[type=email]', 'no-es-email'); pg.click('dialog[open] button[type=submit]'); tick(pg, 300)
    ok('email inválido: avisa y no envía', pg.locator('dialog[open] [role=alert]').count() == 1 and not posts)
    pg.fill('dialog[open] input[type=email]', '  Prueba@Example.com '); pg.click('dialog[open] button[type=submit]'); tick(pg, 800)
    body = json.loads(posts[0]) if posts else {}
    ok('email válido: envía email en minúsculas, curso "todos" y la página de origen', body.get('email') == 'prueba@example.com' and body.get('curso') == 'todos' and body.get('pagina', '').startswith('/peptidos/retatrutida/#popup'), str(body))
    ok('muestra la confirmación', pg.locator('dialog[open] [role=status]').count() == 1)
    ck = {c['name']: c['value'] for c in ctx.cookies()}
    ok('guarda del_pop=ok y la marca local', ck.get('del_pop') == 'ok' and pg.evaluate("localStorage.getItem('del_aviso')") == '1', str(ck))
    pg.keyboard.press('Escape'); tick(pg, 400)
    ck = {c['name']: c['value'] for c in ctx.cookies()}
    ok('cerrar después de apuntarse no cambia la cookie', ck.get('del_pop') == 'ok')
    ok('la cabecera cambia a "Ver el preview"', pg.locator('header a:has-text("Ver el preview")').count() >= 1)
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 20000)
    ok('ya apuntado: no sale más y los formularios dicen que ya está en la lista', not dialog_open(pg, 'Aviso del curso') and pg.locator('main [role=status]').count() >= 1)
    ctx.close()

    ctx, pg, posts, errs = new(b, clock=True)
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 16000)
    ok('en la portada, con el formulario a la vista, el aviso por tiempo espera', not dialog_open(pg, 'Aviso del curso'))
    pg.mouse.move(400, 300); pg.evaluate("document.dispatchEvent(new MouseEvent('mouseout',{clientY:-5,relatedTarget:null,bubbles:true}))"); tick(pg, 500)
    ok('al ir a salir de la página, sale', dialog_open(pg, 'Aviso del curso'))
    ctx.close()

    for path, name in [('/cursos/cuenta/', 'la página de cuenta'), ('/cursos/basico/1-1/', 'una lección')]:
        ctx, pg, posts, errs = new(b, clock=True)
        pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(900); tick(pg, 20000); pg.evaluate('window.scrollTo(0, 99999)'); tick(pg, 900)
        pg.evaluate("document.dispatchEvent(new MouseEvent('mouseout',{clientY:-5,relatedTarget:null,bubbles:true}))"); tick(pg, 500)
        ok(f'no sale solo en {name}', not dialog_open(pg, 'Aviso del curso')); ctx.close()

    ctx, pg, posts, errs = new(b, clock=True)
    pg.add_init_script("localStorage.setItem('sb-opavafcgbedfyxgyzwzs-auth-token','{}')")
    pg.goto(BASE + '/videos/', wait_until='load'); pg.wait_for_timeout(900); tick(pg, 20000); pg.evaluate('window.scrollTo(0, 99999)'); tick(pg, 900)
    ok('no sale solo si la persona tiene sesión iniciada', not dialog_open(pg, 'Aviso del curso')); ctx.close()

    print('\n== Formularios de la página')
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(800)
    pg.fill('main [data-waitlist] input[type=email] >> nth=0', 'hero@example.com'); pg.keyboard.press('Enter'); pg.wait_for_timeout(700)
    body = json.loads(posts[0]) if posts else {}
    ok('formulario del inicio: envía con origen "inicio-hero"', body.get('pagina') == '/#inicio-hero' and body.get('email') == 'hero@example.com', str(body))
    ok('todos los formularios de la página pasan a confirmación', pg.locator('main form.wl-form').count() == 0 and pg.locator('main [role=status]').count() >= 2)
    ctx.close()
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/#libro', wait_until='load'); pg.wait_for_timeout(1500); pg.locator('#libro').scroll_into_view_if_needed(); pg.wait_for_timeout(1600)
    v = pg.evaluate("(()=>{const v=document.querySelector('#libro video');return {src:v.currentSrc,ok:v.readyState>=2&&!v.paused&&v.currentTime>0,poster:v.poster}})()")
    ok('el libro: el video en bucle se reproduce solo', v['ok'] and v['src'].endswith('/img/libro/libro.mp4') and v['poster'].endswith('/img/libro/libro.webp'), str(v))
    txt = pg.inner_text('#libro').lower()
    ok('el libro: dice "pronto", sin precio', 'pronto' in txt and '$' not in txt, txt[:200])
    pg.fill('#libro input[type=email]', 'libro@example.com'); pg.click('#libro button[type=submit]'); pg.wait_for_timeout(700)
    body = json.loads(posts[0]) if posts else {}
    ok('el libro: envía el email con origen "inicio-libro" y avisa que escribes cuando salga', body.get('pagina') == '/#inicio-libro' and body.get('email') == 'libro@example.com' and 'cuando salga' in pg.inner_text('#libro [role=status]'), str(body)); ctx.close()
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/videos/', wait_until='load'); pg.wait_for_timeout(900); pg.click('button[aria-label="Buscar"]'); pg.wait_for_timeout(500); pg.keyboard.type('libro'); pg.wait_for_timeout(500); pg.keyboard.press('Enter'); pg.wait_for_timeout(1800)
    ok('buscar "libro" lleva a la sección del libro', pg.url.endswith('/#libro') and pg.evaluate("(()=>{const r=document.querySelector('#libro').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()"), pg.url); ctx.close()
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/cursos/', wait_until='load'); pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('main .wl-trap').value='bot'")
    pg.fill('main [data-waitlist] input[type=email] >> nth=0', 'bot@example.com'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
    ok('campo trampa lleno (bot): no envía nada', not posts); ctx.close()

    print('\n== Buscador')
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(600)
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(700)
    ok('Ctrl+K abre el buscador', dialog_open(pg, 'Buscar en Desde El Lab'))
    pg.keyboard.type('retatrutida', delay=10); pg.wait_for_timeout(400)
    first = pg.locator('#del-search-list [role=option] >> nth=0').inner_text()
    n = pg.locator('#del-search-list [role=option]').count()
    ok('"retatrutida": el primer resultado es el tema', 'Retatrutida' in first and 'PÉPTIDO O TEMA' in first.upper(), first.replace('\n', ' | '))
    ok('da varios resultados', n >= 8, str(n))
    pg.keyboard.press('Enter'); pg.wait_for_url('**/peptidos/retatrutida/', timeout=5000)
    ok('Enter lleva a la página del tema', pg.url.endswith('/peptidos/retatrutida/'))
    pg.keyboard.press('/'); pg.wait_for_timeout(500); pg.keyboard.type('reconstitucion sin acento', delay=5); pg.wait_for_timeout(300)
    pg.fill('dialog[open] input[type=search]', 'reconstitucion'); pg.wait_for_timeout(300)
    txt = pg.locator('#del-search-list').inner_text()
    ok('busca sin acentos ("reconstitucion")', 'Reconstitución' in txt or 'reconstitución' in txt, txt[:80])
    pg.fill('dialog[open] input[type=search]', 'panel hormonal'); pg.wait_for_timeout(300)
    pg.locator('#del-search-list [role=option]:has-text("VIDEO") >> nth=0').click(); pg.wait_for_timeout(1200)
    ok('un resultado de video abre el visor', pg.locator('dialog[open] a:has-text("Abrir en Instagram")').count() == 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Biblioteca de videos')
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/videos/', wait_until='load'); pg.wait_for_timeout(900)
    total = pg.locator('main a.vcard').count()
    ok(f'muestra los {N_VIDEOS} videos', total == N_VIDEOS, str(total))
    pg.click('main button.chip:has-text("Hormonas")'); pg.wait_for_timeout(500)
    ok('filtrar por categoría cambia la URL y la lista', 'cat=hormonas' in pg.url and pg.locator('main a.vcard').count() == 9, pg.url + ' ' + str(pg.locator('main a.vcard').count()))
    pg.click('main button.chip:has-text("Testosterona")'); pg.wait_for_timeout(500)
    ok('filtrar por tema dentro de la categoría', 'tema=testosterona' in pg.url and 0 < pg.locator('main a.vcard').count() < 9, pg.url)
    pg.click('main button:has-text("Quitar filtros")'); pg.wait_for_timeout(500)
    ok('"Quitar filtros" vuelve a todo', pg.locator('main a.vcard').count() == N_VIDEOS and 'cat=' not in pg.url)
    pg.fill('main input[type=search]', 'bpc'); pg.wait_for_timeout(700)
    nb = pg.locator('main a.vcard').count()
    ok('buscar "bpc" filtra y queda en la URL', 0 < nb < 20 and 'q=bpc' in pg.url, f'{nb} {pg.url}')
    pg.fill('main input[type=search]', 'zzzzqq'); pg.wait_for_timeout(600)
    ok('sin resultados: mensaje y botón para ver todo', pg.locator('main:has-text("Nada con esos filtros")').count() == 1)
    pg.click('main button:has-text("Ver todos los videos")'); pg.wait_for_timeout(500)
    pg.click('main button:has-text("Más me gusta") >> nth=0'); pg.wait_for_timeout(500)
    firstt = pg.locator('main a.vcard >> nth=0').inner_text()
    ok('ordenar por me gusta pone primero el de más likes', 'cirugía bariátrica' in firstt, firstt.replace('\n', ' | ')[:90])
    pg.click('main a.vcard >> nth=0'); pg.wait_for_timeout(900)
    ok('abrir un video pone ?v= en la URL y abre el visor', 'v=' in pg.url and pg.locator('dialog[open] a:has-text("Abrir en Instagram")').count() == 1, pg.url)
    href = pg.locator('dialog[open] a:has-text("Abrir en Instagram")').get_attribute('href')
    ok('el enlace va al reel de Instagram', href and href.startswith('https://www.instagram.com/'), str(href))
    pg.go_back(); pg.wait_for_timeout(700)
    ok('el botón Atrás cierra el visor y conserva el orden', 'v=' not in pg.url and 'orden=likes' in pg.url and pg.locator('dialog[open]').count() == 0, pg.url)
    pg.goto(BASE + '/videos/?v=DhnmIVeBjLd', wait_until='load'); pg.wait_for_timeout(1300)
    ok('un enlace directo con ?v= abre ese video', pg.locator('dialog[open] h2:has-text("Panel hormonal")').count() == 1)
    pg.click('dialog[open] button[aria-label="Cerrar"]'); pg.wait_for_timeout(700)
    ok('cerrarlo limpia la URL', 'v=' not in pg.url, pg.url)
    pg.goto(BASE + '/videos/?tema=bpc-157', wait_until='load'); pg.wait_for_timeout(900)
    ok('un enlace con ?tema= filtra por ese tema', 0 < pg.locator('main a.vcard').count() <= 8 and pg.locator('main:has-text("sobre BPC-157")').count() == 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Páginas existentes dentro del sitio nuevo')
    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/herramientas/', wait_until='load'); pg.wait_for_timeout(600)
    pg.click('main a[href="/herramientas/reconstitucion/"]'); pg.wait_for_url('**/herramientas/reconstitucion/'); pg.wait_for_timeout(900)
    pg.fill('#mg', '10'); pg.fill('#ml', '2'); pg.fill('#q', '1'); pg.wait_for_timeout(300)
    out = pg.locator('.legacy .tool').inner_text()
    ok('calculadora (llegando por navegación interna): 10 mg en 2 mL da 5 mg/mL y 20 unidades por 1 mg', '5 mg/mL' in out and '20 u' in out, out.replace('\n', ' ')[:160])
    pg.go_back(); pg.wait_for_timeout(600); pg.go_forward(); pg.wait_for_timeout(900)
    pg.fill('#mg', '5'); pg.wait_for_timeout(300)
    ok('la calculadora sigue funcionando al volver a entrar', '2.5 mg/mL' in pg.locator('.legacy .tool').inner_text() or '2,5 mg/mL' in pg.locator('.legacy .tool').inner_text(), pg.locator('.legacy .tool').inner_text().replace('\n', ' ')[:120])
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== El curso: módulos, videos y preguntas')
    ctx, pg, posts, errs = new(b, w=390, h=844, cookie='x')
    pg.goto(BASE + '/cursos/basico/', wait_until='load'); pg.wait_for_timeout(1200)
    fin = pg.evaluate("[...document.querySelectorAll('main ol a[href^=\"#modulo-\"]')].map(e => Math.round(e.getBoundingClientRect().bottom))")
    ok('al entrar al curso los seis módulos salen en la primera pantalla del teléfono', len(fin) == 6 and max(fin) <= 740, str(fin))
    ok('y debajo están todos los videos: 5 abiertos y 16 con candado', pg.locator('#videos a[href^="/cursos/basico/"]').count() == 5 and pg.locator('#videos .sr-only:has-text("Abre con el curso")').count() == 16)
    pg.click('main a[href="#modulo-4"]'); pg.wait_for_timeout(700)
    top = pg.evaluate("Math.round(document.getElementById('modulo-4').getBoundingClientRect().top)")
    ok('tocar un módulo baja a sus videos', 60 <= top <= 140, str(top))
    ok('sin cuenta: el botón lleva a crearla', pg.locator('main a[data-course-cta][href^="/cursos/cuenta/?m=crear"]').count() == 1)
    ok('sin desborde horizontal', pg.evaluate('document.documentElement.scrollWidth') <= 390)

    pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_timeout(1500)
    ok('lección sin cuenta: muestra el muro y esconde el contenido', pg.locator('[data-wall]:visible').count() == 1 and pg.locator('[data-gated]:visible').count() == 0)
    ok('el video queda con candado y lleva a crear cuenta', pg.locator('.cvid a.lockv[href*="/cursos/cuenta/?m=crear"]').count() == 1)
    ok('el menú ofrece Entrar', pg.locator('header a:has-text("Entrar")').count() >= 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    ctx, pg, posts, errs = new(b, w=390, h=844, cookie='x', ses=True)
    pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_timeout(1500)
    ok('con cuenta: sale el reproductor con su video y se va el muro', (pg.locator('.cvid video').get_attribute('src') or '').endswith('/basico/1-1.mp4') and pg.locator('[data-wall]:visible').count() == 0 and pg.locator('[data-gated]:visible').count() == 1)
    y = pg.evaluate("""() => { const t = s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY); return [t('.cvid'), t('nav[aria-label="Todos los videos del curso"]'), t('[role=tablist]')] }""")
    ok('orden: el video, todos los módulos y videos, y después lo demás', y == sorted(y) and y[0] < y[1] < y[2], str(y))
    arbol = pg.locator('nav[aria-label="Todos los videos del curso"]')
    ok('la lista tiene los seis módulos, los cinco videos abiertos y marca el actual', arbol.locator('details').count() == 6 and arbol.locator('a').count() == 5 and arbol.locator('a[aria-current=page]').inner_text().startswith('¿Qué es un péptido?'))
    arbol.locator('details:has-text("Las nueve familias") summary').click(); pg.wait_for_timeout(450)
    ok('un módulo cerrado se abre y enseña sus lecciones', arbol.locator('text=El mapa: qué sistema toca cada familia').is_visible())
    pg.click('#tab-preguntas'); pg.wait_for_timeout(250)
    alto = pg.evaluate("Math.round(document.querySelector('[data-quiz]').getBoundingClientRect().height)")
    ok('las preguntas caben en media pantalla del teléfono, una a la vez', alto <= 460 and pg.locator('[data-quiz] button[data-op]').count() == 4, str(alto))
    L = {x['slug']: x for x in json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/lecciones.json')))}
    Q = L['1-1']['quiz']
    pg.click(f"[data-quiz] button[data-op='{next(o['i'] for o in Q[0]['o'] if o['i'] != Q[0]['c'])}']"); pg.wait_for_timeout(200)
    t = pg.inner_text('[data-quiz]')
    ok('si fallas, lo dice y explica por qué', 'No es esa.' in t and Q[0]['por'][:40] in t, t[-160:])
    pg.click('[data-quiz] button:has-text("Siguiente")'); pg.wait_for_timeout(200)
    for q in Q[1:]:
        ok(f"pregunta: {q['q'][:46]}", q['q'] in pg.inner_text('[data-quiz]'))
        pg.click(f"[data-quiz] button[data-op='{q['c']}']"); pg.wait_for_timeout(120)
        if 'Correcto.' not in pg.inner_text('[data-quiz]'): ok('la respuesta correcta cuenta como correcta', False, q['k'])
        pg.locator('[data-quiz] button:has-text("Siguiente"), [data-quiz] button:has-text("Ver resultado")').click(); pg.wait_for_timeout(150)
    ok('al final da el resultado y el siguiente video', 'Acertaste 4 de 5' in pg.inner_text('[data-quiz]') and pg.locator('[data-quiz] a[href="/cursos/basico/1-2/"]').count() == 1, pg.inner_text('[data-quiz]'))
    ok('guarda los resultados en el navegador', pg.evaluate("localStorage.getItem('del_q_basico-1-1-1') + localStorage.getItem('del_q_basico-1-1-2')") == '01')
    pos = set()
    for _ in range(14):
        pg.click('[data-quiz] button:has-text("Repetir")') if pg.locator('[data-quiz] button:has-text("Repetir")').count() else None
        pos.add(pg.evaluate(f"[...document.querySelectorAll('[data-quiz] button[data-op]')].findIndex(e => e.dataset.op === '{Q[0]['c']}')"))
        pg.reload(wait_until='load'); pg.wait_for_timeout(350); pg.click('#tab-preguntas')
    ok('la respuesta correcta no cae siempre en el mismo sitio', len(pos - {-1}) >= 3, str(pos))
    pg.click('#tab-apuntes'); pg.fill('#mis', 'nota de prueba'); pg.wait_for_timeout(300)
    ok('la hoja de apuntes guarda lo escrito en el navegador', pg.evaluate("localStorage.getItem('del-notas-1-1')") == 'nota de prueba')
    pg.reload(wait_until='load'); pg.wait_for_timeout(1000); pg.click('#tab-apuntes')
    ok('y lo escrito sigue ahí al volver', pg.input_value('#mis') == 'nota de prueba')
    pg.click('#tab-texto'); pg.wait_for_timeout(150)
    ok('el texto completo está en su pestaña', L['1-1']['texto'][0][:60] in pg.inner_text('#panel-texto') and pg.locator('#panel-datos:visible').count() == 0)
    pg.goto(BASE + '/cursos/basico/1-3/#preguntas', wait_until='load'); pg.wait_for_timeout(1200)
    ok('un enlace con #preguntas abre esa pestaña', pg.locator('#panel-preguntas:visible').count() == 1)
    arbol.locator('a[href="/cursos/basico/1-4/"]').click(); pg.wait_for_url('**/1-4/'); pg.wait_for_timeout(1400)
    ok('pasar a otro video desde la lista carga el suyo y empieza arriba', (pg.locator('.cvid video').get_attribute('src') or '').endswith('/basico/1-4.mp4') and pg.evaluate('scrollY') == 0)
    for s_ in L:
        pg.goto(BASE + f'/cursos/basico/{s_}/', wait_until='load'); pg.wait_for_timeout(500)
        t = [x.strip() for x in pg.locator('[role=tab]').all_inner_texts()]
        ok(f'lección {s_}: pestañas completas y sin desborde', t == (['Datos', 'Preguntas', 'Texto'] if s_ == 'intro' else ['Datos', 'Preguntas', 'Apuntes', 'Texto']) and pg.evaluate('document.documentElement.scrollWidth') <= 390, str(t))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    ctx, pg, posts, errs = new(b, w=1440, h=900, cookie='x', ses=True)
    pg.add_init_script("localStorage.setItem('sb-opavafcgbedfyxgyzwzs-auth-token','{}')")
    pg.goto(BASE + '/cursos/basico/1-2/', wait_until='load'); pg.wait_for_timeout(1200)
    r = pg.evaluate("""() => { const a = document.querySelector('.cvid').getBoundingClientRect(), b = document.querySelector('nav[aria-label="Todos los videos del curso"]').getBoundingClientRect(); return [a.right <= b.left, b.top < 200, b.bottom <= innerHeight] }""")
    ok('en computadora la lista va al lado del video y cabe completa', all(r), str(r))
    ok('con sesión, "Curso" en la cabecera entra directo al curso', pg.locator('header nav a:has-text("Curso")').first.get_attribute('href') == '/cursos/basico/')
    pg.goto(BASE + '/cursos/', wait_until='load'); pg.wait_for_timeout(1200)
    ok('y en la página del curso el botón dice "Entrar al curso"', pg.locator('main a[data-course-cta]').first.inner_text().strip() == 'Entrar al curso' and pg.locator('main a[data-course-cta]').first.get_attribute('href') == '/cursos/basico/')
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Página que presenta el curso')
    ctx, pg, posts, errs = new(b, w=390, h=844, cookie='x')
    pg.goto(BASE + '/cursos/', wait_until='load'); pg.wait_for_timeout(1500)
    t = pg.inner_text('main')
    import re as _r
    ok('sin precio', not _r.search(r'\$\s*\d|USD|dólares|\bprecio\b', t), str(_r.findall(r'.{10}\$\s*\d.{5}', t)))
    y = pg.evaluate("document.getElementById('temario').getBoundingClientRect().top + scrollY")
    ok('los seis módulos van justo después de la portada', pg.locator('#temario a[href^="/cursos/basico/#modulo-"]').count() == 6 and y < 900, str(y))
    ok('el primer botón lleva a crear la cuenta', pg.locator('main a[data-course-cta]').first.get_attribute('href') == '/cursos/cuenta/?m=crear&next=%2Fcursos%2Fbasico%2F')
    try: pg.wait_for_function("(() => { const v = document.querySelector('main video'); return v && v.currentTime > .2 && v.muted && v.loop })()", timeout=9000); play = True
    except Exception: play = False
    ok('el video de la portada corre sin sonido y en bucle', play)
    f = pg.evaluate("[...document.querySelectorAll('details.faq > summary')].map(e => Math.round(e.getBoundingClientRect().height))")
    ok('las preguntas frecuentes son filas pequeñas', len(f) == 6 and max(f) <= 52, str(f))
    pg.click('#temario a[href="/cursos/basico/#modulo-3"]'); pg.wait_for_url('**/cursos/basico/#modulo-3'); pg.wait_for_timeout(1100)
    top = pg.evaluate("Math.round(document.getElementById('modulo-3').getBoundingClientRect().top)")
    ok('tocar un módulo entra al curso en ese módulo', 60 <= top <= 140, str(top))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/cursos/cuenta/?m=entrar&next=%2Fcursos%2Fbasico%2F1-2%2F', wait_until='load'); pg.wait_for_timeout(900)
    ok('cuenta: ?m=entrar abre la pestaña de entrar', pg.locator('#f-entrar:visible').count() == 1 and pg.locator('#f-crear:visible').count() == 0)
    pg.click('#t-crear'); pg.wait_for_timeout(200)
    ok('cuenta: cambia a crear cuenta', pg.locator('#f-crear:visible').count() == 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Crear cuenta y entrar: por cualquier camino, con internet lento o con el código a medias')
    # El 1 de enero de 2027 el formulario esperaba al evento `load`, que ya había pasado: nadie podía registrarse y la clave acababa en la dirección.
    def cuenta(nombre, camino, tarda=0., cae=0, cpu=1, antes=False, entrar=False):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': BASE + '/'}]); pg = ctx.new_page(); urls = []; env = []; falla = {'n': 99 if cae else 0}; suelta = {'ya': not antes}
        pg.on('framenavigated', lambda f: urls.append(f.url)); pg.on('request', lambda r: urls.append(r.url))
        def red(r):
            u = r.request.url
            if 'supabase-js' in u:
                if falla['n'] > 0: falla['n'] -= 1; return r.abort()
                time.sleep(tarda); return r.fulfill(status=200, content_type='application/javascript', body=CUENTAS)
            if '/_next/static/chunks/' in u and not suelta['ya']: time.sleep(.9); return r.continue_()
            if '127.0.0.1' in u: return r.continue_()
            return r.fulfill(status=201, body='') if 'avisos_curso' in u else r.abort()
        pg.route('**/*', red); pg.expose_function('__envio', lambda x: env.append(x))
        if cpu > 1: ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': cpu})
        camino(pg); f = '#f-entrar' if entrar else '#f-crear'; pg.wait_for_selector(f, state='visible', timeout=20000)
        pg.fill(f + ' [name=email]', 'persona@example.com'); pg.fill(f + ' [name=clave]', 'clave-de-prueba'); pg.click(f + ' button'); aviso = ''
        if cae:
            pg.wait_for_function("document.getElementById('er').textContent.length > 0", timeout=20000); aviso = pg.inner_text('#er'); falla['n'] = 0; pg.click(f + ' button')
        try: pg.wait_for_url('**/cursos/basico/**', timeout=15000); llego = True
        except Exception: llego = False
        sucia = [u for u in urls if 'clave' in u or 'persona' in u]
        ok(f'{nombre}: la cuenta se envía una vez, entra al curso y la clave nunca va en la dirección', env == [('entrar:' if entrar else 'crear:') + 'persona@example.com'] and llego and not sucia, f'{env} {llego} {len(sucia)}')
        if cae: ok('si se cae la red avisa y el segundo intento funciona', 'internet' in aviso, aviso)
        ctx.close()
    CUENTAS = """window.supabase={createClient:function(){var bien=function(t,a){return window.__envio(t+':'+a.email).then(function(){return {data:{session:{user:{email:a.email}}},error:null}})};
      return {auth:{getSession:function(){return Promise.resolve({data:{session:null}})},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},signUp:function(a){return bien('crear',a)},signInWithPassword:function(a){return bien('entrar',a)}},
      storage:{from:function(){return {createSignedUrl:function(p){return Promise.resolve({data:{signedUrl:'/__video/'+p}})}}}}}}};"""
    directo = lambda pg: pg.goto(BASE + '/cursos/cuenta/?m=crear&utm_source=instagram', wait_until='load')
    def landing(pg): pg.goto(BASE + '/cursos/', wait_until='load'); pg.wait_for_selector('main a[data-course-cta]'); pg.locator('main a[data-course-cta]').first.click()
    def pie(pg): pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(600); pg.evaluate("document.querySelector('footer a[href=\"/cursos/cuenta/\"]').click()")
    def leccion(pg): pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_selector('a.lockv', timeout=20000); pg.evaluate("document.querySelector('a.lockv').click()")
    cuenta('enlace directo', directo); cuenta('desde la página del curso', landing); cuenta('desde el pie de la portada', pie); cuenta('desde una lección', leccion)
    cuenta('teléfono lento', directo, tarda=1.2, cpu=5); cuenta('toca el botón antes de que cargue el código', lambda pg: pg.goto(BASE + '/cursos/cuenta/?m=crear', wait_until='commit'), antes=True)
    cuenta('se cae la red y vuelve', directo, cae=1); cuenta('entrar con una cuenta que ya existe', lambda pg: pg.goto(BASE + '/cursos/cuenta/?m=entrar', wait_until='load'), entrar=True)
    ctx, pg, posts, errs = new(b, cookie='x'); pg.goto(BASE + '/cursos/cuenta/?nombre=&email=persona%40example.com&clave=abc&avisar=on', wait_until='load'); pg.wait_for_timeout(700)
    ok('una dirección vieja con la clave se limpia sola', pg.url.endswith('/cursos/cuenta/?m=crear') and pg.locator('#f-crear:visible').count() == 1, pg.url); ctx.close()

    print('\n== Navegación y altura de la página')
    ctx, pg, posts, errs = new(b, w=1440, h=900, cookie='x')
    Y = lambda: pg.evaluate('Math.round(scrollY)')
    pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_timeout(1000)
    pg.click('header nav a[href="/herramientas/"]'); pg.wait_for_url('**/herramientas/'); pg.wait_for_timeout(900)
    ok('de una lección a otra sección: la página nueva empieza arriba', Y() == 0, str(Y()))
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(900); pg.evaluate('window.scrollTo(0,2400)'); pg.wait_for_timeout(500)
    # la altura que cuenta es la del clic: el navegador de prueba puede mover la página para llegar al enlace
    pg.evaluate("addEventListener('click', () => { window.__yc = Math.round(scrollY) }, true)")
    pg.click('main a[href="/videos/?cat=hormonas"]'); pg.wait_for_url('**/videos/?cat=hormonas'); pg.wait_for_timeout(900)
    ok('desde abajo de la portada: la biblioteca empieza arriba', Y() == 0, str(Y()))
    pg.go_back(); pg.wait_for_timeout(900)
    yc = pg.evaluate('window.__yc'); ok('Atrás vuelve a la portada a la misma altura', yc > 300 and abs(Y() - yc) < 12, f'{Y()} / {yc}')
    pg.goto(BASE + '/peptidos/retatrutida/', wait_until='load'); pg.wait_for_timeout(900); pg.evaluate('window.scrollTo(0,2100)'); pg.wait_for_timeout(500)
    pg.evaluate("addEventListener('click', () => { window.__yc = Math.round(scrollY) }, true)")
    pg.click('main a[href="/estudios/retatrutida-dosis/"]'); pg.wait_for_url('**/estudios/retatrutida-dosis/'); pg.wait_for_timeout(900)
    ok('de un tema a una explicación: empieza arriba', Y() == 0, str(Y()))
    pg.go_back(); pg.wait_for_timeout(900)
    yc = pg.evaluate('window.__yc'); ok('Atrás vuelve al tema a la misma altura', yc > 300 and abs(Y() - yc) < 12, f'{Y()} / {yc}')
    pg.goto(BASE + '/videos/', wait_until='load'); pg.wait_for_timeout(900); pg.evaluate('window.scrollTo(0,1500)'); pg.wait_for_timeout(500)
    pg.click('main a.vcard >> nth=12'); pg.wait_for_timeout(800); pg.go_back(); pg.wait_for_timeout(700)
    ok('abrir y cerrar un video no mueve la lista', abs(Y() - 1500) < 12, str(Y()))
    pg.goto(BASE + '/cursos/#temario', wait_until='load'); pg.wait_for_timeout(900)
    top = pg.evaluate("Math.round(document.getElementById('temario').getBoundingClientRect().top)")
    ok('un enlace a una sección (#temario) llega a ella sin quedar bajo la cabecera', 60 <= top <= 140, str(top))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Protocolos de etiqueta')
    import re as _re
    P = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/data/protocolos.json')))
    ctx, pg, posts, errs = new(b, w=390, h=800, cookie='x')
    pg.goto(BASE + '/protocolos/', wait_until='load'); pg.wait_for_timeout(700)
    ok('el índice enlaza los 7 aprobados', pg.locator('main a[href^="/protocolos/"]').count() == len(P['aprobados']) == 7)
    sin = pg.inner_text('#sin-protocolo')
    ok('los que no tienen protocolo no llevan ninguna dosis', all(x['n'] in sin for x in P['sin']) and not _re.search(r'\d\s*(mg|mcg|ml|ui|unidades)\b', sin, _re.I), str(_re.findall(r'.{12}\d\s*(?:mg|mcg|ml|ui|unidades)\b', sin, _re.I)))
    ok('sus enlaces existen', all(os.path.exists(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', x['href'].strip('/'), 'index.html')) for x in P['sin']))
    # lo que tiene que salir de cada escalera, calculado aparte con 4 semanas por escalón
    for slug, pick, sem, pl in [('tirzepatida', '15 mg', 'Semana 21', '20 plumas'), ('tirzepatida', '5 mg', 'Semana 5', '4 plumas'), ('semaglutida', '2.4 mg', 'Semana 17', '16 plumas'), ('semaglutida', '7.2 mg', 'Semana 21', '20 plumas'), ('glemway', '1.7 mg', 'Semana 13', '12 plumas')]:
        pg.goto(BASE + f'/protocolos/{slug}/', wait_until='load'); pg.wait_for_timeout(400)
        pg.click(f'fieldset button:text-is("{pick}")'); pg.wait_for_timeout(150)
        dd = [x.strip() for x in pg.locator('dl dd').all_inner_texts()]; last = pg.locator('main ol li').last.inner_text()
        ok(f'{slug} hasta {pick}: {sem}, {pl}', dd[0] == sem and dd[1] == pl and pick in last and sem.lower() in last.lower(), str(dd) + last)
    for q in P['aprobados']:
        pg.goto(BASE + f"/protocolos/{q['slug']}/", wait_until='load')
        t = pg.inner_text('main')
        ok(f"{q['brand']}: dice que lleva receta, quién no debe usarla y enlaza su etiqueta", 'con receta' in t.lower() and 'Quién no debe usarla' in t and pg.locator(f'main a[href="{q["src"]["url"]}"]').count() == 1)
    ok('sin desborde horizontal', pg.evaluate('document.documentElement.scrollWidth') <= 390)
    pg.goto(BASE + '/peptidos/tirzepatida/', wait_until='load')
    ok('la página del tema enlaza su protocolo', pg.locator('main a[href="/protocolos/tirzepatida/"]').count() >= 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Estadísticas (Google Analytics)')
    EV = "(window.dataLayer||[]).map(a=>Array.from(a)).filter(a=>a[0]==='event').map(a=>[a[1],a[2]||{}])"
    def ga(w=1280, h=800, tz=None, ua=None, prueba=True, ses=False, ls=None):
        k = {'viewport': {'width': w, 'height': h}}
        if tz: k['timezone_id'] = tz
        if ua: k['user_agent'] = ua
        ctx = b.new_context(**k); ctx.add_cookies([{'name': 'del_pop', 'value': 'x', 'url': BASE + '/'}])
        if prueba: ctx.add_init_script("try{localStorage.setItem('del_ga_prueba','1')}catch(e){}")
        for a_, v_ in (ls or {}).items(): ctx.add_init_script(f"try{{localStorage.getItem('{a_}')||localStorage.setItem('{a_}','{v_}')}}catch(e){{}}")
        pg = ctx.new_page(); posts = []; errs = []; reqs = []; route(pg, posts, ses)
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('request', lambda r: reqs.append(r.url)); return ctx, pg, posts, errs, reqs
    ctx, pg, posts, errs, reqs = ga(prueba=False); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(500)
    ok('fuera de desdeellab.com no se mide ni se carga nada', pg.evaluate('!window.gtag && !window.dataLayer') and not any('google' in u for u in reqs)); ctx.close()
    ctx, pg, posts, errs, reqs = ga(); pg.goto(BASE + '/cursos/?utm_source=x&correo=ana@b.com#access_token=abc', wait_until='load'); pg.wait_for_timeout(500)
    DL = pg.evaluate("JSON.parse(JSON.stringify((window.dataLayer||[]).map(a=>Array.from(a))))"); todo = json.dumps(DL, ensure_ascii=False)
    ok('la primera página se cuenta una vez', sum(1 for a in DL if a[0] == 'event' and a[1] == 'page_view') == 1)
    ok('la dirección que se manda va limpia: campaña sí, email y acceso no', '/cursos/?utm_source=x"' in todo and 'ana@' not in todo and 'ana%40' not in todo and 'access_token' not in todo, todo[:300])
    ok('publicidad apagada', all(x in todo for x in ('"ad_storage": "denied"', '"ad_personalization": "denied"', '"allow_google_signals": false', '"allow_ad_personalization_signals": false')))
    pg.click('header a[href="/videos/"]'); pg.wait_for_url('**/videos/'); pg.wait_for_timeout(900)
    ev = pg.evaluate(EV); st = [a for a in pg.evaluate("(window.dataLayer||[]).map(a=>Array.from(a))") if a[0] == 'set' and isinstance(a[1], dict)][-1][1]
    ok('al navegar se cuenta la página nueva, con su título', sum(1 for e in ev if e[0] == 'page_view') == 2 and st['page_location'].endswith('/videos/') and 'ideos' in st['page_title'], str(st))
    pg.click('main button.chip >> nth=1'); pg.wait_for_timeout(700)
    ok('filtrar la biblioteca no cuenta como otra página', sum(1 for e in pg.evaluate(EV) if e[0] == 'page_view') == 2)
    pg.click('header button[aria-label="Buscar"]'); pg.wait_for_timeout(500); pg.keyboard.type('retatrutida', delay=15); pg.wait_for_timeout(1500)
    pg.fill('dialog[open] input[type=search]', 'zzqxw'); pg.wait_for_timeout(1500); pg.fill('dialog[open] input[type=search]', 'ana@b.com'); pg.wait_for_timeout(1500); ev = pg.evaluate(EV)
    ok('el buscador anota lo buscado, lo que no encontró y nunca un email', ['search', {'search_term': 'retatrutida'}] in ev and ['busqueda_sin_resultado', {'search_term': 'zzqxw'}] in ev and 'ana@' not in json.dumps(ev), str(ev[-4:]))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()
    ctx, pg, posts, errs, reqs = ga(); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(500)
    pg.fill('main form.wl-form input[type=email] >> nth=0', 'ana@ejemplo.com'); pg.click('main form.wl-form button >> nth=0'); pg.wait_for_timeout(700); ev = pg.evaluate(EV)
    ok('dejar el email cuenta como registro, con la parte de la página y sin el email', ['generate_lead', {'origen': 'inicio-hero'}] in ev and 'ana@' not in pg.evaluate("JSON.stringify((window.dataLayer||[]).map(a=>Array.from(a)))") and len(posts) == 1, str(ev)); ctx.close()
    ctx, pg, posts, errs, reqs = ga(); pg.goto(BASE + '/herramientas/vida-media/', wait_until='load'); pg.wait_for_timeout(600)
    pg.evaluate("(()=>{const e=document.querySelector('main input, main select');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    ok('usar una herramienta se cuenta una sola vez', [e for e in pg.evaluate(EV) if e[0] == 'herramienta_usada'] == [['herramienta_usada', {'herramienta': 'vida-media'}]]); ctx.close()
    ctx, pg, posts, errs, reqs = ga(ses=True); pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const v=document.querySelector('[data-video] video');Object.defineProperty(v,'duration',{value:100});let c=0;Object.defineProperty(v,'currentTime',{get:()=>c,set:x=>{c=x}});for(const [t,e] of [[0,'play'],[0,'play'],[30,'timeupdate'],[31,'timeupdate'],[60,'timeupdate'],[100,'ended']]){c=t;v.dispatchEvent(new Event(e))}})()")
    vi = [(e[0], e[1].get('video_percent'), e[1].get('video_title')) for e in pg.evaluate(EV) if e[0].startswith('video')]
    ok('el video de la lección cuenta inicio, avance y final, una vez cada uno', vi == [('video_start', 0, 'Lección 1-1'), ('video_progress', 25, 'Lección 1-1'), ('video_progress', 50, 'Lección 1-1'), ('video_complete', 100, 'Lección 1-1')], str(vi)); ctx.close()
    IG = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.28.85'
    ctx, pg, posts, errs, reqs = ga(390, 780, ua=IG); pg.goto(BASE + '/cursos/', wait_until='load'); pg.wait_for_timeout(300)
    U = "(window.dataLayer||[]).map(a=>Array.from(a)).filter(a=>a[0]==='set'&&a[1].page_location).pop()[1].page_location"
    ok('dentro de la app de Instagram se anota que viene de Instagram', pg.evaluate(U).endswith('/cursos/?utm_source=instagram&utm_medium=social&utm_campaign=app'), pg.evaluate(U))
    pg.goto(BASE + '/cursos/?utm_source=dm&utm_medium=manychat', wait_until='load'); pg.wait_for_timeout(300)
    ok('una campaña propia manda sobre eso', pg.evaluate(U).endswith('/cursos/?utm_source=dm&utm_medium=manychat'), pg.evaluate(U)); ctx.close()
    ctx, pg, posts, errs, reqs = ga(390, 780, tz='Europe/Madrid'); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(700)
    ok('en Europa no se mide hasta preguntar', pg.evaluate('!window.gtag') and pg.locator('[data-permiso]:visible').count() == 1 and pg.evaluate('document.documentElement.scrollWidth') <= 390)
    pg.click('[data-permiso] button:has-text("Sí")'); pg.wait_for_timeout(300)
    ok('en Europa, al decir que sí, empieza a contar', pg.evaluate('!!window.gtag') and any(e[0] == 'page_view' for e in pg.evaluate(EV)) and pg.locator('[data-permiso]').count() == 0)
    pg.reload(wait_until='load'); pg.wait_for_timeout(500); ok('y no vuelve a preguntar', pg.evaluate('!!window.gtag') and pg.locator('[data-permiso]').count() == 0); ctx.close()
    ctx, pg, posts, errs, reqs = ga(390, 780, tz='Europe/Madrid'); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(600); pg.click('[data-permiso] button:has-text("No")'); pg.reload(wait_until='load'); pg.wait_for_timeout(500)
    ok('en Europa, al decir que no, no se mide ni se vuelve a preguntar', pg.evaluate('!window.gtag') and pg.locator('[data-permiso]').count() == 0); ctx.close()
    ctx, pg, posts, errs, reqs = ga(); pg.goto(BASE + '/privacidad/', wait_until='load'); pg.wait_for_timeout(500); pg.click('button:has-text("No contar mis visitas")'); pg.wait_for_timeout(200); t1 = pg.inner_text('main')
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(300); off = pg.evaluate('!window.gtag'); pg.goto(BASE + '/privacidad/', wait_until='load'); pg.wait_for_timeout(300); pg.click('button:has-text("Volver a contarlas")'); pg.wait_for_timeout(200)
    ok('en Privacidad se puede dejar de contar y volver', 'Tus visitas no se cuentan' in t1 and off and pg.evaluate('!!window.gtag')); ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    print('\n== Móvil')
    ctx, pg, posts, errs = new(b, w=390, h=780, cookie='x')
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(700)
    pg.click('button[aria-controls="del-menu"]'); pg.wait_for_timeout(300)
    ok('el menú abre y tiene las cinco secciones', pg.locator('#del-menu:visible nav a').count() == 5)
    pg.click('#del-menu a[href="/cursos/"]'); pg.wait_for_url('**/cursos/'); pg.wait_for_timeout(700)
    ok('al navegar se cierra el menú', pg.locator('#del-menu:visible').count() == 0)
    pg.evaluate('window.scrollTo(0, 2600)'); pg.wait_for_timeout(700)
    ok('landing del curso: aparece la barra fija al bajar', pg.evaluate("(()=>{const b=[...document.querySelectorAll('div.fixed')].find(e=>e.textContent.includes('Abre pronto'));return b&&!b.inert&&b.getBoundingClientRect().top<innerHeight})()"))
    ok('la barra lleva a crear la cuenta para ver el preview', pg.locator('[data-barra] a[href^="/cursos/cuenta/?m=crear"]:has-text("Ver el preview")').count() == 1)
    pg.evaluate("document.querySelector('#preview [data-course-cta]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(600)
    ok('la barra se esconde cuando el botón del curso está a la vista', pg.evaluate("document.querySelector('[data-barra]').inert"))
    pg.click('#del-menu button:has-text("Avísame del curso")') if pg.locator('#del-menu:visible').count() else pg.evaluate("window.scrollTo(0,0)")
    pg.wait_for_timeout(500); pg.click('main button:has-text("Avísame cuando abra")'); pg.wait_for_timeout(600)
    ok('"Avísame cuando abra" abre el aviso', dialog_open(pg, 'Aviso del curso'))
    ok('sin desborde horizontal', pg.evaluate('document.documentElement.scrollWidth') <= 390, str(pg.evaluate('document.documentElement.scrollWidth')))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    b.close()

bad = [r for r in res if not r[1]]
print(f'\n{len(res) - len(bad)} de {len(res)} pruebas pasan.')
for n, _, e in bad: print('  FALLA:', n, '|', e)
sys.exit(1 if bad else 0)
