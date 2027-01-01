# Pasa CSS del sitio anterior al sistema nuevo: lo encierra bajo .legacy y ajusta tipografia y tamaños.
import re

# Selectores del sitio anterior que no pasan: la carcasa (cabecera, pie, fondo), la portada vieja y el aviso viejo.
EXACT = {'*', 'main *', 'html', 'body', 'a', 'a:hover', ':focus-visible', 'img', 'header', 'footer', 'nav', 'main', 'h1', 'h2', 'h3', ':root', '.w', '@font-face'}
PREFIX = ('header', 'footer', 'nav', 'body', 'html', '.hv', '.pz', '.ult', '.cur', '.tira', '.stg', '.st', '.pop', '.notes', '.btn', '.brand')
BOUNDARY = set(' .:>[+~#')

class _Drop:
    def match(self, sel):
        if sel in EXACT or sel.startswith(('.s-', '.pop', 'main:', 'main>', 'html.')): return True
        for pre in PREFIX:
            if sel == pre or (sel.startswith(pre) and sel[len(pre)] in BOUNDARY): return True
        return False
DROP_SEL = _Drop()

def scale_nums(expr, k):
    return re.sub(r'(\d+(?:\.\d+)?)(px|vw)', lambda m: f'{float(m.group(1))*k:.4g}{m.group(2)}', expr)

def fix_decls(d):
    def font(m):
        val = m.group(1)
        if 'var(--h)' in val:
            mm = re.match(r'\s*(\d+)\s+(.*?)(/[\d.]+)?\s+var\(--h\)', val)
            if mm:
                size = scale_nums(mm.group(2), .72)
                return f'font:700 {size}/1.06 var(--h);letter-spacing:-.02em'
        if 'var(--c)' in val:
            mm = re.match(r'\s*(\d+)\s+(.*?)(/[\d.]+)?\s+var\(--c\)', val)
            if mm:
                size = scale_nums(mm.group(2), .84)
                return f'font:{mm.group(1)} {size}{mm.group(3) or ""} var(--c)'
        return 'font:' + val
    had_h = 'var(--h)' in d
    big_c = False
    for mm in re.finditer(r'font:\s*\d+\s+(\d+(?:\.\d+)?)px[^;]*var\(--c\)', d):
        if float(mm.group(1)) > 17.5: big_c = True
    d = re.sub(r'font:([^;}]+)', font, d)
    if had_h or big_c:
        d = re.sub(r'text-transform:uppercase;?', '', d)
        if big_c: d = re.sub(r'letter-spacing:[^;}]+;?', '', d)
    # tamaños sueltos de titulares (h1/h2/h3 usan la familia por herencia)
    return d

def walk(css, in_print=False):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        i = k
        if sel.startswith('@media'):
            inner = walk(body, in_print='print' in sel)
            if inner.strip(): out.append(f'{sel}{{{inner}}}')
        elif sel.startswith('@keyframes'):
            out.append(f'{sel}{{{body}}}')
        else:
            parts = [s.strip() for s in sel.split(',') if s.strip()]
            parts = [s for s in parts if (in_print and s.startswith('body')) or not DROP_SEL.match(s)]
            if not parts: continue
            # al imprimir la hoja de apuntes, las reglas sobre body se quedan como estaban
            scoped = ','.join(s if (in_print and s.startswith('body')) else '.legacy ' + re.sub(r'^main ', '', s) for s in parts)
            out.append(f'{scoped}{{{fix_decls(body)}}}')
    return '\n'.join(out)


# colores del tema anterior (rojo sangre) -> azul petroleo del canal
COLORS = [('#2b0a10', '#062029'), ('#0c0103', '#04121b'), ('rgba(18,2,4,', 'rgba(5,21,32,'), ('rgba(255,222,224,.3)', 'rgba(214,238,247,.28)'),
          ('#1a0407', '#08232f'), ('#3a1217', '#0d3340'), ('#3a0d14', '#0d3340')]
def recolor(css):
    for a, b in COLORS: css = css.replace(a, b).replace(a.upper(), b)
    return css

def transform(css):
    """CSS de una pagina (o del sitio) -> CSS encerrado bajo .legacy."""
    css = re.sub(r'/\*.*?\*/', '', css or '', flags=re.S)
    return recolor(walk(css))
