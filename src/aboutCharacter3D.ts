import * as THREE from 'three';
import {
  ABOUT_SHOWCASE_SLIDES,
  ShowcaseCarouselController,
} from './lib/showcaseCarousel';

interface About3DDebugState {
  ready: boolean;
  isSoftwareGl: boolean;
  activeIndex: number;
  slideCount: number;
  activeSrc: string;
  paused: boolean;
  transitioning: boolean;
  yaw: number;
  pitch: number;
  framesRendered: number;
  texturesLoaded: number;
}

declare global {
  interface Window {
    __aboutCharacter3D?: About3DDebugState;
  }
}

// Zero-GC scratch vectors
const _vUp = new THREE.Vector3(0, 1, 0);
const _vAlt = new THREE.Vector3(0, 0, 1);
const _vTangent = new THREE.Vector3();
const _vNormal = new THREE.Vector3();
const _vBinormal = new THREE.Vector3();
const _vPoint = new THREE.Vector3();
const _vOffset = new THREE.Vector3();
const _cStart = new THREE.Color(0x047857);
const _cMid = new THREE.Color(0x00b894);
const _cEnd = new THREE.Color(0x7ef5dc);
const _cTemp = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(8, 38, 34, 0.24)');
    grad.addColorStop(0.45, 'rgba(8, 38, 34, 0.10)');
    grad.addColorStop(0.78, 'rgba(8, 38, 34, 0.025)');
    grad.addColorStop(1, 'rgba(8, 38, 34, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftAuraTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
    grad.addColorStop(0.45, 'rgba(94, 234, 212, 0.13)');
    grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.03)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-contrast studio reflection box for liquid-chrome rings, puffy star, and glass bubble
 * (deep indigo-obsidian dark bands contrasting with crisp luminous studio softboxes, matching Image 1).
 */
function createLiquidChromeEnvironment(renderer: THREE.WebGLRenderer): {
  envTex: THREE.Texture;
  dispose: () => void;
} {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x061718);

  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
    geoms.push(g);
    mats.push(m);
  };

  // Bright overhead & frontal key softboxes
  addPanel(14, 14, 0xffffff, [0, 7.5, 0], [Math.PI / 2, 0, 0]);
  addPanel(10, 4.2, 0xf2fffd, [0, 3.2, 7.5], [0, Math.PI, 0]);
  // Crisp jade & aqua-mint studio strip lights for iridescent jade-chrome sheen
  addPanel(12, 2.8, 0x67f5dc, [7.5, 2.2, 1.5], [0, -Math.PI / 2, 0]);
  addPanel(12, 3.2, 0x10b998, [-7.5, 1.6, 1.2], [0, Math.PI / 2, 0]);
  addPanel(10, 2.4, 0xa7f3e4, [2.5, -5.2, 6.0], [-Math.PI / 3, 0, 0]);
  // Deep dark-jade obsidian reflection strips so chrome edges show crisp metallic contrast
  addPanel(14, 3.6, 0x051415, [0, -0.5, 7.2], [0, Math.PI, 0]);
  addPanel(14, 14, 0x0c2627, [0, -7.5, 0], [-Math.PI / 2, 0, 0]);
  addPanel(12, 4.5, 0xffffff, [0, 2.5, -7.5], [0, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.028);

  return {
    envTex: envRT.texture,
    dispose: () => {
      for (const g of geoms) g.dispose();
      for (const m of mats) m.dispose();
      envRT.dispose();
      pmrem.dispose();
    },
  };
}

/**
 * Automatically remove solid white outer background via edge-connected BFS flood fill
 * when a PNG image has no alpha transparency (preserves enclosed interior whites like shirt/ID card).
 */
function ensureTransparentCutoutTexture(
  img: HTMLImageElement,
  maxAniso: number
): THREE.Texture {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  // Cap processing resolution cleanly while keeping razor-sharp detail
  const maxDim = 1280;
  const scale = Math.min(1, maxDim / Math.max(w, h, 1));
  const cw = Math.max(16, Math.round(w * scale));
  const ch = Math.max(16, Math.round(h * scale));

  const offCanvas = document.createElement('canvas');
  offCanvas.width = cw;
  offCanvas.height = ch;
  const ctx = offCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    const fallback = new THREE.Texture(img);
    fallback.colorSpace = THREE.SRGBColorSpace;
    fallback.needsUpdate = true;
    return fallback;
  }

  ctx.drawImage(img, 0, 0, cw, ch);
  const imgData = ctx.getImageData(0, 0, cw, ch);
  const data = imgData.data;

  // Check if the 4 outer corners are already transparent
  const cornerOffsets = [
    0,
    (cw - 1) * 4,
    (ch - 1) * cw * 4,
    ((ch - 1) * cw + (cw - 1)) * 4,
  ];
  let opaqueWhiteCorners = 0;
  for (const off of cornerOffsets) {
    if (data[off + 3] > 245 && data[off] > 240 && data[off + 1] > 240 && data[off + 2] > 240) {
      opaqueWhiteCorners += 1;
    }
  }

  if (opaqueWhiteCorners >= 3) {
    const total = cw * ch;
    const visited = new Uint8Array(total);
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const isNearWhite = (idx: number): boolean => {
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      return minC >= 232 && maxC - minC <= 18;
    };

    const enqueue = (idx: number) => {
      if (visited[idx]) return;
      visited[idx] = 1;
      if (!isNearWhite(idx)) return;
      bgMask[idx] = 1;
      queue[qTail++] = idx;
    };

    // Seed flood fill strictly from the 4 perimeter edges
    for (let x = 0; x < cw; x++) {
      enqueue(x);
      enqueue((ch - 1) * cw + x);
    }
    for (let y = 1; y < ch - 1; y++) {
      enqueue(y * cw);
      enqueue(y * cw + (cw - 1));
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const x = idx % cw;
      const y = (idx - x) / cw;
      if (x > 0) enqueue(idx - 1);
      if (x < cw - 1) enqueue(idx + 1);
      if (y > 0) enqueue(idx - cw);
      if (y < ch - 1) enqueue(idx + cw);
    }

    // Clear exterior background pixels and feather 1px boundary softly for crisp anti-aliased edges
    for (let y = 0; y < ch; y++) {
      const row = y * cw;
      for (let x = 0; x < cw; x++) {
        const idx = row + x;
        const o = idx * 4;
        if (bgMask[idx]) {
          data[o + 3] = 0;
          continue;
        }
        // Check 4-neighbors for background contact to de-fringe bright white halo
        const touchesBg =
          (x > 0 && bgMask[idx - 1] === 1) ||
          (x < cw - 1 && bgMask[idx + 1] === 1) ||
          (y > 0 && bgMask[idx - cw] === 1) ||
          (y < ch - 1 && bgMask[idx + cw] === 1);
        if (touchesBg) {
          const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
          if (lum > 205) {
            const fade = Math.max(0, Math.min(1, (242 - lum) / 37));
            data[o + 3] = Math.round(data[o + 3] * fade);
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(offCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glossy 3D flowing violet-lavender ribbon wrapping around the character in front & back depth.
 */
function createSweepingRibbonGeometry(): THREE.BufferGeometry {
  const controlPts = [
    new THREE.Vector3(-1.92, -0.34, 0.56),
    new THREE.Vector3(-1.35, -1.36, 0.88),
    new THREE.Vector3(-0.08, -1.52, 0.94),
    new THREE.Vector3(1.38, -1.10, 0.72),
    new THREE.Vector3(2.14, -0.02, -0.18),
    new THREE.Vector3(1.66, 1.02, -0.76),
    new THREE.Vector3(0.42, 1.24, -0.92),
    new THREE.Vector3(-1.05, 0.84, -0.64),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPts, true, 'catmullrom', 0.55);
  const segs = 180;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, _vPoint);
    curve.getTangentAt(t, _vTangent).normalize();

    const refAxis = Math.abs(_vTangent.y) > 0.92 ? _vAlt : _vUp;
    _vNormal.crossVectors(_vTangent, refAxis).normalize();
    _vBinormal.crossVectors(_vTangent, _vNormal).normalize();

    // Organic ribbon twist & tapering width matching the glossy ribbon in Image 1
    const twist = t * Math.PI * 2.0 + 0.55;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);
    const halfWidth = 0.068 + 0.058 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 - 0.6));

    _vOffset
      .set(
        (_vNormal.x * cosT + _vBinormal.x * sinT) * halfWidth,
        (_vNormal.y * cosT + _vBinormal.y * sinT) * halfWidth,
        (_vNormal.z * cosT + _vBinormal.z * sinT) * halfWidth
      );

    // Gradient: deep electric violet on front -> royal violet -> luminous lavender-pink on right arc
    const pinkPhase = 0.5 + 0.5 * Math.sin((t - 0.35) * Math.PI * 2);
    if (pinkPhase < 0.55) {
      _cTemp.lerpColors(_cStart, _cMid, pinkPhase / 0.55);
    } else {
      _cTemp.lerpColors(_cMid, _cEnd, (pinkPhase - 0.55) / 0.45);
    }

    positions.push(
      _vPoint.x - _vOffset.x,
      _vPoint.y - _vOffset.y,
      _vPoint.z - _vOffset.z,
      _vPoint.x + _vOffset.x,
      _vPoint.y + _vOffset.y,
      _vPoint.z + _vOffset.z
    );

    colors.push(_cTemp.r, _cTemp.g, _cTemp.b, _cTemp.r, _cTemp.g, _cTemp.b);
    uvs.push(t, 0, t, 1);

    if (i < segs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * 3D extruded violet designer cursor arrow (bottom-right accent from reference).
 */
function createCursorArrowGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.34);
  shape.lineTo(-0.24, -0.18);
  shape.lineTo(-0.06, -0.12);
  shape.lineTo(-0.06, -0.34);
  shape.lineTo(0.06, -0.34);
  shape.lineTo(0.06, -0.12);
  shape.lineTo(0.24, -0.18);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 4,
  });
  geom.center();
  return geom;
}

function initAboutCharacter3D(): void {
  const stage = document.getElementById('aboutCharacterStage');
  const tiltEl = document.getElementById('aboutCharacterTilt');
  const fallbackImg = document.getElementById('aboutCharacterImg') as HTMLImageElement | null;

  if (!stage || !tiltEl) return;

  const isSoftwareGl = detectSoftwareGl();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controller = new ShowcaseCarouselController(ABOUT_SHOWCASE_SLIDES.length, 0.56);
  if (prefersReduced) {
    controller.setPaused(true);
  }

  // Mount wrapper inside #aboutCharacterTilt
  const mount = document.createElement('div');
  mount.className = 'about-3d-canvas-wrap';
  const canvas = document.createElement('canvas');
  canvas.className = 'about-3d-canvas';
  canvas.dataset.testid = 'about-character-3d-canvas';
  mount.appendChild(canvas);
  tiltEl.appendChild(mount);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
  } catch {
    mount.remove();
    return;
  }

  const isCompactDevice = () =>
    window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const getTargetDpr = () =>
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1.25 : 2);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(getTargetDpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1.05, 0.1, 40);
  camera.position.set(0, 0.04, 9.42);
  camera.lookAt(0, 0, 0);

  // High-contrast liquid-chrome studio reflections matching Image 1
  const chromeEnv = createLiquidChromeEnvironment(renderer);
  scene.environment = chromeEnv.envTex;

  // Studio 3-point + iridescent jade/aqua rim lighting
  const hemiLight = new THREE.HemisphereLight(0xf4fffd, 0x103835, 0.95);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(3.5, 5.2, 6.0);
  const jadeRim = new THREE.PointLight(0x00c8a0, 8.5, 18);
  jadeRim.position.set(-3.4, 2.2, 3.6);
  const aquaRim = new THREE.PointLight(0x64f5e0, 6.2, 18);
  aquaRim.position.set(3.8, -1.6, 4.0);
  const seafoamFill = new THREE.PointLight(0x14b8a6, 3.4, 12);
  seafoamFill.position.set(-2.6, -2.2, 3.4);
  scene.add(hemiLight, keyLight, jadeRim, aquaRim, seafoamFill);

  const disposables: Array<{ dispose(): void }> = [];

  // Root interactive 3D assembly
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Soft background aura behind the centerpiece
  const auraTex = createSoftAuraTexture();
  const auraGeom = new THREE.PlaneGeometry(4.3, 4.3);
  const auraMat = new THREE.MeshBasicMaterial({
    map: auraTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    toneMapped: false,
  });
  const auraMesh = new THREE.Mesh(auraGeom, auraMat);
  auraMesh.position.set(0, 0.05, -0.58);
  rootGroup.add(auraMesh);
  disposables.push(auraTex, auraGeom, auraMat);

  // Grounded floor contact shadow
  const shadowTex = createContactShadowTexture();
  const shadowGeom = new THREE.PlaneGeometry(4.2, 1.05);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const contactShadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
  contactShadowMesh.position.set(0, -2.42, -0.15);
  rootGroup.add(contactShadowMesh);
  disposables.push(shadowTex, shadowGeom, shadowMat);

  // ------------------------------------------------------------------
  // 1. CENTERPIECE 3D LAYERED CHARACTER ARTWORK (Slides 2, 3, 4)
  // ------------------------------------------------------------------
  const characterPivot = new THREE.Group();
  characterPivot.position.set(0, 0.02, 0.08);
  rootGroup.add(characterPivot);

  const artGeom = new THREE.PlaneGeometry(1, 1);
  const artMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 1,
    alphaTest: 0.02,
    side: THREE.DoubleSide,
    toneMapped: false, // Preserve crisp, authentic original 3D artwork colors
  });
  const artMesh = new THREE.Mesh(artGeom, artMat);
  artMesh.position.z = 0.05;
  artMesh.renderOrder = 3;
  characterPivot.add(artMesh);

  // Offset parallax depth silhouette behind the character for genuine 3D lift
  const artDepthMat = new THREE.MeshBasicMaterial({
    color: 0x0c2b28,
    transparent: true,
    opacity: 0.14,
    alphaTest: 0.04,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const artDepthMesh = new THREE.Mesh(artGeom, artDepthMat);
  artDepthMesh.position.set(0.06, -0.06, -0.13);
  artDepthMesh.renderOrder = 2;
  characterPivot.add(artDepthMesh);
  disposables.push(artGeom, artMat, artDepthMat);

  // ------------------------------------------------------------------
  // 2. SWEEPING 3D GLOSSY JADE SILK RIBBON
  // ------------------------------------------------------------------
  const ribbonGeom = createSweepingRibbonGeometry();
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0.24,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide,
    envMapIntensity: 1.25,
  });
  const ribbonMesh = new THREE.Mesh(ribbonGeom, ribbonMat);
  rootGroup.add(ribbonMesh);
  disposables.push(ribbonGeom, ribbonMat);

  // ------------------------------------------------------------------
  // 3. 3D JADE-TURQUOISE DESIGNER CURSOR ARROW (bottom-right)
  // ------------------------------------------------------------------
  const cursorGeom = createCursorArrowGeometry();
  const cursorMat = new THREE.MeshPhysicalMaterial({
    color: 0x00a88a,
    emissive: 0x033b32,
    emissiveIntensity: 0.35,
    metalness: 0.16,
    roughness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.25,
  });
  const cursorArrow = new THREE.Mesh(cursorGeom, cursorMat);
  cursorArrow.position.set(1.56, -1.04, 0.94);
  cursorArrow.rotation.set(0.14, -0.18, 0.72);
  rootGroup.add(cursorArrow);
  disposables.push(cursorGeom, cursorMat);

  // ------------------------------------------------------------------
  // 5. PRELOAD ALL 3 CHARACTER ARTWORK TEXTURES (with automatic cutout for RGB PNGs)
  // ------------------------------------------------------------------
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const imgLoader = new THREE.ImageLoader();
  const slideTextures: Array<THREE.Texture | null> = ABOUT_SHOWCASE_SLIDES.map(() => null);
  const slideAspects: number[] = ABOUT_SHOWCASE_SLIDES.map(() => 1.0);
  let loadedCount = 0;

  const debugState: About3DDebugState = {
    ready: false,
    isSoftwareGl,
    activeIndex: 0,
    slideCount: ABOUT_SHOWCASE_SLIDES.length,
    activeSrc: ABOUT_SHOWCASE_SLIDES[0].src,
    paused: controller.paused,
    transitioning: false,
    yaw: 0,
    pitch: 0,
    framesRendered: 0,
    texturesLoaded: 0,
  };
  window.__aboutCharacter3D = debugState;

  function applySlideTexture(index: number): void {
    const tex = slideTextures[index];
    const meta = ABOUT_SHOWCASE_SLIDES[index];
    debugState.activeIndex = index;
    debugState.activeSrc = meta.src;

    if (fallbackImg) {
      fallbackImg.alt = meta.alt;
    }

    if (!tex) return;

    artMat.map = tex;
    artMat.needsUpdate = true;
    artDepthMat.map = tex;
    artDepthMat.needsUpdate = true;

    // Preserve exact aspect ratio of each transparent PNG inside the orbital frame
    const aspect = slideAspects[index] || 1.0;
    const maxW = 5.26;
    const maxH = 4.91;
    let planeW = maxW;
    let planeH = planeW / aspect;
    if (planeH > maxH) {
      planeH = maxH;
      planeW = planeH * aspect;
    }

    artMesh.scale.set(planeW, planeH, 1);
    artDepthMesh.scale.set(planeW * 1.01, planeH * 1.01, 1);
  }

  ABOUT_SHOWCASE_SLIDES.forEach((slide, idx) => {
    imgLoader.load(
      slide.src,
      (img) => {
        const tex = ensureTransparentCutoutTexture(img, maxAniso);
        const aspect =
          img.naturalWidth > 0 && img.naturalHeight > 0
            ? img.naturalWidth / img.naturalHeight
            : 1.0;

        slideTextures[idx] = tex;
        slideAspects[idx] = aspect;
        disposables.push(tex);

        loadedCount += 1;
        debugState.texturesLoaded = loadedCount;

        if (idx === controller.activeIndex) {
          applySlideTexture(idx);
          renderFrame();
        }
      },
      undefined,
      () => {
        // Ignore individual texture load errors gracefully
      }
    );
  });

  // ------------------------------------------------------------------
  // 6. BOTTOM CIRCULAR CONTROLS (Next → & Pause ⏸ / Play ▶ matching Image 1)
  // ------------------------------------------------------------------
  const controlsBar = document.createElement('div');
  controlsBar.className = 'about-3d-controls';
  controlsBar.setAttribute('role', 'toolbar');
  controlsBar.setAttribute('aria-label', 'Điều khiển hiệu ứng 3D');

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.id = 'about3dNextBtn';
  nextBtn.className = 'about-3d-circle-btn';
  nextBtn.setAttribute('aria-label', 'Chuyển sang ảnh tiếp theo');
  nextBtn.title = `Ảnh tiếp theo (1/${ABOUT_SHOWCASE_SLIDES.length})`;
  nextBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="13 6 19 12 13 18"></polyline>
    </svg>
  `;

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.id = 'about3dPauseBtn';
  pauseBtn.className = 'about-3d-circle-btn';
  pauseBtn.setAttribute('aria-pressed', String(controller.paused));

  const PAUSE_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6.5" y="5" width="3.8" height="14" rx="1.2"></rect>
      <rect x="13.7" y="5" width="3.8" height="14" rx="1.2"></rect>
    </svg>
  `;
  const PLAY_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="7.5,5 19.5,12 7.5,19"></polygon>
    </svg>
  `;

  function syncControlsUi(): void {
    const isPaused = controller.paused;
    stage!.classList.toggle('is-paused', isPaused);
    pauseBtn.classList.toggle('is-paused', isPaused);
    pauseBtn.setAttribute('aria-pressed', String(isPaused));
    pauseBtn.setAttribute('aria-label', isPaused ? 'Tiếp tục hiệu ứng' : 'Tạm dừng hiệu ứng');
    pauseBtn.title = isPaused ? 'Tiếp tục hiệu ứng' : 'Tạm dừng hiệu ứng';
    pauseBtn.innerHTML = isPaused ? PLAY_ICON : PAUSE_ICON;

    const slideNum = controller.activeIndex + 1;
    nextBtn.title = `Ảnh tiếp theo (${slideNum}/${controller.slideCount})`;
    debugState.paused = isPaused;
  }

  controlsBar.append(nextBtn, pauseBtn);
  stage.appendChild(controlsBar);
  syncControlsUi();

  // ------------------------------------------------------------------
  // 7. INTERACTION (Hover 3D Tilt + Drag Orbit + Next + Pause)
  // ------------------------------------------------------------------
  let targetYaw = 0;
  let targetPitch = 0;
  let currentYaw = 0;
  let currentPitch = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragBaseYaw = 0;
  let dragBasePitch = 0;

  let isVisible = true;
  let isLoopRunning = false;
  let isDisposed = false;
  let lastTime = performance.now();
  let frameTimer: number | null = null;
  let rafId: number | null = null;

  function cancelScheduled(): void {
    if (frameTimer !== null) {
      window.clearTimeout(frameTimer);
      frameTimer = null;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function afterDraw(cb: () => void): void {
    if (isDisposed) return;
    if (!isSoftwareGl) {
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        cb();
      });
      return;
    }

    const gl = renderer.getContext();
    const isGl2 =
      typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    if (!isGl2) {
      frameTimer = window.setTimeout(() => {
        frameTimer = null;
        cb();
      }, 80);
      return;
    }

    const gl2 = gl as WebGL2RenderingContext;
    const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl2.flush();
    let polls = 0;
    const poll = () => {
      if (isDisposed) {
        if (sync) gl2.deleteSync(sync);
        return;
      }
      const status = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.SIGNALED;
      if (status === gl2.UNSIGNALED && polls < 40) {
        polls += 1;
        frameTimer = window.setTimeout(() => {
          frameTimer = null;
          poll();
        }, 5);
      } else {
        if (sync) gl2.deleteSync(sync);
        frameTimer = window.setTimeout(() => {
          frameTimer = null;
          cb();
        }, 80);
      }
    };
    frameTimer = window.setTimeout(() => {
      frameTimer = null;
      poll();
    }, 5);
  }

  function updateScenePose(): void {
    const t = controller.motionTime;
    const tr = controller.getTransitionFrame();

    // Smoothly spring-interpolate interactive tilt
    currentYaw += (targetYaw + dragYaw - currentYaw) * 0.14;
    currentPitch += (targetPitch + dragPitch - currentPitch) * 0.14;

    // Gentle living idle sway (freezes cleanly when paused because t stops)
    const autoYaw = Math.sin(t * 0.72) * 0.11;
    const autoPitch = Math.cos(t * 0.54) * 0.055;
    const floatY = Math.sin(t * 1.45) * 0.075;

    rootGroup.rotation.y = currentYaw + autoYaw;
    rootGroup.rotation.x = currentPitch + autoPitch;

    // Centerpiece 3D character levitation + transition spin-morph
    characterPivot.position.y = 0.02 + floatY + tr.offsetY;
    characterPivot.rotation.y = tr.spinYaw;
    characterPivot.scale.setScalar(tr.scale);
    artMat.opacity = tr.opacity;
    artDepthMat.opacity = 0.14 * tr.opacity;

    // Floor contact shadow responds subtly to character height
    const shadowScale = 1 - floatY * 0.7 - tr.orbitalBoost * 0.16;
    contactShadowMesh.scale.set(shadowScale, shadowScale, 1);
    shadowMat.opacity = 0.82 * (1 - tr.orbitalBoost * 0.25);

    // Transition swirl acceleration for the sweeping jade silk ribbon & accents
    const swirlKick = tr.orbitalBoost * 0.52;

    // Glossy jade silk ribbon slow breathing wave
    ribbonMesh.rotation.z = Math.sin(t * 0.62) * 0.06 - swirlKick * 0.45;
    ribbonMesh.rotation.y = Math.cos(t * 0.48) * 0.08 + swirlKick * 0.55;
    ribbonMesh.position.y = Math.sin(t * 1.1 + 0.6) * 0.04;

    // 3D jade cursor arrow playful hover
    cursorArrow.position.y = -1.04 + Math.sin(t * 1.9 + 1.4) * 0.08;
    cursorArrow.position.x = 1.56 + Math.cos(t * 1.3) * 0.05;
    cursorArrow.rotation.z = 0.72 + Math.sin(t * 1.5) * 0.09;
    cursorArrow.rotation.y = -0.18 + Math.cos(t * 1.1) * 0.18;

    debugState.yaw = Number(rootGroup.rotation.y.toFixed(3));
    debugState.pitch = Number(rootGroup.rotation.x.toFixed(3));
    debugState.transitioning = controller.transitioning;
  }

  function renderFrame(): void {
    updateScenePose();
    renderer.render(scene, camera);
    debugState.framesRendered += 1;
  }

  function isTiltSettled(): boolean {
    return (
      !isDragging &&
      Math.abs(targetYaw + dragYaw - currentYaw) < 0.002 &&
      Math.abs(targetPitch + dragPitch - currentPitch) < 0.002
    );
  }

  function tick(): void {
    if (isDisposed || !isLoopRunning || !isVisible || document.hidden) {
      isLoopRunning = false;
      return;
    }

    const now = performance.now();
    const rawDt = Math.min(Math.max((now - lastTime) * 0.001, 0.004), 0.16);
    lastTime = now;

    // Sub-step long software-WebGL frames so slide transitions finish on real wall-clock schedule
    const subSteps = rawDt > 0.04 ? Math.min(4, Math.ceil(rawDt / 0.032)) : 1;
    const stepDt = rawDt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      const { swapped, activeIndex } = controller.step(stepDt);
      if (swapped) {
        applySlideTexture(activeIndex);
        syncControlsUi();
      }
    }

    renderFrame();

    // Sleep cleanly when paused, not transitioning, and pointer tilt has settled
    if (!controller.needsContinuousLoop() && isTiltSettled()) {
      isLoopRunning = false;
      return;
    }

    afterDraw(tick);
  }

  function ensureRunning(): void {
    if (isDisposed || !isVisible || document.hidden || isLoopRunning) return;
    isLoopRunning = true;
    lastTime = performance.now();
    afterDraw(tick);
  }

  function resize(): void {
    const rect = stage!.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width));
    const height = Math.max(380, Math.round(Math.min(585, width * 0.96)));
    mount.style.height = `${height}px`;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetDpr());
    renderer.setSize(width, height, false);
    renderFrame();
  }

  // Controls events
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    controller.next();
    syncControlsUi();
    ensureRunning();
  });

  pauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    controller.togglePause();
    syncControlsUi();
    if (controller.needsContinuousLoop()) {
      ensureRunning();
    } else {
      renderFrame();
    }
  });

  // Pointer parallax & drag-to-orbit on canvas
  function onPointerMove(e: PointerEvent): void {
    const rect = mount.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (isDragging) {
      const dx = (e.clientX - dragStartX) / rect.width;
      const dy = (e.clientY - dragStartY) / rect.height;
      dragYaw = Math.max(-0.55, Math.min(0.55, dragBaseYaw + dx * 1.4));
      dragPitch = Math.max(-0.32, Math.min(0.32, dragBasePitch + dy * 0.9));
      ensureRunning();
      return;
    }

    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetYaw = Math.max(-0.26, Math.min(0.26, nx * 0.24));
    targetPitch = Math.max(-0.18, Math.min(0.18, ny * 0.16));
    ensureRunning();
  }

  function onPointerDown(e: PointerEvent): void {
    if ((e.target as HTMLElement)?.closest('.about-3d-controls')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragBaseYaw = dragYaw;
    dragBasePitch = dragPitch;
    stage!.classList.add('is-dragging');
    canvas.setPointerCapture?.(e.pointerId);
    ensureRunning();
  }

  function onPointerUp(e: PointerEvent): void {
    if (!isDragging) return;
    isDragging = false;
    stage!.classList.remove('is-dragging');
    canvas.releasePointerCapture?.(e.pointerId);
    // Ease back toward neutral center smoothly
    dragYaw = 0;
    dragPitch = 0;
    ensureRunning();
  }

  function onPointerLeave(): void {
    if (!isDragging) {
      targetYaw = 0;
      targetPitch = 0;
      ensureRunning();
    }
  }

  mount.addEventListener('pointermove', onPointerMove, { passive: true });
  mount.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  mount.addEventListener('pointerleave', onPointerLeave, { passive: true });

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(stage);
  window.addEventListener('resize', resize, { passive: true });

  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (!isVisible) {
              cancelScheduled();
              isLoopRunning = false;
            } else if (controller.needsContinuousLoop()) {
              ensureRunning();
            }
          },
          { threshold: 0.04 }
        )
      : null;
  intersectionObserver?.observe(stage);

  const onVisibilityChange = () => {
    if (document.hidden) {
      cancelScheduled();
      isLoopRunning = false;
    } else if (isVisible && controller.needsContinuousLoop()) {
      ensureRunning();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Activate stage
  stage.classList.add('is-webgl-ready');
  resize();
  debugState.ready = true;
  if (controller.needsContinuousLoop()) {
    ensureRunning();
  }

  // Cleanup on unload
  const cleanup = () => {
    isDisposed = true;
    cancelScheduled();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerup', onPointerUp);
    mount.removeEventListener('pointermove', onPointerMove);
    mount.removeEventListener('pointerdown', onPointerDown);
    mount.removeEventListener('pointerleave', onPointerLeave);
    for (const item of disposables) {
      item.dispose();
    }
    chromeEnv.dispose();
    renderer.dispose();
  };
  window.addEventListener('beforeunload', cleanup, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAboutCharacter3D, { once: true });
} else {
  initAboutCharacter3D();
}
