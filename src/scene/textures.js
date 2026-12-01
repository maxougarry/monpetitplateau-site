import * as THREE from 'three';

/**
 * Generates procedural warm light-oak tabletop textures (color + bump + roughness)
 * so the scene has realistic sunlit wood warmth with zero external image weight.
 */
export function createOakWoodTextures() {
  const size = 1024;

  // Color map
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  // Bump & roughness map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Base warm honey-oak fill
  ctx.fillStyle = '#CCA77C';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  const plankCount = 6;
  const plankH = size / plankCount;

  // Deterministic pseudo-random helper
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (rand() - 0.5) * 18;
    const r = Math.round(204 + toneShift);
    const g = Math.round(166 + toneShift * 0.88);
    const b = Math.round(124 + toneShift * 0.78);

    const grad = ctx.createLinearGradient(0, y0, size, y0 + plankH);
    grad.addColorStop(0, `rgb(${r}, ${g}, ${b})`);
    grad.addColorStop(0.5, `rgb(${r + 6}, ${g + 4}, ${b + 3})`);
    grad.addColorStop(1, `rgb(${r - 5}, ${g - 4}, ${b - 3})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, size, plankH);

    // Subtle longitudinal wood grain fibers
    const fiberCount = 95;
    for (let f = 0; f < fiberCount; f++) {
      const fy = y0 + rand() * plankH;
      const amp = 1.2 + rand() * 3.8;
      const freq = 0.004 + rand() * 0.008;
      const phase = rand() * Math.PI * 2;
      const dark = rand() > 0.35;

      ctx.beginPath();
      bCtx.beginPath();
      for (let x = 0; x <= size; x += 24) {
        const y = fy + Math.sin(x * freq + phase) * amp;
        if (x === 0) {
          ctx.moveTo(x, y);
          bCtx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
          bCtx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = dark
        ? `rgba(154, 114, 74, ${0.04 + rand() * 0.08})`
        : `rgba(255, 244, 226, ${0.05 + rand() * 0.07})`;
      ctx.lineWidth = 0.7 + rand() * 2.2;
      ctx.stroke();

      bCtx.strokeStyle = dark
        ? `rgba(115, 115, 115, ${0.15 + rand() * 0.2})`
        : `rgba(165, 165, 165, ${0.12 + rand() * 0.15})`;
      bCtx.lineWidth = 1.2;
      bCtx.stroke();
    }

    // Subtle cathedral grain ring in some planks
    if (rand() > 0.35) {
      const cx = rand() * size;
      const cy = y0 + plankH * (0.3 + rand() * 0.4);
      for (let k = 1; k <= 5; k++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 80 * k, 9 * k, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(148, 108, 68, ${0.045 - k * 0.006})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // Fine plank bevel seam
    ctx.fillStyle = 'rgba(126, 91, 58, 0.28)';
    ctx.fillRect(0, y0, size, 2);
    ctx.fillStyle = 'rgba(255, 246, 232, 0.22)';
    ctx.fillRect(0, y0 + 2, size, 1.5);

    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y0, size, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 3.2);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 3.2);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Generates a subtle linen-embossed cardboard texture like premium modern board games.
 */
export function createLinenCardboardBump() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 0, 2, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 12);
  return tex;
}

/**
 * Draws crisp silk-screened vector icon + subtle step number on each colored tile.
 */
export function createTileFaceTexture({ icon, step, inkHex }) {
  const w = 512;
  const h = 412;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Subtle inner framed border like a crafted board-game space
  const pad = 26;
  ctx.strokeStyle = inkHex === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(35,36,92,0.16)';
  ctx.lineWidth = 4;
  roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 42);
  ctx.stroke();

  // Small step badge in top-left corner
  ctx.fillStyle = inkHex === '#FFFFFF' ? 'rgba(255,255,255,0.72)' : 'rgba(35,36,92,0.62)';
  ctx.font = '700 34px "Baloo 2", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(step), 54, 46);

  // Centered crisp icon
  ctx.save();
  ctx.translate(w / 2, h / 2 + 6);
  ctx.strokeStyle = inkHex;
  ctx.fillStyle = inkHex;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (icon) {
    case 'scan': {
      // Corner brackets
      const bx = 76;
      const by = 54;
      const len = 28;
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx * bx, sy * (by - len));
        ctx.lineTo(sx * bx, sy * by);
        ctx.lineTo(sx * (bx - len), sy * by);
        ctx.stroke();
      });
      // Barcode bars
      const bars = [-40, -18, 2, 24, 42];
      const widths = [8, 13, 7, 13, 8];
      bars.forEach((x, idx) => {
        ctx.fillRect(x - widths[idx] / 2, -28, widths[idx], 56);
      });
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.bezierCurveTo(-18, 40, -72, 4, -72, -28);
      ctx.bezierCurveTo(-72, -58, -46, -74, -22, -74);
      ctx.bezierCurveTo(-6, -74, 0, -60, 0, -52);
      ctx.bezierCurveTo(0, -60, 6, -74, 22, -74);
      ctx.bezierCurveTo(46, -74, 72, -58, 72, -28);
      ctx.bezierCurveTo(72, 4, 18, 40, 0, 56);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'trophy': {
      // Cup
      ctx.beginPath();
      ctx.moveTo(-44, -56);
      ctx.lineTo(44, -56);
      ctx.lineTo(36, 0);
      ctx.quadraticCurveTo(32, 34, 0, 34);
      ctx.quadraticCurveTo(-32, 34, -36, 0);
      ctx.closePath();
      ctx.stroke();
      // Handles
      ctx.beginPath();
      ctx.moveTo(-44, -40);
      ctx.quadraticCurveTo(-74, -38, -68, -8);
      ctx.quadraticCurveTo(-64, 10, -37, 8);
      ctx.moveTo(44, -40);
      ctx.quadraticCurveTo(74, -38, 68, -8);
      ctx.quadraticCurveTo(64, 10, 37, 8);
      ctx.stroke();
      // Stem & base
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.lineTo(0, 60);
      ctx.moveTo(-34, 62);
      ctx.lineTo(34, 62);
      ctx.stroke();
      break;
    }
    case 'grid': {
      // 2x2 board game boxes
      const s = 48;
      const g = 18;
      [
        [-s - g / 2, -s - g / 2],
        [g / 2, -s - g / 2],
        [-s - g / 2, g / 2],
        [g / 2, g / 2],
      ].forEach(([rx, ry]) => {
        roundRectPath(ctx, rx, ry, s, s, 12);
        ctx.fill();
      });
      break;
    }
    case 'swap': {
      // Two opposing loan arrows
      ctx.beginPath();
      ctx.moveTo(-64, -22);
      ctx.lineTo(54, -22);
      ctx.moveTo(30, -46);
      ctx.lineTo(56, -22);
      ctx.lineTo(30, 2);

      ctx.moveTo(64, 24);
      ctx.lineTo(-54, 24);
      ctx.moveTo(-30, 0);
      ctx.lineTo(-56, 24);
      ctx.lineTo(-30, 48);
      ctx.stroke();
      break;
    }
    case 'vote': {
      // 5-point star inside soft badge
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? 64 : 28;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'pick': {
      // Deck / card fan with sparkle
      ctx.save();
      ctx.rotate(-0.18);
      roundRectPath(ctx, -46, -56, 72, 98, 14);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.rotate(0.16);
      ctx.fillStyle = inkHex;
      roundRectPath(ctx, -20, -52, 72, 98, 14);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'friends': {
      // Two overlapping player silhouettes
      ctx.beginPath();
      ctx.arc(-26, -28, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(28, -22, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-26, 48, 42, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(28, 48, 34, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Subtle engraved compass + felt border for the center dice tray.
 */
export function createCenterTrayTexture() {
  const w = 512;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Soft warm slate-linen felt
  ctx.fillStyle = '#E5E8F2';
  ctx.fillRect(0, 0, w, h);

  // Subtle dashed stitched inner border
  ctx.strokeStyle = 'rgba(35, 36, 92, 0.16)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  roundRectPath(ctx, 26, 26, w - 52, h - 52, 46);
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimal compass ring in the very center
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = 'rgba(106, 79, 224, 0.15)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(35, 36, 92, 0.08)';
  ctx.stroke();

  // Four subtle directional ticks
  ctx.strokeStyle = 'rgba(106, 79, 224, 0.22)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -124);
    ctx.lineTo(0, -100);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Stylized modern board-game box cover artwork for the background table props.
 */
export function createGameBoxCoverTexture(bgHex, accentHex, accent2Hex) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, size, size);

  // Cream frame
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
  ctx.lineWidth = 10;
  roundRectPath(ctx, 32, 32, size - 64, size - 64, 24);
  ctx.stroke();

  // Geometric abstract board-game motif
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.46, 115, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = accent2Hex;
  ctx.beginPath();
  ctx.moveTo(size * 0.22, size * 0.72);
  ctx.lineTo(size * 0.5, size * 0.34);
  ctx.lineTo(size * 0.78, size * 0.72);
  ctx.closePath();
  ctx.fill();

  // Fake clean title bars (graphic abstraction, no readable lorem)
  ctx.fillStyle = 'rgba(255, 252, 245, 0.88)';
  roundRectPath(ctx, 116, 76, 280, 26, 13);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 252, 245, 0.45)';
  roundRectPath(ctx, 176, 118, 160, 14, 7);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
