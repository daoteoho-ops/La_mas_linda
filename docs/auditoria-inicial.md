# Auditoría inicial

## Estado de Git

- Rama de trabajo creada: `feature/dayanna-3d-house`.
- El árbol inicial tenía sin seguimiento `archivo/`, `cozy-room-main/` y `modern-house-3d-main/`; no se modificaron las referencias.
- Se conserva `la-mas-linda-original.html` y se mantiene el `index.html` original en copia funcional.

## Recursos existentes

- 8 PNG originales bajo `img/`.
- 4 archivos de audio originales bajo `Sonidos/`.
- Experiencia 2D conservada sin sobrescribir `css/style.css` ni `js/main.js`.
- 14 HTML originales conservados bajo `archivo/`.
- Kit de 30 GLB extraído y localizado bajo `RECURSOS_3D/`; seleccionados posteriormente a `public/models/`.

## Proyectos de referencia

- `cozy-room-main/` aporta patrón de controles, raycast, audio y mobiliario. Se mantiene sin modificar.
- `modern-house-3d-main/` aporta referencia de arquitectura y puertas. Se mantiene sin modificar.

## Dependencias técnicas

- Three.js 0.188.0.
- Vite 7.
- GSAP 3.15.1.
- NippleJS 1.0.4 para el joystick móvil.
- No se usa Rapier ni BVH en el prototipo.

## Auditoría de experiencias HTML

| Archivo | Estado |
|---|---|
| `Ara.html` | Conservado; acceso desde galería según registro |
| `Buenos_dias.html` | Conservado; depende de fuentes/CDN externas |
| `Buenos_dias_mi_dama.html` | Conservado; puede requerir red para fuentes |
| `Linda-SIEMRPE.html` | Conservado |
| `Lindaaaaaaa.html` | Conservado; referencia conceptual de habitación |
| `araaa.html` | Conservado; puede usar Font Awesome/CDN |
| `corazon.html` | Conservado; carga Three.js antiguo desde CDN |
| `galaxia.html` | Conservado; experiencia destacada desde telescopio |
| `hoy_estas_hermosa.html` | Conservado; carga Three.js antiguo desde CDN |
| `hoy_tambien_estas_linda.html` | Conservado; carga Three.js antiguo desde CDN |
| `para_aracely.html` | Conservado |
| `pruebass.html` | Conservado |
| `unbarquito.html` | Conservado; acceso desde jardín |
| `unbarquito_barco_constelaciones_diferentes(1).html` | Conservado; acceso desde observatorio/barco |

## Riesgos conocidos

- Varias páginas usan Google Fonts o CDNs. Deben seguir funcionando con conexión; siguen disponibles como contenido original y no se reescribieron.
- Los HTML con Three.js r128 pueden crear su propio contexto WebGL dentro del iframe. Esta separación evita duplicar el contexto de la casa; el visor bloquea movimiento.
- No se incluyen fotografías personales ni texto íntimo no proporcionado.
