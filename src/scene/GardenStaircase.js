import * as THREE from 'three';

function createWoodTexture(baseHex, grainHex, planks = 10) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  const step = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * step;
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = 0.14 + (i % 3) * 0.04;
    ctx.fillRect(0, y, 512, 2);
    for (let s = 0; s < 22; s++) {
      ctx.globalAlpha = 0.05 + ((i * 7 + s) % 9) * 0.01;
      ctx.fillRect(((s * 67) % 420), y + ((s * 13) % step), 45 + (s % 5) * 24, 1.5);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBulbTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,250,225,1)');
  g.addColorStop(0.28, 'rgba(255,212,132,0.85)');
  g.addColorStop(0.65, 'rgba(255,168,88,0.28)');
  g.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Escalera discreta en el lateral Este del jardín + terraza de observación en el techo
 * sobre la galería (X: 3.4..11.6, Z: -5.8..4.6, Y: 3.46), adaptada de terraza-mejorada-v2.html.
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
    this.crystal = null;
    this.pedestalLight = null;
    this.swayingPlants = [];
    this.fairyBulbs = [];
    this.isMobile = typeof window !== 'undefined' && window.innerWidth < 900;
  }

  build() {
    const stairX = 6.05;
    const stairW = 1.32;
    const zStart = -12.6;
    const zEnd = -6.0;
    const stepsCount = 18;

    const deckTex = createWoodTexture('#2e2524', '#161110', 14);
    const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.86, metalness: 0.05 });

    const railTex = createWoodTexture('#4a2d1b', '#221209', 4);
    const railMat = new THREE.MeshStandardMaterial({ map: railTex, roughness: 0.65, metalness: 0.08 });

    const stairTex = createWoodTexture('#8a5836', '#4d2e19', 5);
    const stairMat = new THREE.MeshStandardMaterial({ map: stairTex, roughness: 0.74 });

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6c665c, roughness: 0.88 });
    const fabricCushion = new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.92 });
    const fabricAccent = new THREE.MeshStandardMaterial({ color: 0xc26576, roughness: 0.88 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f6840, roughness: 0.82 });

    const group = new THREE.Group();

    // 1. Peldaños de subida
    const stepD = (zEnd - zStart) / stepsCount;
    const stepH = this.roofY / stepsCount;
    for (let i = 0; i < stepsCount; i++) {
      const y = (i + 0.5) * stepH;
      const z = zStart + (i + 0.5) * stepD;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, stepH, stepD + 0.04),
        i % 2 === 0 ? stairMat : stoneMat
      );
      tread.position.set(stairX, y, z);
      tread.castShadow = true;
      tread.receiveShadow = true;
      group.add(tread);
    }

    // Zancas y barandales laterales de la escalera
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

    // Arco de acceso discreto al pie de la escalera
    const archGroup = new THREE.Group();
    archGroup.position.set(stairX, 0, zStart - 0.1);
    for (const sx of [-0.74, 0.74]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.15, 0.1), railMat);
      pillar.position.set(sx, 1.075, 0);
      archGroup.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 0.12), railMat);
    lintel.position.set(0, 2.18, 0);
    archGroup.add(lintel);

    for (let i = 0; i < 6; i++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.06, 0), foliageMat);
      bush.position.set(i < 3 ? -0.85 : 0.85, 0.24 + (i % 3) * 0.35, -0.05);
      archGroup.add(bush);
    }
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe2a8 })
    );
    lantern.position.set(-0.74, 1.85, 0.08);
    const lanternLight = new THREE.PointLight(0xffd796, 0.65, 5.5, 1.7);
    lanternLight.position.set(stairX - 0.5, 1.85, zStart);
    archGroup.add(lantern);
    group.add(archGroup, lanternLight);

    // 2. Plataforma de la terraza sobre la galería (X: 3.4..11.6, Z: -5.8..4.6, Y: 3.46)
    const minX = 3.4;
    const maxX = 11.6;
    const minZ = -5.8;
    const maxZ = 4.6;
    const platW = maxX - minX;
    const platD = maxZ - minZ;
    const platX = (minX + maxX) / 2;
    const platZ = (minZ + maxZ) / 2;

    const platform = new THREE.Mesh(new THREE.BoxGeometry(platW, 0.14, platD), deckMat);
    platform.position.set(platX, this.roofY - 0.05, platZ);
    platform.receiveShadow = true;
    platform.castShadow = true;
    group.add(platform);

    // 3. Barandales dobles con postes (dejando hueco de llegada en Z=-5.8, X: 5.35..6.75)
    const addRailingSegment = (x1, z1, x2, z2) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, len), railMat);
      topBar.position.set(cx, this.roofY + 0.92, cz);
      topBar.rotation.y = ang;
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, len), railMat);
      midBar.position.set(cx, this.roofY + 0.48, cz);
      midBar.rotation.y = ang;
      group.add(topBar, midBar);

      const posts = Math.max(2, Math.round(len / 1.6) + 1);
      for (let i = 0; i < posts; i++) {
        const t = i / (posts - 1);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 8), railMat);
        post.position.set(x1 + dx * t, this.roofY + 0.5, z1 + dz * t);
        group.add(post);
      }

      this.collisions.addBox(
        Math.min(x1, x2) - 0.09,
        Math.max(x1, x2) + 0.09,
        Math.min(z1, z2) - 0.09,
        Math.max(z1, z2) + 0.09,
        true,
        this.roofY - 0.2,
        this.roofY + 2.5
      );
    };

    addRailingSegment(minX, minZ, minX, maxZ); // Oeste
    addRailingSegment(maxX, minZ, maxX, maxZ); // Este
    addRailingSegment(minX, maxZ, maxX, maxZ); // Sur
    addRailingSegment(minX, minZ, 5.3, minZ);  // Norte izq
    addRailingSegment(6.8, minZ, maxX, minZ);  // Norte der

    // 4. Pedestal cilíndrico + cristal dorado giratorio (punto de interacción rooftop-sky)
    const crystalX = 9.4;
    const crystalZ = -1.2;
    const obsPost = new THREE.Group();
    obsPost.position.set(crystalX, this.roofY, crystalZ);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.18, 16), railMat);
    pedestal.position.y = 0.59;
    pedestal.castShadow = true;

    this.crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffe49e,
        emissive: 0xffb74d,
        emissiveIntensity: 1.05,
        roughness: 0.12,
        metalness: 0.25
      })
    );
    this.crystal.position.y = 1.56;
    obsPost.add(pedestal, this.crystal);
    group.add(obsPost);

    this.pedestalLight = new THREE.PointLight(0xffcb78, 1.4, 9, 1.6);
    this.pedestalLight.position.set(crystalX, this.roofY + 1.8, crystalZ);
    group.add(this.pedestalLight);

    this.collisions.addBox(crystalX - 0.45, crystalX + 0.45, crystalZ - 0.45, crystalZ + 0.45, true, this.roofY - 0.1, this.roofY + 2.2);

    // 5. Dos sillones lounge + mesita baja con linterna cálida (zona Oeste de la terraza)
    const addLoungeChair = (cx, cz, rotY) => {
      const ch = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.26, 1.0), railMat);
      base.position.y = 0.13;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.88), fabricCushion);
      seat.position.y = 0.34;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.18), fabricCushion);
      back.position.set(0, 0.62, -0.35);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.25, 0.12), fabricAccent);
      pillow.position.set(0, 0.54, -0.22);
      pillow.rotation.x = -0.25;
      ch.add(base, seat, back, pillow);
      ch.position.set(cx, this.roofY, cz);
      ch.rotation.y = rotY;
      ch.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      group.add(ch);
      this.collisions.addBox(cx - 0.55, cx + 0.55, cz - 0.55, cz + 0.55, true, this.roofY - 0.1, this.roofY + 1.5);
    };

    addLoungeChair(4.5, 1.4, 0.65);
    addLoungeChair(4.5, 3.3, 2.35);

    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.42, 16), stairMat);
    table.position.set(5.6, this.roofY + 0.21, 2.35);
    const tableLantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.16, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd78a, emissive: 0xffa447, emissiveIntensity: 1.15 })
    );
    tableLantern.position.set(5.6, this.roofY + 0.58, 2.35);
    const loungeLight = new THREE.PointLight(0xffa95c, 1.1, 7.5, 1.6);
    loungeLight.position.set(5.6, this.roofY + 1.1, 2.35);
    group.add(table, tableLantern, loungeLight);
    this.collisions.addBox(5.1, 6.1, 1.85, 2.85, true, this.roofY - 0.1, this.roofY + 1.4);

    // 6. Macetas con plantas en las esquinas
    for (const [px, pz, idx] of [
      [3.9, -5.2, 0],
      [11.0, -5.2, 1],
      [3.9, 4.0, 2],
      [11.0, 4.0, 3]
    ]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12), stairMat);
      pot.position.set(px, this.roofY + 0.24, pz);
      group.add(pot);

      const foliage = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 6), foliageMat);
        leaf.position.set(((k % 2) - 0.5) * 0.2, 0.78, ((k > 1 ? 1 : 0) - 0.5) * 0.2);
        leaf.rotation.set((k % 2 === 0 ? 1 : -1) * 0.22, k * 1.4, (k > 1 ? 1 : -1) * 0.2);
        foliage.add(leaf);
      }
      foliage.position.set(px, this.roofY, pz);
      group.add(foliage);
      this.swayingPlants.push({ obj: foliage, phase: idx * 1.3 });
    }

    // 7. Postes altos de esquina y guirnaldas de luces cálidas
    const bulbTex = createBulbTexture();
    const cornerPosts = [
      [minX, minZ],
      [maxX, minZ],
      [maxX, maxZ],
      [minX, maxZ]
    ];
    for (const [cx, cz] of cornerPosts) {
      const tallPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.35, 8), railMat);
      tallPost.position.set(cx, this.roofY + 1.175, cz);
      group.add(tallPost);
    }

    const strands = [
      [new THREE.Vector3(minX, this.roofY + 2.25, minZ), new THREE.Vector3(maxX, this.roofY + 2.25, minZ)],
      [new THREE.Vector3(maxX, this.roofY + 2.25, minZ), new THREE.Vector3(maxX, this.roofY + 2.25, maxZ)],
      [new THREE.Vector3(minX, this.roofY + 2.25, maxZ), new THREE.Vector3(maxX, this.roofY + 2.25, maxZ)],
      [new THREE.Vector3(minX, this.roofY + 2.25, minZ), new THREE.Vector3(minX, this.roofY + 2.25, maxZ)]
    ];
    strands.forEach(([a, b], sIdx) => {
      const pts = [];
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const p = new THREE.Vector3().lerpVectors(a, b, t);
        p.y -= Math.sin(t * Math.PI) * 0.42;
        pts.push(p);
        if (i > 0 && i < steps && i % 2 === 0) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: bulbTex,
              color: i % 4 === 0 ? 0xffdfa0 : 0xffbe73,
              transparent: true,
              opacity: 0.9,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            })
          );
          sp.position.copy(p);
          sp.scale.setScalar(0.65);
          group.add(sp);
          this.fairyBulbs.push({ sprite: sp, base: p.clone(), phase: sIdx * 1.1 + i * 0.5, sag: Math.sin(t * Math.PI) });
        }
      }
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0x261d17, transparent: true, opacity: 0.72 })
        )
      );
    });

    this.scene.add(group);

    // 8. Superficies transitables: rampa de escalera + terraza completa del techo
    this.walkable.addRampZ({
      minX: stairX - stairW / 2 - 0.12,
      maxX: stairX + stairW / 2 + 0.12,
      zStart,
      zEnd,
      yStart: 0,
      yEnd: this.roofY
    });
    this.walkable.addPlatform({
      minX: minX + 0.05,
      maxX: maxX - 0.05,
      minZ: minZ - 0.25,
      maxZ: maxZ - 0.05,
      y: this.roofY
    });

    // Colisionadores laterales de los barandales de la escalera
    this.collisions.addBox(stairX - stairW / 2 - 0.16, stairX - stairW / 2 - 0.02, zStart, zEnd, true, 0, this.roofY + 1.5);
    this.collisions.addBox(stairX + stairW / 2 + 0.02, stairX + stairW / 2 + 0.16, zStart, zEnd, true, 0, this.roofY + 1.5);

    this.trigger = this.interactions.register({
      id: 'rooftop-sky',
      label: 'Contemplar el cielo (Bajo el cielo de Aracely)',
      object3D: obsPost,
      range: 3.0,
      roomId: 'garden',
      enabled: false,
      onInteract: () => this.exp.memoryViewer.open('experiencias/jardin/techo-bajo-el-cielo-dayanna-v4.html', 'rooftop')
    });
  }

  update(playerY, elapsed = 0, reducedMotion = false) {
    if (this.trigger) {
      this.trigger.enabled = playerY >= 2.75;
    }
    if (reducedMotion) return;

    if (this.crystal) {
      this.crystal.rotation.y = elapsed * 0.85;
      this.crystal.position.y = 1.56 + Math.sin(elapsed * 2.0) * 0.08;
    }
    if (this.pedestalLight) {
      this.pedestalLight.intensity = 1.35 + Math.sin(elapsed * 3.0) * 0.25;
    }
    for (const p of this.swayingPlants) {
      p.obj.rotation.z = Math.sin(elapsed * 1.45 + p.phase) * 0.06;
    }
    for (const b of this.fairyBulbs) {
      const sx = Math.sin(elapsed * 1.5 + b.phase) * 0.08 * b.sag;
      b.sprite.position.set(b.base.x + sx, b.base.y, b.base.z);
      b.sprite.scale.setScalar(0.65 * (0.85 + 0.18 * Math.sin(elapsed * 3.0 + b.phase)));
    }
  }
}
