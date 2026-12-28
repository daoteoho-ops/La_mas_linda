import { WORLD_BOUNDS } from '../data/houseLayout.js';

export class CollisionManager {
  constructor(bounds = WORLD_BOUNDS) {
    this.boxes = [];
    this.bounds = bounds;
  }

  addBox(minX, maxX, minZ, maxZ, solid = true, minY = -1, maxY = 2.6) {
    const box = { minX, maxX, minZ, maxZ, solid, minY, maxY };
    this.boxes.push(box);
    return box;
  }

  intersectsBox(x, z, box, r = 0.28) {
    return (
      x > box.minX - r &&
      x < box.maxX + r &&
      z > box.minZ - r &&
      z < box.maxZ + r
    );
  }

  isBlocked(x, z, r = 0.28, y = 0) {
    if (this.bounds) {
      if (
        x - r < this.bounds.minX ||
        x + r > this.bounds.maxX ||
        z - r < this.bounds.minZ ||
        z + r > this.bounds.maxZ
      ) {
        return true;
      }
    }
    for (const b of this.boxes) {
      if (b.solid === false) continue;
      const boxMinY = b.minY ?? -1;
      const boxMaxY = b.maxY ?? 2.6;
      if (y + 0.2 > boxMaxY || y + 1.6 < boxMinY) continue;
      if (this.intersectsBox(x, z, b, r)) return true;
    }
    return false;
  }
}
