# Convierte el CSS del sitio anterior (style.css + curso.css) en src/app/legacy.css:
# lo encierra bajo .legacy, cambia la tipografia y los tamaños al sistema nuevo y quita lo que ya no se usa.
import re, os

LEGACY_DIR = os.environ.get('LEGACY_DIR', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'legacy'))
WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(LEGACY_DIR, 'style.css')).read() + '\n' + open(os.path.join(LEGACY_DIR, 'cursos', 'curso.css')).read()
src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from legacy_css import walk, recolor

css = recolor(walk(src))
head = '''/* Generado por scripts/build_legacy_css.py. No editar a mano. */
.legacy{--bg:var(--color-bg);--bg2:var(--color-surface);--bg3:var(--color-surface-2);--glass:rgb(214 238 247/.05);--line:var(--color-line);--line2:var(--color-line-2);
--ink:var(--color-ink);--soft:var(--color-soft);--mute:var(--color-mute);--lime:var(--color-lime);--cy:var(--color-lime);--vio:var(--color-lime);--amb:#f2b455;--rose:#ff8a96;
--h:var(--font-display);--c:var(--font-sans);--d:var(--font-sans);--s:var(--font-sans);--m:var(--font-sans);color:var(--color-ink);font-size:17.5px;line-height:1.62}
.legacy p{margin:1em 0}.legacy ul,.legacy ol{margin:1em 0;padding-left:1.4em}.legacy ul{list-style:disc}.legacy ol{list-style:decimal}.legacy h1{margin:.67em 0}.legacy h2{margin:.83em 0}.legacy h3{margin:1em 0}.legacy b,.legacy strong{font-weight:700}.legacy dl,.legacy dd,.legacy figure{margin:0}.legacy table{border-collapse:collapse}.legacy button,.legacy input,.legacy select,.legacy textarea{font-family:inherit}.legacy video{max-width:100%}
.legacy .w{max-width:1120px;margin:0 auto;padding:0 20px}
.legacy a{color:var(--color-lime)}.legacy a:hover{color:#fff}
.legacy img{max-width:100%;height:auto;display:block}
.legacy .o,.legacy .o *{border-radius:50%!important}
.legacy h1,.legacy h2,.legacy h3{font-family:var(--font-display)!important;font-weight:700!important;letter-spacing:-.025em!important;text-transform:none!important;font-style:normal!important;text-wrap:balance}
.legacy .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--color-lime);color:var(--color-lime-ink);text-decoration:none;font:600 16px/1 var(--font-sans);padding:14px 22px;border:0;border-radius:999px;cursor:pointer;transition:transform .15s,background .15s}
.legacy .btn:hover{background:#d8ff6a;color:var(--color-lime-ink);transform:translateY(-1px)}
.legacy .btn.g{background:transparent;color:#fff;box-shadow:inset 0 0 0 1px var(--color-line-2)}.legacy .btn.g:hover{background:rgb(255 255 255/.06);color:#fff}
.legacy .btn.k{background:#fff;color:#0a0a0a}.legacy .btn.l{background:var(--color-lime)}
'''
tail = '''
/* ajustes del sistema nuevo sobre los componentes heredados */
.legacy{padding-top:104px}
.legacy article{max-width:820px;padding:14px 20px 40px}
.legacy article h1{font-size:clamp(34px,5.4vw,60px)!important;line-height:1.04!important;margin:18px 0 20px;padding:0}
.legacy article h2{font-size:clamp(25px,3.2vw,34px)!important;line-height:1.1!important}
.legacy article h3{font-size:21px!important}
.legacy .cu-hero,.legacy article.cu-hero{padding:14px 0 20px!important;max-width:none}
.legacy .cu-hero h1{font-size:clamp(36px,6vw,68px)!important;line-height:1.02!important;padding:0}
.legacy .rule{margin-top:120px;border-top:1px solid var(--color-line);padding-top:22px}
.legacy .rule h2{font-size:clamp(32px,4.6vw,52px)!important}
.legacy .lh2{font-size:clamp(24px,3vw,32px)!important}
.legacy .cmp{border-top:1px solid var(--color-line)}.legacy .cmp>h2{font-size:clamp(28px,3.6vw,40px)!important}
.legacy .mod{border-top:1px solid var(--color-line)}.legacy .mod h2{font-size:clamp(24px,3.2vw,34px)!important}
.legacy .kv h3{font-size:22px!important}.legacy .wall h2,.legacy .avs h2{font-size:clamp(24px,3vw,32px)!important}
.legacy .es-card h2{font-size:clamp(23px,3vw,30px)!important}
.legacy .mono,.legacy .who,.legacy .kick{font-family:var(--font-mono);font-weight:500;font-size:12.5px;letter-spacing:.09em}
.legacy article>.mono:first-child,.legacy .cu-hero>.mono:first-child{background:rgb(198 242 78/.12);color:var(--color-lime);border:1px solid rgb(198 242 78/.3);border-radius:999px;padding:6px 12px}
.legacy article>.mono:first-child a,.legacy .cu-hero>.mono:first-child a{color:var(--color-lime)!important}
.legacy :is(.es-card,.kv,.qz,.tool,.ptab,.wall,.avs,.hoja,.vid,.lx a,.lx .lk,.tiles>div,.eq,.path li,.tree .q,.tree .r,.c4>div,.gl div,.obj li,.ic4>div,.sfx>div,.neq>div,.es-facts div,.vrow,.out div,.status,.es-h,.note,.es-tl a,details.tx,.cas){border-radius:16px}
.legacy :is(.es-card,.kv,.qz,.tool,.ptab,.wall,.avs,.vid,.ic4>div,.vrow,.es-tl a,.lx.pv a,.lx.ft a){border:1px solid var(--color-line);border-top:1px solid var(--color-line)}
.legacy :is(.obj li,.tiles>div,.eq,.out div,.es-facts div){border-top:0}
.legacy :is(.gl div){border-left:0}
.legacy .tiles>div.no{border:1px dashed var(--color-line-2)}
.legacy :is(.cu-meta span,.facts li,.parts span,.parts a){border-radius:999px;box-shadow:inset 0 0 0 1px var(--color-line-2);font-family:var(--font-mono);font-size:12.5px;font-weight:500;letter-spacing:.06em}
.legacy :is(.lx a .tag,.lx .lk .tag,.rc .tag,.rc .n,.yn){border-radius:999px;font-family:var(--font-mono);font-size:11.5px;font-weight:500}
.legacy :is(.calc input,.calc select,.avs input,.acf input,.qz button.op,.hoja textarea){border-radius:12px;border-width:1px}
.legacy .acc .tabs button,.legacy .filters button{border-radius:999px;box-shadow:inset 0 0 0 1px var(--color-line-2)}
.legacy :is(.br .t,.es-r .t,.bar,.vbar,.prog,.syr){border-radius:999px;overflow:hidden}.legacy :is(.br .t i,.es-r .f,.bar i,.vbar i,.prog i){border-radius:999px}
.legacy .vid,.legacy .lx.pv a,.legacy .lx.ft a,.legacy .c4>div{overflow:hidden}
.legacy .rc .im,.legacy .slides img,.legacy .series .cov{border-radius:16px;overflow:hidden}
.legacy .idx a{border-radius:12px}
.legacy .ahero,.legacy .org{animation:none}
.legacy article{margin-inline:auto}
.legacy article>.mono:first-child,.legacy .cu-hero>.mono:first-child{display:inline-block}
.legacy .org{width:auto;max-width:min(36%,230px);max-height:230px;object-fit:contain}
.legacy .org.fu{width:min(36%,200px);max-height:none}
.legacy .es-card,.legacy .kv{display:flow-root}
.legacy article>table{width:100%;border-collapse:separate;border-spacing:0;margin:20px 0 24px;font-size:16px;border:1px solid var(--color-line);border-radius:16px;overflow:hidden;background:var(--color-surface)}
.legacy article>table th{font:500 12px/1.3 var(--font-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--color-lime);text-align:left;padding:13px 14px;border-bottom:1px solid var(--color-line-2)}
.legacy article>table td{padding:12px 14px;border-bottom:1px solid var(--color-line);color:var(--color-soft);vertical-align:top}
.legacy article>table tr:last-child td{border-bottom:0}
.legacy article>table td:first-child{color:#fff;font-weight:600}
@media (max-width:640px){.legacy article>table{display:block;overflow-x:auto;white-space:nowrap;font-size:15px}}
.legacy .lockv b{font-size:clamp(24px,4vw,40px)}
.legacy .navl{border-top:1px solid var(--color-line)}
.legacy .hoja{color:#2a2205}
.legacy .pop-on{overflow:auto}
.legacy.s-cursos{padding-bottom:clamp(56px,7vw,88px)}
.legacy p.mono[style*=opacity]{opacity:1!important}
@media (max-width:760px){.legacy{font-size:16.5px;padding-top:92px}.legacy article{padding:10px 18px 30px}.legacy .w{padding:0 18px}}
'''
out = head + css + tail
open(os.path.join(WEB, 'src', 'app', 'legacy.css'), 'w').write(out)
print('legacy.css', len(out), 'bytes;', out.count('{'), 'reglas')
