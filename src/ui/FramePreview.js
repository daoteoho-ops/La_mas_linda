import * as THREE from 'three';

const THEMES = {
  sunrise: { bg1: '#23192d', bg2: '#c97b63', accent: '#ffd591', icon: 'sun' },
  morning: { bg1: '#1c2541', bg2: '#9a7aa0', accent: '#f6d5a8', icon: 'sun' },
  constellation: { bg1: '#0a1026', bg2: '#1d2b53', accent: '#f7e6ad', icon: 'stars' },
  galaxy: { bg1: '#0d0b21', bg2: '#2d1e4f', accent: '#d8b4fe', icon: 'stars' },
  heart: { bg1: '#26121b', bg2: '#5c2338', accent: '#f4a3b4', icon: 'heart' },
  'rose-galaxy': { bg1: '#110f24', bg2: '#3f1d38', accent: '#f28b9c', icon: 'flower' },
  letter: { bg1: '#262018', bg2: '#4d3e2d', accent: '#e5c687', icon: 'letter' },
  'garden-notes': { bg1: '#16241b', bg2: '#35523c', accent: '#d6e3b5', icon: 'flower' },
  boat: { bg1: '#0b1d33', bg2: '#1b4965', accent: '#cae9ff', icon: 'boat' },
  original: { bg1: '#1d241b', bg2: '#495a42', accent: '#e8c488', icon: 'flower' }
};

export function createFramePreviewTexture(item) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const t = THEMES[item.theme] || THEMES.letter;

  // Fondo degradado
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, t.bg1);
  grad.addColorStop(1, t.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Paspartú interior sutil
  ctx.strokeStyle = 'rgba(235, 218, 185, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  // Estrellitas de ambiente
  ctx.fillStyle = 'rgba(255, 245, 220, 0.45)';
  for (let i = 0; i < 24; i++) {
    const sx = ((i * 97) % 420) + 46;
    const sy = ((i * 137) % 340) + 52;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ilustración central según tema
  const cx = canvas.width / 2;
  const cy = 265;
  ctx.save();
  ctx.strokeStyle = t.accent;
  ctx.fillStyle = t.accent;
  ctx.lineWidth = 3;

  if (t.icon === 'sun') {
    ctx.beginPath();
    ctx.arc(cx, cy + 20, 62, Math.PI, 0);
    ctx.fillStyle = 'rgba(255, 213, 145, 0.32)';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 115, cy + 22);
    ctx.lineTo(cx + 115, cy + 22);
    ctx.stroke();
  } else if (t.icon === 'stars') {
    const pts = [
      [cx - 75, cy + 15],
      [cx - 20, cy - 45],
      [cx + 35, cy - 20],
      [cx + 80, cy - 60],
      [cx + 25, cy + 45]
    ];
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    pts.forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (t.icon === 'heart') {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 45);
    ctx.bezierCurveTo(cx - 90, cy - 10, cx - 55, cy - 85, cx, cy - 35);
    ctx.bezierCurveTo(cx + 55, cy - 85, cx + 90, cy - 10, cx, cy + 45);
    ctx.fillStyle = 'rgba(244, 163, 180, 0.28)';
    ctx.fill();
    ctx.stroke();
  } else if (t.icon === 'flower') {
    for (let a = 0; a < 6; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(ang) * 28,
        cy - 10 + Math.sin(ang) * 28,
        24,
        14,
        ang,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(242, 139, 156, 0.25)';
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.icon === 'boat') {
    ctx.beginPath();
    ctx.moveTo(cx - 75, cy + 25);
    ctx.lineTo(cx + 75, cy + 25);
    ctx.lineTo(cx + 50, cy + 55);
    ctx.lineTo(cx - 50, cy + 55);
    ctx.closePath();
    ctx.fillStyle = 'rgba(202, 233, 255, 0.22)';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 25);
    ctx.lineTo(cx, cy - 60);
    ctx.lineTo(cx + 55, cy + 12);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.strokeRect(cx - 62, cy - 42, 124, 84);
    ctx.beginPath();
    ctx.moveTo(cx - 62, cy - 42);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx + 62, cy - 42);
    ctx.stroke();
  }
  ctx.restore();

  // Categoría y título del recuerdo
  ctx.fillStyle = t.accent;
  ctx.font = '600 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((item.category || 'Recuerdo').toUpperCase(), cx, 445);

  ctx.fillStyle = '#f6efe2';
  ctx.font = '400 32px Georgia, serif';
  wrapText(ctx, item.title, cx, 495, 410, 38);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currY);
}
