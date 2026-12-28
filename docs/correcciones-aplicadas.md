# Correcciones aplicadas

## 1. Arquitectura y coordenadas 3D
- Se creó [`src/data/houseLayout.js`](../src/data/houseLayout.js) como fuente única de verdad para habitaciones, muros con huecos reales, puertas, colisiones y spawn (`(0, 4.5)` mirando hacia `-Z`).
- Se implementó `placeModelAt(name, x, z, scale, height = 0, rotationY = 0, colliderHalf = null)` en [`src/app/Experience.js`](../src/app/Experience.js) para convertir inequívocamente `(x, height, z)` en Three.js.
- Se reubicaron muebles, decoraciones, marcos e interactuables dentro del volumen real de cada habitación con altura `Y >= 0`.

## 2. Puertas, colisiones e interacción
- [`src/core/DoorManager.js`](../src/core/DoorManager.js): conserva `closedRotationY` y `openRotationY` por puerta, posiciona la bisagra correctamente, sincroniza el colisionador sólido y evita cerrar la puerta si el jugador está dentro del marco.
- [`src/core/InteractionManager.js`](../src/core/InteractionManager.js): registra referencias vivas sin clonar `locked` o `label`, añade oclusores (muros y muebles grandes) para no interactuar a través de paredes y resuelve el objeto raíz desde cualquier malla hija de un GLB.
- Todos los interactuables (álbum, radio, flor, libro, llave, marcos, telescopio, barquito, globo celeste, baúl) están ligados a objetos 3D visibles.

## 3. Controles, Escape, resize y móvil
- Se eliminó el listener duplicado de `Escape` en [`src/core/PlayerController.js`](../src/core/PlayerController.js) y se centralizó en [`src/app/Experience.js`](../src/app/Experience.js) (cierra `MemoryViewer` o `CardViewer`, o alterna pausa).
- Se añadió `#lookZone` dedicado en [`index.html`](../index.html) y [`src/styles/hud.css`](../src/styles/hud.css) con `pointer-events: auto` y `touch-action: none` aislados para joystick, mirada táctil y botones HUD.
- Se añadió listener de `resize` y `orientationchange` para actualizar cámara, aspecto y `pixelRatio`.

## 4. Recursos multimedia, galería y audio
- Se copiaron los 8 PNG a `public/img/`, los 4 audios a `public/Sonidos/`, `css/style.css` a `public/css/` y `js/main.js` a `public/js/`.
- Se corrigió `img/Capa-2-ramas.png` a `img/capa-2-ramas.png` en [`public/la-mas-linda-original.html`](../public/la-mas-linda-original.html).
- Se colocaron las 15 experiencias de `src/data/experienceRegistry.js` (14 páginas de `archivo/` + original) en las tres paredes de la galería sin `.slice(0,7)`.
- Se creó [`src/core/AudioManager.js`](../src/core/AudioManager.js) con estado separado de reproducción, silencio y volumen, pausa automática al abrir visores iframe y sonidos discretos de puerta con Web Audio API.

## 5. Álbum, libro, jardín, minimapa y sala secreta
- [`src/ui/CardViewer.js`](../src/ui/CardViewer.js) y [`src/data/memoryContent.js`](../src/data/memoryContent.js) habilitan navegación `Anterior`/`Siguiente` para álbum, libro de dedicatorias y sorpresa de cumpleaños, con acercamiento de cámara mediante [`src/core/CameraDirector.js`](../src/core/CameraDirector.js).
- [`src/scene/GardenSky.js`](../src/scene/GardenSky.js) construye un cielo nocturno con gradiente y estrellas sobre el horizonte (`Y >= 6`), acompañado de estanque para el barquito, telescopio y globo celeste.
- [`src/core/RoomState.js`](../src/core/RoomState.js) guarda descubrimiento real, llave de biblioteca y desbloqueo narrativo de la sala secreta; `#debugUnlock` queda oculto fuera de desarrollo (`import.meta.env.DEV`).
- [`src/ui/Minimap2D.js`](../src/ui/Minimap2D.js) dibuja habitaciones, muros, puertas y posición del jugador desde `houseLayout.js`, ocultando la sala secreta hasta desbloquearla.

## 6. Limpieza del kit 3D
- Se verificaron los 30 modelos GLB de `RECURSOS_3D/Modelos_GLb/` contra `RECURSOS_3D/RECURSOS_3D/Modelos_GLb/` (0 diferencias de hash) y se eliminó la copia anidada duplicada `RECURSOS_3D/RECURSOS_3D/`.
