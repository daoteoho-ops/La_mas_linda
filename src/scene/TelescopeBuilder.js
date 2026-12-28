import * as THREE from 'three';

export class TelescopeBuilder {
  constructor(scene, collisions) {
    this.scene = scene;
    this.collisions = collisions;
  }

  build(x = 3.6, z = -14.6, yaw = -0.55) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.rotation.y = yaw;

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b655c, roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e28, roughness: 0.6 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.34, metalness: 0.75 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.45, metalness: 0.6 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x689cd2,
      emissive: 0x1b3a5c,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.35
    });

    // Pequeña plataforma de piedra para asentar el trípode
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.06, 16), stoneMat);
    pad.position.y = 0.03;
    pad.receiveShadow = true;
    root.add(pad);

    // Trípode estable de 3 patas
    const hubY = 1.05;
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 1.12, 8), woodMat);
      const footX = Math.cos(ang) * 0.42;
      const footZ = Math.sin(ang) * 0.42;
      leg.position.set(footX * 0.5, hubY * 0.5 + 0.03, footZ * 0.5);
      leg.lookAt(new THREE.Vector3(footX, 0.06, footZ));
      leg.rotateX(Math.PI / 2);
      root.add(leg);
    }

    // Cabezal / montura orientable
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 14), darkMetalMat);
    hub.position.y = hubY + 0.05;
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), brassMat);
    yoke.position.y = hubY + 0.17;
    root.add(hub, yoke);

    // Tubo óptico inclinado ~58 grados hacia el cielo (-Z en local)
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(0, hubY + 0.24, 0);
    tubeGroup.rotation.x = 0.96; // apunta hacia arriba y adelante

    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.95, 18), brassMat);
    mainTube.rotation.x = Math.PI / 2;

    const dewShield = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.22, 18), darkMetalMat);
    dewShield.rotation.x = Math.PI / 2;
    dewShield.position.z = -0.52;

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 18), lensMat);
    lens.rotation.y = Math.PI;
    lens.position.z = -0.631;

    const focuser = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.16, 12), darkMetalMat);
    focuser.rotation.x = Math.PI / 2;
    focuser.position.z = 0.52;

    const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 12), brassMat);
    eyepiece.position.set(0, 0.045, 0.57);

    const focusWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 12), brassMat);
    focusWheel.rotation.z = Math.PI / 2;
    focusWheel.position.set(0, -0.02, 0.46);

    // Buscador lateral
    const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10), darkMetalMat);
    finder.rotation.x = Math.PI / 2;
    finder.position.set(0.075, 0.075, -0.1);

    tubeGroup.add(mainTube, dewShield, lens, focuser, eyepiece, focusWheel, finder);
    root.add(tubeGroup);

    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });

    this.scene.add(root);
    this.collisions.addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5, true);
    return root;
  }
}
