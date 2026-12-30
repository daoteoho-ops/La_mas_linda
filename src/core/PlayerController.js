import * as THREE from 'three';
import nipplejs from 'nipplejs';

export class PlayerController {
  constructor(camera, canvas, collisionManager, walkableSurface = null) {
    this.camera = camera;
    this.canvas = canvas;
    this.collisions = collisionManager;
    this.walkableSurface = walkableSurface;
    this.position = new THREE.Vector3(0, 0, 4.5);
    this.yaw = 0;
    this.pitch = 0;
    this.keys = new Set();
    this.enabled = false;
    this.pointerLocked = false;
    this.velocity = new THREE.Vector3();
    this.touchMove = { x: 0, y: 0 };
    this.eye = 1.62;
    this._joystickCreated = false;
    this._lookId = null;
    this._bind();
  }

  initTouchControls() {
    if (this._joystickCreated) return;
    const isTouchCapable =
      matchMedia('(pointer:coarse)').matches ||
      matchMedia('(hover:none)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;
    if (!isTouchCapable) return;

    const joystickZone = document.querySelector('#joystick');
    if (joystickZone) {
      this._joystickCreated = true;
      const size = window.innerWidth < 380 || window.innerHeight < 420 ? 110 : 126;
      const half = `${Math.round(size / 2)}px`;
      nipplejs
        .create({
          zone: joystickZone,
          mode: 'static',
          position: { left: half, top: half },
          size,
          color: 'rgba(230,218,196,.78)'
        })
        .on('move', (_e, d) => {
          if (!this.enabled) return;
          this.touchMove.x = d.vector.x;
          this.touchMove.y = d.vector.y;
        })
        .on('end', () => {
          this.touchMove.x = 0;
          this.touchMove.y = 0;
        });
    }
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    document.addEventListener('mousemove', (e) => {
      if (this.pointerLocked && this.enabled) {
        this.yaw -= e.movementX * 0.0021;
        this.pitch -= e.movementY * 0.0021;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    this.canvas.addEventListener('click', () => {
      if (this.enabled && !this.pointerLocked && matchMedia('(pointer:fine)').matches) {
        this.canvas.requestPointerLock?.();
      }
    });

    const lookZone = document.querySelector('#lookZone');
    const isTouchCapable =
      matchMedia('(pointer:coarse)').matches ||
      matchMedia('(hover:none)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;

    if (isTouchCapable && lookZone) {
      let lastX = 0;
      let lastY = 0;

      lookZone.addEventListener(
        'touchstart',
        (e) => {
          if (!this.enabled || this._lookId !== null) return;
          const t = e.changedTouches[0];
          if (!t) return;
          this._lookId = t.identifier;
          lastX = t.clientX;
          lastY = t.clientY;
          e.preventDefault();
        },
        { passive: false }
      );

      lookZone.addEventListener(
        'touchmove',
        (e) => {
          if (this._lookId === null || !this.enabled) return;
          const t = [...e.changedTouches].find((item) => item.identifier === this._lookId);
          if (!t) return;
          this.yaw -= (t.clientX - lastX) * 0.0045;
          this.pitch -= (t.clientY - lastY) * 0.0045;
          this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
          lastX = t.clientX;
          lastY = t.clientY;
          e.preventDefault();
        },
        { passive: false }
      );

      const endLook = (e) => {
        if (this._lookId === null) return;
        if ([...e.changedTouches].some((item) => item.identifier === this._lookId)) {
          this._lookId = null;
        }
      };
      lookZone.addEventListener('touchend', endLook, { passive: true });
      lookZone.addEventListener('touchcancel', endLook, { passive: true });
    }
  }

  enable() {
    this.enabled = true;
    document.querySelector('#hud')?.classList.remove('controls-disabled');
  }

  disable() {
    this.enabled = false;
    this.keys.clear();
    this.velocity.set(0, 0, 0);
    this.touchMove.x = 0;
    this.touchMove.y = 0;
    this._lookId = null;
    document.querySelector('#hud')?.classList.add('controls-disabled');
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  setPosition(x, z, yaw = this.yaw, pitch = 0, y = null) {
    const resolvedY = y !== null ? y : this.walkableSurface ? this.walkableSurface.getHeightAt(x, z, this.position.y) : 0;
    this.position.set(x, resolvedY, z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.updateCamera();
  }

  updateCamera() {
    this.camera.position.set(this.position.x, this.position.y + this.eye, this.position.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  update(dt) {
    if (!this.enabled) return;

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const wish = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) wish.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) wish.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) wish.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) wish.sub(right);

    wish.addScaledVector(forward, this.touchMove.y).addScaledVector(right, this.touchMove.x);

    const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 3.1 : 1.9;
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);

    this.velocity.lerp(wish, Math.min(1, dt * 10));
    if (this.velocity.lengthSq() < 0.0004) this.velocity.set(0, 0, 0);

    const steps = dt > 0.02 ? 2 : 1;
    const subDt = dt / steps;
    for (let s = 0; s < steps; s++) {
      const nx = this.position.x + this.velocity.x * subDt;
      const nz = this.position.z + this.velocity.z * subDt;
      const currY = this.position.y;

      if (!this.collisions.isBlocked(nx, this.position.z, 0.28, currY)) this.position.x = nx;
      if (!this.collisions.isBlocked(this.position.x, nz, 0.28, currY)) this.position.z = nz;

      if (this.walkableSurface) {
        const targetY = this.walkableSurface.getHeightAt(this.position.x, this.position.z, this.position.y);
        this.position.y += (targetY - this.position.y) * Math.min(1, subDt * 22);
      }
    }

    this.updateCamera();
  }
}
