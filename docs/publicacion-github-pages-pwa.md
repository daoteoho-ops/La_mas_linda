# Publicación en GitHub Pages + PWA

Fecha: 2026-12-28  
Repositorio remoto: `https://github.com/daoteoho-ops/La_mas_linda.git`  
URL pública objetivo: `https://daoteoho-ops.github.io/La_mas_linda/`

## 1. Estado de Git
- Rama de trabajo local: `feature/dayanna-3d-house`
- Rama base remota: `origin/main` (`6751578`)
- Respaldo previo creado: rama `backup/pre-publish-20261228-000115`, copia en `scratch/backup-publish-20261228-000115` y bundle `repo-20261228-000115.bundle`.
- Estado pendiente de publicación: los cambios locales están listos para commit y publicación tras la revisión del resumen de archivos.

## 2. Configuración PWA y rutas
- Plugin: `vite-plugin-pwa` (v2.0.0) en [`vite.config.js`](../vite.config.js) con `base: '/La_mas_linda/'`.
- Scope y start_url: `/La_mas_linda/`.
- Precaché inicial ligero: **15 entradas (894.89 KiB)** correspondientes únicamente al shell (`index.html`, JS, CSS e iconos PNG/SVG).
- Exclusión explícita en `navigateFallbackDenylist` para `/La_mas_linda/archivo/`, `/La_mas_linda/experiencias/` y `/La_mas_linda/la-mas-linda-original.html` para que el Service Worker no capture los iframes de recuerdos.
- Caché bajo demanda (`runtimeCaching`) para GLB (`models/`), imágenes (`img/`), audios (`Sonidos/`) y HTML de recuerdos.
- Logo provisional: monograma `A` en [`public/icons/dayanna-monogram.svg`](../public/icons/dayanna-monogram.svg) + iconos PNG (192, 512, 512 maskable, 180 apple-touch-icon).

## 3. Pruebas ejecutadas y resultados
- `npm ci`: **PASÓ** (`337 packages`, `0` errores).
- `npm run build`: **PASÓ** (`52 modules transformed`, generados `dist/manifest.webmanifest`, `dist/sw.js`, `dist/workbox-dc64d2bc.js`).
- `npm test` (`node tests/smoke.mjs`): **PASÓ** (`59 routes verified`, incluyendo `manifest.webmanifest`, `sw.js`, iconos PNG/SVG, 14 páginas de `archivo/`, 3 experiencias de `experiencias/jardin/`, experiencia 2D original, 21 GLB, spawn y puertas desbloqueadas desde el inicio).
- **Pruebas visuales en navegador (desktop, móvil portrait/landscape, fullscreen y prompt de instalación PWA):** **NO VERIFICADAS** por falta de conexión de `chrome_devtools` (`DevToolsActivePort` no encontrado).
- **Despliegue remoto en GitHub Actions:** **PENDIENTE** hasta autorizar/ejecutar commit, merge a `main` y `git push`.
