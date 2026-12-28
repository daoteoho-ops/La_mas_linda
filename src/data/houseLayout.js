/**
 * Fuente única de verdad para la geometría física, habitaciones,
 * puertas, paredes, puntos de aparición y conectividad de la casa.
 *
 * Convención Three.js:
 * - X: Oeste (-) / Este (+)
 * - Y: Altura vertical (0 = suelo)
 * - Z: Norte (-) / Sur (+)
 */

export const SPAWN = {
  x: 0,
  z: 4.5,
  yaw: 0, // 0 mira hacia -Z (norte, hacia el pasadizo y el jardín)
  roomId: 'hall'
};

export const ROOMS = [
  {
    id: 'hall',
    name: 'Pasadizo',
    x: 0,
    z: 0,
    w: 6,
    d: 12,
    height: 3.4,
    floorColor: 0x9a8c73,
    wallColor: 0xddd2b8,
    indoor: true,
    secret: false,
    discoveredByDefault: true
  },
  {
    id: 'bedroom',
    name: 'Habitación principal',
    x: -7,
    z: -2,
    w: 8,
    d: 6,
    height: 3.4,
    floorColor: 0xb5a98f,
    wallColor: 0xdfd4bc,
    indoor: true,
    secret: false,
    discoveredByDefault: false
  },
  {
    id: 'library',
    name: 'Biblioteca',
    x: -7,
    z: 4,
    w: 8,
    d: 6,
    height: 3.4,
    floorColor: 0x7d684f,
    wallColor: 0xd5c8ae,
    indoor: true,
    secret: false,
    discoveredByDefault: false
  },
  {
    id: 'gallery',
    name: 'Galería',
    x: 7.5,
    z: 0,
    w: 9,
    d: 10,
    height: 3.4,
    floorColor: 0xaaa08e,
    wallColor: 0xe2d8c3,
    indoor: true,
    secret: false,
    discoveredByDefault: false
  },
  {
    id: 'garden',
    name: 'Jardín',
    x: 0,
    z: -12,
    w: 14,
    d: 12,
    height: 3.4,
    floorColor: 0x4f6149,
    wallColor: 0x4a5744,
    indoor: false,
    secret: false,
    discoveredByDefault: false
  },
  {
    id: 'secret',
    name: 'Sala de cumpleaños',
    x: 0,
    z: 9,
    w: 6,
    d: 6,
    height: 3.4,
    floorColor: 0x8c6d5a,
    wallColor: 0xe3d2ba,
    indoor: true,
    secret: true,
    discoveredByDefault: false
  }
];

export const DOORS = [
  {
    id: 'door-bedroom',
    label: 'Habitación principal',
    from: 'hall',
    to: 'bedroom',
    x: -3,
    z: -2,
    width: 1.6,
    orientation: 'NS',
    hinge: 'left',
    closedRotationY: Math.PI / 2,
    openRotationY: Math.PI / 2 + Math.PI * 0.48,
    locked: false
  },
  {
    id: 'door-library',
    label: 'Biblioteca',
    from: 'hall',
    to: 'library',
    x: -3,
    z: 3.5,
    width: 1.6,
    orientation: 'NS',
    hinge: 'left',
    closedRotationY: Math.PI / 2,
    openRotationY: Math.PI / 2 + Math.PI * 0.48,
    locked: false
  },
  {
    id: 'door-gallery',
    label: 'Galería de recuerdos',
    from: 'hall',
    to: 'gallery',
    x: 3,
    z: 0,
    width: 1.6,
    orientation: 'NS',
    hinge: 'left',
    closedRotationY: Math.PI / 2,
    openRotationY: Math.PI / 2 - Math.PI * 0.48,
    locked: false
  },
  {
    id: 'door-garden',
    label: 'Salir al jardín',
    from: 'hall',
    to: 'garden',
    x: 0,
    z: -6,
    width: 1.8,
    orientation: 'EW',
    hinge: 'left',
    closedRotationY: 0,
    openRotationY: Math.PI * 0.48,
    locked: false
  },
  {
    id: 'door-secret',
    label: 'Sala de cumpleaños',
    lockedLabel: 'Sala de cumpleaños',
    from: 'hall',
    to: 'secret',
    x: 0,
    z: 6,
    width: 1.5,
    orientation: 'EW',
    hinge: 'left',
    closedRotationY: 0,
    openRotationY: -Math.PI * 0.48,
    locked: false
  }
];

const WALL_THICKNESS = 0.16;

function wallX(x, z1, z2, height = 3.4, color = 0xddd2b8) {
  return {
    x,
    z: (z1 + z2) / 2,
    w: WALL_THICKNESS,
    d: Math.abs(z2 - z1),
    height,
    color
  };
}

function wallZ(z, x1, x2, height = 3.4, color = 0xddd2b8) {
  return {
    x: (x1 + x2) / 2,
    z,
    w: Math.abs(x2 - x1),
    d: WALL_THICKNESS,
    height,
    color
  };
}

/**
 * Segmentos de muro con huecos exactos en las coordenadas de cada puerta.
 */
export const WALLS = [
  // Pasadizo Oeste (X = -3, Z: -6..6) con huecos en bedroom (-2.8..-1.2) y library (2.7..4.3)
  wallX(-3, -6, -2.8, 3.4, 0xddd2b8),
  wallX(-3, -1.2, 2.7, 3.4, 0xddd2b8),
  wallX(-3, 4.3, 6, 3.4, 0xddd2b8),

  // Pasadizo Este (X = 3, Z: -6..6) con hueco en gallery (-0.8..0.8)
  wallX(3, -6, -0.8, 3.4, 0xddd2b8),
  wallX(3, 0.8, 6, 3.4, 0xddd2b8),

  // Pasadizo Norte (Z = -6, X: -3..3) con hueco en garden (-0.9..0.9)
  wallZ(-6, -3, -0.9, 3.4, 0xddd2b8),
  wallZ(-6, 0.9, 3, 3.4, 0xddd2b8),

  // Pasadizo Sur (Z = 6, X: -3..3) con hueco en secret (-0.75..0.75)
  wallZ(6, -3, -0.75, 3.4, 0xddd2b8),
  wallZ(6, 0.75, 3, 3.4, 0xddd2b8),

  // Habitación principal (X: -11..-3, Z: -5..1)
  wallX(-11, -5, 1, 3.4, 0xdfd4bc),
  wallZ(-5, -11, -3, 3.4, 0xdfd4bc),
  wallZ(1, -11, -3, 3.4, 0xdfd4bc),

  // Biblioteca (X: -11..-3, Z: 1..7)
  wallX(-11, 1, 7, 3.4, 0xd5c8ae),
  wallZ(7, -11, -3, 3.4, 0xd5c8ae),

  // Galería (X: 3..12, Z: -5..5)
  wallX(12, -5, 5, 3.4, 0xe2d8c3),
  wallZ(-5, 3, 12, 3.4, 0xe2d8c3),
  wallZ(5, 3, 12, 3.4, 0xe2d8c3),

  // Sala secreta (X: -3..3, Z: 6..12)
  wallX(-3, 6, 12, 3.4, 0xe3d2ba),
  wallX(3, 6, 12, 3.4, 0xe3d2ba),
  wallZ(12, -3, 3, 3.4, 0xe3d2ba),

  // Jardín exterior (X: -7..7, Z: -18..-6) con murete bajo para ver el cielo
  wallX(-7, -18, -6, 1.05, 0x4a5744),
  wallX(7, -18, -6, 1.05, 0x4a5744),
  wallZ(-18, -7, 7, 1.05, 0x4a5744),
  wallZ(-6, -7, -3, 1.05, 0x4a5744),
  wallZ(-6, 3, 7, 1.05, 0x4a5744)
];

export const WORLD_BOUNDS = {
  minX: -11.2,
  maxX: 12.2,
  minZ: -18.2,
  maxZ: 12.2
};

export function isPointInRoom(x, z, room, margin = 0) {
  return (
    x >= room.x - room.w / 2 - margin &&
    x <= room.x + room.w / 2 + margin &&
    z >= room.z - room.d / 2 - margin &&
    z <= room.z + room.d / 2 + margin
  );
}

export function findRoomAt(x, z) {
  return ROOMS.find((room) => isPointInRoom(x, z, room)) || ROOMS[0];
}

export function getDoorPivotPosition(door) {
  if (door.orientation === 'NS') {
    return {
      x: door.x,
      z: door.hinge === 'left' ? door.z + door.width / 2 : door.z - door.width / 2
    };
  }
  return {
    x: door.hinge === 'left' ? door.x - door.width / 2 : door.x + door.width / 2,
    z: door.z
  };
}

export function getDoorColliderBounds(door) {
  const halfDepth = 0.22;
  if (door.orientation === 'NS') {
    return {
      minX: door.x - halfDepth,
      maxX: door.x + halfDepth,
      minZ: door.z - door.width / 2,
      maxZ: door.z + door.width / 2
    };
  }
  return {
    minX: door.x - door.width / 2,
    maxX: door.x + door.width / 2,
    minZ: door.z - halfDepth,
    maxZ: door.z + halfDepth
  };
}

export function getLayoutBoundingBox() {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const r of ROOMS) {
    minX = Math.min(minX, r.x - r.w / 2);
    maxX = Math.max(maxX, r.x + r.w / 2);
    minZ = Math.min(minZ, r.z - r.d / 2);
    maxZ = Math.max(maxZ, r.z + r.d / 2);
  }
  return { minX, maxX, minZ, maxZ, width: maxX - minX, depth: maxZ - minZ };
}
