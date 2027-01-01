# desdeellab.com

Sitio de Desde El Lab. React 19 + Next.js 16 (exportación estática) + Tailwind 4, con componentes de React Bits.
Se sirve desde GitHub Pages: la rama `main` del repositorio `despiau/desdeellab` contiene el sitio ya compilado
(la carpeta `out/`); esta rama (`web-src`) contiene el código.

## Qué hay

| Ruta | Qué es |
|---|---|
| `/` | Portada: una sola acción (dejar el email para el curso), buscador y puertas por tema |
| `/cursos/` | Landing del curso básico (anunciado como "Pronto"; sin precio) |
| `/videos/` | Biblioteca con todos los videos de Instagram: buscador, categorías, temas y filtros. El estado vive en la URL |
| `/peptidos/` y `/peptidos/<tema>/` | Índice y página de cada péptido o tema, con sus videos y lo que hay escrito |
| `/estudios/`, `/noticias/`, `/fuentes/`, `/herramientas/` | Índices |
| resto | Las páginas que ya existían (estudios, fuentes, noticias, guías, lecciones). Conservan su dirección |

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
python3 tools/e2e.py       # 65 pruebas de comportamiento con el navegador (Supabase simulado)
python3 tools/snap.py salida.jpg "/@1440" "/cursos/@390"   # capturas
python3 tools/shots.py     # recortes reales de las lecciones para el landing
python3 tools/og.py        # imágenes para compartir
```

## Lista de avisos del curso

Todos los formularios guardan en la tabla `avisos_curso` de Supabase (`curso = 'todos'`).
El campo `pagina` lleva la página y el lugar desde donde se apuntó la persona, por ejemplo
`/#inicio-hero`, `/cursos/#curso-final` o `/videos/#popup-scroll`, para saber qué convierte.

El aviso emergente sale una sola vez (a los 14 s, al pasar la mitad de la página o al ir a salir) y recuerda en la
cookie `del_pop` si la persona lo cerró (`x`, 14 días) o ya dejó su email (`ok`, 1 año). No sale solo en la página de
cuenta, en las lecciones, con sesión iniciada ni mientras hay un formulario a la vista.

## Reglas del contenido

- El curso no es gratis: nunca escribir "gratis" junto al curso. Se anuncia como "Pronto" y no se muestra el precio.
- Ninguna cifra inventada: seguidores y videos salen de las publicaciones de Luis; el temario, de las lecciones.
- Las direcciones existentes no se rompen (ManyChat enlaza a ellas).

## React Bits

`src/rb/` tiene los componentes copiados de https://reactbits.dev (MIT + Commons Clause, ver `src/rb/LICENSE.md`).
Los que usan la librería de animación se cargan cuando están por verse (`src/components/Lazy.tsx`); el título de
entrada es CSS puro (`BlurIn`) para que se pinte sin esperar JavaScript.
