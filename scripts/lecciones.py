# Parte las lecciones del curso (legacy/cursos/basico/<leccion>/index.html) en piezas para la plantilla nueva:
# objetivos, datos (gráficas y diagramas), apuntes, palabras, preguntas, fuentes y texto completo.
# La fuente sigue siendo el HTML de legacy/: para cambiar una lección se cambia ahí y se vuelve a correr build_data.py.
import html, json, re

ORDEN = ['intro', '1-1', '1-2', '1-3', '1-4']


def _txt(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def _bloque(h, inicio, etiqueta):
    """Devuelve el elemento que empieza en `inicio`, contando las etiquetas que abren y cierran."""
    n = 0
    for m in re.finditer(rf'<(/?){etiqueta}\b[^>]*>', h[inicio:]):
        n += -1 if m.group(1) else 1
        if n == 0:
            return h[inicio:inicio + m.end()]
    raise ValueError('elemento sin cerrar: ' + h[inicio:inicio + 80])


def leccion(slug, p):
    h = p['html']
    meta = re.search(r'<div class="cu-meta"><span>(\d+) MINUTOS</span>', h)
    vid = re.search(r'data-video="([^"]+)" data-poster="([^"]+)"', h)
    obj = re.search(r'<ul class="obj">(.*?)</ul>', h, re.S)
    ig = h.find('<div class="ig">')
    hoja = h.find('<section class="hoja"')
    gl = h.find('<div class="gl">')
    quiz = []
    for m in re.finditer(r"<div class=\"qz\" data-q='([^']+)'><div class=\"qn\">[^<]*</div><p class=\"qp\">(.*?)</p><div class=\"ops\"></div><div class=\"fb\">(.*?)</div></div>", h, re.S):
        d = json.loads(html.unescape(m.group(1)))
        fb = re.sub(r'^\s*<b>\s*Por qué\.\s*</b>\s*', '', m.group(3))
        quiz.append({'k': d['k'], 'c': d['c'], 'q': _txt(m.group(2)), 'o': d['o'], 'por': _txt(fb)})
    tx = h.find('<details class="tx">')
    texto = re.findall(r'<p>(.*?)</p>', _bloque(h, tx, 'details'), re.S) if tx >= 0 else []
    fuentes = re.search(r'<p style="font-size:14px[^>]*>\s*Fuentes:\s*(.*?)</p>', h, re.S)
    out = {
        'slug': slug,
        'h1': p['h1'],
        'desc': p['desc'],
        'titulo': p['title'],
        'fecha': p['date'],
        'min': int(meta.group(1)),
        'video': vid.group(1),
        'poster': vid.group(2),
        'obj': [_txt(x) for x in re.findall(r'<li>(.*?)</li>', obj.group(1), re.S)] if obj else [],
        'datos': _bloque(h, ig, 'div') if ig >= 0 else '',
        'hoja': _bloque(h, hoja, 'section') if hoja >= 0 else '',
        'gl': [[_txt(a), _txt(b)] for a, b in re.findall(r'<div><b>(.*?)</b><span>(.*?)</span></div>', _bloque(h, gl, 'div'), re.S)] if gl >= 0 else [],
        'quiz': quiz,
        'fuentes': _txt(fuentes.group(1)) if fuentes else '',
        'texto': [_txt(x) for x in texto],
        'estilos': p['styles'],
    }
    # Nada se puede perder en el camino: lo que trae la página original tiene que salir aquí.
    assert len(quiz) == h.count('class="qz"') > 0, (slug, 'preguntas')
    assert all(any(o['i'] == q['c'] for o in q['o']) and len(q['o']) == 4 for q in quiz), (slug, 'opciones')
    assert out['datos'] and out['texto'], (slug, 'datos o texto')
    if slug != 'intro':
        assert out['obj'] and out['hoja'] and out['gl'] and out['fuentes'], (slug, 'faltan piezas')
    return out


def lecciones(legacy):
    por_ruta = {p['path']: p for p in legacy}
    return [leccion(s, por_ruta[f'/cursos/basico/{s}/']) for s in ORDEN]
