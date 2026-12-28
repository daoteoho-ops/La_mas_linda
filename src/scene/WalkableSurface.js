/**
 * Superficies transitables elevadas (rampas de escalera y plataformas).
 * Mantiene Y = 0 en toda la casa y jardín cuando el jugador no está sobre una superficie elevada.
 */
export class WalkableSurface {
  constructor() {
    this.surfaces = [];
  }

  /**
   * Añade una rampa lineal a lo largo del eje Z (o plataforma plana si yStart === yEnd).
   */
  addRampZ({ minX, maxX, zStart, zEnd, yStart, yEnd, minEntryY = -0.5, maxEntryY = 10 }) {
    this.surfaces.push({
      type: 'rampZ',
      minX,
      maxX,
      zStart,
      zEnd,
      zMin: Math.min(zStart, zEnd),
      zMax: Math.max(zStart, zEnd),
      yStart,
      yEnd,
      minEntryY,
      maxEntryY
    });
  }

  addPlatform({ minX, maxX, minZ, maxZ, y, maxStepDiff = 0.75 }) {
    this.surfaces.push({
      type: 'platform',
      minX,
      maxX,
      minZ,
      maxZ,
      y,
      maxStepDiff
    });
  }

  getHeightAt(x, z, currentY = 0) {
    let bestY = 0;
    let foundElevated = false;

    for (const s of this.surfaces) {
      if (x < s.minX || x > s.maxX) continue;

      if (s.type === 'rampZ') {
        if (z < s.zMin || z > s.zMax) continue;
        if (currentY < s.minEntryY || currentY > s.maxEntryY) continue;
        const span = s.zEnd - s.zStart;
        const t = Math.max(0, Math.min(1, span === 0 ? 0 : (z - s.zStart) / span));
        const y = s.yStart + (s.yEnd - s.yStart) * t;
        if (Math.abs(y - currentY) <= 0.85) {
          bestY = Math.max(bestY, y);
          foundElevated = true;
        }
      } else if (s.type === 'platform') {
        if (z < s.minZ || z > s.maxZ) continue;
        if (Math.abs(s.y - currentY) <= s.maxStepDiff) {
          bestY = Math.max(bestY, s.y);
          foundElevated = true;
        }
      }
    }

    return foundElevated ? bestY : 0;
  }
}
