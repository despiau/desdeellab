# Pruebas de comportamiento sobre el sitio compilado (out/). Uso: python3 tools/e2e.py
# Supabase está simulado: se comprueba lo que el sitio ENVÍA, no que la base de datos lo guarde.
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snap import serve, route
from playwright.sync_api import sync_playwright

srv = serve(); BASE = f'http://127.0.0.1:{srv.server_port}'
res = []
def ok(name, cond, extra=''):
    res.append((name, bool(cond), extra)); print(('  OK   ' if cond else '  FALLA') + ' ' + name + (f'  [{extra}]' if extra and not cond else ''))

def new(b, w=1280, h=800, cookie=None, clock=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500)
    if cookie: ctx.add_cookies([{'name': 'del_pop', 'value': cookie, 'url': BASE + '/'}])
    pg = ctx.new_page(); posts = []; errs = []
    route(pg, posts)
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
    ok('muestra los 113 videos', total == 113, str(total))
    pg.click('main button.chip:has-text("Hormonas")'); pg.wait_for_timeout(500)
    ok('filtrar por categoría cambia la URL y la lista', 'cat=hormonas' in pg.url and pg.locator('main a.vcard').count() == 9, pg.url + ' ' + str(pg.locator('main a.vcard').count()))
    pg.click('main button.chip:has-text("Testosterona")'); pg.wait_for_timeout(500)
    ok('filtrar por tema dentro de la categoría', 'tema=testosterona' in pg.url and 0 < pg.locator('main a.vcard').count() < 9, pg.url)
    pg.click('main button:has-text("Quitar filtros")'); pg.wait_for_timeout(500)
    ok('"Quitar filtros" vuelve a todo', pg.locator('main a.vcard').count() == 113 and 'cat=' not in pg.url)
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

    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/cursos/basico/1-1/', wait_until='load'); pg.wait_for_timeout(1500)
    ok('lección sin cuenta: muestra el muro y esconde el contenido', pg.locator('[data-wall]:visible').count() == 1 and pg.locator('[data-gated]:visible').count() == 0)
    ok('el video queda con candado y lleva a crear cuenta', pg.locator('.vid a.lockv[href*="/cursos/cuenta/?m=crear"]').count() == 1)
    ok('la cabecera ofrece Entrar', pg.locator('header a:has-text("Entrar")').count() >= 1)
    pg.evaluate("()=>{document.querySelectorAll('[data-gated]').forEach(e=>e.hidden=false)}")
    q = pg.locator('.legacy .qz >> nth=0'); q.scroll_into_view_if_needed()
    opts = q.locator('button.op'); n = opts.count(); opts.nth(0).click(); pg.wait_for_timeout(400)
    fb = q.inner_text()
    ok('las preguntas responden al tocar una opción', n == 4 and ('Por qué' in fb or 'Correcto' in fb or 'correcta' in fb.lower()), fb.replace('\n', ' | ')[-140:])
    pg.fill('#mis', 'nota de prueba'); pg.wait_for_timeout(300)
    ok('la hoja de apuntes guarda lo escrito en el navegador', pg.evaluate("localStorage.getItem('del-notas-1-1')") == 'nota de prueba')
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    ctx, pg, posts, errs = new(b, cookie='x')
    pg.goto(BASE + '/cursos/cuenta/?m=entrar&next=%2Fcursos%2Fbasico%2F1-2%2F', wait_until='load'); pg.wait_for_timeout(900)
    ok('cuenta: ?m=entrar abre la pestaña de entrar', pg.locator('#f-entrar:visible').count() == 1 and pg.locator('#f-crear:visible').count() == 0)
    pg.click('#t-crear'); pg.wait_for_timeout(200)
    ok('cuenta: cambia a crear cuenta', pg.locator('#f-crear:visible').count() == 1)
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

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

    print('\n== Móvil')
    ctx, pg, posts, errs = new(b, w=390, h=780, cookie='x')
    pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(700)
    pg.click('button[aria-controls="del-menu"]'); pg.wait_for_timeout(300)
    ok('el menú abre y tiene las cinco secciones', pg.locator('#del-menu:visible nav a').count() == 5)
    pg.click('#del-menu a[href="/cursos/"]'); pg.wait_for_url('**/cursos/'); pg.wait_for_timeout(700)
    ok('al navegar se cierra el menú', pg.locator('#del-menu:visible').count() == 0)
    pg.evaluate('window.scrollTo(0, 2600)'); pg.wait_for_timeout(700)
    ok('landing del curso: aparece la barra fija al bajar', pg.evaluate("(()=>{const b=[...document.querySelectorAll('div.fixed')].find(e=>e.textContent.includes('Abre pronto'));return b&&!b.inert&&b.getBoundingClientRect().top<innerHeight})()"))
    pg.click('div.fixed button:has-text("Avísame")'); pg.wait_for_timeout(600)
    ok('la barra abre el aviso', dialog_open(pg, 'Aviso del curso'))
    ok('sin desborde horizontal', pg.evaluate('document.documentElement.scrollWidth') <= 390, str(pg.evaluate('document.documentElement.scrollWidth')))
    ok('sin errores de JavaScript', not errs, str(errs)); ctx.close()

    b.close()

bad = [r for r in res if not r[1]]
print(f'\n{len(res) - len(bad)} de {len(res)} pruebas pasan.')
for n, _, e in bad: print('  FALLA:', n, '|', e)
sys.exit(1 if bad else 0)
