# Revisión del sitio compilado: direcciones viejas, enlaces internos, SEO básico y palabras vetadas.
import os, re, sys, glob, html, collections
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(WEB, 'out'); OLD = os.environ.get('LEGACY_DIR', os.path.join(WEB, 'legacy'))
bad = 0
def fail(msg):
    global bad; bad += 1; print('  FALLA', msg)

pages = {}
for f in glob.glob(os.path.join(OUT, '**', 'index.html'), recursive=True):
    path = '/' + os.path.relpath(os.path.dirname(f), OUT).replace(os.sep, '/') + '/'
    if path == '/./': path = '/'
    pages[path] = open(f, encoding='utf-8').read()
print('paginas compiladas:', len(pages))

print('\n1. Direcciones del sitio anterior')
old = []
for f in glob.glob(os.path.join(OLD, '**', 'index.html'), recursive=True):
    p = '/' + os.path.relpath(os.path.dirname(f), OLD).replace(os.sep, '/') + '/'
    old.append('/' if p == '/./' else p)
miss = [p for p in old if p not in pages]
print(f'  {len(old) - len(miss)} de {len(old)} siguen existiendo'); [fail('falta ' + p) for p in miss]

print('\n2. Enlaces internos y archivos')
n = 0; broken = collections.Counter()
for path, s in pages.items():
    for m in re.finditer(r'(?:href|src|poster)="(/[^"#?]*)', s):
        u = html.unescape(m.group(1)); n += 1
        if u.startswith('//') or u.startswith('/_next/'): continue
        t = os.path.join(OUT, u.lstrip('/'))
        if u.endswith('/'):
            if u not in pages: broken[u] += 1
        elif not os.path.exists(t):
            if os.path.isdir(t) and (u + '/') in pages: continue
            broken[u] += 1
print(f'  {n} referencias revisadas, {len(broken)} rotas')
for u, c in broken.most_common(25): fail(f'{u} ({c} veces)')

print('\n3. SEO por página')
titles = collections.Counter()
for path, s in sorted(pages.items()):
    h1 = len(re.findall(r'<h1[\s>]', s))
    t = re.search(r'<title>(.*?)</title>', s, re.S); t = html.unescape(t.group(1)) if t else ''
    d = re.search(r'<meta name="description" content="([^"]*)"', s); d = html.unescape(d.group(1)) if d else ''
    c = re.search(r'<link rel="canonical" href="([^"]*)"', s)
    noidx = bool(re.search(r'<meta name="robots" content="[^"]*noindex', s))
    titles[t] += 1
    if h1 != 1: fail(f'{path}: {h1} h1')
    if not t: fail(f'{path}: sin title')
    if not noidx and not d: fail(f'{path}: sin descripción')
    if not c and path not in ('/404/', '/_not-found/'): fail(f'{path}: sin canonical')
    if 'lang="es"' not in s[:300]: fail(f'{path}: sin lang')
for t, c in titles.items():
    if c > 1 and 'No encontramos' not in t: fail(f'título repetido {c} veces: {t[:70]}')
lens = [len(html.unescape(re.search(r'<title>(.*?)</title>', s, re.S).group(1))) for s in pages.values()]
print(f'  títulos: de {min(lens)} a {max(lens)} caracteres; {sum(1 for l in lens if l > 65)} pasan de 65')

print('\n4. Palabras que no pueden salir')
for word in ['gratis', 'gratuito', 'gratuita', '19.99', '19,99', 'desde el laboratorio', 'casi nadie te dice']:
    hits = [p for p, s in pages.items() if re.search(re.escape(word), html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style|svg).*?</\1>', '', s, flags=re.S))), re.I)]
    print(f'  "{word}": {len(hits)} páginas' + (' ' + str(hits[:5]) if hits else ''))
    if hits and word in ('gratis', 'gratuito', 'gratuita', '19.99', '19,99'): fail(f'"{word}" aparece en {hits[:5]}')

print('\n5. Peso')
tot = lambda pat: sum(os.path.getsize(f) for f in glob.glob(os.path.join(OUT, pat), recursive=True))
print(f"  JS {tot('_next/**/*.js')/1024:.0f} KB en {len(glob.glob(os.path.join(OUT, '_next/**/*.js'), recursive=True))} archivos · CSS {tot('_next/**/*.css')/1024:.0f} KB · fuentes {tot('_next/**/*.woff2')/1024:.0f} KB")
print(f"  miniaturas de Instagram {tot('ig/**/*.webp')/1024/1024:.1f} MB · imágenes {tot('img/**/*')/1024/1024:.1f} MB · total out/ {tot('**/*')/1024/1024:.1f} MB")
print('\n' + ('TODO BIEN' if not bad else f'{bad} FALLAS'))
sys.exit(1 if bad else 0)
