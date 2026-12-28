# La casa de los recuerdos de Dayanna

Experiencia web 3D en primera persona construida con **Vite**, **Three.js**, **GSAP** y **nipplejs** para recorrer la casa de recuerdos de **Dayanna Aracely Ortiz Taday**, integrando la experiencia 2D original (`la-mas-linda-original.html`), las 14 páginas HTML de `public/archivo/` y las experiencias celestes del jardín y techo en `public/experiencias/jardin/`.

## URL pública y despliegue en GitHub Pages

- **URL pública:** `https://daoteoho-ops.github.io/La_mas_linda/`
- **Nota importante:** Vite (`npm run dev`) es únicamente el servidor local de desarrollo. Los visitantes de GitHub Pages abren directamente la compilación estática generada en `dist/` por el flujo automático [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) al actualizar la rama `main`.
- **Configuración en GitHub:** `Repository → Settings → Pages → Build and deployment → Source → GitHub Actions`.

## Instalación y desarrollo local

Requisitos: Node.js 22+ (recomendado Node 24, igual que el workflow).

```bash
npm ci            # Instala dependencias exactas desde package-lock.json
npm run dev       # Inicia servidor local de Vite (solo desarrollo)
npm run build     # Compila la versión de producción + PWA en dist/ (base: /La_mas_linda/)
npm run preview   # Sirve localmente dist/ para comprobar la versión compilada
npm test          # Ejecuta pruebas de geometría, puertas, PWA y 59 rutas HTTP
```

## Instalación como PWA (Escritorio y Móvil)

- **Chrome / Edge (Android y escritorio):** abre `https://daoteoho-ops.github.io/La_mas_linda/`, abre el menú de pausa/ajustes (`II`) y pulsa **Instalar aplicación** (o usa el icono de instalación en la barra de direcciones).
- **Safari (iPhone / iPad):** pulsa el botón **Compartir** y elige **Añadir a pantalla de inicio**. La aplicación abrirá en modo independiente (`standalone`).
- **Alcance offline:** al instalarse, la PWA precarga el shell mínimo (`index.html`, JS, CSS e iconos). Los modelos GLB, imágenes, audios y recuerdos HTML se guardan en caché bajo demanda al visitarlos. Si un recurso no visitado se solicita sin conexión, se muestra un aviso de modo sin conexión.

## Controles

- **PC:** `WASD` / Flechas para moverse, `Shift` para caminar más rápido, ratón (Pointer Lock) para mirar, `E` para interactuar, `F` para mostrar/ocultar el minimapa, `Esc` para cerrar visores o pausar.
- **Móvil:** Joystick circular izquierdo para moverse, arrastre en la zona derecha de mirada para girar la cámara (multitouch simultáneo), y botón táctil **Interactuar**.
- **Pausa / Ajustes (`II`):** volumen, **Pantalla completa** (donde el navegador lo admita) e **Instalar aplicación**. Todas las puertas están desbloqueadas desde el inicio.

## Logo provisional («A»)

El monograma maestro provisional está en [`public/icons/dayanna-monogram.svg`](public/icons/dayanna-monogram.svg) y sus variantes PNG (`icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `apple-touch-icon.png`) en `public/icons/`. Para reemplazarlo por el logo definitivo, sustituye esos archivos manteniendo los mismos nombres.
