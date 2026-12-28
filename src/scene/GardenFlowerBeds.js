import * as THREE from 'three';

function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createSoilTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b281a';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(551);
  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 3.5;
    ctx.fillStyle = i % 3 === 0 ? '#2b1b10' : i % 3 === 1 ? '#4d3523' : '#5e422c';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunflowerCenterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const cx = 128;
  const cy = 128;

  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 128);
  grad.addColorStop(0.0, '#231308');
  grad.addColorStop(0.55, '#3b210e');
  grad.addColorStop(0.88, '#5c3410');
  grad.addColorStop(1.0, '#8a5216');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const goldenAngle = 2.399963229728653;
  const numSeeds = 260;
  for (let i = 0; i < numSeeds; i++) {
    const r = Math.sqrt(i / numSeeds) * 114;
    const theta = i * goldenAngle;
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r;

    ctx.fillStyle = i % 3 === 0 ? '#1e0f05' : i % 3 === 1 ? '#4d2b12' : '#6e4018';
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + (r / 114) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTulipBicolorTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0.0, '#c8102e');
  g.addColorStop(0.62, '#e61938');
  g.addColorStop(0.84, '#ff6b81');
  g.addColorStop(1.0, '#fff5f7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  ctx.fillStyle = 'rgba(255, 250, 250, 0.88)';
  ctx.fillRect(0, 0, 7, 128);
  ctx.fillRect(57, 0, 7, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Jardines florales laterales basados en jard_n_3d_de_girasoles_y_tulipanes_rojos.html:
 * - Izquierda (X negativo): macizo de tulipanes rojos
 * - Derecha (X positivo): macizo de girasoles
 * Sin césped puntiagudo en el terreno.
 */
export class GardenFlowerBeds {
  constructor(scene, collisions) {
    this.scene = scene;
    this.collisions = collisions;
    this.swayItems = [];
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 900;
  }

  build() {
    this._buildSoftGroundPatches();
    this._buildRedTulipBed(-4.1, -8.55, 4.1, 2.75);
    this._buildSunflowerBed(3.05, -8.55, 3.4, 2.55);
  }

  _buildSoftGroundPatches() {
    // Variación plana y suave sobre el suelo verde (sin conos ni picos)
    const rand = seeded(7712);
    const patchColors = [0x455840, 0x54684b, 0x3e4f39];
    for (let i = 0; i < 14; i++) {
      const px = (rand() - 0.5) * 12.0;
      const pz = -6.8 - rand() * 10.2;
      if (Math.abs(px) < 1.15 && pz > -15.5) continue;
      const patch = new THREE.Mesh(
        new THREE.CircleGeometry(0.75 + rand() * 1.0, 18),
        new THREE.MeshStandardMaterial({
          color: patchColors[i % patchColors.length],
          roughness: 0.96
        })
      );
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(px, 0.004 + (i % 3) * 0.001, pz);
      patch.receiveShadow = true;
      this.scene.add(patch);
    }
  }

  _createPlanterBase(width, depth) {
    const base = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4f3118, roughness: 0.9 });
    const soilMat = new THREE.MeshStandardMaterial({ map: createSoilTexture(), roughness: 0.98 });

    const wallH = 0.28;
    const wallT = 0.14;

    const front = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, wallT), woodMat);
    front.position.set(0, wallH / 2, depth / 2 - wallT / 2);
    const back = front.clone();
    back.position.z = -depth / 2 + wallT / 2;

    const left = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, depth - wallT * 2), woodMat);
    left.position.set(-width / 2 + wallT / 2, wallH / 2, 0);
    const right = left.clone();
    right.position.x = width / 2 - wallT / 2;

    [front, back, left, right].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      base.add(m);
    });

    const postGeo = new THREE.BoxGeometry(0.18, wallH + 0.05, 0.18);
    [
      [-width / 2 + 0.08, -depth / 2 + 0.08],
      [width / 2 - 0.08, -depth / 2 + 0.08],
      [-width / 2 + 0.08, depth / 2 - 0.08],
      [width / 2 - 0.08, depth / 2 - 0.08]
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(px, (wallH + 0.05) / 2, pz);
      post.castShadow = true;
      base.add(post);
    });

    const soil = new THREE.Mesh(new THREE.BoxGeometry(width - wallT * 1.6, 0.2, depth - wallT * 1.6), soilMat);
    soil.position.y = 0.1;
    soil.receiveShadow = true;
    base.add(soil);

    return base;
  }

  _addSoilDetails(group, width, depth, petalColor, seedOffset) {
    const rand = seeded(seedOffset);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a8a85, roughness: 0.92 });
    const rockGeo = new THREE.DodecahedronGeometry(0.06, 1);
    for (let r = 0; r < 14; r++) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set((rand() - 0.5) * (width - 0.5), 0.21, (rand() - 0.5) * (depth - 0.5));
      rock.scale.set(0.8 + rand() * 0.8, 0.42 + rand() * 0.25, 0.7 + rand() * 0.7);
      rock.rotation.set(rand(), rand(), rand());
      group.add(rock);
    }

    const petalMat = new THREE.MeshStandardMaterial({ color: petalColor, roughness: 0.6, side: THREE.DoubleSide });
    const fallenGeo = new THREE.CircleGeometry(0.036, 5);
    for (let p = 0; p < 14; p++) {
      const petal = new THREE.Mesh(fallenGeo, petalMat);
      petal.rotation.x = -Math.PI / 2;
      petal.rotation.z = rand() * Math.PI;
      petal.scale.set(1.4, 0.7, 1);
      petal.position.set((rand() - 0.5) * (width - 0.55), 0.212, (rand() - 0.5) * (depth - 0.55));
      group.add(petal);
    }
  }

  _buildSunflowerBed(x, z, width, depth) {
    const count = this.isMobile ? 12 : 16;
    const rand = seeded(3301);
    const group = new THREE.Group();
    group.name = 'SunflowerBed';
    group.position.set(x, 0, z);

    group.add(this._createPlanterBase(width, depth));
    this._addSoilDetails(group, width, depth, 0xffd000, 3302);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3d7a32, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f963d, roughness: 0.75, side: THREE.DoubleSide });
    const centerMat = new THREE.MeshStandardMaterial({ map: createSunflowerCenterTexture(), roughness: 0.92 });
    const innerRingMat = new THREE.MeshStandardMaterial({ color: 0x5c3410, roughness: 0.92 });
    const petalMats = [
      new THREE.MeshStandardMaterial({ color: 0xffd000, roughness: 0.48, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.5, side: THREE.DoubleSide })
    ];

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.068, 0.12, 0, 0.32);
    petalShape.quadraticCurveTo(-0.068, 0.12, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 5);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.2, 0.11, 0.03, 0.38);
    leafShape.quadraticCurveTo(0, 0.42, -0.03, 0.38);
    leafShape.quadraticCurveTo(-0.2, 0.11, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 5);

    // Flores acompañantes bajas en la base (moradas, rosa y blanco)
    const companionMats = [
      new THREE.MeshStandardMaterial({ color: 0x7c4dff, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x9b5de5, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xf15bb5, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 })
    ];
    const clusterGeo = new THREE.DodecahedronGeometry(0.075, 0);
    for (let c = 0; c < 18; c++) {
      const cl = new THREE.Group();
      const cx = (rand() - 0.5) * (width - 0.6);
      const cz = (rand() - 0.5) * (depth - 0.6) + 0.15;
      const cMat = companionMats[c % companionMats.length];
      for (let b = 0; b < 3; b++) {
        const dot = new THREE.Mesh(clusterGeo, cMat);
        dot.position.set((rand() - 0.5) * 0.18, 0.24 + rand() * 0.18, (rand() - 0.5) * 0.18);
        dot.scale.setScalar(0.7 + rand() * 0.45);
        cl.add(dot);
      }
      cl.position.set(cx, 0, cz);
      group.add(cl);
    }

    for (let i = 0; i < count; i++) {
      const flower = new THREE.Group();
      const height = 0.62 + rand() * 0.34;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, height, 7), stemMat);
      stem.position.y = height / 2;
      stem.castShadow = true;
      flower.add(stem);

      for (let l = 0; l < 3; l++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.y = height * (0.28 + l * 0.22);
        leaf.rotation.set(Math.PI * 0.34, l * (Math.PI * 0.68) + rand() * 0.5, 0);
        leaf.scale.setScalar(0.7 + rand() * 0.22);
        flower.add(leaf);
      }

      const head = new THREE.Group();
      head.position.y = height;
      head.rotation.x = THREE.MathUtils.degToRad(56 + (rand() - 0.5) * 14);
      head.rotation.z = (rand() - 0.5) * 0.22;
      head.scale.setScalar(0.78);

      const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.11, 10), stemMat);
      calyx.rotation.x = Math.PI;
      calyx.position.y = -0.06;
      head.add(calyx);

      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.065, 16), centerMat);
      disk.castShadow = true;
      head.add(disk);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 16), innerRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      head.add(ring);

      const petalsCount = 14;
      for (let layer = 0; layer < 2; layer++) {
        for (let p = 0; p < petalsCount; p++) {
          const angle = (p / petalsCount) * Math.PI * 2 + layer * (Math.PI / petalsCount);
          const pivot = new THREE.Group();
          pivot.rotation.y = angle;
          const petal = new THREE.Mesh(petalGeo, petalMats[layer]);
          petal.rotation.x = Math.PI / 2 + (layer === 0 ? -0.14 : 0.04);
          petal.position.set(0, 0.015 - layer * 0.012, 0.13);
          petal.scale.setScalar(layer === 0 ? 0.9 : 1.04);
          pivot.add(petal);
          head.add(pivot);
        }
      }

      flower.add(head);
      flower.position.set((rand() - 0.5) * (width - 0.7), 0.18, (rand() - 0.5) * (depth - 0.7));
      // Girados hacia el jardín/cielo (-Z) y el sendero (-X)
      flower.rotation.y = Math.PI + 0.35 + (rand() - 0.5) * 0.55;

      group.add(flower);
      this.swayItems.push({
        obj: flower,
        baseRotZ: flower.rotation.z,
        phase: rand() * Math.PI * 2,
        amp: 0.03 + rand() * 0.02,
        speed: 1.2 + rand() * 0.45
      });
    }

    this.scene.add(group);
    this.collisions.addBox(x - width / 2 - 0.06, x + width / 2 + 0.06, z - depth / 2 - 0.06, z + depth / 2 + 0.06, true, 0, 1.5);
  }

  _buildRedTulipBed(x, z, width, depth) {
    const count = this.isMobile ? 28 : 48;
    const rand = seeded(4401);
    const group = new THREE.Group();
    group.name = 'RedTulipBed';
    group.position.set(x, 0, z);

    group.add(this._createPlanterBase(width, depth));
    this._addSoilDetails(group, width, depth, 0xef233c, 4402);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7d39, roughness: 0.78 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4ca348, roughness: 0.7, side: THREE.DoubleSide });
    const bicolorTex = createTulipBicolorTexture();
    const redPalette = [
      new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.42, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0xef233c, roughness: 0.42, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0xb5175d, roughness: 0.42, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ map: bicolorTex, roughness: 0.4, side: THREE.DoubleSide })
    ];
    const budMat = new THREE.MeshStandardMaterial({ color: 0x7cb342, roughness: 0.65 });

    const tulipPetalShape = new THREE.Shape();
    tulipPetalShape.moveTo(0, 0);
    tulipPetalShape.quadraticCurveTo(0.12, 0.08, 0.1, 0.24);
    tulipPetalShape.quadraticCurveTo(0.04, 0.32, 0, 0.3);
    tulipPetalShape.quadraticCurveTo(-0.04, 0.32, -0.1, 0.24);
    tulipPetalShape.quadraticCurveTo(-0.12, 0.08, 0, 0);
    const tulipPetalGeo = new THREE.ShapeGeometry(tulipPetalShape, 7);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.09, 0.24, 0, 0.52);
    leafShape.quadraticCurveTo(-0.09, 0.24, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 5);

    for (let i = 0; i < count; i++) {
      const flower = new THREE.Group();
      const height = 0.38 + rand() * 0.24;
      const pMat = redPalette[i % redPalette.length];

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, height, 6), stemMat);
      stem.position.y = height / 2;
      stem.castShadow = true;
      flower.add(stem);

      for (let l = 0; l < 2; l++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.y = 0.02;
        leaf.rotation.y = l * Math.PI + (rand() - 0.5) * 0.5;
        leaf.rotation.x = 0.28 + rand() * 0.14;
        leaf.scale.setScalar(0.68 + rand() * 0.18);
        flower.add(leaf);
      }

      if (i % 9 === 0) {
        const bud = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 7), budMat);
        bud.position.y = height + 0.04;
        flower.add(bud);
      } else {
        const cup = new THREE.Group();
        cup.position.y = height - 0.015;
        cup.scale.setScalar(0.78);
        for (let p = 0; p < 6; p++) {
          const angle = (p / 6) * Math.PI * 2;
          const pivot = new THREE.Group();
          pivot.rotation.y = angle;
          const petal = new THREE.Mesh(tulipPetalGeo, pMat);
          petal.rotation.x = p % 2 === 0 ? 0.24 : 0.34;
          petal.position.set(0, 0, p % 2 === 0 ? 0.036 : 0.054);
          petal.scale.setScalar(0.88 + rand() * 0.2);
          pivot.add(petal);
          cup.add(pivot);
        }
        flower.add(cup);
      }

      flower.position.set((rand() - 0.5) * (width - 0.65), 0.18, (rand() - 0.5) * (depth - 0.65));
      flower.rotation.y = rand() * Math.PI * 2;

      group.add(flower);
      this.swayItems.push({
        obj: flower,
        baseRotZ: flower.rotation.z,
        phase: rand() * Math.PI * 2,
        amp: 0.035 + rand() * 0.025,
        speed: 1.4 + rand() * 0.45
      });
    }

    this.scene.add(group);
    this.collisions.addBox(x - width / 2 - 0.06, x + width / 2 + 0.06, z - depth / 2 - 0.06, z + depth / 2 + 0.06, true, 0, 1.5);
  }

  update(elapsed, reducedMotion = false) {
    if (reducedMotion) return;
    for (const s of this.swayItems) {
      s.obj.rotation.z = s.baseRotZ + Math.sin(elapsed * s.speed + s.phase) * s.amp;
    }
  }
}
