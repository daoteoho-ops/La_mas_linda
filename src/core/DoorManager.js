import * as THREE from 'three';
import gsap from 'gsap';
import { getDoorColliderBounds, getDoorPivotPosition } from '../data/houseLayout.js';

export class DoorManager {
  constructor(collisions, audioManager = null, player = null) {
    this.collisions = collisions;
    this.audio = audioManager;
    this.player = player;
    this.doors = [];
  }

  create(config) {
    const {
      id,
      label,
      lockedLabel,
      from,
      to,
      x,
      z,
      hinge = 'left',
      width = 1.5,
      closedRotationY = 0,
      openRotationY = -Math.PI * 0.48,
      locked = false,
      onOpen
    } = config;

    const pivotPos = getDoorPivotPosition({ x, z, width, orientation: config.orientation || 'EW', hinge });
    const pivot = new THREE.Group();
    pivot.position.set(pivotPos.x, 0, pivotPos.z);
    pivot.rotation.y = closedRotationY;

    const doorOffsetX = hinge === 'left' ? width / 2 : -width / 2;
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, 2.45, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x6f4a31, roughness: 0.55, metalness: 0.05 })
    );
    doorMesh.position.set(doorOffsetX, 1.225, 0);
    doorMesh.castShadow = true;
    doorMesh.receiveShadow = true;
    pivot.add(doorMesh);

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.82, 1.65, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x7e573b, roughness: 0.6 })
    );
    panel.position.set(doorOffsetX, 1.25, 0);
    pivot.add(panel);

    const handle = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xd6b474, roughness: 0.3, metalness: 0.7 })
    );
    const handleX = hinge === 'left' ? width * 0.88 : -width * 0.88;
    handle.position.set(handleX, 1.05, 0.08);
    const handleBack = handle.clone();
    handleBack.position.z = -0.08;
    pivot.add(handle, handleBack);

    const bounds = getDoorColliderBounds({ x, z, width, orientation: config.orientation || 'EW' });
    const collider = this.collisions.addBox(bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ, true, 0, 2.6);

    // Colisionador para la hoja cuando la puerta está abierta (evita atravesar la madera)
    const openAngle = openRotationY;
    const endX = pivotPos.x + Math.cos(openAngle) * (hinge === 'left' ? width : -width);
    const endZ = pivotPos.z - Math.sin(openAngle) * (hinge === 'left' ? width : -width);
    const openCollider = this.collisions.addBox(
      Math.min(pivotPos.x, endX) - 0.14,
      Math.max(pivotPos.x, endX) + 0.14,
      Math.min(pivotPos.z, endZ) - 0.14,
      Math.max(pivotPos.z, endZ) + 0.14,
      false,
      0,
      2.6
    );

    const item = {
      id,
      from,
      to,
      x,
      z,
      width,
      orientation: config.orientation || 'EW',
      hinge,
      closedRotationY,
      openRotationY,
      object3D: pivot,
      pivot,
      door: doorMesh,
      collider,
      openCollider,
      range: 2.6,
      enabled: true,
      open: false,
      locked,
      unlockedLabel: label,
      lockedLabel: lockedLabel || `${label} · bloqueada`,
      get label() {
        return this.locked ? this.lockedLabel : this.unlockedLabel;
      },
      set label(val) {
        this.unlockedLabel = val;
      },
      roomId: from || 'hall',
      onOpen,
      onInteract: () => this.toggle(item)
    };

    this.doors.push(item);
    return item;
  }

  setLocked(id, locked) {
    const door = this.doors.find((d) => d.id === id);
    if (!door) return false;
    door.locked = locked;
    return true;
  }

  toggle(item) {
    if (item.locked) {
      this.audio?.playDoorSound?.(false, true);
      return false;
    }

    // Evita atrapar al jugador dentro del colisionador al cerrar
    if (item.open && this.player && item.collider) {
      const p = this.player.position;
      if (this.collisions.intersectsBox(p.x, p.z, item.collider, 0.34)) {
        return false;
      }
    }

    item.open = !item.open;
    const targetY = item.open ? item.openRotationY : item.closedRotationY;
    gsap.killTweensOf(item.pivot.rotation);
    gsap.to(item.pivot.rotation, {
      y: targetY,
      duration: 0.6,
      ease: 'power2.inOut'
    });

    if (item.collider) {
      item.collider.solid = !item.open;
    }
    if (item.openCollider) {
      item.openCollider.solid = item.open;
    }

    this.audio?.playDoorSound?.(item.open, false);
    item.onOpen?.(item.open);
    return true;
  }
}
