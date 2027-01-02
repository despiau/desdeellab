# Genera src/data/*.json a partir de (1) el inventario de Instagram y (2) las paginas existentes del sitio.
# Uso: python3 scripts/build_data.py   (desde /home/claude/web; lee el sitio viejo en LEGACY_DIR)
import json, re, glob, os, html, unicodedata, subprocess

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEGACY_DIR = os.environ.get('LEGACY_DIR', os.path.join(WEB, 'legacy'))
OUT = os.path.join(WEB, 'src', 'data')
os.makedirs(OUT, exist_ok=True)

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def fold(s):
    return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()

# ---------------------------------------------------------------- taxonomia
CATS = [
    ('bajar-de-peso', 'Bajar de peso', 'GLP-1, retatrutida, tirzepatida y lo que viene.', 'grasa'),
    ('hormonas', 'Hormonas', 'Testosterona, hormona de crecimiento, estradiol y sus señales.', 'cerebro'),
    ('recuperacion', 'Recuperación y músculo', 'BPC-157, TB-500, folistatina y compañía.', 'vial'),
    ('longevidad', 'Longevidad y mitocondria', 'NAD+, MOTS-c, SS-31, epitalón, glutatión.', 'celulas'),
    ('cerebro', 'Cerebro y sueño', 'Semax, Selank, DSIP, PT-141.', 'cerebro'),
    ('como-se-usan', 'Cómo se usan', 'Dosis, unidades, reconstitución, vías y viajes.', 'tubos'),
    ('calidad', 'Calidad y regulación', 'Fabricación, certificados de análisis y FDA.', 'vial'),
    ('noticias', 'Noticias', 'Lo nuevo, con su fuente original.', 'celulas'),
    ('canal', 'Canal', 'Avisos, entrevistas y detrás de cámaras.', 'vial'),
]
CAT_BY_NAME = {n: s for s, n, _, _ in CATS}
# tema -> categoria principal
TEMA_CAT = {
 'Retatrutida': 'bajar-de-peso', 'Tirzepatida': 'bajar-de-peso', 'Semaglutida': 'bajar-de-peso', 'GLP-1': 'bajar-de-peso',
 'Cagrilintida': 'bajar-de-peso', 'Eloralintida': 'bajar-de-peso', 'CBL-514': 'bajar-de-peso', 'Tesamorelina': 'bajar-de-peso',
 'Testosterona': 'hormonas', 'Estradiol y menopausia': 'hormonas', 'Kisspeptina': 'hormonas', 'Sermorelina': 'hormonas',
 'Ipamorelina': 'hormonas', 'CJC-1295': 'hormonas', 'Melanotan': 'hormonas', 'Insulina': 'hormonas',
 'BPC-157': 'recuperacion', 'TB-500': 'recuperacion', 'GHK-Cu': 'recuperacion', 'KPV': 'recuperacion', 'Folistatina': 'recuperacion',
 'Timosina': 'recuperacion', 'Teriparatida': 'recuperacion',
 'NAD+': 'longevidad', 'MOTS-c': 'longevidad', 'SS-31': 'longevidad', 'Epitalón': 'longevidad', 'Glutatión': 'longevidad',
 '5-Amino-1MQ': 'longevidad', 'Ejercicio': 'longevidad',
 'Semax y Selank': 'cerebro', 'DSIP': 'cerebro', 'PT-141': 'cerebro', 'Cerebrolysin': 'cerebro',
 'Dosis y unidades': 'como-se-usan', 'Reconstitución': 'como-se-usan', 'Almacenamiento y viaje': 'como-se-usan',
 'Vías de administración': 'como-se-usan', 'Laboratorios': 'como-se-usan',
 'Fabricación y calidad': 'calidad', 'Regulación y FDA': 'calidad',
}
# palabras para etiquetar paginas del sitio
TEMA_KEYS = {
 'Retatrutida': ['retatrutida', 'reta1', 'reta2', 'reta3', 'reta-vs', 'reta vs'], 'Tirzepatida': ['tirzepatida'], 'Semaglutida': ['semaglutida'],
 'GLP-1': ['glp-1', 'glp1'], 'Cagrilintida': ['cagrilintida', 'cagrisema', 'glemway'], 'Eloralintida': ['eloralintida'], 'CBL-514': ['cbl-514'],
 'Tesamorelina': ['tesamorelina'], 'Testosterona': ['testosterona', 'panel hormonal', 'panel-hormonal'], 'Estradiol y menopausia': ['estradiol', 'menopausia'],
 'Kisspeptina': ['kisspeptina'], 'Sermorelina': ['sermorelina'], 'Ipamorelina': ['ipamorelina'], 'CJC-1295': ['cjc-1295'],
 'Melanotan': ['melanocortina', 'melanotan'], 'BPC-157': ['bpc-157', 'wolverine'], 'TB-500': ['tb-500', 'wolverine'], 'GHK-Cu': ['ghk-cu'],
 'Folistatina': ['folistatina'], 'Timosina': ['timosina'], 'Teriparatida': ['teriparatida'], 'NAD+': ['nad+', 'metabolic blend', 'metabolic-blend'], 'MOTS-c': ['mots-c'],
 'SS-31': ['ss-31'], 'Epitalón': ['epitalon', 'epitalón'], 'Glutatión': ['glutation', 'glutatión'], 'Semax y Selank': ['semax', 'selank'],
 'PT-141': ['pt-141'], 'Dosis y unidades': ['unidades', 'dosis'], 'Reconstitución': ['reconstituci', 'bacteriost', 'polvo'],
 'Almacenamiento y viaje': ['viaj', 'tsa'], 'Vías de administración': ['vias', 'vías', 'zonas', 'subcut', 'pastilla', 'inyectan'],
 'Laboratorios': ['laboratorios'], 'Fabricación y calidad': ['fabrica', 'síntesis', 'sintesis', 'certificado de an', 'coa'],
 'Regulación y FDA': ['fda', 'política', 'politica'], 'Ejercicio': ['ejercicio'], 'Insulina': ['insulina'],
}

# ---------------------------------------------------------------- instagram
ig = json.load(open(os.path.join(WEB, 'data', 'ig_raw.json')))
EXCLUDE = {6, 113, 114, 117, 118, 122, 126, 127, 128, 133, 134, 135, 136, 137}
DUP_EXTRA = {56: 41, 131: 132}
TITLE = {
 138: 'Viene el libro y el curso: un paseo por desdeellab.com', 139: '¿Se puede tomar cerveza con retatrutida?',
 0: 'Panel hormonal y testosterona: qué se mide y cómo leerlo', 1: 'Laboratorios para GLP-1 y retatrutida: qué pedir antes de subir la dosis',
 2: 'CBL-514: la inyección en estudio para grasa localizada', 3: 'Por qué la retatrutida sube el pulso', 4: 'Por qué un péptido no viene en pastilla',
 5: 'Eloralintida contra cagrilintida: qué cambia', 7: 'Ipamorelina: qué se estudió de verdad en humanos', 8: 'Los 5 mejores ejercicios para la longevidad',
 9: 'Noticias de la semana en péptidos (18 al 25 de diciembre)', 11: 'Folistatina: el freno del músculo y lo que se probó en personas',
 12: 'Glemway: semaglutida con cagrilintida, aprobada por la FDA', 13: 'Vuelve el Dr. Maldonado: salud mitocondrial', 14: 'Timosina alfa-1: dos timosinas que no hacen lo mismo',
 16: 'Melanocortinas: el péptido del bronceado y lo que aprobó la FDA', 17: 'Alternar dos GLP-1 en la misma semana: qué dice la etiqueta',
 18: 'Kisspeptina: el interruptor de tus propias hormonas', 19: 'Examen: 5 preguntas de los videos del canal', 21: 'Estradiol y menopausia: lo que cambió en 2026',
 22: 'Semax y Selank: dos péptidos que van por la nariz', 23: 'DSIP: el péptido del sueño delta, 45 años después', 24: 'GLP-1 y masa magra: lo que hay que cuidar',
 25: 'TRIUMPH-5: retatrutida y tirzepatida frente a frente', 27: 'GLP-1 y cáncer de seno', 28: 'Glutatión: ¿hay que ciclarlo?', 29: 'CJC-1295: ¿con DAC o sin DAC?',
 30: 'SS-31 y la mitocondria', 31: 'PT-141: se inventó probándolo en hombres', 33: 'Testosterona: ¿es un esteroide?', 35: '30,000. Gracias.',
 36: 'El único estudio que comparó dos de estas moléculas cara a cara', 37: '«Me pongo 20 unidades»: por qué esa frase no significa nada',
 38: 'Un tour por la fábrica: cómo se hace el ingrediente de un péptido', 39: 'Las dosis de retatrutida, estudio por estudio', 40: 'Metabolic Blend: qué lleva el vial',
 75: 'Cómo viajar con tus péptidos: TSA paso a paso', 78: 'Un certificado dice 99% de pureza: qué no te dice', 79: 'Retatrutida, parte 3: de 237 a 171 libras y mi hígado',
 80: 'Tesamorelina: el péptido aprobado que baja la grasa visceral', 83: 'Tirzepatida: no todo lo que se va es grasa', 84: 'Las 4 vías: cuánto llega a tu sangre',
 85: 'Qué pasa cuando dejas la semaglutida', 86: 'Por qué los péptidos vienen en polvo', 87: 'Retatrutida, parte 2: de dónde sale el −28%',
 88: 'Más de 100 años de insulina, y todavía se inyecta', 89: 'Retatrutida, parte 1: una llave, dos llaves, tres llaves', 92: 'Vida media: de 2 minutos a 1 semana',
 94: 'Subcutánea o intramuscular: las separan unos milímetros', 95: 'Wolverine Stack: BPC-157 y TB-500, bolita por bolita', 96: 'BPC-157 y TB-500: el Wolverine Stack',
 97: 'Agua bacteriostática: cómo leer su certificado', 98: 'Con poca agua, una rayita de más pesa más', 99: 'La advertencia nueva de la FDA para los GLP-1',
 100: 'Tesamorelina: menos grasa visceral sin mover la báscula', 101: 'Epitalón: cuatro aminoácidos y 50 años de estudios', 102: 'Cómo se fabrica un péptido',
 103: 'Retatrutida: lo que antes solo lograba una cirugía bariátrica', 104: '¿La FDA aprobó los péptidos? Lo que dicen los documentos', 105: 'Dentro de la fábrica: la línea de viales',
 106: 'El interruptor de energía de tus células', 107: 'Cómo reconstituyo mis péptidos', 109: 'Mi experiencia con FLGR242', 110: '¿Sabes qué dosis estás usando de tu péptido?',
 112: '¿Quemadores de grasa o quemadores de dinero?', 115: '¿Qué es una dextrina?', 116: 'Tesamorelina: ¿por la mañana o por la noche?', 119: 'Conoce D’Vene Clinic, con el Dr. Maldonado',
 120: '¿Los GLP-1 son una píldora mágica?', 121: 'Mañana: la conversación sobre péptidos con el Dr. Maldonado', 123: 'Cuidado', 124: 'Demanda', 125: 'Quiero hablarles',
 129: '¿Cuántos de los que hablan de péptidos trabajan en la industria?', 130: 'Metabolic Blend: 5-Amino-1MQ, NAD+ y MOTS-c', 132: 'Empiezo con FLGR242 y documento el proceso',
}
FIX = {  # indice -> (categoria, serie, temas)
 138: ('Canal', 'Anuncio', []), 139: ('Bajar de peso', 'Explicación', ['Retatrutida', 'GLP-1', 'Semaglutida']),
 96: ('Recuperación y músculo', 'Explicación', ['BPC-157', 'TB-500']), 97: ('Cómo se usan', 'Explicación', ['Reconstitución']),
 98: ('Cómo se usan', 'Explicación', ['Reconstitución', 'Dosis y unidades']), 105: ('Calidad y regulación', 'Otro', ['Fabricación y calidad']),
 13: ('Longevidad y mitocondria', 'Entrevista', []), 19: ('Canal', 'Otro', []), 35: ('Canal', 'Anuncio', []), 1: ('Cómo se usan', 'Explicación', ['Laboratorios', 'Retatrutida', 'GLP-1']),
 0: ('Hormonas', 'Explicación', ['Testosterona', 'Laboratorios']), 7: ('Hormonas', 'Explicación', ['Ipamorelina']), 14: ('Recuperación y músculo', 'Explicación', ['Timosina']),
 47: ('Recuperación y músculo', 'Dato rápido', ['Timosina']), 41: ('Hormonas', 'Dato rápido', ['Insulina']), 61: ('Bajar de peso', 'Dato rápido', ['GLP-1']),
 38: ('Calidad y regulación', 'Explicación', ['Fabricación y calidad']), 78: ('Calidad y regulación', 'Explicación', ['Fabricación y calidad']),
 86: ('Cómo se usan', 'Explicación', ['Reconstitución']), 95: ('Recuperación y músculo', 'Explicación', ['BPC-157', 'TB-500']), 80: ('Bajar de peso', 'Explicación', ['Tesamorelina']),
 106: ('Longevidad y mitocondria', 'Explicación', ['MOTS-c']), 109: ('Recuperación y músculo', 'Mi experiencia', ['Folistatina']), 112: ('Bajar de peso', 'Entrevista', []),
 110: ('Cómo se usan', 'Entrevista', ['Dosis y unidades']), 120: ('Bajar de peso', 'Entrevista', ['GLP-1']), 115: ('Canal', 'Explicación', []),
 129: ('Canal', 'Otro', []), 16: ('Hormonas', 'Explicación', ['Melanotan']), 31: ('Cerebro y sueño', 'Explicación', ['PT-141']), 48: ('Cerebro y sueño', 'Dato rápido', ['PT-141']),
 22: ('Cerebro y sueño', 'Explicación', ['Semax y Selank', 'Vías de administración']), 8: ('Longevidad y mitocondria', 'Explicación', ['Ejercicio']),
 116: ('Bajar de peso', 'Entrevista', ['Tesamorelina']), 111: ('Hormonas', 'Entrevista', ['Testosterona']), 119: ('Canal', 'Entrevista', []), 121: ('Canal', 'Entrevista', []),
}
PAGE = {  # indice -> pagina del sitio con la explicacion o las fuentes
 139: '/estudios/alcohol-glp1/',
 0: '/estudios/panel-hormonal/', 1: '/estudios/laboratorios-glp1/', 2: '/estudios/cbl-514/', 3: '/estudios/retatrutida-pulso/', 4: '/cursos/basico/1-3/',
 5: '/estudios/eloralintida/', 7: '/estudios/ipamorelina/', 8: '/estudios/ejercicios-longevidad/', 9: '/noticias/2026-12-25-politica-final-peptidos-propuesta-fda-canada-cirugia/',
 11: '/estudios/folistatina/', 12: '/estudios/cagrilintida/', 14: '/estudios/timosina-alfa-1/', 16: '/estudios/melanocortinas/', 17: '/estudios/tirzepatida/',
 18: '/estudios/kisspeptina/', 21: '/estudios/estradiol/', 22: '/estudios/semax-selank/', 25: '/comparativas/reta-vs-tirzepatida-vs-semaglutida/', 27: '/estudios/glp1-cancer-de-seno/',
 28: '/estudios/glutation/', 29: '/estudios/cjc-1295/', 30: '/estudios/ss-31/', 31: '/estudios/pt-141/', 33: '/estudios/testosterona/',
 36: '/comparativas/reta-vs-tirzepatida-vs-semaglutida/', 37: '/guias/unidades-y-miligramos/', 38: '/guias/como-se-fabrica-un-peptido/', 39: '/estudios/retatrutida-dosis/',
 40: '/protocolos/metabolic-blend/', 75: '/fuentes/viaje/', 78: '/fuentes/sintesis/', 79: '/fuentes/reta3/', 80: '/fuentes/tesamorelina/', 84: '/fuentes/vias/',
 85: '/guias/dejar-el-tratamiento/', 76: '/guias/dejar-el-tratamiento/', 86: '/fuentes/polvo/', 87: '/fuentes/reta2/', 88: '/fuentes/pastilla/', 89: '/moleculas/retatrutida/',
 90: '/fuentes/vida-media/', 92: '/fuentes/vida-media/', 93: '/noticias/2026-11-15-obesityweek/', 91: '/noticias/2026-11-15-obesityweek/', 94: '/fuentes/zonas/',
 95: '/fuentes/wolverine/', 96: '/fuentes/wolverine/', 97: '/fuentes/agua-bacteriostatica/', 98: '/herramientas/reconstitucion/', 99: '/estudios/glp1-y-naion/',
 100: '/fuentes/tesamorelina/', 101: '/fuentes/epitalon/', 102: '/fuentes/sintesis/', 103: '/fuentes/reta1/', 34: '/noticias/semana-2026-11-27/',
 62: '/noticias/2026-11-23-musculo-tirzepatida-pesas-anticuerpo-survodutida-corazon/', 74: '/noticias/2026-11-22-retatrutida-rodilla-bomba-insulina-sin-tubo/',
 73: '/noticias/2026-11-22-retatrutida-rodilla-bomba-insulina-sin-tubo/', 77: '/noticias/2026-11-21-avexitida-ribupatida-vacuna-peptidos-leucemia/',
 82: '/noticias/2026-11-20-glp1-ninos-adolescentes-telemedicina/', 81: '/noticias/2026-11-20-glp1-ninos-adolescentes-telemedicina/', 83: '/fuentes/glp1-estudios-nov/',
}
dup = {r['n']: r['dup'] for r in ig if r['dup'] is not None}
dup.update(DUP_EXTRA)
MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
videos = []
for r in ig:
    n = r['n']
    if n in EXCLUDE or n in dup or not r['incluir'] and n not in TITLE:
        continue
    cat, serie, temas = r['categoria'], r['serie'], list(r['temas'])
    if n in FIX: cat, serie, temas = FIX[n]
    title = TITLE.get(n) or r['titulo']
    if not title: continue
    y, m, d = r['ts'][:10].split('-')
    page = PAGE.get(n)
    if page and not os.path.exists(os.path.join(LEGACY_DIR, page.strip('/'), 'index.html')):
        print('AVISO: pagina no existe', n, page); page = None
    cap = re.sub(r'\n{3,}', '\n\n', (r['caption'] or '').strip())
    cap = re.sub(r'(?:\s*#[\wáéíóúñ]+)+\s*$', '', cap).strip()
    videos.append({
        'id': r['sc'], 'url': r['url'], 'date': r['ts'][:10], 'dateLabel': f'{int(d)} {MES[int(m)-1]} {y}',
        'fmt': 'carrusel' if r['mt'] == 'CAROUSEL_ALBUM' else 'imagen' if r['mt'] == 'IMAGE' else 'reel',
        'serie': serie, 'cat': CAT_BY_NAME.get(cat, 'canal'), 'title': title, 'summary': r['resumen'] or '',
        'temas': [slug(t) for t in temas], 'likes': r['likes'], 'page': page, 'caption': cap[:1400],
    })
videos.sort(key=lambda v: v['date'], reverse=True)
print('videos en la biblioteca:', len(videos), 'de', len(ig))

# ---------------------------------------------------------------- paginas existentes
REPLACED = {'/', '/cursos/', '/recursos/', '/moleculas/', '/estudios/', '/fuentes/', '/noticias/', '/herramientas/'}
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from legacy_css import transform as css_transform
KIND = {'estudios': 'Estudio', 'fuentes': 'Fuentes', 'noticias': 'Noticias', 'guias': 'Guía', 'protocolos': 'Protocolo', 'comparativas': 'Comparativa',
        'podcast': 'Podcast', 'moleculas': 'Molécula', 'herramientas': 'Herramienta', 'cursos': 'Curso'}
def strip_tags(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
legacy = []
for f in sorted(glob.glob(os.path.join(LEGACY_DIR, '**', 'index.html'), recursive=True)):
    rel = os.path.relpath(f, LEGACY_DIR)
    path = '/' + os.path.dirname(rel).replace(os.sep, '/') + '/'
    if path in ('/./', '//'): path = '/'
    if path in REPLACED: continue
    s = open(f, encoding='utf-8').read()
    head = s[:s.find('<body')]
    title = html.unescape((re.search(r'<title>(.*?)</title>', head, re.S) or [None, ''])[1]).strip()
    desc = html.unescape((re.search(r'<meta name="description" content="([^"]*)"', head) or [None, ''])[1])
    og = (re.search(r'<meta property="og:image" content="([^"]*)"', head) or [None, ''])[1]
    noindex = 'noindex' in head
    styles = '\n'.join(re.findall(r'<style>(.*?)</style>', head, re.S))
    styles = css_transform(styles)
    m = re.search(r'<main>(.*)</main>', s, re.S)
    main = m.group(1) if m else ''
    main = re.sub(r'<section class="notes".*?</section>', '', main, flags=re.S)
    scripts = []
    def grab(mm):
        scripts.append(mm.group(1)); return ''
    main = re.sub(r'<script>(.*?)</script>', grab, main, flags=re.S)
    tail = s[m.end():] if m else ''
    ext = []
    for mm in re.finditer(r'<script([^>]*)>(.*?)</script>', tail, re.S):
        attrs, code = mm.group(1), mm.group(2)
        src = re.search(r'src="([^"]+)"', attrs)
        if src:
            if 'pop.js' in src.group(1): continue
            ext.append(re.sub(r'\?v=\d+', '', src.group(1)))
        elif code.strip() and 'del_email' not in code and "hv video" not in code:
            scripts.append(code)
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', main, re.S)
    h1t = strip_tags(h1.group(1)) if h1 else title.split('|')[0].split(': Desde El Lab')[0].strip()
    sec = path.strip('/').split('/')[0]
    text = fold(h1t + ' ' + path)
    temas = [slug(t) for t, keys in TEMA_KEYS.items() if any(fold(k) in text for k in keys)]
    is_index = path.count('/') == 2
    legacy.append({'path': path, 'title': title, 'h1': h1t, 'desc': desc, 'og': og, 'noindex': noindex, 'section': sec,
                   'kind': KIND.get(sec, 'Página'), 'index': is_index, 'styles': styles, 'html': main.strip(), 'scripts': scripts, 'ext': ext, 'temas': temas})
print('paginas existentes:', len(legacy))

# fecha de cada pagina: se guarda en data/legacy_dates.json. Una pagina nueva recibe la fecha del dia en que se compila por primera vez.
import datetime
DATES_FILE = os.path.join(WEB, 'data', 'legacy_dates.json')
dates = json.load(open(DATES_FILE)) if os.path.exists(DATES_FILE) else {}
nuevas = [p['path'] for p in legacy if p['path'] not in dates]
for path in nuevas: dates[path] = datetime.date.today().isoformat()
if nuevas:
    json.dump(dict(sorted(dates.items())), open(DATES_FILE, 'w'), ensure_ascii=False, indent=0)
    print('paginas nuevas con fecha de hoy:', nuevas)
for p in legacy: p['date'] = dates[p['path']]

# ---------------------------------------------------------------- temas
temas = {}
def tema(slug_, name=None):
    if slug_ not in temas:
        temas[slug_] = {'slug': slug_, 'name': name or slug_, 'cat': 'canal', 'videos': 0, 'pages': []}
    return temas[slug_]
for name, cat in TEMA_CAT.items():
    t = tema(slug(name), name); t['cat'] = cat
for v in videos:
    for t in v['temas']:
        if t in temas: temas[t]['videos'] += 1
ptitle = {p['path']: p['h1'] for p in legacy}
for p in legacy:
    if p['index'] or p['section'] == 'cursos': continue
    for t in p['temas']:
        if t in temas: temas[t]['pages'].append({'path': p['path'], 'title': p['h1'], 'kind': p['kind'], 'date': p['date']})
for t in temas.values(): t['pages'].sort(key=lambda x: (x['kind'] != 'Estudio', x['date']), reverse=False)
temas_list = [t for t in temas.values() if t['videos'] or t['pages']]
temas_list.sort(key=lambda t: (-(t['videos'] + len(t['pages'])), t['name']))
for v in videos:
    v['pageTitle'] = ptitle.get(v['page']) if v['page'] else None

# ---------------------------------------------------------------- buscador
# resumenes corregidos a mano (el resumen automatico hablaba de "el caption")
SUMMARY_FIX = {
 'DhaF93egSSy': 'Estudios observacionales sobre caminar, nadar, correr, combinar fuerza con cardio y practicar deportes de raqueta.',
 'DhTXLEvh0Uu': 'Glemway fue aprobado el 17 de diciembre; la combinación redujo 20.4% del peso en 68 semanas.',
 'Dg8ucYuJ3SC': 'La etiqueta aprobada dice que alternar dos GLP-1 en la misma semana no se recomienda.',
 'Dg3FRJZB6bZ': 'La FDA aprobó quitar ciertas frases de riesgo del recuadro de advertencia.',
 'DgYvi7esmSG': 'PT-141 trabaja en el cerebro. Tres vías: inyección, nasal y sublingual.',
 'DgQfknnMuLu': 'Un estudio comparó tirzepatida y semaglutida cara a cara. No hay comparación directa con retatrutida.',
 'DgF_sEVGm2r': 'El primer medicamento de la familia Ozempic se basó en un péptido de 39 aminoácidos del monstruo de Gila y fue aprobado en 2005.',
 'DgDIdZ7CDMI': 'Las reglas de TSA, la conservación en frío de 36 a 46 °F, evitar congelarlos y el bulto médico extra.',
 'Df-1rGtABYu': 'Un certificado con 99% de pureza no indica cuánto péptido hay en el vial ni si está limpio.',
 'Df-IIeJlNlX': 'Noticias sobre semaglutida en niños, tirzepatida en adolescentes y péptidos en la telemedicina.',
 'Df3JccCGVYX': 'Muchos péptidos se dañan en agua. Un vial de glucagón contiene 1 mg de glucagón y 107 mg de lactosa.',
 'Df13oMuGFcs': 'Menos del 1% de la mayoría de los péptidos ingeridos llega a la sangre.',
 'Df04ZnCieyL': 'La retatrutida es una molécula de 39 aminoácidos con una vida media cercana a 6 días.',
 'DfyZkUyiv-h': 'De una hormona que dura 2 minutos a un medicamento que dura una semana: la cola de grasa y el escudo.',
 'Dfxhi6TCPQ0': 'Pérdida de peso con CagriSema, apnea del sueño y dolor de rodilla con retatrutida, y una dosis de Prolynx en ratas.',
 'DfvpfCyIeQI': 'Las cifras de los estudios detrás del stack de recuperación.',
 'DflP3oOx7Gw': '15 casos en más de 134 mil pacientes. El riesgo es posible, no una causa demostrada.',
 'DfkdeKEtjLc': 'La tesamorelina redujo un 18% la grasa visceral en 26 semanas sin cambiar el peso.',
 'DfhuBV_NbfB': 'Casi toda la evidencia sobre epitalón proviene de un mismo grupo y requiere replicación independiente.',
 'DfZvdf7tQHs': 'Cómo se construye un péptido y los análisis de HPLC y espectrometría de masas que evalúan identidad y pureza.',
 'DfUjBpINPVL': 'El documento es un borrador no vinculante: no aprueba los péptidos ni los declara legales.',
 'DeouPM6HMRU': 'Una mirada a la investigación sobre KPV e inflamación intestinal.',
 'De0M8CUtujw': '', 'DenIdh2tukd': '', 'DeXgyZtPDeY': '', 'DeXgtY2voDZ': '', 'DeXgoecPjWL': '', 'DeUXKTFNKMU': '', 'DeUWxlwNUOT': '',
 'DeIges_NCZw': '', 'DeIfpbxts1B': '', 'DYQ_bE7tTWZ': '',
}
for v in videos:
    if v['id'] in SUMMARY_FIX: v['summary'] = SUMMARY_FIX[v['id']]
    assert 'caption' not in v['summary'].lower(), v['id']
search = []
for v in videos:
    search.append({'t': v['title'], 'u': '/videos/?v=' + v['id'], 'k': 'Video', 'x': fold(v['title'] + ' ' + ' '.join(v['temas']) + ' ' + v['summary'])})
for p in legacy:
    if p['noindex'] or p['path'].startswith('/cursos/cuenta') or p['path'] == '/noticias/hoy/': continue
    search.append({'t': p['h1'], 'u': p['path'], 'k': p['kind'], 'x': fold(p['h1'] + ' ' + p['desc'] + ' ' + ' '.join(p['temas']))})
for t in temas_list:
    search.append({'t': t['name'], 'u': '/peptidos/' + t['slug'] + '/', 'k': 'Tema', 'x': fold(t['name'])})
for t, u, k in [('Curso básico de péptidos', '/cursos/', 'Curso'), ('El libro: Péptidos, desde el lab', '/#libro', 'Sección'), ('Todos los videos', '/videos/', 'Sección'), ('Péptidos por tema', '/peptidos/', 'Sección'),
                ('Explicaciones escritas', '/estudios/', 'Sección'), ('Noticias', '/noticias/', 'Sección'), ('Fuentes de cada video', '/fuentes/', 'Sección'),
                ('Herramientas', '/herramientas/', 'Sección')]:
    search.append({'t': t, 'u': u, 'k': k, 'x': fold(t)})

# protocolos de etiqueta (src/data/protocolos.json se escribe a mano: cada número sale de la etiqueta que lleva enlazada)
search.append({'t': 'Protocolos según la etiqueta', 'u': '/protocolos/', 'k': 'Protocolo', 'x': fold('protocolos dosis etiqueta fda semana por semana plumas')})
for q in json.load(open(os.path.join(OUT, 'protocolos.json')))['aprobados']:
    search.append({'t': f"Protocolo de {q['brand']}: {q['name']}", 'u': f"/protocolos/{q['slug']}/", 'k': 'Protocolo', 'x': fold(f"protocolo dosis {q['brand']} {q['name']} etiqueta semana por semana")})

json.dump(videos, open(os.path.join(OUT, 'videos.json'), 'w'), ensure_ascii=False)
# para el navegador: la lista sin el texto completo del post, y los textos aparte (se cargan al abrir un video)
json.dump([{k: x for k, x in v.items() if k != 'caption'} for v in videos], open(os.path.join(OUT, 'videos.lite.json'), 'w'), ensure_ascii=False)
json.dump({v['id']: v['caption'] for v in videos if v.get('caption')}, open(os.path.join(OUT, 'captions.json'), 'w'), ensure_ascii=False)
json.dump(temas_list, open(os.path.join(OUT, 'temas.json'), 'w'), ensure_ascii=False)
json.dump([{'slug': s, 'name': n, 'desc': d, 'img': i} for s, n, d, i in CATS], open(os.path.join(OUT, 'cats.json'), 'w'), ensure_ascii=False)
json.dump(legacy, open(os.path.join(OUT, 'legacy.json'), 'w'), ensure_ascii=False)
from lecciones import lecciones
les = lecciones(legacy)
json.dump(les, open(os.path.join(OUT, 'lecciones.json'), 'w'), ensure_ascii=False)
print('lecciones:', len(les), '| preguntas:', sum(len(l['quiz']) for l in les))
json.dump(search, open(os.path.join(OUT, 'search.json'), 'w'), ensure_ascii=False)
print('temas:', len(temas_list), '| buscador:', len(search), '| con pagina:', sum(1 for v in videos if v['page']))
from collections import Counter
print(Counter(v['cat'] for v in videos).most_common())
print(Counter(v['serie'] for v in videos).most_common())
