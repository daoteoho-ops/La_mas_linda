import * as THREE from 'three';

export class PondBuilder {
  constructor(scene, collisions) {
    this.scene = scene;
    this.collisions = collisions;
    this.waterMesh = null;
    this.rippleRing = null;
    this.moonGlint = null;
    this.boat = null;
    this.boatBaseY = 0.045;
  }

  build(x = -3.2, z = -14.5) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Lecho oscuro ovalado para dar sensación de profundidad
    const bed = new THREE.Mesh(
      new THREE.CircleGeometry(2.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x0b1620, roughness: 0.95 })
    );
    bed.rotation.x = -Math.PI / 2;
    bed.scale.set(1.22, 0.92, 1);
    bed.position.y = 0.008;
    group.add(bed);

    // Agua azul profundo con brillo lunar sutil
    this.waterMesh = new THREE.Mesh(
      new THREE.CircleGeometry(2.22, 32),
      new THREE.MeshStandardMaterial({
        color: 0x133347,
        emissive: 0x0b1f2e,
        emissiveIntensity: 0.32,
        roughness: 0.1,
        metalness: 0.45,
        transparent: true,
        opacity: 0.9
      })
    );
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.scale.set(1.2, 0.9, 1);
    this.waterMesh.position.y = 0.022;
    this.waterMesh.receiveShadow = true;
    group.add(this.waterMesh);

    // Transición suave de musgo/ribera entre el césped y la orilla de piedras
    const shoreMoss = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.75, 32),
      new THREE.MeshStandardMaterial({ color: 0x3b4d38, roughness: 0.94 })
    );
    shoreMoss.rotation.x = -Math.PI / 2;
    shoreMoss.scale.set(1.2, 0.9, 1);
    shoreMoss.position.y = 0.006;
    shoreMoss.receiveShadow = true;
    group.add(shoreMoss);

    // Sombra suave de contacto bajo el barquito
    const boatShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      new THREE.MeshBasicMaterial({
        color: 0x040b12,
        transparent: true,
        opacity: 0.42,
        depthWrite: false
      })
    );
    boatShadow.rotation.x = -Math.PI / 2;
    boatShadow.scale.set(1.35, 0.8, 1);
    boatShadow.position.set(0, 0.024, 0);
    group.add(boatShadow);

    // Reflejo estilizado de luna sobre el agua
    this.moonGlint = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 20),
      new THREE.MeshBasicMaterial({
        color: 0xcbe0ff,
        transparent: true,
        opacity: 0.16,
        depthWrite: false
      })
    );
    this.moonGlint.rotation.x = -Math.PI / 2;
    this.moonGlint.scale.set(0.65, 1.85, 1);
    this.moonGlint.position.set(0.55, 0.026, -0.45);
    group.add(this.moonGlint);

    // Onda sutil alrededor del barquito
    this.rippleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.48, 0.56, 28),
      new THREE.MeshBasicMaterial({
        color: 0xaad4f5,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.rippleRing.rotation.x = -Math.PI / 2;
    this.rippleRing.position.set(0, 0.028, 0);
    group.add(this.rippleRing);

    // Orilla orgánica de piedras irregulares
    const stoneColors = [0x6e6a61, 0x5c5850, 0x7a756b];
    const stoneCount = 26;
    for (let i = 0; i < stoneCount; i++) {
      const ang = (i / stoneCount) * Math.PI * 2;
      const rx = 2.66 + Math.sin(i * 2.3) * 0.16;
      const rz = 2.02 + Math.cos(i * 1.9) * 0.14;
      const sx = Math.cos(ang) * rx;
      const sz = Math.sin(ang) * rz;
      const radius = 0.18 + (i % 4) * 0.045;

      const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(radius, 0),
        new THREE.MeshStandardMaterial({ color: stoneColors[i % stoneColors.length], roughness: 0.88 })
      );
      stone.scale.set(1.25, 0.52, 0.95);
      stone.position.set(sx, 0.055, sz);
      stone.rotation.set(i * 0.4, ang, i * 0.2);
      stone.castShadow = true;
      stone.receiveShadow = true;
      group.add(stone);
    }

    // Grupos pequeños de juncos y flores de orilla
    this._addShorePlants(group, 2.3, 1.35, 0.3);
    this._addShorePlants(group, -2.25, 1.25, -0.4);
    this._addShorePlants(group, -1.8, -1.65, 1.2);

    this.scene.add(group);
    // Colisionador suave alrededor del centro del estanque para evitar caminar dentro del agua profunda
    this.collisions.addBox(x - 2.35, x + 2.35, z - 1.75, z + 1.75, true);
    return group;
  }

  _addShorePlants(group, x, z, rotY) {
    const cluster = new THREE.Group();
    cluster.position.set(x, 0, z);
    cluster.rotation.y = rotY;

    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4b6b46, roughness: 0.85 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xe6c8a8, roughness: 0.7 });

    for (let i = 0; i < 5; i++) {
      const h = 0.38 + (i % 3) * 0.14;
      const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, h, 6), reedMat);
      reed.position.set((i - 2) * 0.08, h / 2, (i % 2) * 0.07);
      reed.rotation.z = (i - 2) * 0.08;
      cluster.add(reed);
    }

    const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), flowerMat);
    blossom.position.set(0.14, 0.18, 0.1);
    cluster.add(blossom);
    group.add(cluster);
  }

  attachBoat(boatObject) {
    this.boat = boatObject;
    if (this.boat) {
      this.boatBaseY = this.boat.position.y;
    }
  }

  update(elapsed, reducedMotion = false) {
    if (reducedMotion) return;
    if (this.boat) {
      this.boat.position.y = this.boatBaseY + Math.sin(elapsed * 1.15) * 0.022;
      this.boat.rotation.z = Math.sin(elapsed * 0.85) * 0.025;
      this.boat.rotation.x = Math.cos(elapsed * 0.75) * 0.018;
    }
    if (this.rippleRing) {
      const s = 1 + (Math.sin(elapsed * 1.2) * 0.5 + 0.5) * 0.35;
      this.rippleRing.scale.setScalar(s);
      this.rippleRing.material.opacity = 0.24 - (s - 1) * 0.45;
    }
    if (this.moonGlint) {
      this.moonGlint.material.opacity = 0.14 + Math.sin(elapsed * 1.4) * 0.03;
    }
  }
}
