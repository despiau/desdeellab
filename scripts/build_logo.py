# Logo de Desde El Lab para la web: la molécula 3D que gira.
# Sale de los 90 cuadros originales del logo del canal (en la PC: STUDIO\logo\out_mark; script: blender/logo_molecule.py).
# Uso: python3 scripts/build_logo.py <carpeta_con_f_0001.png...>
#
# Va en hojas de cuadros (una imagen normal con todos los cuadros) y no en AVIF o WebP animado:
# Safari pinta fondo negro en los AVIF animados con transparencia, y eso es justo un iPhone.
import glob, os, sys
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/del/pesado/media/logo_out_mark'
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(WEB, 'public', 'img', 'logo'); os.makedirs(OUT, exist_ok=True)
frames = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(SRC, 'f_*.png')))]
assert len(frames) == 90, len(frames)

# mismo recorte para todos los cuadros: si no, la molécula bailaría al girar
L = T = 10 ** 9; R = B = 0
for f in frames:
    b = f.split()[3].point(lambda v: 255 if v > 6 else 0).getbbox()
    L, T, R, B = min(L, b[0]), min(T, b[1]), max(R, b[2]), max(B, b[3])
pad = 6; box = (L - pad, T - pad, R + pad, B + pad)
frames = [f.crop(box) for f in frames]; FW, FH = frames[0].size
print('recorte', box, FW, 'x', FH)

def lift(im, k):
    """Sube un poco los negros del cromo (hacia azul acero) para que la molécula se lea sobre fondo oscuro."""
    r, g, b, a = im.split(); t = (118, 158, 176)
    ch = [c.point(lambda v, tt=tt: int(v + (tt - v) * k * (1 - v / 255))) for c, tt in zip((r, g, b), t)]
    return Image.merge('RGBA', (*ch, a))

def sheet(name, w, h, step, cols, k, q, aq):
    fr = [lift(f.resize((w, h), Image.LANCZOS), k) for f in frames[::step]]; rows = -(-len(fr) // cols)
    S = Image.new('RGBA', (w * cols, h * rows), (0, 0, 0, 0))
    for i, f in enumerate(fr): S.paste(f, ((i % cols) * w, (i // cols) * h))
    p = os.path.join(OUT, name + '.webp'); S.save(p, quality=q, alpha_quality=aq, method=6)
    print(f'{name}: {len(fr)} cuadros de {w}x{h} en {cols}x{rows} = {S.width}x{S.height} ({S.width * S.height / 1e6:.1f} MP), {os.path.getsize(p) / 1024:.0f} KB')

sheet('mol-s', 144, 118, 2, 45, .55, 62, 60)   # header y pie: tira de 45 cuadros
sheet('mol-m', 340, 278, 2, 9, .22, 58, 70)    # portada en teléfono
sheet('mol-d', 400, 327, 1, 10, .22, 50, 65)   # portada en computadora
still = lift(frames[0].resize((560, 457), Image.LANCZOS), .22)
still.save(os.path.join(OUT, 'mol-still.webp'), quality=86, method=6)
print('mol-still', os.path.getsize(os.path.join(OUT, 'mol-still.webp')) // 1024, 'KB')
