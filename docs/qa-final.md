# QA final — Fase de jardín y techo

Fecha: 2026-12-28

## Pruebas automatizadas ejecutadas y aprobadas

- `npm ci`: **PASÓ** (`added 17 packages, and audited 18 packages`, `0 vulnerabilities`).
- `npm run build`: **PASÓ** (`vite build`, `48 modules transformed`, `dist/index.html 6.12 kB`, `dist/assets/index-yn1DXWlC.js 829.04 kB`).
- `npm test` (`node tests/smoke.mjs`): **PASÓ** (`Smoke & integration checks OK (52 routes verified)`):
  - `WalkableSurface`: `Y = 0` en el jardín plano, interpolación continua en la escalera (`x = 5.85, z = -12.6..-6.0`) y `Y = 3.46` en la plataforma superior del techo.
  - Ortografía oficial (`Dayanna Aracely Ortiz Taday`) verificada en `public/experiencias/jardin/esfera-armilar-dayanna.html` y ausencia de variantes erróneas (`Dayana Araceli` / `Diana Araceli`).
  - Rutas HTTP `200` bajo `/La_mas_linda/` incluyendo `/La_mas_linda/experiencias/jardin/esfera-armilar-dayanna.html`, `galaxia-telescopio-dayanna.html` y `techo-bajo-el-cielo-dayanna.html`.

## Pruebas visuales en navegador — NO VERIFICADO

El subagente `browser` no pudo conectarse a Chrome (`Could not find DevToolsActivePort` en `C:\Users\ANGIE\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`). Por lo tanto:
- Las 10 capturas del jardín/techo y la comprobación visual en desktop y móvil quedan como **NO VERIFICADO**.
- Siguiendo la regla de seguridad de la sección 13, **no se eliminó** la carpeta `materiales del jardin/` hasta completar la verificación visual en navegador.
