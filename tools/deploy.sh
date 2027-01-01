#!/usr/bin/env bash
# Publica out/ en la rama main del repositorio del sitio (GitHub Pages).
# Uso: tools/deploy.sh "mensaje del commit"   (requiere el clon del sitio en SITE_REPO)
set -euo pipefail
WEB="$(cd "$(dirname "$0")/.." && pwd)"
SITE_REPO="${SITE_REPO:-/home/claude/site_main}"
MSG="${1:-Actualiza el sitio}"
[ -f "$WEB/out/index.html" ] || { echo "Falta compilar: npx next build"; exit 1; }
[ -f "$WEB/out/CNAME" ] && [ -f "$WEB/out/.nojekyll" ] || { echo "Faltan CNAME o .nojekyll en out/"; exit 1; }
cd "$SITE_REPO"
git fetch -q origin main
git checkout -q -B deploy FETCH_HEAD
git rm -r -q --ignore-unmatch . >/dev/null
git clean -fdxq
cp -a "$WEB/out/." .
git add -A
if git diff --cached --quiet; then echo "Sin cambios que publicar"; exit 0; fi
git commit -q -m "$MSG"
git push -q origin HEAD:main
echo "Publicado: $(git rev-parse --short HEAD)"
