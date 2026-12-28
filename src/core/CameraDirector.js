import * as THREE from 'three';
import gsap from 'gsap';

export class CameraDirector {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;
    this.savedState = null;
    this.active = false;
  }

  focusOn(targetPos, offset = new THREE.Vector3(0, 0.75, 1.35), duration = 0.7) {
    if (this.active) return Promise.resolve();
    this.active = true;
    this.player.disable();

    this.savedState = {
      position: this.camera.position.clone(),
      yaw: this.player.yaw,
      pitch: this.player.pitch
    };

    const dest = targetPos.clone().add(offset);
    const lookMatrix = new THREE.Matrix4().lookAt(dest, targetPos, new THREE.Vector3(0, 1, 0));
    const targetQuat = new THREE.Quaternion().setFromRotationMatrix(lookMatrix);
    const targetEuler = new THREE.Euler().setFromQuaternion(targetQuat, 'YXZ');

    return new Promise((resolve) => {
      gsap.to(this.camera.position, {
        x: dest.x,
        y: dest.y,
        z: dest.z,
        duration,
        ease: 'power2.out'
      });
      gsap.to(this.camera.rotation, {
        x: targetEuler.x,
        y: targetEuler.y,
        z: 0,
        duration,
        ease: 'power2.out',
        onComplete: resolve
      });
    });
  }

  restore(duration = 0.55) {
    if (!this.savedState) {
      this.active = false;
      this.player.enable();
      return Promise.resolve();
    }

    const { position, yaw, pitch } = this.savedState;
    this.savedState = null;

    return new Promise((resolve) => {
      gsap.to(this.camera.position, {
        x: position.x,
        y: position.y,
        z: position.z,
        duration,
        ease: 'power2.inOut'
      });
      gsap.to(this.camera.rotation, {
        x: pitch,
        y: yaw,
        z: 0,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          this.active = false;
          this.player.yaw = yaw;
          this.player.pitch = pitch;
          this.player.enable();
          resolve();
        }
      });
    });
  }
}
