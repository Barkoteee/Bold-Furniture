import * as THREE from 'three';

export interface ChairTextureSet {
  walnutAlbedo: THREE.CanvasTexture;
  walnutNormal: THREE.CanvasTexture;
  walnutRoughness: THREE.CanvasTexture;
  leatherAlbedo: THREE.CanvasTexture;
  leatherNormal: THREE.CanvasTexture;
  leatherRoughness: THREE.CanvasTexture;
  cushionFaceAo: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

/** Fast deterministic hash for periodic seamless 2D value noise. */
function hash2(ix: number, iy: number, periodX: number, periodY: number, seed: number): number {
  const x = ((ix % periodX) + periodX) % periodX;
  const y = ((iy % periodY) + periodY) % periodY;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function periodicNoise(
  u: number,
  v: number,
  freqX: number,
  freqY: number,
  seed: number
): number {
  const x = u * freqX;
  const y = v * freqY;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = fade(x - x0);
  const fy = fade(y - y0);

  const a = hash2(x0, y0, freqX, freqY, seed);
  const b = hash2(x0 + 1, y0, freqX, freqY, seed);
  const c = hash2(x0, y0 + 1, freqX, freqY, seed);
  const d = hash2(x0 + 1, y0 + 1, freqX, freqY, seed);

  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function periodicFbm(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let i = 0; i < octaves; i++) {
    sum += periodicNoise(u, v, fx, fy, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

/** Converts a seamless float heightfield [0..1] into a tangent-space normal map canvas. */
function heightToNormalCanvas(
  height: Float32Array,
  size: number,
  strength: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Sobel gradient for smooth organic normals
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  wrapMode: THREE.Wrapping = THREE.RepeatWrapping,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrapMode;
  tex.wrapT = wrapMode;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates deeply realistic, seamless dark smoked American walnut PBR maps:
 * rich espresso-chocolate heartwood, subtle organic grain flow, fine open pores,
 * NO harsh zebra rings.
 */
function createWalnutMaps(size = 512) {
  const albedo = document.createElement('canvas');
  const rough = document.createElement('canvas');
  albedo.width = rough.width = size;
  albedo.height = rough.height = size;

  const aCtx = albedo.getContext('2d')!;
  const rCtx = rough.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      // Broad organic warping along the long fiber axis (v)
      const warp1 = (periodicFbm(u, v, 3, 2, 3, 101) - 0.5) * 0.22;
      const warp2 = (periodicFbm(u, v, 6, 3, 2, 207) - 0.5) * 0.05;
      const uw = u + warp1 + warp2;

      // Subtle elongated walnut fibers & occasional darker growth bands
      const band = periodicFbm(uw, v, 14, 2, 3, 309);
      const fiber = periodicFbm(uw, v, 48, 4, 2, 419);
      const finePoreNoise = periodicNoise(u, v, 128, 24, 521);
      const poreMask = finePoreNoise < 0.16 ? (0.16 - finePoreNoise) / 0.16 : 0;

      // Soft warm/espresso tonal variation (authentic hand-oiled smoked walnut)
      const grain = band * 0.62 + fiber * 0.38;
      const shade = 0.25 + grain * 0.58 - poreMask * 0.28;

      const r = Math.max(14, Math.min(115, Math.round(28 + shade * 68)));
      const g = Math.max(9, Math.min(72, Math.round(16 + shade * 38)));
      const b = Math.max(6, Math.min(48, Math.round(10 + shade * 23)));

      // Height for tangent-space normal map (subtle open wood vessel pits)
      height[y * size + x] = 0.62 + fiber * 0.24 - poreMask * 0.45;

      // Satin oiled walnut roughness (~0.36 polished crest -> 0.68 inside open pores)
      const roughVal = Math.max(
        82,
        Math.min(198, Math.round(102 + (1 - grain) * 34 + poreMask * 56))
      );

      const idx = (y * size + x) * 4;
      aImg.data[idx] = r;
      aImg.data[idx + 1] = g;
      aImg.data[idx + 2] = b;
      aImg.data[idx + 3] = 255;

      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normal = heightToNormalCanvas(height, size, 1.35);
  return { albedo, normal, rough };
}

/**
 * Generates mathematically seamless full-grain cognac pull-up saddle leather PBR maps:
 * zero tile seams, Voronoi-like organic pebbled dermis, rich warm mahogany/amber mottling.
 */
function createLeatherMaps(size = 512) {
  const albedo = document.createElement('canvas');
  const rough = document.createElement('canvas');
  albedo.width = rough.width = size;
  albedo.height = rough.height = size;

  const aCtx = albedo.getContext('2d')!;
  const rCtx = rough.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const height = new Float32Array(size * size);

  // Seamless periodic cellular pebble field using 2D hash grid
  const pebbleFreq = 64;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      // Broad pull-up saddle patina (seamless across UV edges!)
      const mottle = periodicFbm(u, v, 3, 3, 4, 701);
      const midTone = periodicFbm(u, v, 8, 8, 2, 811);

      // Organic micro-pebble grain (two layered periodic cellular waves)
      const cx = u * pebbleFreq;
      const cy = v * pebbleFreq;
      const ix = Math.floor(cx);
      const iy = Math.floor(cy);
      const fx = cx - ix;
      const fy = cy - iy;

      let minD1 = 9;
      let minD2 = 9;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const jx = 0.2 + 0.6 * hash2(ix + ox, iy + oy, pebbleFreq, pebbleFreq, 907);
          const jy = 0.2 + 0.6 * hash2(ix + ox, iy + oy, pebbleFreq, pebbleFreq, 991);
          const dx = ox + jx - fx;
          const dy = oy + jy - fy;
          const d = Math.hypot(dx, dy);
          if (d < minD1) {
            minD2 = minD1;
            minD1 = d;
          } else if (d < minD2) {
            minD2 = d;
          }
        }
      }

      // Ridge distance creates plump rounded leather pebbles separated by subtle creases
      const edge = Math.min(1, (minD2 - minD1) * 2.15);
      const pebble = Math.pow(edge, 0.55);

      // Subtle larger soft hide creases
      const crease = periodicFbm(u + midTone * 0.04, v, 10, 4, 2, 1103);
      const creaseDip = crease < 0.34 ? (0.34 - crease) * 0.9 : 0;

      const h = Math.max(0, Math.min(1, 0.32 + pebble * 0.56 - creaseDip * 0.38));
      height[y * size + x] = h;

      // Rich burnished cognac saddle color (deep espresso-mahogany valleys -> warm amber crests)
      const patina = 0.34 + mottle * 0.42 + midTone * 0.16 + pebble * 0.12 - creaseDip * 0.22;
      const r = Math.max(46, Math.min(176, Math.round(70 + patina * 102)));
      const g = Math.max(20, Math.min(92, Math.round(28 + patina * 56)));
      const b = Math.max(10, Math.min(50, Math.round(13 + patina * 28)));

      // Taut pebble tops have subtle satin sheen (0.40); micro-valleys stay matte (0.72)
      const roughVal = Math.max(
        96,
        Math.min(198, Math.round(182 - pebble * 66 + (0.5 - mottle) * 24 + creaseDip * 26))
      );

      const idx = (y * size + x) * 4;
      aImg.data[idx] = r;
      aImg.data[idx + 1] = g;
      aImg.data[idx + 2] = b;
      aImg.data[idx + 3] = 255;

      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normal = heightToNormalCanvas(height, size, 1.45);
  return { albedo, normal, rough };
}

/**
 * Generates a dedicated per-cushion subtle vignette AO & fine perimeter saddle-stitching
 * texture mapped cleanly [0,1] across each sculpted leather cushion face.
 */
function createCushionFaceAoCanvas(size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Neutral white base (multiplied as aoMap / gentle subtle tone map)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // Soft pillow center brightness & darkened tailored tuck edges
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.46,
    size * 0.14,
    size * 0.5,
    size * 0.5,
    size * 0.68
  );
  grad.addColorStop(0.0, 'rgba(255, 250, 245, 0.0)');
  grad.addColorStop(0.7, 'rgba(42, 18, 6, 0.08)');
  grad.addColorStop(1.0, 'rgba(22, 9, 3, 0.46)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate subtle darkened edge borders mimicking tucked welt shadows
  const topGrad = ctx.createLinearGradient(0, 0, 0, size * 0.18);
  topGrad.addColorStop(0, 'rgba(20, 8, 2, 0.42)');
  topGrad.addColorStop(1, 'rgba(20, 8, 2, 0.0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, size * 0.18);

  const botGrad = ctx.createLinearGradient(0, size * 0.82, 0, size);
  botGrad.addColorStop(0, 'rgba(20, 8, 2, 0.0)');
  botGrad.addColorStop(1, 'rgba(20, 8, 2, 0.42)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, size * 0.82, size, size * 0.18);

  // Fine perimeter saddle stitch dashed line
  ctx.strokeStyle = 'rgba(232, 178, 128, 0.42)';
  ctx.lineWidth = 2.0;
  ctx.setLineDash([7, 7]);
  ctx.lineCap = 'round';
  const inset = size * 0.045;
  ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2);

  return canvas;
}

function createContactShadowCanvas(size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;

  // Broad soft ambient occlusion footprint beneath the lounge chair
  const ambient = ctx.createRadialGradient(half, half, size * 0.05, half, half, half * 0.94);
  ambient.addColorStop(0.0, 'rgba(4, 2, 1, 0.85)');
  ambient.addColorStop(0.38, 'rgba(4, 2, 1, 0.52)');
  ambient.addColorStop(0.72, 'rgba(4, 2, 1, 0.18)');
  ambient.addColorStop(1.0, 'rgba(4, 2, 1, 0.0)');
  ctx.fillStyle = ambient;
  ctx.fillRect(0, 0, size, size);

  // Stronger tight rail contact occlusion strips under left & right skis
  const drawSkiShadow = (cx: number) => {
    const g = ctx.createRadialGradient(cx, half, size * 0.015, cx, half, size * 0.24);
    g.addColorStop(0.0, 'rgba(2, 1, 0, 0.72)');
    g.addColorStop(0.5, 'rgba(2, 1, 0, 0.22)');
    g.addColorStop(1.0, 'rgba(2, 1, 0, 0.0)');
    ctx.save();
    ctx.translate(cx, half);
    ctx.scale(0.32, 1.5);
    ctx.translate(-cx, -half);
    ctx.fillStyle = g;
    ctx.fillRect(cx - size * 0.24, half - size * 0.24, size * 0.48, size * 0.48);
    ctx.restore();
  };

  drawSkiShadow(size * 0.29);
  drawSkiShadow(size * 0.71);

  return canvas;
}

export function createChairTextures(maxAnisotropy: number): ChairTextureSet {
  const walnut = createWalnutMaps(512);
  const leather = createLeatherMaps(512);
  const cushionAoCanvas = createCushionFaceAoCanvas(512);
  const shadowCanvas = createContactShadowCanvas(512);

  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // Seamless repeat for continuous wood rails
  const walnutAlbedo = configureTexture(walnut.albedo, true, aniso, THREE.RepeatWrapping, 1, 2.0);
  const walnutNormal = configureTexture(walnut.normal, false, aniso, THREE.RepeatWrapping, 1, 2.0);
  const walnutRoughness = configureTexture(walnut.rough, false, aniso, THREE.RepeatWrapping, 1, 2.0);

  // Clean seamless leather grain mapped 1x1 (zero visible seam across cushion faces!)
  const leatherAlbedo = configureTexture(leather.albedo, true, aniso, THREE.RepeatWrapping, 1, 1);
  const leatherNormal = configureTexture(leather.normal, false, aniso, THREE.RepeatWrapping, 1, 1);
  const leatherRoughness = configureTexture(leather.rough, false, aniso, THREE.RepeatWrapping, 1, 1);

  const cushionFaceAo = configureTexture(
    cushionAoCanvas,
    false,
    aniso,
    THREE.ClampToEdgeWrapping,
    1,
    1
  );

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  const all = [
    walnutAlbedo,
    walnutNormal,
    walnutRoughness,
    leatherAlbedo,
    leatherNormal,
    leatherRoughness,
    cushionFaceAo,
    contactShadow,
  ];

  return {
    walnutAlbedo,
    walnutNormal,
    walnutRoughness,
    leatherAlbedo,
    leatherNormal,
    leatherRoughness,
    cushionFaceAo,
    contactShadow,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
