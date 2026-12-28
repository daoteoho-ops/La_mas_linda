import * as THREE from 'three';

export class InteractionManager {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;
    this.items = [];
    this.occluders = [];
    this.hovered = null;
    this.ray = new THREE.Raycaster();
    this.ray.far = 3.5;
    this.center = new THREE.Vector2(0, 0);
  }

  /**
   * Registra la referencia viva del interactuable sin clonar sus propiedades mutables.
   */
  register(item) {
    if (item.enabled === undefined) item.enabled = true;
    const existingIdx = this.items.findIndex((v) => v.id === item.id);
    if (existingIdx >= 0) {
      this.items[existingIdx] = item;
    } else {
      this.items.push(item);
    }
    return item;
  }

  addOccluder(object3D) {
    if (object3D && !this.occluders.includes(object3D)) {
      this.occluders.push(object3D);
    }
  }

  setEnabled(id, enabled) {
    const item = this.items.find((v) => v.id === id);
    if (item) item.enabled = enabled;
  }

  _findItemForObject(object) {
    let curr = object;
    while (curr) {
      const match = this.items.find((i) => i.object3D === curr);
      if (match) return match;
      curr = curr.parent;
    }
    return null;
  }

  update() {
    this.hovered = null;
    if (!this.player.enabled) return;

    this.ray.setFromCamera(this.center, this.camera);
    const candidates = [];
    for (const item of this.items) {
      if (item.enabled && item.object3D) {
        candidates.push(item.object3D);
      }
    }
    for (const occ of this.occluders) {
      candidates.push(occ);
    }

    if (!candidates.length) return;

    const hits = this.ray.intersectObjects(candidates, true);
    if (!hits.length) return;

    const firstHit = hits[0];
    const item = this._findItemForObject(firstHit.object);
    if (!item) return; // Bloqueado por pared u otro objeto sólido

    const maxRange = item.range ?? 2.8;
    if (firstHit.distance <= maxRange) {
      this.hovered = item;
    }
  }

  interact() {
    if (this.hovered?.onInteract) {
      this.hovered.onInteract(this.hovered);
      return true;
    }
    return false;
  }
}
