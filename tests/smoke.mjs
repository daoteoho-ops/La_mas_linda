import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { readFileSync } from 'node:fs';
import { ROOMS, DOORS, SPAWN, isPointInRoom, getDoorColliderBounds } from '../src/data/houseLayout.js';
import { experienceRegistry } from '../src/data/experienceRegistry.js';
import { CollisionManager } from '../src/core/CollisionManager.js';
import { DoorManager } from '../src/core/DoorManager.js';
import { WalkableSurface } from '../src/scene/WalkableSurface.js';

// 1. Validar spawn dentro del pasadizo y todas las puertas desbloqueadas desde el inicio
const hall = ROOMS.find((r) => r.id === SPAWN.roomId);
assert.ok(hall, 'Debe existir la habitación inicial hall');
assert.ok(isPointInRoom(SPAWN.x, SPAWN.z, hall), 'El spawn debe estar dentro del pasadizo');
for (const door of DOORS) {
  assert.equal(door.locked, false, `La puerta ${door.id} debe iniciar desbloqueada`);
}

// 2. Validar conectividad del grafo desde el pasadizo
const adj = new Map(ROOMS.map((r) => [r.id, []]));
for (const door of DOORS) {
  assert.ok(adj.has(door.from) && adj.has(door.to), `Puerta ${door.id} tiene habitaciones inválidas`);
  adj.get(door.from).push(door.to);
  adj.get(door.to).push(door.from);

  // Verificar que la puerta esté en la frontera de origen y destino
  const fromRoom = ROOMS.find((r) => r.id === door.from);
  const toRoom = ROOMS.find((r) => r.id === door.to);
  assert.ok(isPointInRoom(door.x, door.z, fromRoom, 0.25), `Puerta ${door.id} fuera de ${door.from}`);
  assert.ok(isPointInRoom(door.x, door.z, toRoom, 0.25), `Puerta ${door.id} fuera de ${door.to}`);
}

const visited = new Set([SPAWN.roomId]);
const queue = [SPAWN.roomId];
while (queue.length) {
  const curr = queue.shift();
  for (const next of adj.get(curr)) {
    if (!visited.has(next)) {
      visited.add(next);
      queue.push(next);
    }
  }
}
for (const room of ROOMS) {
  assert.ok(visited.has(room.id), `Habitación ${room.id} no está conectada físicamente al pasadizo`);
}

// 3. Verificar que no haya llamadas placeModelAt con height < 0 en todo src/
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function collectJsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...collectJsFiles(full));
    else if (full.endsWith('.js')) out.push(full);
  }
  return out;
}

const srcFiles = collectJsFiles(new URL('../src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const placeCalls = [];
for (const file of srcFiles) {
  const content = readFileSync(file, 'utf8');
  for (const m of content.matchAll(/placeModelAt\(\s*'([^']+)'\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^,)]+)/g)) {
    placeCalls.push(m);
  }
}
assert.ok(placeCalls.length >= 10, 'Se esperaban llamadas a placeModelAt');
for (const m of placeCalls) {
  const height = Number(m[5]);
  assert.ok(!Number.isNaN(height) && height >= 0, `Modelo ${m[1]} tiene altura negativa o inválida: ${m[5]}`);
}

// 4. Pruebas de DoorManager en orientaciones 0, 90, 180 y -90 grados
const collisions = new CollisionManager();
const dm = new DoorManager(collisions);
const angles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
angles.forEach((angle, idx) => {
  const door = dm.create({
    id: `test-door-${idx}`,
    label: `Puerta ${idx}`,
    from: 'hall',
    to: 'bedroom',
    x: idx * 3,
    z: 0,
    orientation: idx % 2 === 0 ? 'EW' : 'NS',
    closedRotationY: angle,
    openRotationY: angle + Math.PI * 0.45,
    locked: false
  });
  assert.equal(door.pivot.rotation.y, angle, 'La puerta debe iniciar en closedRotationY');
  assert.equal(door.collider.solid, true, 'Puerta cerrada debe bloquear');
  const opened = dm.toggle(door);
  assert.equal(opened, true);
  assert.equal(door.open, true);
  assert.equal(door.collider.solid, false, 'Puerta abierta debe permitir pasar');
  const closed = dm.toggle(door);
  assert.equal(closed, true);
  assert.equal(door.open, false);
  assert.equal(door.collider.solid, true, 'Puerta cerrada nuevamente debe bloquear');
});

// Verificar puerta bloqueada y desbloqueo con etiqueta reactiva
const lockedDoor = dm.create({
  id: 'test-locked',
  label: 'Sala secreta',
  lockedLabel: 'Puerta discreta',
  from: 'hall',
  to: 'secret',
  x: 0,
  z: 6,
  locked: true
});
assert.equal(lockedDoor.label, 'Puerta discreta');
assert.equal(dm.toggle(lockedDoor), false);
dm.setLocked('test-locked', false);
assert.equal(lockedDoor.label, 'Sala secreta');
assert.equal(dm.toggle(lockedDoor), true);

// 5. Verificar WalkableSurface para escalera y plataforma completa de la terraza
const ws = new WalkableSurface();
ws.addRampZ({ minX: 5.2, maxX: 6.8, zStart: -12.6, zEnd: -6.0, yStart: 0, yEnd: 3.46 });
ws.addPlatform({ minX: 3.45, maxX: 11.55, minZ: -6.05, maxZ: 4.55, y: 3.46 });
assert.equal(ws.getHeightAt(0, -10, 0), 0, 'Jardín plano debe mantener Y=0');
const midY = ws.getHeightAt(6.05, -9.3, 1.7);
assert.ok(midY > 1.5 && midY < 2.0, `Altura intermedia de escalera inesperada: ${midY}`);
assert.equal(ws.getHeightAt(9.4, -1.2, 3.46), 3.46, 'Terraza superior debe mantener Y=3.46');

// Verificar ortografía oficial en HTML nuevos del jardín
const armilarHtml = readFileSync(new URL('../public/experiencias/jardin/esfera-armilar-dayanna.html', import.meta.url), 'utf8');
assert.ok(armilarHtml.includes('Dayanna Aracely Ortiz Taday'), 'Falta nombre oficial en esfera-armilar-dayanna.html');
assert.ok(!/Dayana Araceli|Diana Araceli/i.test(armilarHtml), 'Variante incorrecta de nombre en esfera-armilar-dayanna.html');
const techoHtml = readFileSync(new URL('../public/experiencias/jardin/techo-bajo-el-cielo-dayanna-v4.html', import.meta.url), 'utf8');
assert.ok(!/Diana Araceli/i.test(techoHtml), 'Variante incorrecta de nombre en techo-bajo-el-cielo-dayanna-v4.html');

// 6. Verificar que getDoorColliderBounds cubre la puerta
const sampleBounds = getDoorColliderBounds(DOORS[0]);
assert.ok(sampleBounds.maxX > sampleBounds.minX && sampleBounds.maxZ > sampleBounds.minZ);

// 6. Verificar servidor preview y todas las rutas de HTML, imágenes, audios y modelos
const server = spawn(process.execPath, ['./node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173'], {
  stdio: 'ignore'
});

try {
  let ready = false;
  for (let i = 0; i < 30; i++) {
    await delay(250);
    try {
      const response = await fetch('http://127.0.0.1:4173/La_mas_linda/');
      ready = response.ok;
      if (ready) break;
    } catch {}
  }
  if (!ready) throw new Error('Vite preview did not respond');

  const routes = [
    '/La_mas_linda/',
    '/La_mas_linda/manifest.webmanifest',
    '/La_mas_linda/sw.js',
    '/La_mas_linda/icons/dayanna-monogram.svg',
    '/La_mas_linda/icons/icon-192.png',
    '/La_mas_linda/icons/icon-512.png',
    '/La_mas_linda/icons/icon-512-maskable.png',
    '/La_mas_linda/icons/apple-touch-icon.png',
    '/La_mas_linda/la-mas-linda-original.html',
    '/La_mas_linda/css/style.css',
    '/La_mas_linda/js/main.js',
    '/La_mas_linda/img/capa-1-cielo.png',
    '/La_mas_linda/img/capa-2-ramas.png',
    '/La_mas_linda/img/capa-3-hojas-iluminadas.png',
    '/La_mas_linda/img/capa-4-hojas.png',
    '/La_mas_linda/img/capa-5-follaje-oscuro.png',
    '/La_mas_linda/img/capa-6-flor.png',
    '/La_mas_linda/img/Capa-7-fotografia.png',
    '/La_mas_linda/img/Capa-8-ojo.png',
    '/La_mas_linda/Sonidos/Sound-fondo.mpeg',
    '/La_mas_linda/Sonidos/Audio-1.aac',
    '/La_mas_linda/Sonidos/Audio-2.aac',
    '/La_mas_linda/Sonidos/Audio-3.aac',
    '/La_mas_linda/experiencias/jardin/esfera-armilar-dayanna.html',
    '/La_mas_linda/experiencias/jardin/galaxia-telescopio-dayanna.html',
    '/La_mas_linda/experiencias/jardin/techo-bajo-el-cielo-dayanna-v4.html',
    ...experienceRegistry.map((item) => `/La_mas_linda/${item.file}`),
    ...[...new Set(placeCalls.map((m) => `/La_mas_linda/models/${m[1]}.glb`))]
  ];

  for (const route of routes) {
    const response = await fetch(`http://127.0.0.1:4173${encodeURI(route)}`);
    if (!response.ok) throw new Error(`${route} returned ${response.status}`);
  }
  console.log(`Smoke & integration checks OK (${routes.length} routes verified)`);
} finally {
  server.kill();
}
