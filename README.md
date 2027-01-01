# desdeellab.com

Sitio de Desde El Lab. React 19 + Next.js 16 (exportación estática) + Tailwind 4, con componentes de React Bits.
Se sirve desde GitHub Pages: la rama `main` del repositorio `despiau/desdeellab` contiene el sitio ya compilado
(la carpeta `out/`); esta rama (`web-src`) contiene el código.

## Qué hay

| Ruta | Qué es |
|---|---|
| `/` | Portada: una sola acción (dejar el email para el curso), buscador y puertas por tema |
| `/cursos/` | Página que presenta el curso básico ("Pronto", sin precio). Botón principal: crear la cuenta y ver el preview |
| `/cursos/basico/` | El curso por dentro: los seis módulos en la primera pantalla y debajo todos los videos |
| `/cursos/basico/<lección>/` | Video, lista de todos los módulos y videos, y pestañas: Datos, Preguntas (una a la vez), Apuntes y Texto |
| `/videos/` | Biblioteca con todos los videos de Instagram: buscador, categorías, temas y filtros. El estado vive en la URL |
| `/peptidos/` y `/peptidos/<tema>/` | Índice y página de cada péptido o tema, con sus videos y lo que hay escrito |
| `/protocolos/` y `/protocolos/<slug>/` | La dosis de etiqueta de los péptidos aprobados por la FDA, con su escalera interactiva. Los no aprobados salen con el punto en que están sus estudios |
| `/estudios/`, `/noticias/`, `/fuentes/`, `/herramientas/` | Índices |
| resto | Las páginas que ya existían (estudios, fuentes, noticias, guías). Conservan su dirección |

## Datos

- `legacy/`: las páginas que ya existían, tal como estaban (HTML). Son la fuente de todo lo que no es React.
- `data/ig_raw.json`: inventario de Instagram (un registro por post, con título, resumen, temas y categoría).
  Las miniaturas van en `public/ig/t/<código>.webp`.
- `scripts/build_data.py`: genera `src/data/*.json` a partir del inventario y de las páginas existentes
  (carpeta `legacy/`). Ahí están las tablas manuales: títulos corregidos,
  posts excluidos, qué página corresponde a cada video.
- `scripts/build_legacy_css.py` y `scripts/legacy_css.py`: pasan los estilos de las páginas existentes al tema nuevo
  (todo queda bajo `.legacy`).
- `scripts/build_icons.mjs`: copia a `src/lib/icons.ts` solo los iconos que se usan.

## Cómo añadir contenido

**Un video nuevo de Instagram.** Añadir su registro a `data/ig_raw.json` (código del post, fecha, tipo, likes, texto,
título, resumen, temas, categoría y serie) y su miniatura a `public/ig/t/<código>.webp` (480 px de ancho).
Si el video tiene página escrita, apuntarla en la tabla `PAGE` de `scripts/build_data.py`.

**Una página nueva (estudio, fuentes, noticia, guía).** Crear `legacy/<sección>/<slug>/index.html` con el mismo
marcado de las páginas que ya están ahí (`<main><article>…`): el sitio toma el `<title>`, la descripción, el
contenido de `<main>` y los estilos propios, y lo muestra dentro del diseño nuevo. Las imágenes van en `public/img/`.

Después de cualquiera de los dos: `python3 scripts/build_data.py && npx next build && python3 tools/check.py`
y publicar con `tools/deploy.sh "mensaje"`. No escribir directo en la rama `main`: es el resultado compilado
y se reemplaza entero en cada publicación.

## Comandos

```
npm install
python3 scripts/build_data.py && python3 scripts/build_legacy_css.py   # solo si cambian los datos o las páginas existentes
npx next build                                                           # deja el sitio en out/
python3 tools/check.py     # direcciones viejas, enlaces rotos, SEO básico, palabras vetadas
python3 tools/e2e.py       # 98 pruebas de comportamiento con el navegador (Supabase simulado)
python3 tools/contrast.py  # contraste real de cada texto contra lo que tiene detrás (21 páginas, teléfono y computadora)
python3 tools/snap.py salida.jpg "/@1440" "/cursos/@390"   # capturas
python3 tools/shots.py     # recortes reales de las lecciones para el landing
python3 tools/og.py        # imágenes para compartir
tools/deploy.sh "mensaje"  # corre check.py y e2e.py, y publica solo si pasan
```

## Aspecto

- **Fondo:** negro (`#05080a`) con luz azul petróleo arriba a la derecha y una más suave abajo a la izquierda
  (`body::before` en `globals.css`). Es el negro de la primera versión con la luz en azul, no en verde. **Letras:** blanco y
  lima `#c6f24e`; gris azulado solo para el texto secundario. Las tarjetas son el azul del canal con poca opacidad.
  El cian `#3ec3e8` es solo luz, nunca letra ni botón.
- **Logo:** la molécula 3D del canal, girando. Sale de los 90 cuadros originales (en la PC: `STUDIO\logo\out_mark`) con
  `scripts/build_logo.py`, que arma hojas de cuadros en `public/img/logo/`. La cabecera y el pie usan una tira que avanza
  con CSS (`Logo.tsx`); la portada la pinta en un `canvas` (`HeroMolecule.tsx`). No usar AVIF animado con transparencia:
  Safari le pinta el fondo negro.
- **Cabecera:** todo va centrado en una fila de 60 px. El enlace del logo tiene que ser `flex`: si queda en línea, el logo
  sube 4 px y se ve torcido. `tools/e2e.py` lo mide en 14 anchos.
- `tools/og.py` hace las imágenes para compartir y el icono de iPhone; `src/app/icon.svg` es el icono de la pestaña.

## Lecciones del curso

El contenido de cada lección sigue en `legacy/cursos/basico/<lección>/index.html`. `scripts/lecciones.py` (lo llama
`build_data.py`) lo parte en piezas (`src/data/lecciones.json`) y se detiene si falta alguna. Para abrir una lección nueva:
su HTML en `legacy/`, su ficha en `COURSE.preview` (`src/lib/cats.ts`), su nombre en `ORDEN` (`scripts/lecciones.py`) y el
video en el bucket privado `curso` de Supabase. Las ilustraciones de los módulos son `public/img/curso/m1` a `m6.webp` y el
video en bucle de la portada del curso, `public/img/curso/clases.mp4` (momentos de las lecciones, sin sonido).

Para ver el curso como alguien con cuenta sin tocar la base de datos: `route(pg, ses=True)` de `tools/snap.py`.

## Lista de avisos del curso

Todos los formularios guardan en la tabla `avisos_curso` de Supabase (`curso = 'todos'`).
El campo `pagina` lleva la página y el lugar desde donde se apuntó la persona, por ejemplo
`/#inicio-hero`, `/cursos/#curso-final` o `/videos/#popup-scroll`, para saber qué convierte.

El aviso emergente sale una sola vez (a los 14 s, al pasar la mitad de la página o al ir a salir) y recuerda en la
cookie `del_pop` si la persona lo cerró (`x`, 14 días) o ya dejó su email (`ok`, 1 año). No sale solo en la página de
cuenta, en las lecciones, con sesión iniciada ni mientras hay un formulario a la vista.

## Reglas del contenido

- En el curso, las preguntas van pequeñas y una a la vez, y siempre después de la lista de todos los módulos y videos (pedido de Luis).
- El curso no es gratis: nunca escribir "gratis" junto al curso. Se anuncia como "Pronto" y no se muestra el precio.
- Ninguna cifra inventada: seguidores y videos salen de las publicaciones de Luis; el temario, de las lecciones.
- Las direcciones existentes no se rompen (ManyChat enlaza a ellas).
- **Protocolos:** `src/data/protocolos.json`. Solo entran medicamentos aprobados, y cada número sale de la etiqueta enlazada en `src` (revisarla en DailyMed antes de cambiar nada).
  Los que no están aprobados van en `sin`, sin miligramos, unidades, viales ni ciclos; `tools/e2e.py` lo comprueba.

## React Bits

`src/rb/` tiene los componentes copiados de https://reactbits.dev (MIT + Commons Clause, ver `src/rb/LICENSE.md`).
Los que usan la librería de animación se cargan cuando están por verse (`src/components/Lazy.tsx`); el título de
entrada es CSS puro (`BlurIn`) para que se pinte sin esperar JavaScript.
