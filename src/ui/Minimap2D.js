import { ROOMS, WALLS, getLayoutBoundingBox } from '../data/houseLayout.js';

export class Minimap2D {
  constructor(canvas, roomState, doorsManager) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.roomState = roomState;
    this.doorsManager = doorsManager;
    this.bbox = getLayoutBoundingBox();
    this.lastSignature = '';
  }

  _project(x, z) {
    const pad = 12;
    const w = this.canvas.width - pad * 2;
    const h = this.canvas.height - pad * 2;
    const scale = Math.min(w / this.bbox.width, h / this.bbox.depth);
    const offsetX = pad + (w - this.bbox.width * scale) / 2 - this.bbox.minX * scale;
    const offsetY = pad + (h - this.bbox.depth * scale) / 2 - this.bbox.minZ * scale;
    return {
      x: x * scale + offsetX,
      y: z * scale + offsetY,
      scale
    };
  }

  draw(playerPos, playerYaw, force = false) {
    const sig = `${playerPos.x.toFixed(2)},${playerPos.z.toFixed(2)},${playerYaw.toFixed(2)},${this.roomState.discovered.size},${this.roomState.secretUnlocked},${this.doorsManager.doors.map((d) => (d.open ? 1 : 0)).join('')}`;
    if (!force && sig === this.lastSignature) return;
    this.lastSignature = sig;

    const ctx = this.ctx;
    const { width, height } = this.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#181713';
    ctx.fillRect(0, 0, width, height);

    const { scale } = this._project(0, 0);

    // Habitaciones
    for (const r of ROOMS) {
      if (r.secret && !this.roomState.secretUnlocked) continue;
      const topLeft = this._project(r.x - r.w / 2, r.z - r.d / 2);
      const isDiscovered = this.roomState.discovered.has(r.id);

      ctx.fillStyle = isDiscovered
        ? r.indoor
          ? 'rgba(205, 190, 158, 0.25)'
          : 'rgba(116, 146, 108, 0.28)'
        : 'rgba(42, 40, 36, 0.65)';
      ctx.strokeStyle = isDiscovered ? 'rgba(224, 211, 180, 0.7)' : 'rgba(140, 132, 118, 0.35)';
      ctx.lineWidth = 1;
      ctx.fillRect(topLeft.x, topLeft.y, r.w * scale, r.d * scale);
      ctx.strokeRect(topLeft.x, topLeft.y, r.w * scale, r.d * scale);
    }

    // Muros simplificados
    ctx.fillStyle = 'rgba(235, 224, 200, 0.5)';
    for (const w of WALLS) {
      const isSecretWall = w.z > 6;
      if (isSecretWall && !this.roomState.secretUnlocked) continue;
      const tl = this._project(w.x - w.w / 2, w.z - w.d / 2);
      ctx.fillRect(tl.x, tl.y, Math.max(1.5, w.w * scale), Math.max(1.5, w.d * scale));
    }

    // Puertas y estado
    for (const d of this.doorsManager.doors) {
      const center = this._project(d.x, d.z);
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.fillStyle = d.locked ? '#d97b6c' : d.open ? '#8ecb8a' : '#e6be78';
      const len = d.width * scale;
      if (d.orientation === 'NS') {
        ctx.fillRect(-2, -len / 2, 4, len);
      } else {
        ctx.fillRect(-len / 2, -2, len, 4);
      }
      ctx.restore();
    }

    // Jugador
    const p = this._project(playerPos.x, playerPos.z);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-playerYaw);
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(-4, 4.5);
    ctx.lineTo(4, 4.5);
    ctx.closePath();
    ctx.fillStyle = '#e9bd78';
    ctx.fill();
    ctx.restore();
  }
}
