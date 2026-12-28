import * as THREE from 'three';

/**
 * Esfera armilar celestial procedural en latón/bronce sobre pedestal de madera.
 * Reemplaza al planeta genérico y abre su experiencia independiente Ara Coeli.
 */
export class ArmillarySphereBuilder {
  constructor(scene, collisions) {
    this.scene = scene;
    this.collisions = collisions;
    this.outerRing = null;
    this.innerRing = null;
  }

  build(x = -1.2, z = -11.2) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.62 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4b26f, roughness: 0.3, metalness: 0.78 });
    const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x8d6f3d, roughness: 0.4, metalness: 0.68 });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1b2d4f,
      emissive: 0x1d3566,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.3
    });

    // Pedestal octogonal / cilíndrico estable
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 16), woodMat);
    basePlinth.position.y = 0.05;
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.66, 16), woodMat);
    column.position.y = 0.43;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.05, 16), brassMat);
    collar.position.y = 0.78;
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.06, 18), woodMat);
    topCap.position.y = 0.83;

    root.add(basePlinth, column, collar, topCap);

    // Cuna / horquilla de latón para sostener la esfera armilar
    const armillaryCenterY = 1.24;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.16, 10), brassMat);
    stem.position.y = 0.92;
    root.add(stem);

    // Aro meridiano fijo
    const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 10, 36), brassMat);
    meridian.position.y = armillaryCenterY;
    root.add(meridian);

    // Aro horizontal del horizonte
    const horizon = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.014, 10, 36), darkBronzeMat);
    horizon.rotation.x = Math.PI / 2;
    horizon.position.y = armillaryCenterY;
    root.add(horizon);

    // Anillo inclinado móvil 1 (ecuador celeste)
    this.outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 10, 36), brassMat);
    this.outerRing.position.y = armillaryCenterY;
    this.outerRing.rotation.set(0.48, 0.3, 0.25);
    root.add(this.outerRing);

    // Anillo inclinado móvil 2 (eclíptica)
    this.innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 10, 32), darkBronzeMat);
    this.innerRing.position.y = armillaryCenterY;
    this.innerRing.rotation.set(-0.55, 0.4, -0.35);
    root.add(this.innerRing);

    // Eje polar diagonal
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.68, 8), brassMat);
    axis.position.y = armillaryCenterY;
    axis.rotation.z = 0.41;
    root.add(axis);

    // Pequeño núcleo celeste discreto en el centro
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), coreMat);
    core.position.y = armillaryCenterY;
    root.add(core);

    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });

    this.scene.add(root);
    this.collisions.addBox(x - 0.38, x + 0.38, z - 0.38, z + 0.38, true, 0, 1.8);
    return root;
  }

  update(dt, reducedMotion = false) {
    if (reducedMotion) return;
    if (this.outerRing) this.outerRing.rotation.y += dt * 0.14;
    if (this.innerRing) this.innerRing.rotation.z -= dt * 0.1;
  }
}
