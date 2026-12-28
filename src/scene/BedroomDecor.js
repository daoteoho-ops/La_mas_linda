import * as THREE from 'three';

export class BedroomDecor {
  constructor(experience) {
    this.exp = experience;
    this.scene = experience.scene;
    this.collisions = experience.collisions;
    this.interactions = experience.interactions;
  }

  async build() {
    this._buildRugAndDetails();
    this._buildVanity(-10.38, -2.0);

    // Cama desplazada hacia el lado de la entrada (sin invadir el giro de la puerta en X=-3, Z=-2)
    // Escritorio, radio y álbum en la pared Sur (Z=0.25) bien separados
    // Mesita + flor original junto a la cama
    const [bed, desk, radio, album, flower, nightstand, lamp] = await Promise.all([
      this.exp.placeModelAt('double_bed', -6.0, -3.72, 0.9, 0, 0, { x: 0.98, z: 1.15 }),
      this.exp.placeModelAt('writing_desk', -7.2, 0.28, 0.85, 0, Math.PI, { x: 0.85, z: 0.45 }),
      this.exp.placeModelAt('vintage_radio', -6.72, 0.28, 0.75, 0.76, Math.PI - 0.25),
      this.exp.placeModelAt('photo_album', -7.68, 0.28, 0.8, 0.76, Math.PI + 0.12),
      this.exp.placeModelAt('red_flower', -7.55, -4.48, 0.9, 0.75, 0),
      this.exp.placeModelAt('nightstand', -7.55, -4.48, 0.8, 0, 0, { x: 0.35, z: 0.35 }),
      this.exp.placeModelAt('table_lamp', -4.55, -4.48, 0.75, 0.75, 0)
    ]);

    await this.exp.placeModelAt('nightstand', -4.55, -4.48, 0.8, 0, 0, { x: 0.35, z: 0.35 });
    if (bed) this.interactions.addOccluder(bed);
    if (desk) this.interactions.addOccluder(desk);
    if (nightstand) this.interactions.addOccluder(nightstand);
    if (lamp) this.interactions.addOccluder(lamp);

    if (album) {
      this.interactions.register({
        id: 'album',
        label: 'Abrir álbum de fotografías',
        object3D: album,
        range: 2.8,
        roomId: 'bedroom',
        onInteract: () => this.exp.openAlbum(new THREE.Vector3(-7.68, 0.82, 0.28))
      });
    }

    if (radio) {
      this.interactions.register({
        id: 'radio',
        label: 'Radio vintage (reproducir/pausar)',
        object3D: radio,
        range: 2.8,
        roomId: 'bedroom',
        onInteract: () => this.exp.audio.togglePlay()
      });
    }

    if (flower) {
      this.interactions.register({
        id: 'bedroom-original',
        label: 'Flor y fotografía original (2D)',
        object3D: flower,
        range: 2.8,
        roomId: 'bedroom',
        onInteract: () => this.exp.memoryViewer.open('la-mas-linda-original.html', 'original')
      });
    }
  }

  _buildRugAndDetails() {
    // Alfombra textil verde salvia con borde crema en el centro del dormitorio
    const rugBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.02, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xddd2be, roughness: 0.94 })
    );
    rugBase.position.set(-7.2, 0.01, -1.9);
    rugBase.receiveShadow = true;

    const rugInner = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.024, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x8f9c88, roughness: 0.92 })
    );
    rugInner.position.set(-7.2, 0.012, -1.9);
    rugInner.receiveShadow = true;
    this.scene.add(rugBase, rugInner);

    // Cojines decorativos sobre la cama
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xd9b3ad, roughness: 0.85 });
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.3), pillowMat);
    pillow1.position.set(-6.32, 0.62, -4.25);
    pillow1.rotation.x = 0.25;
    const pillow2 = pillow1.clone();
    pillow2.position.x = -5.68;
    this.scene.add(pillow1, pillow2);

    // Cuadro decorativo discreto sobre la pared Norte (sobre la cama)
    const wallArt = new THREE.Group();
    wallArt.position.set(-6.0, 1.85, -4.91);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.75, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x8b6b46, roughness: 0.5 })
    );
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.59),
      new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.85 })
    );
    canvas.position.z = 0.025;
    const botanical = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 18),
      new THREE.MeshStandardMaterial({ color: 0x8d9e82, roughness: 0.8 })
    );
    botanical.position.z = 0.028;
    wallArt.add(frame, canvas, botanical);
    this.scene.add(wallArt);
  }

  _buildVanity(x, z) {
    // Tocador/coqueta orientada hacia +X (mirando hacia la puerta de entrada en X = -3, Z = -2)
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = Math.PI / 2;

    const woodLight = new THREE.MeshStandardMaterial({ color: 0xc8aa82, roughness: 0.62, metalness: 0.04 });
    const woodTrim = new THREE.MeshStandardMaterial({ color: 0x9b7950, roughness: 0.55 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4b375, roughness: 0.3, metalness: 0.72 });
    const fabric = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.88 });

    // Patas y cuerpo con cajones
    const legGeo = new THREE.BoxGeometry(0.06, 0.74, 0.06);
    for (const [lx, lz] of [
      [-0.58, -0.22],
      [0.58, -0.22],
      [-0.58, 0.22],
      [0.58, 0.22]
    ]) {
      const leg = new THREE.Mesh(legGeo, woodTrim);
      leg.position.set(lx, 0.37, lz);
      group.add(leg);
    }

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.54), woodLight);
    top.position.set(0, 0.76, 0);
    group.add(top);

    const drawerBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 0.46), woodLight);
    drawerBody.position.set(0, 0.65, 0);
    group.add(drawerBody);

    for (const dx of [-0.31, 0.31]) {
      const front = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.02), woodTrim);
      front.position.set(dx, 0.65, 0.235);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), brass);
      knob.position.set(dx, 0.65, 0.255);
      group.add(front, knob);
    }

    // Espejo vertical con marco fino dorado/bronce
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.045), brass);
    mirrorFrame.position.set(0, 1.28, -0.18);
    const mirrorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.84),
      new THREE.MeshStandardMaterial({
        color: 0xcbd8e2,
        emissive: 0x222c36,
        emissiveIntensity: 0.25,
        roughness: 0.1,
        metalness: 0.88
      })
    );
    mirrorGlass.position.set(0, 1.28, -0.155);
    group.add(mirrorFrame, mirrorGlass);

    // Banqueta tapizada delante del tocador
    const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 20), fabric);
    stoolSeat.position.set(0, 0.46, 0.44);
    const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16), woodTrim);
    stoolBase.position.set(0, 0.4, 0.44);
    for (const [sx, sz] of [
      [-0.12, 0.33],
      [0.12, 0.33],
      [-0.12, 0.55],
      [0.12, 0.55]
    ]) {
      const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.4, 8), woodTrim);
      sLeg.position.set(sx, 0.2, sz);
      group.add(sLeg);
    }
    group.add(stoolSeat, stoolBase);

    // Accesorios discretos: bandeja, frasco de perfume, cepillo y pequeña lámpara cálida
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.18), brass);
    tray.position.set(-0.34, 0.793, 0.05);
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.038, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6b8be, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.88 })
    );
    bottle.position.set(-0.37, 0.845, 0.04);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), brass);
    cap.position.set(-0.37, 0.9, 0.04);

    const brush = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.04), woodTrim);
    brush.position.set(-0.26, 0.808, 0.06);
    brush.rotation.y = 0.35;

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 12), brass);
    lampBase.position.set(0.42, 0.845, -0.02);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.11, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf5e8cf, emissive: 0xffd599, emissiveIntensity: 0.45, roughness: 0.7 })
    );
    lampShade.position.set(0.42, 0.96, -0.02);
    const vanityLight = new THREE.PointLight(0xffd79e, 0.65, 4.5, 1.8);
    vanityLight.position.set(0.42, 1.05, 0.05);

    group.add(tray, bottle, cap, brush, lampBase, lampShade, vanityLight);

    group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });

    this.scene.add(group);
    // Colisionador ajustado para tocador + banqueta
    this.collisions.addBox(x - 0.35, x + 0.62, z - 0.7, z + 0.7, true);
    this.interactions.addOccluder(group);
    return group;
  }
}
