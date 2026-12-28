import * as THREE from 'three';

/**
 * Escalera discreta en el lateral Este del jardín para subir físicamente al techo
 * y acceder al punto de observación "Bajo el Cielo de Aracely".
 */
export class GardenStaircase {
  constructor(experience) {
    this.exp = experience;
    this.scene = experience.scene;
    this.collisions = experience.collisions;
    this.interactions = experience.interactions;
    this.walkable = experience.walkableSurface;
    this.roofY = 3.46;
    this.trigger = null;
  }

  build() {
    const stairX = 6.05;
    const stairW = 1.32;
    const zStart = -12.6;
    const zEnd = -6.0;
    const stepsCount = 18;

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x735236, roughness: 0.68 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6c665c, roughness: 0.88 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x4f3927, roughness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9ae78, roughness: 0.35, metalness: 0.65 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x4d6b47, roughness: 0.85 });

    const group = new THREE.Group();

    // Peldaños de piedra/madera con contrahuella y huella cómodas
    const stepD = (zEnd - zStart) / stepsCount;
    const stepH = this.roofY / stepsCount;

    for (let i = 0; i < stepsCount; i++) {
      const y = (i + 0.5) * stepH;
      const z = zStart + (i + 0.5) * stepD;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, stepH, stepD + 0.04),
        i % 2 === 0 ? woodMat : stoneMat
      );
      tread.position.set(stairX, y, z);
      tread.castShadow = true;
      tread.receiveShadow = true;
      group.add(tread);
    }

    // Zancas laterales y barandales discretos
    const length = Math.hypot(zEnd - zStart, this.roofY);
    const pitch = Math.atan2(this.roofY, zEnd - zStart);
    for (const side of [-stairW / 2 - 0.04, stairW / 2 + 0.04]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, length), railMat);
      rail.position.set(stairX + side, this.roofY / 2 + 0.82, (zStart + zEnd) / 2);
      rail.rotation.x = -pitch;
      group.add(rail);

      for (let p = 0; p <= 4; p++) {
        const t = p / 4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), railMat);
        post.position.set(stairX + side, t * this.roofY + 0.42, zStart + t * (zEnd - zStart));
        group.add(post);
      }
    }

    // Celosía discreta y vegetación en la base para integrarla como acceso secreto
    const archGroup = new THREE.Group();
    archGroup.position.set(stairX, 0, zStart - 0.1);
    for (const sx of [-0.72, 0.72]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.15, 0.1), railMat);
      pillar.position.set(sx, 1.075, 0);
      archGroup.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 0.12), railMat);
    lintel.position.set(0, 2.18, 0);
    archGroup.add(lintel);

    for (let i = 0; i < 6; i++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.06, 0), foliageMat);
      bush.position.set(i < 3 ? -0.82 : 0.82, 0.24 + (i % 3) * 0.35, -0.05);
      archGroup.add(bush);
    }

    // Pequeño farol cálido en la entrada de la escalera
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe2a8 })
    );
    lantern.position.set(-0.72, 1.85, 0.08);
    const lanternLight = new THREE.PointLight(0xffd796, 0.65, 5.5, 1.7);
    lanternLight.position.set(stairX - 0.5, 1.85, zStart);
    archGroup.add(lantern);
    group.add(archGroup, lanternLight);

    // Plataforma / desembarco superior en el techo (X: 3.4..6.6, Z: -6.0..-2.0, Y: 3.46)
    const platW = 3.2;
    const platD = 4.0;
    const platX = 5.0;
    const platZ = -4.0;

    const platform = new THREE.Mesh(new THREE.BoxGeometry(platW, 0.12, platD), woodMat);
    platform.position.set(platX, this.roofY - 0.06, platZ);
    platform.receiveShadow = true;
    platform.castShadow = true;
    group.add(platform);

    // Barandales del desembarco superior (dejando libre el hueco de llegada de la escalera en Z = -6.0, X: 5.2..6.5)
    const addRoofRail = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2 - x1) || 0.06, 0.06, Math.abs(z2 - z1) || 0.06), railMat);
      bar.position.set(cx, this.roofY + 0.85, cz);
      group.add(bar);
      for (let k = 0; k <= 2; k++) {
        const t = k / 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), railMat);
        post.position.set(x1 + (x2 - x1) * t, this.roofY + 0.425, z1 + (z2 - z1) * t);
        group.add(post);
      }
      // Colisionador solo a altura del techo
      this.collisions.addBox(
        Math.min(x1, x2) - 0.08,
        Math.max(x1, x2) + 0.08,
        Math.min(z1, z2) - 0.08,
        Math.max(z1, z2) + 0.08,
        true,
        this.roofY - 0.2,
        this.roofY + 2.5
      );
      return len;
    };

    addRoofRail(3.45, -5.95, 3.45, -2.05); // Oeste
    addRoofRail(6.55, -5.95, 6.55, -2.05); // Este
    addRoofRail(3.45, -2.05, 6.55, -2.05); // Sur
    addRoofRail(3.45, -5.95, 5.15, -5.95); // Norte parcial junto a la llegada

    // Punto de observación en el techo (atril / placa luminosa discreta)
    const obsPost = new THREE.Group();
    obsPost.position.set(4.5, this.roofY, -3.4);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 12), railMat);
    pedestal.position.y = 0.46;
    const starEmblem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe6cb8c,
        emissive: 0x6b5324,
        emissiveIntensity: 0.45,
        metalness: 0.7,
        roughness: 0.25
      })
    );
    starEmblem.position.y = 1.04;
    obsPost.add(pedestal, starEmblem);
    group.add(obsPost);

    const roofGlow = new THREE.PointLight(0xffdfb0, 0.75, 6, 1.6);
    roofGlow.position.set(4.5, this.roofY + 1.4, -3.4);
    group.add(roofGlow);

    this.scene.add(group);

    // Registrar superficie transitable continua: rampa de escalera + plataforma superior
    this.walkable.addRampZ({
      minX: stairX - stairW / 2 - 0.12,
      maxX: stairX + stairW / 2 + 0.12,
      zStart,
      zEnd,
      yStart: 0,
      yEnd: this.roofY
    });
    this.walkable.addPlatform({
      minX: 3.45,
      maxX: 6.75,
      minZ: -6.05,
      maxZ: -2.05,
      y: this.roofY
    });

    // Colisionadores laterales de los barandales de la escalera (fuera del ancho transitable)
    this.collisions.addBox(stairX - stairW / 2 - 0.16, stairX - stairW / 2 - 0.02, zStart, zEnd, true, 0, this.roofY + 1.5);
    this.collisions.addBox(stairX + stairW / 2 + 0.02, stairX + stairW / 2 + 0.16, zStart, zEnd, true, 0, this.roofY + 1.5);

    this.trigger = this.interactions.register({
      id: 'rooftop-sky',
      label: 'Contemplar el cielo (Bajo el cielo de Aracely)',
      object3D: obsPost,
      range: 2.8,
      roomId: 'garden',
      enabled: false,
      onInteract: () => this.exp.memoryViewer.open('experiencias/jardin/techo-bajo-el-cielo-dayanna.html', 'rooftop')
    });
  }

  update(playerY) {
    if (this.trigger) {
      this.trigger.enabled = playerY >= 2.75;
    }
  }
}
