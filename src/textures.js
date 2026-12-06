import * as THREE from 'three';

/**
 * Generates a striped mini-golf turf texture with subtle grass grain.
 */
export function createTurfTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Alternating mowed stripes
  const stripeCount = 4;
  const stripeW = canvas.width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#278f56' : '#217a49';
    ctx.fillRect(i * stripeW, 0, stripeW, canvas.height);
  }

  // Fine organic turf noise
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 1.1));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a rich painted wood / rail texture for course bumpers and walls.
 */
export function createWoodRailTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5c3726';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const shade = Math.sin(y * 0.14) * 12 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${96 + shade}, ${57 + shade * 0.6}, ${39 + shade * 0.4})`;
    ctx.fillRect(0, y, 256, 3);
  }

  // Subtle horizontal plank seam
  ctx.fillStyle = 'rgba(20, 10, 5, 0.35)';
  ctx.fillRect(0, 126, 256, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an animated-ready glowing cyan chevron texture for turbo boost strips.
 */
export function createBoostChevronTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#071c2c';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle side rails
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);

  // Glowing chevrons pointing toward -V (up in canvas = -Z forward)
  for (let y = 32; y < 256; y += 64) {
    ctx.strokeStyle = '#00f6ff';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#00f6ff';
    ctx.shadowBlur = 16;

    ctx.beginPath();
    ctx.moveTo(42, y + 26);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(214, y + 26);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle dimple bump map for the golf ball.
 */
export function createBallDimpleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 128);

  const rows = 10;
  const cols = 20;
  for (let r = 1; r < rows; r++) {
    const v = r / rows;
    const y = v * 128;
    const rowCols = Math.max(6, Math.round(cols * Math.sin(v * Math.PI)));
    const offset = (r % 2) * 0.5;
    for (let c = 0; c < rowCols; c++) {
      const x = ((c + offset) / rowCols) * 256;
      const grad = ctx.createRadialGradient(x, y, 0.5, x, y, 5.5);
      grad.addColorStop(0, '#606060');
      grad.addColorStop(0.7, '#d0d0d0');
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates a stylized checkered tee mat texture.
 */
export function createTeeMatTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const size = 32;
  for (let y = 0; y < 128; y += size) {
    for (let x = 0; x < 128; x += size) {
      const even = ((x + y) / size) % 2 === 0;
      ctx.fillStyle = even ? '#1e5c3c' : '#2b7d52';
      ctx.fillRect(x, y, size, size);
    }
  }

  // Crisp gold border
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an animated-ready swirling vortex texture for teleporter portals.
 */
export function createPortalTexture(primaryColor = '#00f6ff', coreColor = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 256);
  const cx = 128;
  const cy = 128;

  const radGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 120);
  radGrad.addColorStop(0, coreColor);
  radGrad.addColorStop(0.35, primaryColor);
  radGrad.addColorStop(0.85, 'rgba(14, 15, 34, 0.85)');
  radGrad.addColorStop(1, 'rgba(14, 15, 34, 0)');
  ctx.fillStyle = radGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.fill();

  // Swirl arcs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 3; arm++) {
    const base = (arm * Math.PI * 2) / 3;
    ctx.beginPath();
    for (let t = 0.2; t <= 1.0; t += 0.05) {
      const r = t * 96;
      const a = base + t * 3.1;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (t === 0.2) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates animated directional wind-gust stream texture.
 */
export function createWindTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(20, 48, 72, 0.55)';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(166, 244, 255, 0.88)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let y = 32; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(46, y + 18);
    ctx.lineTo(128, y - 14);
    ctx.lineTo(210, y + 18);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates radial patterned turntable texture for spinning carousel discs.
 */
export function createCarouselTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 128;

  const slices = 12;
  for (let i = 0; i < slices; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#248251' : '#1d6941';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 128, (i * Math.PI * 2) / slices, ((i + 1) * Math.PI * 2) / slices);
    ctx.closePath();
    ctx.fill();
  }

  // Concentric neon gold ring marker
  ctx.strokeStyle = 'rgba(255, 216, 77, 0.65)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a bright target-ring texture for trampoline bounce pads.
 */
export function createBouncePadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 128;

  ctx.fillStyle = '#1b1038';
  ctx.fillRect(0, 0, 256, 256);

  const rings = [
    { r: 112, col: '#ffd84d' },
    { r: 82, col: '#ff6b35' },
    { r: 50, col: '#ffffff' },
  ];
  for (const ring of rings) {
    ctx.strokeStyle = ring.col;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
