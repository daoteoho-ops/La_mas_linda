import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class AssetLoader {
  constructor(scene, baseFn) {
    this.scene = scene;
    this.base = baseFn;
    this.manager = new THREE.LoadingManager();
    this.loader = new GLTFLoader(this.manager);
    this.cache = new Map();
    this.pending = new Map();
    this.errors = [];
  }

  async loadModel(name, { x = 0, z = 0, height = 0, scale = 1, rotationY = 0, fallbackColor = 0xb99d73 } = {}) {
    let sceneObj = null;

    if (this.cache.has(name)) {
      sceneObj = this.cache.get(name).clone(true);
    } else {
      try {
        if (!this.pending.has(name)) {
          this.pending.set(name, this.loader.loadAsync(this.base(`models/${name}.glb`)));
        }
        const gltf = await this.pending.get(name);
        this.cache.set(name, gltf.scene);
        sceneObj = gltf.scene.clone(true);
      } catch (err) {
        this.errors.push({ name, error: err?.message || 'Error cargando GLB' });
        console.warn(`Modelo no disponible (${name}), usando fallback procedural`, err);
        sceneObj = this._createFallback(fallbackColor);
      }
    }

    sceneObj.position.set(x, height, z);
    sceneObj.rotation.y = rotationY;
    sceneObj.scale.setScalar(scale);
    sceneObj.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });

    this.scene.add(sceneObj);
    return sceneObj;
  }

  _createFallback(color) {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.08 })
    );
    mesh.position.y = 0.325;
    group.add(mesh);
    return group;
  }
}
