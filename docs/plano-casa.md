# Plano real de La casa de los recuerdos

Fuente única de verdad: [`src/data/houseLayout.js`](../src/data/houseLayout.js).
Escala: 1 unidad = 1 metro. Eje vertical: `Y` (`0` = suelo). Plano horizontal: `X` (Oeste `-` / Este `+`), `Z` (Norte `-` / Sur `+`).

```text
                       N (-Z)
             +-----------------------+
             |        Jardín         |
             |  x=0, z=-12, 14 x 12  |
             +-----------+-----------+
                         | door-garden (0, -6)
  +--------------+-------+-------+---------------+
  | Habitación   |               |               |
  | principal    |   Pasadizo    |    Galería    |
  | x=-7, z=-2   |   x=0, z=0    |  x=7.5, z=0   |
  |    8 x 6     |    6 x 12     |    9 x 10     |
  +--------------+               +---------------+
  |  Biblioteca  |               |
  |  x=-7, z=4   |               |
  |    8 x 6     |               |
  +--------------+-------+-------+
                         | door-secret (0, 6)
                 +-------+-------+
                 | Sala secreta  |
                 |  x=0, z=9     |
                 |    6 x 6      |
                 +---------------+
                       S (+Z)
```

## Coordenadas principales

- **Aparición (spawn):** `x = 0, z = 4.5, yaw = 0` (dentro del pasadizo, mirando hacia `-Z`, hacia el jardín y las puertas laterales).
- **Puerta Habitación principal (`door-bedroom`):** `x = -3, z = -2`, orientación `NS`, ancho `1.6`, `closedRotationY = π/2`.
- **Puerta Biblioteca (`door-library`):** `x = -3, z = 3.5`, orientación `NS`, ancho `1.6`, `closedRotationY = π/2`.
- **Puerta Galería (`door-gallery`):** `x = 3, z = 0`, orientación `NS`, ancho `1.6`, `closedRotationY = π/2`.
- **Puerta Jardín (`door-garden`):** `x = 0, z = -6`, orientación `EW`, ancho `1.8`, `closedRotationY = 0`.
- **Puerta Sala de cumpleaños (`door-secret`):** `x = 0, z = 6`, orientación `EW`, ancho `1.5`, `closedRotationY = 0`, bloqueada hasta recoger la llave de la biblioteca y visitar 2 recuerdos.

## Reglas de generación

A partir de `src/data/houseLayout.js` se generan directamente:
1. Suelos y techos interiores (`WorldBuilder.js`).
2. Muros segmentados con huecos exactos en cada puerta (`WALLS`).
3. Colisionadores de muros, puertas y límites del mundo (`CollisionManager.js`, `WORLD_BOUNDS`).
4. Puertas con pivote en bisagra y rotación base preservada (`DoorManager.js`).
5. Minimapa dinámico con escala automática y estado real de descubrimiento (`Minimap2D.js`).
