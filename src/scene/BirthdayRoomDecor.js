import * as THREE from 'three';
import { BIRTHDAY_SURPRISE } from '../data/memoryContent.js';

export class BirthdayRoomDecor {
  constructor(experience) {
    this.exp = experience;
    this.scene = experience.scene;
    this.collisions = experience.collisions;
    this.interactions = experience.interactions;
    this.sparkles = [];
  }

  async build() {
    this._buildFocalWallSign();
    this._buildCenterRug();
    this._buildGarlandAndBunting();
    this._buildCakePedestal(-1.15, 10.35);
    this._buildGiftGroups();
    this._buildWarmLighting();

    const chest = await this.exp.placeModelAt('memory_chest', 1.25, 10.15, 1.0, 0.12, Math.PI - 0.3, {
      x: 0.55,
      z: 0.42
    });

    // Pequeña base elegante bajo el cofre
    const chestBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.12, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x7b5c43, roughness: 0.65 })
    );
    chestBase.position.set(1.25, 0.06, 10.15);
    chestBase.receiveShadow = true;
    this.scene.add(chestBase);

    if (chest) {
      this.interactions.register({
        id: 'birthday-chest',
        label: 'Abrir sorpresa de cumpleaños',
        object3D: chest,
        range: 2.8,
        roomId: 'secret',
        onInteract: () => {
          this._triggerSparkles(new THREE.Vector3(1.25, 0.85, 10.15));
          this.exp.cardViewer.open(BIRTHDAY_SURPRISE.pages, {
            focusTarget: new THREE.Vector3(1.25, 0.62, 10.15),
            focusOffset: new THREE.Vector3(-0.35, 0.65, -1.35)
          });
        }
      });
    }
  }

  _buildFocalWallSign() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#2a221b');
    grad.addColorStop(1, '#3d3024');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#d4b375';
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    ctx.fillStyle = '#d4b375';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CELEBRACIÓN ESPECIAL', canvas.width / 2, 112);

    ctx.fillStyle = '#f8f0e2';
    ctx.font = '400 66px Georgia, serif';
    ctx.fillText('Feliz cumpleaños, Dayanna', canvas.width / 2, 206);

    ctx.fillStyle = '#dfd0b8';
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText('Un rincón guardado para ti', canvas.width / 2, 276);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const sign = new THREE.Group();
    sign.position.set(0, 2.02, 11.89);
    sign.rotation.y = Math.PI;

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 1.0, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x8f6f47, roughness: 0.45, metalness: 0.15 })
    );
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 0.88),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
    );
    face.position.z = 0.035;
    sign.add(backing, face);
    this.scene.add(sign);
  }

  _buildCenterRug() {
    const outer = new THREE.Mesh(
      new THREE.CircleGeometry(2.15, 36),
      new THREE.MeshStandardMaterial({ color: 0xdfd1bb, roughness: 0.94 })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.set(0, 0.01, 9.55);
    outer.receiveShadow = true;

    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(1.85, 36),
      new THREE.MeshStandardMaterial({ color: 0x9b806d, roughness: 0.9 })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.set(0, 0.014, 9.55);
    inner.receiveShadow = true;
    this.scene.add(outer, inner);
  }

  _buildGarlandAndBunting() {
    // Guirnalda curva con pequeñas luces cálidas y banderines sobrios (crema, salvia, dorado)
    const palette = [0xe8dcc7, 0x95a58d, 0xd4b375];
    const count = 13;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = -2.55 + t * 5.1;
      const sag = Math.sin(t * Math.PI) * 0.32;
      const y = 2.86 - sag;
      const z = 11.78;

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xfff0cc,
          emissive: 0xffcf87,
          emissiveIntensity: 0.85,
          roughness: 0.3
        })
      );
      bulb.position.set(x, y, z);
      this.scene.add(bulb);

      if (i % 2 === 1) {
        const flag = new THREE.Mesh(
          new THREE.ConeGeometry(0.085, 0.16, 3),
          new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.8 })
        );
        flag.rotation.x = Math.PI;
        flag.position.set(x, y - 0.11, z);
        this.scene.add(flag);
      }
    }
  }

  _buildCakePedestal(x, z) {
    const pedestal = new THREE.Group();
    pedestal.position.set(x, 0, z);

    const creamMat = new THREE.MeshStandardMaterial({ color: 0xe6dac5, roughness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9ae78, roughness: 0.35, metalness: 0.65 });

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.08, 24), creamMat);
    foot.position.y = 0.04;
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.66, 20), creamMat);
    column.position.y = 0.41;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 20), brassMat);
    ring.position.y = 0.74;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.06, 24), creamMat);
    top.position.y = 0.79;

    pedestal.add(foot, column, ring, top);
    pedestal.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(pedestal);
    this.collisions.addBox(x - 0.44, x + 0.44, z - 0.44, z + 0.44, true);

    this.exp._buildBirthdayCake(x, z, 0.82);
  }

  _buildGiftGroups() {
    const makeGift = (x, z, w, h, d, boxColor, ribbonColor, rotY = 0) => {
      const g = new THREE.Group();
      g.position.set(x, h / 2, z);
      g.rotation.y = rotY;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.75 })
      );
      const rib1 = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.015, h + 0.015, 0.05),
        new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.45, metalness: 0.25 })
      );
      const rib2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, h + 0.015, d + 0.015),
        new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.45, metalness: 0.25 })
      );
      g.add(box, rib1, rib2);
      g.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      this.scene.add(g);
    };

    // Grupo izquierdo (cerca del pastel)
    makeGift(-2.15, 11.15, 0.42, 0.28, 0.36, 0xd8c3b4, 0xc9ae78, 0.2);
    makeGift(-1.72, 11.25, 0.28, 0.22, 0.28, 0x8fa089, 0xefe5d4, -0.25);

    // Grupo derecho + arreglo floral junto al cofre
    makeGift(2.15, 11.15, 0.38, 0.32, 0.38, 0xdfd3be, 0xb88b7d, -0.18);
    this._buildFloralVase(2.1, 10.45);
  }

  _buildFloralVase(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.34, 16),
      new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.4 })
    );
    vase.position.y = 0.17;
    g.add(vase);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6f8769, roughness: 0.8 });
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd99b9b, roughness: 0.7 });
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), leafMat);
      leaf.position.set(Math.cos(ang) * 0.08, 0.38, Math.sin(ang) * 0.08);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bloomMat);
      bloom.position.set(Math.cos(ang + 0.3) * 0.07, 0.46 + (i % 2) * 0.04, Math.sin(ang + 0.3) * 0.07);
      g.add(leaf, bloom);
    }
    this.scene.add(g);
  }

  _buildWarmLighting() {
    // Luz principal suave y rebote hacia techo/muro focal
    const ceilingBounce = new THREE.PointLight(0xffe1b0, 1.15, 11, 1.4);
    ceilingBounce.position.set(0, 2.55, 9.8);
    const signAccent = new THREE.PointLight(0xffd28e, 0.85, 6, 1.6);
    signAccent.position.set(0, 2.4, 11.1);
    const chestAccent = new THREE.PointLight(0xffcf88, 0.7, 4.5, 1.8);
    chestAccent.position.set(1.25, 1.45, 10.15);
    this.scene.add(ceilingBounce, signAccent, chestAccent);
  }

  _triggerSparkles(origin) {
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.028, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe4a3 : 0xf2b5b5, transparent: true, opacity: 0.95 })
      );
      mesh.position.copy(origin);
      this.scene.add(mesh);
      this.sparkles.push({
        mesh,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 0.65 + Math.random() * 0.9,
        vz: (Math.random() - 0.5) * 1.1,
        life: 1.4
      });
    }
  }

  update(dt) {
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        this.sparkles.splice(i, 1);
        continue;
      }
      s.vy -= 0.9 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.y += 2.5 * dt;
      s.mesh.material.opacity = Math.max(0, s.life / 1.4);
    }
  }
}
