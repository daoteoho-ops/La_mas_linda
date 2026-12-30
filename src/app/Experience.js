import * as THREE from 'three';
import { CONFIG } from './Config.js';
import { DOORS, SPAWN, findRoomAt } from '../data/houseLayout.js';
import { experienceRegistry } from '../data/experienceRegistry.js';
import { ALBUM_PAGES, PROJECTOR_SLIDES } from '../data/memoryContent.js';
import { PlayerController } from '../core/PlayerController.js';
import { CollisionManager } from '../core/CollisionManager.js';
import { InteractionManager } from '../core/InteractionManager.js';
import { DoorManager } from '../core/DoorManager.js';
import { AudioManager } from '../core/AudioManager.js';
import { AssetLoader } from '../core/AssetLoader.js';
import { CameraDirector } from '../core/CameraDirector.js';
import { WorldBuilder } from '../core/WorldBuilder.js';
import { RoomState } from '../core/RoomState.js';
import { Minimap2D } from '../ui/Minimap2D.js';
import { MemoryViewer } from '../ui/MemoryViewer.js';
import { CardViewer } from '../ui/CardViewer.js';
import { BibleReader } from '../ui/BibleReader.js';
import { PwaManager } from '../ui/PwaManager.js';
import { createFramePreviewTexture } from '../ui/FramePreview.js';
import { GardenSky } from '../scene/GardenSky.js';
import { BedroomDecor } from '../scene/BedroomDecor.js';
import { BirthdayRoomDecor } from '../scene/BirthdayRoomDecor.js';
import { LibraryScene } from '../scene/LibraryScene.js';
import { PondBuilder } from '../scene/PondBuilder.js';
import { TelescopeBuilder } from '../scene/TelescopeBuilder.js';
import { GardenFlowerBeds } from '../scene/GardenFlowerBeds.js';
import { ArmillarySphereBuilder } from '../scene/ArmillarySphereBuilder.js';
import { GardenStaircase } from '../scene/GardenStaircase.js';
import { WalkableSurface } from '../scene/WalkableSurface.js';

export class Experience {
  constructor(onProgress = null) {
    this.onProgress = onProgress;
    this.canvas = document.querySelector('#world');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x17130f);
    this.scene.fog = new THREE.Fog(0x17130f, 12, 46);

    this.camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.05, 260);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this._updateRendererSize();
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !matchMedia('(max-width:900px)').matches;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.collisions = new CollisionManager();
    this.walkableSurface = new WalkableSurface();
    this.player = new PlayerController(this.camera, this.canvas, this.collisions, this.walkableSurface);
    this.player.setPosition(SPAWN.x, SPAWN.z, SPAWN.yaw);

    this.interactions = new InteractionManager(this.camera, this.player);
    this.player.requestInteract = () => this.interactions.interact();

    this.audio = new AudioManager((p) => this.base(p), CONFIG.audio);
    this.audio.onStateChange = (state) => this._syncAudioUI(state);

    this.doors = new DoorManager(this.collisions, this.audio, this.player);
    this.assets = new AssetLoader(this.scene, (p) => this.base(p));
    this.cameraDirector = new CameraDirector(this.camera, this.player);
    this.roomState = new RoomState(() => this._onStateChange());

    this.worldBuilder = new WorldBuilder(this.scene, this.collisions, this.interactions);
    this.gardenSky = new GardenSky(this.scene);
    this.pondBuilder = new PondBuilder(this.scene, this.collisions);
    this.telescopeBuilder = new TelescopeBuilder(this.scene, this.collisions);
    this.gardenFlowerBeds = new GardenFlowerBeds(this.scene, this.collisions);
    this.armillaryBuilder = new ArmillarySphereBuilder(this.scene, this.collisions);
    this.gardenStaircase = new GardenStaircase(this);
    this.bedroomDecor = new BedroomDecor(this);
    this.birthdayDecor = new BirthdayRoomDecor(this);
    this.libraryScene = new LibraryScene(this);

    this.minimap = new Minimap2D(document.querySelector('#mapCanvas'), this.roomState, this.doors);
    this.memoryViewer = new MemoryViewer((p) => this.base(p), this.audio, this.player, this.roomState);
    this.memoryViewer.onUnlockCallback = () => this._notify('Se desbloqueó la puerta discreta del pasadizo');
    this.cardViewer = new CardViewer(this.cameraDirector, this.player);
    this.bibleReader = new BibleReader(this.cameraDirector, this.player);
    this.pwa = new PwaManager();

    this.paused = false;
    this.entered = false;
    this.loadedZones = new Set();
    this.placedObjects = [];
    this.clock = new THREE.Clock();

    this._buildArchitecture();
    this._buildGalleryFrames();
    this._bindUI();
    this._bindKeys();
    this._bindResize();
    this._onStateChange();
    this.animate();
  }

  base(name) {
    return `${import.meta.env.BASE_URL}${name}`;
  }

  /**
   * API inequívoca de posicionamiento 3D:
   * (x, z) en el plano horizontal y height en el eje Y vertical (0 = suelo).
   */
  async placeModelAt(name, x, z, scale = 1, height = 0, rotationY = 0, colliderHalf = null) {
    const model = await this.assets.loadModel(name, { x, z, height, scale, rotationY });
    this.placedObjects.push({ name, x, z, height, scale, object: model });
    if (colliderHalf) {
      this.collisions.addBox(x - colliderHalf.x, x + colliderHalf.x, z - colliderHalf.z, z + colliderHalf.z, true);
    }
    return model;
  }

  _buildArchitecture() {
    this.worldBuilder.build();

    for (const doorCfg of DOORS) {
      const isSecret = doorCfg.id === 'door-secret';
      const door = this.doors.create({
        ...doorCfg,
        locked: isSecret ? !this.roomState.secretUnlocked : doorCfg.locked
      });
      this.scene.add(door.object3D);
      this.interactions.register(door);
    }

    // Camino de piedra refinado desde la puerta del jardín hacia el fondo
    const pathTone = [0x7d7668, 0x736c5e, 0x857e70];
    for (let i = 0; i < 6; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.42 + (i % 2) * 0.12, 0.05, 0.78),
        new THREE.MeshStandardMaterial({ color: pathTone[i % pathTone.length], roughness: 0.9 })
      );
      step.position.set((i % 2 === 0 ? 1 : -1) * 0.04, 0.015, -7.2 - i * 1.35);
      step.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.03;
      step.receiveShadow = true;
      this.scene.add(step);
    }
    for (const [lx, lz] of [
      [-1.0, -8.5],
      [1.0, -11.2],
      [-1.0, -13.9]
    ]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.04, 0.38, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b352f, roughness: 0.6 })
      );
      post.position.set(lx, 0.19, lz);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffe0a3 })
      );
      bulb.position.set(lx, 0.4, lz);
      this.scene.add(post, bulb);
    }
    const pathGlow = new THREE.PointLight(0xffcf88, 0.55, 8, 1.8);
    pathGlow.position.set(0, 0.65, -10.5);
    this.scene.add(pathGlow);

    // Estanque orgánico, cultivos florales (tulipanes/girasoles) y escalera transitable al techo
    this.pondBuilder.build(-3.2, -14.5);
    this.gardenFlowerBeds.build();
    this.gardenStaircase.build();
  }

  openAlbum(focusTarget) {
    this.roomState.markMemoryVisited('album');
    this.cardViewer.open(ALBUM_PAGES, {
      focusTarget,
      focusOffset: new THREE.Vector3(0, 0.55, -0.95)
    });
  }

  _buildBirthdayCake(x, z, baseY = 0.76) {
    const cake = new THREE.Group();
    cake.position.set(x, baseY, z);

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.025, 24),
      new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.35, metalness: 0.15 })
    );
    plate.position.y = 0.0125;

    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.22, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xf4e4c9, roughness: 0.65 })
    );
    tier1.position.y = 0.095;

    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.15, 0.11, 24),
      new THREE.MeshStandardMaterial({ color: 0xd9a79c, roughness: 0.6 })
    );
    tier2.position.y = 0.22;

    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: 0xfff5dc, roughness: 0.4 })
    );
    candle.position.y = 0.32;

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffc66b })
    );
    flame.scale.set(0.7, 1.35, 0.7);
    flame.position.y = 0.38;

    const glow = new THREE.PointLight(0xffb866, 0.6, 3.2, 1.8);
    glow.position.y = 0.42;

    cake.add(plate, tier1, tier2, candle, flame, glow);
    cake.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(cake);
    return cake;
  }

  async initInitialScene() {
    this.onProgress?.(0.4, 'Cargando entrada y puertas...');
    await this._loadZone('hall');
    this.onProgress?.(0.85, 'Preparando ambientación...');
    // Carga progresiva del resto de habitaciones en segundo plano sin bloquear el inicio
    Promise.all([
      this._loadZone('bedroom'),
      this._loadZone('library'),
      this._loadZone('garden'),
      this._loadZone('secret')
    ]).catch((e) => console.warn('Carga secundaria parcial:', e));
  }

  async _loadZone(zoneId) {
    if (this.loadedZones.has(zoneId)) return;
    this.loadedZones.add(zoneId);

    if (zoneId === 'hall') {
      await Promise.all([
        this.placeModelAt('potted_plant', -2.3, 4.8, 0.85, 0, 0),
        this.placeModelAt('potted_plant', 2.3, 4.8, 0.85, 0, 0.4),
        this.placeModelAt('wall_clock', 2.88, -3.2, 0.9, 2.05, -Math.PI / 2),
        this.placeModelAt('garden_lantern', -1.2, -5.85, 0.75, 2.1, 0),
        this.placeModelAt('garden_lantern', 1.2, -5.85, 0.75, 2.1, 0)
      ]);
      return;
    }

    if (zoneId === 'bedroom') {
      await this.bedroomDecor.build();
      return;
    }

    if (zoneId === 'library') {
      await this.libraryScene.build();
      return;
    }

    if (zoneId === 'garden') {
      const [bench, tree, boat] = await Promise.all([
        this.placeModelAt('garden_bench', 2.8, -11.5, 1.0, 0, -Math.PI / 2, { x: 0.5, z: 0.9 }),
        this.placeModelAt('garden_tree', 4.6, -15.6, 1.1, 0, 0, { x: 0.6, z: 0.6 }),
        this.placeModelAt('memory_boat', -3.2, -14.5, 0.85, 0.045, 0.3)
      ]);
      await this.placeModelAt('garden_arch', 0, -6.4, 1.0, 0, 0);
      const telescope = this.telescopeBuilder.build(3.6, -14.6, -0.55);
      const armillary = this.armillaryBuilder.build(-1.2, -11.2);

      if (bench) this.interactions.addOccluder(bench);
      if (tree) this.interactions.addOccluder(tree);
      if (boat) this.pondBuilder.attachBoat(boat);

      if (telescope) {
        this.interactions.register({
          id: 'telescope',
          label: 'Explorar galaxia por el telescopio',
          object3D: telescope,
          range: 3.0,
          roomId: 'garden',
          onInteract: () => this.memoryViewer.open('experiencias/jardin/galaxia-telescopio-dayanna.html', 'galaxy')
        });
      }
      if (boat) {
        this.interactions.register({
          id: 'boat',
          label: 'Recordar el barquito',
          object3D: boat,
          range: 3.4,
          roomId: 'garden',
          onInteract: () => this.memoryViewer.open('archivo/unbarquito.html', 'boat')
        });
      }
      if (armillary) {
        this.interactions.register({
          id: 'armillary',
          label: 'Esfera Armilar Celestial (Ara Coeli)',
          object3D: armillary,
          range: 2.8,
          roomId: 'garden',
          onInteract: () =>
            this.memoryViewer.open('experiencias/jardin/esfera-armilar-dayanna.html', 'boat-stars')
        });
      }
      return;
    }

    if (zoneId === 'secret') {
      await this.birthdayDecor.build();
    }
  }

  /**
   * Coloca las experiencias exclusivas de la galería (las que ya se abren en
   * habitación principal o jardín no se repiten aquí) con vista previa ilustrada.
   */
  _buildGalleryFrames() {
    const galleryItems = experienceRegistry.filter((item) => item.location === 'gallery');
    const northItems = galleryItems.slice(0, 4);
    const eastItems = galleryItems.slice(4, 8);
    const southItems = galleryItems.slice(8, 12);

    northItems.forEach((item, idx) => {
      const x = 4.6 + idx * 1.95;
      this._createFrame(item, new THREE.Vector3(x, 1.65, -4.88), 0);
    });

    eastItems.forEach((item, idx) => {
      const z = -2.8 + idx * 1.9;
      this._createFrame(item, new THREE.Vector3(11.88, 1.65, z), -Math.PI / 2);
    });

    southItems.forEach((item, idx) => {
      const x = 10.2 - idx * 2.1;
      this._createFrame(item, new THREE.Vector3(x, 1.65, 4.88), Math.PI);
    });

    this._buildGalleryProjector();
  }

  _buildGalleryProjector() {
    // Pantalla de proyección en el espacio libre de la pared Sur (X = 5.4, Z = 4.88)
    const screenGroup = new THREE.Group();
    screenGroup.position.set(5.4, 1.72, 4.88);
    screenGroup.rotation.y = Math.PI;

    const screenBorder = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.48, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x2a231c, roughness: 0.65 })
    );
    const screenSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 1.28),
      new THREE.MeshStandardMaterial({
        color: 0xf4ecdc,
        emissive: 0x3b3122,
        emissiveIntensity: 0.45,
        roughness: 0.85
      })
    );
    screenSurface.position.z = 0.035;
    screenGroup.add(screenBorder, screenSurface);
    this.scene.add(screenGroup);

    // Proyector sobre pedestal frente a la pantalla (X = 5.4, Z = 2.65)
    const projector = new THREE.Group();
    projector.position.set(5.4, 0, 2.65);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x3b352f, roughness: 0.45, metalness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9ae78, roughness: 0.35, metalness: 0.7 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 18), metalMat);
    base.position.y = 0.025;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.08, 12), metalMat);
    pole.position.y = 0.56;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), metalMat);
    body.position.y = 1.15;

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 16), brassMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 1.15, 0.24);

    const lensGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.048, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe4b5 })
    );
    lensGlow.position.set(0, 1.15, 0.305);

    // Haz sutil de proyección hacia la pantalla
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 2.1, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe6ba,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 1.15, 1.35);

    projector.add(base, pole, body, lens, lensGlow, beam);
    projector.traverse((o) => {
      if (o.isMesh && o !== beam && o !== lensGlow) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(projector);
    this.collisions.addBox(5.1, 5.7, 2.35, 2.95, true);

    this.interactions.register({
      id: 'gallery-projector',
      label: 'Proyector de recuerdos',
      object3D: projector,
      range: 2.9,
      roomId: 'gallery',
      onInteract: () => {
        this.roomState.markMemoryVisited('gallery-projector');
        this.cardViewer.open(PROJECTOR_SLIDES, {
          focusTarget: new THREE.Vector3(5.4, 1.68, 4.85),
          focusOffset: new THREE.Vector3(0, -0.05, -2.05)
        });
      }
    });
  }

  _createFrame(item, position, rotationY) {
    const group = new THREE.Group();
    group.position.copy(position);
    group.rotation.y = rotationY;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 1.54, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x9b7a4f, roughness: 0.48, metalness: 0.12 })
    );
    const previewTexture = createFramePreviewTexture(item);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 1.34),
      new THREE.MeshStandardMaterial({ map: previewTexture, roughness: 0.65 })
    );
    art.position.z = 0.045;
    group.add(frame, art);
    this.scene.add(group);

    this.interactions.register({
      id: `frame-${item.id}`,
      label: `${item.title} (${item.category})`,
      object3D: group,
      range: 3.1,
      roomId: 'gallery',
      onInteract: () => this.memoryViewer.open(item.file, item.id)
    });
  }

  _bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE' && this.player.enabled) {
        this.interactions.interact();
      } else if (e.code === 'KeyF' && this.entered) {
        this.toggleMap();
      } else if (e.code === 'Escape') {
        if (this.memoryViewer.isOpen) {
          this.memoryViewer.close();
        } else if (this.bibleReader.isOpen) {
          this.bibleReader.close();
        } else if (this.cardViewer.isOpen) {
          this.cardViewer.close();
        } else if (this.entered) {
          this.togglePause(!this.paused);
        }
      }
    });
  }

  _bindUI() {
    const debugBtn = document.querySelector('#debugUnlock');
    if (debugBtn) {
      debugBtn.hidden = true;
    }

    const accessForm = document.querySelector('#accessForm');
    const accessInput = document.querySelector('#accessKey');
    const accessError = document.querySelector('#accessError');
    const ACCESS_CODE = 'Diosteama';

    accessForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const enteredCode = (accessInput?.value || '').trim();
      if (enteredCode !== ACCESS_CODE) {
        if (accessError) accessError.hidden = false;
        accessInput?.focus();
        accessInput?.select();
        return;
      }
      if (accessError) accessError.hidden = true;
      this.entered = true;
      document.querySelector('#intro').classList.add('done');
      document.querySelector('#hud').hidden = false;
      this.player.initTouchControls();
      this.player.enable();
      this.player.setPosition(SPAWN.x, SPAWN.z, SPAWN.yaw);
      document.querySelector('#loading').classList.add('done');
      this._showControlsHint();
      if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) {
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          }
        } catch {}
        try {
          await window.screen?.orientation?.lock?.('landscape');
        } catch {}
      }
      if (matchMedia('(pointer:fine)').matches) {
        setTimeout(() => this.canvas.requestPointerLock?.(), 200);
      }
      this.audio.startAmbient();
    });

    document.querySelector('#dismissRotateHint')?.addEventListener('click', () => {
      document.querySelector('#rotateHint')?.classList.add('dismissed');
    });

    document.querySelector('#pauseButton')?.addEventListener('click', () => this.togglePause(true));
    document.querySelector('#resumeButton')?.addEventListener('click', () => this.togglePause(false));
    document.querySelector('#interactMobile')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactions.interact();
    });
    document.querySelector('#mapToggle')?.addEventListener('click', () => this.toggleMap());

    document.querySelector('#resetProgress')?.addEventListener('click', () => {
      this.roomState.reset();
      location.reload();
    });

    document.querySelector('#audioButton')?.addEventListener('click', () => this.audio.toggleMute());
    document.querySelector('#volume')?.addEventListener('input', (e) => this.audio.setVolume(e.target.value));
  }

  _bindResize() {
    const handleResize = () => {
      this._updateRendererSize();
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
  }

  _updateRendererSize() {
    const isMobile = window.innerWidth < 900;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  _showControlsHint() {
    const hint = document.querySelector('#controlsHint');
    if (!hint) return;
    hint.hidden = false;
    setTimeout(() => {
      hint.hidden = true;
    }, 5500);
  }

  _notify(message) {
    const prompt = document.querySelector('#prompt');
    if (!prompt) return;
    prompt.textContent = message;
    prompt.classList.add('visible');
    clearTimeout(this._notifyTimer);
    this._notifyTimer = setTimeout(() => {
      if (!this.interactions.hovered) prompt.classList.remove('visible');
    }, 3200);
  }

  _syncAudioUI(state) {
    const btn = document.querySelector('#audioButton');
    const status = document.querySelector('#audioStatusText');
    if (btn) {
      btn.classList.toggle('muted', state.muted || !state.playing);
      btn.textContent = state.muted ? '×' : '♪';
    }
    if (status) {
      if (state.lastError) status.textContent = `Audio: ${state.lastError}`;
      else if (state.muted) status.textContent = 'Audio silenciado';
      else status.textContent = state.playing ? 'Música sonando' : 'Música en pausa';
    }
  }

  _onStateChange() {
    this.doors.setLocked('door-secret', !this.roomState.secretUnlocked);
    this.minimap.draw(this.player.position, this.player.yaw, true);
  }

  toggleMap() {
    document.querySelector('#minimap')?.classList.toggle('collapsed');
  }

  togglePause(on) {
    this.paused = on;
    const panel = document.querySelector('#pausePanel');
    if (panel) panel.hidden = !on;
    if (on) {
      this.player.disable();
    } else if (!this.memoryViewer.isOpen && !this.cardViewer.isOpen && !this.bibleReader.isOpen) {
      this.player.enable();
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    if (
      !this.paused &&
      !this.memoryViewer.isOpen &&
      !this.cardViewer.isOpen &&
      !this.bibleReader.isOpen &&
      !this.cameraDirector.active
    ) {
      this.player.update(dt);
    }

    this.gardenSky.update(elapsed, dt);
    this.pondBuilder.update(elapsed, this.gardenSky.reducedMotion);
    this.gardenFlowerBeds.update(elapsed, this.gardenSky.reducedMotion);
    this.armillaryBuilder.update(dt, this.gardenSky.reducedMotion);
    this.gardenStaircase.update(this.player.position.y, elapsed, this.gardenSky.reducedMotion);
    this.birthdayDecor.update(dt);
    this.interactions.update();

    const hovered = this.interactions.hovered;
    const prompt = document.querySelector('#prompt');
    const mobileBtn = document.querySelector('#interactMobile');
    if (mobileBtn) {
      mobileBtn.classList.toggle('ready', Boolean(hovered));
    }
    if (prompt && !this._notifyTimer) {
      if (hovered) {
        prompt.textContent = hovered.locked ? hovered.label : `E · ${hovered.label}`;
        prompt.classList.add('visible');
      } else {
        prompt.classList.remove('visible');
      }
    } else if (prompt && hovered) {
      prompt.textContent = hovered.locked ? hovered.label : `E · ${hovered.label}`;
      prompt.classList.add('visible');
    }

    const room = findRoomAt(this.player.position.x, this.player.position.z);
    if (room) {
      const mapRoom = document.querySelector('#mapRoom');
      const badge = document.querySelector('#roomBadge b');
      if (mapRoom) mapRoom.textContent = room.name;
      if (badge) badge.textContent = room.name;
      this.roomState.markDiscovered(room.id);

      // Ajuste sutil de exposición al salir al jardín nocturno
      const targetExposure = room.indoor ? 1.05 : 0.92;
      this.renderer.toneMappingExposure += (targetExposure - this.renderer.toneMappingExposure) * Math.min(1, dt * 3);
    }

    this.minimap.draw(this.player.position, this.player.yaw);
    this.renderer.render(this.scene, this.camera);
  }
}
