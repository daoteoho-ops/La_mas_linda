import * as THREE from 'three';
import { ROOMS, WALLS } from '../data/houseLayout.js';

export class WorldBuilder {
  constructor(scene, collisions, interactions) {
    this.scene = scene;
    this.collisions = collisions;
    this.interactions = interactions;
  }

  mat(color, roughness = 0.78, metalness = 0.04) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  build() {
    this._buildLights();
    this._buildRooms();
    this._buildWalls();
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xffe7c2, 0x4b4a42, 1.55);
    this.scene.add(hemi);
    this.hemiLight = hemi;

    const key = new THREE.DirectionalLight(0xffd69a, 1.9);
    key.position.set(-4, 9, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 35;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    this.scene.add(key);
    this.keyLight = key;

    // Puntos de luz cálidos en habitaciones interiores
    const warmCoords = [
      [0, 2.8, 0, 1.1],
      [-7, 2.8, -2, 1.0],
      [-7, 2.8, 4, 1.0],
      [7.5, 2.8, 0, 1.15],
      [0, 2.8, 9, 1.1]
    ];
    for (const [x, y, z, intensity] of warmCoords) {
      const p = new THREE.PointLight(0xffd9a0, intensity, 13, 1.5);
      p.position.set(x, y, z);
      this.scene.add(p);
    }
  }

  _buildRooms() {
    for (const room of ROOMS) {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(room.w, room.d),
        this.mat(room.floorColor, 0.86)
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(room.x, 0, room.z);
      floor.receiveShadow = true;
      this.scene.add(floor);

      if (room.indoor) {
        const ceiling = new THREE.Mesh(
          new THREE.PlaneGeometry(room.w, room.d),
          this.mat(0xede4d3, 0.92)
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(room.x, room.height, room.z);
        this.scene.add(ceiling);

        // Cubierta exterior nocturna sólida para que al subir al techo no se vean los cuartos de abajo
        const roofSlab = new THREE.Mesh(
          new THREE.BoxGeometry(room.w + 0.16, 0.08, room.d + 0.16),
          this.mat(0x111216, 0.94, 0.05)
        );
        roofSlab.position.set(room.x, room.height + 0.05, room.z);
        roofSlab.receiveShadow = true;
        this.scene.add(roofSlab);
      }
    }
  }

  _buildWalls() {
    for (const w of WALLS) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w.w, w.height, w.d),
        this.mat(w.color, 0.84)
      );
      mesh.position.set(w.x, w.height / 2, w.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      this.collisions.addBox(
        w.x - w.w / 2,
        w.x + w.w / 2,
        w.z - w.d / 2,
        w.z + w.d / 2,
        true,
        0,
        w.height
      );
      this.interactions?.addOccluder(mesh);
    }
  }
}
