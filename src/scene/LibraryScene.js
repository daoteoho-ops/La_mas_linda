import * as THREE from 'three';

export class LibraryScene {
  constructor(experience) {
    this.exp = experience;
    this.scene = experience.scene;
    this.collisions = experience.collisions;
    this.interactions = experience.interactions;
  }

  async build() {
    this._buildRug();
    this._buildStudyTable(-7.2, 4.0);
    const bibleGroup = this._buildOpenBibleOnStand(-7.2, 4.0, 0.77);
    const notebookGroup = this._buildNotesCorner(-6.52, 3.88, 0.77);
    this._buildSectionPlaques();
    this._buildSubtleCross(-10.88, 1.95, 3.9);

    const [shelf1, shelf2, chair, lamp, keyModel] = await Promise.all([
      this.exp.placeModelAt('bookshelf', -10.35, 2.35, 1.0, 0, Math.PI / 2, { x: 0.42, z: 0.85 }),
      this.exp.placeModelAt('bookshelf', -10.35, 5.45, 1.0, 0, Math.PI / 2, { x: 0.42, z: 0.85 }),
      this.exp.placeModelAt('reading_chair', -7.2, 5.18, 0.85, 0, Math.PI, { x: 0.42, z: 0.42 }),
      this.exp.placeModelAt('table_lamp', -7.86, 3.74, 0.75, 0.76, 0.2),
      this.exp.roomState.hasLibraryKey
        ? Promise.resolve(null)
        : this.exp.placeModelAt('memory_key', -9.65, 6.25, 1.05, 0.82, 0.4)
    ]);

    // Pedestal lateral para la llave (sin solaparse con la mesa ni las estanterías)
    await this.exp.placeModelAt('nightstand', -9.65, 6.25, 0.78, 0, 0, { x: 0.34, z: 0.34 });

    if (shelf1) this.interactions.addOccluder(shelf1);
    if (shelf2) this.interactions.addOccluder(shelf2);
    if (chair) this.interactions.addOccluder(chair);
    if (lamp) this.interactions.addOccluder(lamp);

    // Luz cálida de la lámpara sobre la Mesa de la Palabra
    const studyLight = new THREE.PointLight(0xffdba0, 0.95, 6.5, 1.6);
    studyLight.position.set(-7.55, 1.55, 3.85);
    this.scene.add(studyLight);

    // Interacción principal: Biblia abierta -> Lector de Biblia propio
    this.interactions.register({
      id: 'book',
      label: 'Abrir Biblia de estudio (Mesa de la Palabra)',
      object3D: bibleGroup,
      range: 2.9,
      roomId: 'library',
      onInteract: () => {
        this.exp.roomState.markMemoryVisited('book');
        this.exp.bibleReader.open(
          'bible',
          new THREE.Vector3(-7.2, 0.88, 4.0),
          new THREE.Vector3(0, 0.52, 0.92)
        );
      }
    });

    // Rincón de notas y oración
    this.interactions.register({
      id: 'library-notes',
      label: 'Cuaderno de oración y notas',
      object3D: notebookGroup,
      range: 2.8,
      roomId: 'library',
      onInteract: () => {
        this.exp.bibleReader.open(
          'notes',
          new THREE.Vector3(-6.52, 0.84, 3.88),
          new THREE.Vector3(0.35, 0.5, 0.85)
        );
      }
    });

    // Conservar mecánica de la llave para desbloquear sala de cumpleaños
    if (keyModel) {
      this.interactions.register({
        id: 'library-key',
        label: 'Recoger llave de la biblioteca',
        object3D: keyModel,
        range: 2.8,
        roomId: 'library',
        onInteract: () => {
          this.exp.roomState.collectKey();
          keyModel.visible = false;
          this.interactions.setEnabled('library-key', false);
          this.exp._notify(
            this.exp.roomState.secretUnlocked
              ? 'Llave recogida · Puerta discreta desbloqueada'
              : 'Llave recogida · Explora 2 recuerdos para abrir la puerta discreta'
          );
        }
      });
    }
  }

  _buildRug() {
    const outer = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.02, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xd9ceb8, roughness: 0.94 })
    );
    outer.position.set(-7.2, 0.01, 4.25);
    outer.receiveShadow = true;

    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(3.05, 0.024, 2.25),
      new THREE.MeshStandardMaterial({ color: 0x7c8b76, roughness: 0.92 })
    );
    inner.position.set(-7.2, 0.012, 4.25);
    inner.receiveShadow = true;
    this.scene.add(outer, inner);
  }

  _buildStudyTable(x, z) {
    const table = new THREE.Group();
    table.position.set(x, 0, z);

    const wood = new THREE.MeshStandardMaterial({ color: 0x7a5638, roughness: 0.62 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.58 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.96), wood);
    top.position.y = 0.74;
    table.add(top);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.82), trim);
    apron.position.y = 0.68;
    table.add(apron);

    for (const [lx, lz] of [
      [-0.76, -0.38],
      [0.76, -0.38],
      [-0.76, 0.38],
      [0.76, 0.38]
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.07), trim);
      leg.position.set(lx, 0.36, lz);
      table.add(leg);
    }

    table.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(table);
    this.collisions.addBox(x - 0.9, x + 0.9, z - 0.5, z + 0.5, true);
    this.interactions.addOccluder(table);
  }

  _buildOpenBibleOnStand(x, z, baseY) {
    const group = new THREE.Group();
    group.position.set(x, baseY, z);

    const standWood = new THREE.MeshStandardMaterial({ color: 0x5e4028, roughness: 0.55 });
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x3a261a, roughness: 0.5 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf4ebd7, roughness: 0.85 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x9c3d46, roughness: 0.7 });

    // Atril inclinado
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.34), standWood);
    standBase.position.y = 0.01;
    const standSlope = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.36), standWood);
    standSlope.position.set(0, 0.07, -0.01);
    standSlope.rotation.x = 0.28;
    group.add(standBase, standSlope);

    // Biblia abierta apoyada sobre el atril
    const biblePivot = new THREE.Group();
    biblePivot.position.set(0, 0.095, -0.01);
    biblePivot.rotation.x = 0.28;

    const coverLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.3), coverMat);
    coverLeft.position.set(-0.125, 0, 0);
    coverLeft.rotation.z = -0.1;
    const coverRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.3), coverMat);
    coverRight.position.set(0.125, 0, 0);
    coverRight.rotation.z = 0.1;

    const pageLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.28), pageMat);
    pageLeft.position.set(-0.12, 0.016, 0);
    pageLeft.rotation.z = -0.1;
    const pageRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.28), pageMat);
    pageRight.position.set(0.12, 0.016, 0);
    pageRight.rotation.z = 0.1;

    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.33), ribbonMat);
    ribbon.position.set(0.02, 0.028, 0.03);

    biblePivot.add(coverLeft, coverRight, pageLeft, pageRight, ribbon);
    group.add(biblePivot);

    group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(group);
    return group;
  }

  _buildNotesCorner(x, z, baseY) {
    const group = new THREE.Group();
    group.position.set(x, baseY, z);
    group.rotation.y = -0.25;

    const notebook = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.02, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xe6dcc6, roughness: 0.85 })
    );
    notebook.position.y = 0.01;
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.23, 0.006, 0.29),
      new THREE.MeshStandardMaterial({ color: 0x6f826b, roughness: 0.7 })
    );
    cover.position.y = 0.003;

    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0xd4b375, roughness: 0.45 })
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.35;
    pencil.position.set(0.14, 0.012, 0.05);

    group.add(cover, notebook, pencil);
    this.scene.add(group);
    return group;
  }

  _buildSectionPlaques() {
    const sections = [
      { id: 'sec-bible', label: 'Biblia y estudio', mode: 'bible', x: -10.88, y: 2.35, z: 2.35, rotY: Math.PI / 2 },
      { id: 'sec-devotionals', label: 'Devocionales', mode: 'devotionals', x: -10.88, y: 2.35, z: 5.45, rotY: Math.PI / 2 },
      { id: 'sec-plans', label: 'Planes de lectura', mode: 'plans', x: -8.3, y: 2.05, z: 6.88, rotY: Math.PI },
      { id: 'sec-prayer', label: 'Oración y reflexión', mode: 'notes', x: -6.3, y: 2.05, z: 6.88, rotY: Math.PI },
      { id: 'sec-faith', label: 'Fundamentos de la fe', mode: 'devotionals', x: -4.4, y: 2.05, z: 6.88, rotY: Math.PI }
    ];

    for (const s of sections) {
      const plaque = this._createPlaqueMesh(s.label);
      plaque.position.set(s.x, s.y, s.z);
      plaque.rotation.y = s.rotY;
      this.scene.add(plaque);

      this.interactions.register({
        id: s.id,
        label: `Explorar sección: ${s.label}`,
        object3D: plaque,
        range: 3.0,
        roomId: 'library',
        onInteract: () => this.exp.bibleReader.open(s.mode)
      });
    }
  }

  _createPlaqueMesh(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2d241c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#c9ae78';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    ctx.fillStyle = '#f5ead6';
    ctx.font = '400 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const group = new THREE.Group();
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.55 })
    );
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 0.24),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
    );
    face.position.z = 0.018;
    group.add(board, face);
    return group;
  }

  _buildSubtleCross(x, y, z) {
    // Detalle simbólico cristiano sobrio en la pared Oeste
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = Math.PI / 2;

    const brass = new THREE.MeshStandardMaterial({ color: 0xc9ae78, roughness: 0.38, metalness: 0.6 });
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.025), brass);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.025), brass);
    hBar.position.y = 0.07;
    group.add(vBar, hBar);
    this.scene.add(group);
  }
}
