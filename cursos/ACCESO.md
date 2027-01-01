# Acceso a los cursos (31 dic 2026) · SIN PUBLICAR hasta tener la base de datos en la cuenta Despiau
- acceso.js: SB_URL y SB_KEY son marcadores (__SB_URL__, __SB_KEY__). Ponerlos al crear el proyecto de Supabase en la cuenta de Luis.
- Videos de preview: bucket privado `curso` (basico/intro.mp4, 1-1.mp4 ... 1-4.mp4), lectura solo para usuarios autenticados, URL firmada de 4 horas. Los mp4 salieron del repo (copia en /home/claude/curso_keep y en la PC). Limite del plan gratis: 50 MB por archivo (recomprimir 1-3 y 1-4).
- Tablas: avisos_curso (email, curso, nombre, pagina, creado; unica email+curso; anon solo inserta), suscriptores (copiar de la cuenta vieja), perfiles opcional.
- Auth: site_url https://desdeellab.com, redirect https://desdeellab.com/cursos/cuenta/, confirmar email apagado (el correo integrado de Supabase solo manda unos pocos por hora).
- Lecciones 2-1 a 6-3 (version corta vieja) fuera de la rama: aparecen como PRONTO.
- Publicar: copiar la carpeta cursos/ a main y enlazar Cursos en el menu de la portada y el sitemap.

## Estado 1 ene 2027: PUBLICADO en main (commit f2fa8f4)
- Proyecto Supabase: desde-el-lab, ref opavafcgbedfyxgyzwzs, organizacion "despiau's projects" (Pro, via Vercel), us-east-1. Unos $10 al mes, aprobado por Luis.
- Tablas suscriptores y avisos_curso (RLS, anon solo inserta). Bucket privado curso con los 5 videos (1-3 recomprimido a 46 MB; tope global 50 MiB, no se pudo subir por API).
- Auth: site_url desdeellab.com, sin confirmacion de correo, minimo 8 caracteres.
- Los 35 formularios de correo del sitio ya escriben en este proyecto. La lista vieja sigue en el proyecto laesmmwjtyzyrnjjyijo (cuenta de Ryan), que la cuenta de Luis no ve: falta el CSV de suscriptores para importarlo.
- Probado por API: aviso 201, duplicado 409, lectura anonima negada, registro con sesion, URL firmada y video 206. Falta una prueba de registro real en el navegador (la hace Luis).
- La contrasena de la base de datos no quedo guardada en ningun sitio: se restablece en el panel si hace falta.
