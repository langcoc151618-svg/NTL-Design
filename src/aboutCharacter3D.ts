import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface About3DDebugState {
  ready: boolean;
  isSoftwareGl: boolean;
  yaw: number;
  pitch: number;
  autoOrbit: boolean;
  pulseCount: number;
  partCount: number;
  collapsed: boolean;
}

declare global {
  interface Window {
    __aboutCharacter3D?: About3DDebugState;
  }
}

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _scratchMatrix = new THREE.Matrix4();
const _scratchPos = new THREE.Vector3();
const _scratchQuat = new THREE.Quaternion();
const _scratchScale = new THREE.Vector3();
const _scratchEuler = new THREE.Euler();
const _scratchColor = new THREE.Color();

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

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r);
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(10, 10, 10, 0.34)');
    grad.addColorStop(0.45, 'rgba(10, 10, 10, 0.14)');
    grad.addColorStop(0.75, 'rgba(10, 10, 10, 0.04)');
    grad.addColorStop(1, 'rgba(10, 10, 10, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioTagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // High-contrast deep obsidian architectural studio card
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);

    // Subtle blueprint grid hairline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Inner hairline border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Top vermilion accent rule
    ctx.fillStyle = '#D9381E';
    ctx.fillRect(36, 36, 76, 10);

    // Index marker
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('01 / STUDIO', 330, 50);

    // Main title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 66px "Archivo", sans-serif';
    ctx.fillText('NTL', 36, 154);
    ctx.font = '700 46px "Archivo", sans-serif';
    ctx.fillStyle = '#F4F4F5';
    ctx.fillText('DEZIGN', 36, 206);

    // Hairline divider
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 234);
    ctx.lineTo(w - 36, 234);
    ctx.stroke();

    // Subtitle metadata
    ctx.fillStyle = '#C4C4CC';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('GRAPHIC DESIGNER · HANOI', 36, 274);

    // Corner registration mark
    ctx.fillStyle = '#D9381E';
    ctx.beginPath();
    ctx.arc(w - 48, 266, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createFeatheredCharacterTexture(img: HTMLImageElement, maxAnisotropy: number): THREE.CanvasTexture {
  const w = img.naturalWidth || 1834;
  const h = img.naturalHeight || 1382;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, w, h);

    // Scan bottom edge for the lowest opaque row so the soft feather hits the leg cut cleanly
    let maxOpaqueY = h - 1;
    try {
      const sampleStep = 8;
      const imgData = ctx.getImageData(0, Math.floor(h * 0.65), w, Math.ceil(h * 0.35));
      const data = imgData.data;
      const sampleW = imgData.width;
      const sampleH = imgData.height;
      let found = false;
      for (let y = sampleH - 1; y >= 0 && !found; y--) {
        for (let x = 0; x < sampleW; x += sampleStep) {
          if (data[(y * sampleW + x) * 4 + 3] > 24) {
            maxOpaqueY = Math.floor(h * 0.65) + y;
            found = true;
            break;
          }
        }
      }
    } catch {
      maxOpaqueY = h - 1;
    }

    const fadeHeight = Math.round(h * 0.14);
    const fadeStart = Math.max(0, maxOpaqueY - fadeHeight);
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createLinearGradient(0, fadeStart, 0, maxOpaqueY + 2);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.55, 'rgba(0,0,0,0.68)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSilhouetteTexture(img: HTMLImageElement, maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w) || 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, 0, w, h);

    // Match bottom fade so silhouette never shows a sharp horizontal edge
    let maxOpaqueY = h - 1;
    try {
      const sampleStep = 4;
      const startY = Math.floor(h * 0.65);
      const imgData = ctx.getImageData(0, startY, w, h - startY);
      const data = imgData.data;
      let found = false;
      for (let y = imgData.height - 1; y >= 0 && !found; y--) {
        for (let x = 0; x < imgData.width; x += sampleStep) {
          if (data[(y * imgData.width + x) * 4 + 3] > 24) {
            maxOpaqueY = startY + y;
            found = true;
            break;
          }
        }
      }
    } catch {
      maxOpaqueY = h - 1;
    }

    const fadeHeight = Math.round(h * 0.14);
    const fadeStart = Math.max(0, maxOpaqueY - fadeHeight);
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createLinearGradient(0, fadeStart, 0, maxOpaqueY + 2);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.55, 'rgba(0,0,0,0.68)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBrushedBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 112 + Math.floor(Math.sin(y * 1.7) * 14 + Math.random() * 24);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/** Multi-part Bezier Pen Tool Nib (4 parts) */
function buildPenToolGroup(
  graphiteMat: THREE.MeshPhysicalMaterial,
  brassMat: THREE.MeshPhysicalMaterial,
  vermilionMat: THREE.MeshPhysicalMaterial,
  ceramicMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'prop_pen_tool';

  // Nib blade via beveled ExtrudeGeometry
  const nibShape = new THREE.Shape();
  nibShape.moveTo(0, 0.34);
  nibShape.quadraticCurveTo(0.14, 0.04, 0.09, -0.18);
  nibShape.lineTo(-0.09, -0.18);
  nibShape.quadraticCurveTo(-0.14, 0.04, 0, 0.34);

  const nibHole = new THREE.Path();
  nibHole.absarc(0, 0.02, 0.028, 0, Math.PI * 2, true);
  nibShape.holes.push(nibHole);

  const nibGeo = new THREE.ExtrudeGeometry(nibShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  nibGeo.center();
  const nibMesh = new THREE.Mesh(nibGeo, brassMat);
  nibMesh.position.y = 0.08;
  group.add(nibMesh);

  // Slit line accent
  const slitGeo = new THREE.BoxGeometry(0.01, 0.16, 0.048);
  const slitMesh = new THREE.Mesh(slitGeo, graphiteMat);
  slitMesh.position.set(0, 0.18, 0);
  group.add(slitMesh);

  // Collar ferrule
  const ferruleGeo = new THREE.CylinderGeometry(0.105, 0.092, 0.09, 24);
  const ferruleMesh = new THREE.Mesh(ferruleGeo, ceramicMat);
  ferruleMesh.position.set(0, -0.20, 0);
  group.add(ferruleMesh);

  // Vermilion barrel ring accent
  const ringGeo = new THREE.TorusGeometry(0.098, 0.016, 12, 24);
  const ringMesh = new THREE.Mesh(ringGeo, vermilionMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(0, -0.255, 0);
  group.add(ringMesh);

  // Short matte dark grip base
  const gripGeo = new THREE.CylinderGeometry(0.09, 0.072, 0.16, 20);
  const gripMesh = new THREE.Mesh(gripGeo, graphiteMat);
  gripMesh.position.set(0, -0.34, 0);
  group.add(gripMesh);

  return group;
}

/** Multi-part Color Swatch Fan (4 parts) */
function buildSwatchFanGroup(
  graphiteMat: THREE.MeshPhysicalMaterial,
  vermilionMat: THREE.MeshPhysicalMaterial,
  ceramicMat: THREE.MeshStandardMaterial,
  steelMat: THREE.MeshPhysicalMaterial
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'prop_swatch_fan';

  const cardShape = createRoundedRectShape(0.22, 0.44, 0.028);
  const cardGeo = new THREE.ExtrudeGeometry(cardShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  // Pivot near bottom so cards fan cleanly around the rivet pin
  cardGeo.translate(0, 0.16, -0.009);

  const cards: Array<{ mat: THREE.Material; rotZ: number; z: number }> = [
    { mat: graphiteMat, rotZ: 0.42, z: -0.026 },
    { mat: ceramicMat, rotZ: 0.05, z: 0.0 },
    { mat: vermilionMat, rotZ: -0.34, z: 0.026 },
  ];

  cards.forEach((c) => {
    const mesh = new THREE.Mesh(cardGeo, c.mat);
    mesh.rotation.z = c.rotZ;
    mesh.position.z = c.z;
    group.add(mesh);
  });

  // Rivet pivot pin
  const pinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.095, 20);
  const pinMesh = new THREE.Mesh(pinGeo, steelMat);
  pinMesh.rotation.x = Math.PI / 2;
  pinMesh.position.set(0, -0.02, 0);
  group.add(pinMesh);

  return group;
}

/** Multi-part Floating NTL Dezign Studio Card (4 parts) */
function buildStudioTagGroup(
  steelMat: THREE.MeshPhysicalMaterial,
  graphiteMat: THREE.MeshPhysicalMaterial,
  vermilionMat: THREE.MeshPhysicalMaterial,
  tagTex: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'prop_studio_tag';

  // Beveled metallic outer frame
  const outerShape = createRoundedRectShape(0.84, 0.54, 0.045);
  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  frameGeo.center();
  const frameMesh = new THREE.Mesh(frameGeo, graphiteMat);
  group.add(frameMesh);

  // Front crisp textured plate
  const plateGeo = new THREE.PlaneGeometry(0.76, 0.475);
  const plateMat = new THREE.MeshStandardMaterial({
    map: tagTex,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.z = 0.029;
  group.add(plateMesh);

  // Brushed aluminum clip tab at top
  const clipGeo = new THREE.BoxGeometry(0.18, 0.075, 0.068);
  const clipMesh = new THREE.Mesh(clipGeo, steelMat);
  clipMesh.position.set(0, 0.295, 0);
  group.add(clipMesh);

  // Tiny vermilion pin bead tucked cleanly at top-right rim
  const pinGeo = new THREE.SphereGeometry(0.018, 16, 16);
  const pinMesh = new THREE.Mesh(pinGeo, vermilionMat);
  pinMesh.position.set(0.355, 0.215, 0.036);
  group.add(pinMesh);

  return group;
}

/** Multi-part Sculptural Octahedron Wireframe Core (3 parts) */
function buildSculptNodeGroup(
  steelMat: THREE.MeshPhysicalMaterial,
  vermilionMat: THREE.MeshPhysicalMaterial,
  graphiteMat: THREE.MeshPhysicalMaterial
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'prop_sculpt_node';

  const octGeo = new THREE.OctahedronGeometry(0.22, 0);
  const edgesGeo = new THREE.EdgesGeometry(octGeo);
  const wireMat = new THREE.LineBasicMaterial({ color: 0x1a1a1d });
  const wire = new THREE.LineSegments(edgesGeo, wireMat);
  group.add(wire);

  // Inner faceted vermilion core
  const coreGeo = new THREE.OctahedronGeometry(0.095, 0);
  const core = new THREE.Mesh(coreGeo, vermilionMat);
  group.add(core);

  // Equatorial metallic gimbal ring
  const ringGeo = new THREE.TorusGeometry(0.26, 0.011, 12, 36);
  const ring = new THREE.Mesh(ringGeo, steelMat);
  ring.rotation.x = Math.PI / 2.6;
  group.add(ring);

  // Small orbiting satellite bead
  const beadGeo = new THREE.SphereGeometry(0.028, 16, 16);
  const bead = new THREE.Mesh(beadGeo, graphiteMat);
  bead.position.set(0.26, 0.0, 0.0);
  ring.add(bead);

  return group;
}

function initAboutCharacter3D(): void {
  const stage = document.getElementById('aboutCharacterStage');
  const tiltEl = document.getElementById('aboutCharacterTilt');
  const imgEl = document.getElementById('aboutCharacterImg') as HTMLImageElement | null;
  if (!stage || !tiltEl || !imgEl) return;

  // Prevent double-mount
  if (stage.dataset.threeMounted === 'true') return;
  stage.dataset.threeMounted = 'true';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSoftwareGl = detectSoftwareGl();

  // Check WebGL availability
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  // Dedicated stable canvas container inside #aboutCharacterTilt
  const mount = document.createElement('div');
  mount.className = 'about-3d-canvas-wrap';
  mount.setAttribute('aria-hidden', 'true');
  mount.appendChild(renderer.domElement);
  renderer.domElement.className = 'about-3d-canvas';
  tiltEl.appendChild(mount);

  // Minimal collapsible control dock pinned bottom-center (solid rgba, zero backdrop-filter)
  const dock = document.createElement('div');
  dock.className = 'about-3d-dock';
  dock.setAttribute('role', 'toolbar');
  dock.setAttribute('aria-label', 'Điều khiển hiệu ứng 3D');
  dock.innerHTML = `
    <div class="about-3d-dock-controls" id="about3dControls">
      <button type="button" class="about-3d-btn" id="about3dAutoBtn" aria-pressed="true" title="Bật/tắt tự xoay 3D">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8"></path>
          <path d="M21 3v5h-5"></path>
        </svg>
        <span>Tự xoay</span>
      </button>
      <span class="about-3d-divider" aria-hidden="true"></span>
      <button type="button" class="about-3d-btn" id="about3dResetBtn" title="Đặt lại góc nhìn 3D">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
        <span>Đặt lại</span>
      </button>
      <span class="about-3d-divider" aria-hidden="true"></span>
      <button type="button" class="about-3d-btn" id="about3dPulseBtn" title="Tạo xung xoay 3D">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
        <span>Xoay bật</span>
      </button>
    </div>
    <button type="button" class="about-3d-toggle" id="about3dToggleBtn" aria-expanded="true" aria-controls="about3dControls" title="Ẩn/hiện điều khiển 3D">
      <span class="about-3d-toggle-text">3D</span>
      <svg class="about-3d-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    </button>
  `;
  stage.appendChild(dock);

  const controlsPanel = dock.querySelector('#about3dControls') as HTMLElement;
  const autoBtn = dock.querySelector('#about3dAutoBtn') as HTMLButtonElement;
  const resetBtn = dock.querySelector('#about3dResetBtn') as HTMLButtonElement;
  const pulseBtn = dock.querySelector('#about3dPulseBtn') as HTMLButtonElement;
  const toggleBtn = dock.querySelector('#about3dToggleBtn') as HTMLButtonElement;

  // Scene & Camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 40);
  camera.position.set(0, 0.22, 7.15);
  camera.lookAt(0, 0.0, 0);

  // Mandatory studio environment reflection map via RoomEnvironment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  // Balanced warm/cool studio lighting rig (no flat white AmbientLight alone)
  const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0xeae6de, 0.86);
  hemiLight.position.set(0, 8, 2);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.85);
  keyLight.position.set(3.8, 5.2, 4.6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xc42812, 0.72);
  rimLight.position.set(-4.2, 2.2, -3.2);
  scene.add(rimLight);

  const coolFill = new THREE.DirectionalLight(0xcbe0ff, 0.58);
  coolFill.position.set(-3.2, -1.5, 3.0);
  scene.add(coolFill);

  // Procedural bump map for brushed metals
  const brushedBump = createBrushedBumpTexture();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Shared PBR Material Library (varied roughness >= 0.25 & metalness across adjacent parts)
  const graphiteMat = new THREE.MeshPhysicalMaterial({
    color: 0x161618,
    metalness: 0.88,
    roughness: 0.26,
    anisotropy: 0.75,
    bumpMap: brushedBump,
    bumpScale: 0.006,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });

  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d8dc,
    metalness: 0.94,
    roughness: 0.17,
    anisotropy: 0.8,
    bumpMap: brushedBump,
    bumpScale: 0.004,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xc99e4e,
    metalness: 0.92,
    roughness: 0.22,
    anisotropy: 0.75,
  });

  const vermilionMat = new THREE.MeshPhysicalMaterial({
    color: 0xb81d08,
    metalness: 0.0,
    roughness: 0.52,
    clearcoat: 0.12,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.35,
  });

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xe8e7e2,
    metalness: 0.03,
    roughness: 0.82,
  });

  // Master interactive root group
  const rigRoot = new THREE.Group();
  rigRoot.name = 'about_character_3d_rig';
  scene.add(rigRoot);

  // 1. Soft radial contact shadow plane directly beneath the plinth
  const shadowTex = createContactShadowTexture();
  const contactShadowGeo = new THREE.PlaneGeometry(4.8, 2.35);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.62,
  });
  const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, -1.36, -0.1);
  rigRoot.add(contactShadow);

  // 2. Sculpted stepped turntable plinth (LatheGeometry, grounded bottom-center)
  const plinthPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.62, 0.0),
    new THREE.Vector2(1.66, 0.032),
    new THREE.Vector2(1.6, 0.08),
    new THREE.Vector2(1.34, 0.105),
    new THREE.Vector2(1.3, 0.135),
    new THREE.Vector2(0.0, 0.135),
  ];
  const plinthGroup = new THREE.Group();
  plinthGroup.position.set(0, -1.34, -0.12);
  rigRoot.add(plinthGroup);

  const plinthBaseGeo = new THREE.LatheGeometry(plinthPoints, 60);
  const plinthBase = new THREE.Mesh(plinthBaseGeo, ceramicMat);
  plinthBase.receiveShadow = !isSoftwareGl;
  plinthGroup.add(plinthBase);

  const plinthTrimGeo = new THREE.TorusGeometry(1.63, 0.019, 12, 68);
  const plinthTrim = new THREE.Mesh(plinthTrimGeo, graphiteMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.048;
  plinthGroup.add(plinthTrim);

  const plinthAccentGeo = new THREE.TorusGeometry(1.33, 0.013, 12, 68);
  const plinthAccent = new THREE.Mesh(plinthAccentGeo, vermilionMat);
  plinthAccent.rotation.x = Math.PI / 2;
  plinthAccent.position.y = 0.112;
  plinthGroup.add(plinthAccent);

  // 3. Architectural Halo Gimbal Rings framing behind the character
  const haloGroup = new THREE.Group();
  haloGroup.name = 'halo_gimbal_group';
  haloGroup.position.set(0.04, 0.16, -0.68);
  rigRoot.add(haloGroup);

  // Outer brushed graphite ring
  const outerRingGeo = new THREE.TorusGeometry(1.76, 0.028, 16, 80);
  const outerRing = new THREE.Mesh(outerRingGeo, graphiteMat);
  haloGroup.add(outerRing);

  // Matte ceramic inner ring (offset slightly in depth)
  const innerRingGeo = new THREE.TorusGeometry(1.48, 0.038, 16, 72);
  const innerRing = new THREE.Mesh(innerRingGeo, ceramicMat);
  innerRing.position.z = -0.12;
  haloGroup.add(innerRing);

  // Glossy vermilion diagonal orbital arc via TubeGeometry
  const arcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = -0.35 + (i / 32) * (Math.PI * 1.18);
    arcPts.push(new THREE.Vector3(Math.cos(t) * 1.92, Math.sin(t) * 1.92 * 0.92, Math.sin(t * 2) * 0.24));
  }
  const arcCurve = new THREE.CatmullRomCurve3(arcPts);
  const arcGeo = new THREE.TubeGeometry(arcCurve, 48, 0.022, 12, false);
  const arcMesh = new THREE.Mesh(arcGeo, vermilionMat);
  arcMesh.rotation.set(0.28, -0.22, -0.18);
  haloGroup.add(arcMesh);

  // InstancedMesh: 24 orbital calibration dots around the outer studio halo
  const nodeCount = 24;
  const nodeGeo = new THREE.SphereGeometry(0.032, 12, 12);
  const nodeMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.65 });
  const orbitalNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  orbitalNodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < nodeCount; i++) {
    const angle = (i / nodeCount) * Math.PI * 2;
    const r = i % 6 === 0 ? 1.88 : 1.76;
    const s = i % 6 === 0 ? 1.38 : 0.72 + (i % 3) * 0.14;
    _scratchPos.set(Math.cos(angle) * r, Math.sin(angle) * r, (i % 2 === 0 ? 0.08 : -0.08));
    _scratchEuler.set(0, 0, 0);
    _scratchQuat.setFromEuler(_scratchEuler);
    _scratchScale.set(s, s, s);
    _scratchMatrix.compose(_scratchPos, _scratchQuat, _scratchScale);
    orbitalNodes.setMatrixAt(i, _scratchMatrix);
    _scratchColor.setHex(i % 6 === 0 ? 0xb31e09 : i % 2 === 0 ? 0x18181b : 0xbcbab2);
    orbitalNodes.setColorAt(i, _scratchColor);
  }
  orbitalNodes.instanceMatrix.needsUpdate = true;
  if (orbitalNodes.instanceColor) orbitalNodes.instanceColor.needsUpdate = true;
  orbitalNodes.computeBoundingSphere();
  haloGroup.add(orbitalNodes);

  // 4. Primary Character Cutout Group (front hero plane + subtle depth silhouette behind)
  const charGroup = new THREE.Group();
  charGroup.name = 'character_hero_group';
  charGroup.position.set(0.14, 0.04, 0.14);
  rigRoot.add(charGroup);

  const charAspect = 1834 / 1382;
  const charHeight = 2.48;
  const charWidth = charHeight * charAspect;
  const charGeo = new THREE.PlaneGeometry(charWidth, charHeight, 1, 1);

  const charPlaceholderMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const charMesh = new THREE.Mesh(charGeo, charPlaceholderMat);
  charMesh.renderOrder = 2;
  charGroup.add(charMesh);

  const depthSilhouetteMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    color: 0x0a0a0a,
  });
  const depthSilhouette = new THREE.Mesh(charGeo, depthSilhouetteMat);
  depthSilhouette.position.set(0.05, -0.03, -0.18);
  depthSilhouette.scale.set(1.01, 1.01, 1);
  depthSilhouette.renderOrder = 1;
  charGroup.add(depthSilhouette);

  // 5. Four Multi-Part Floating Designer Props in staggered 3D parallax depth
  const tagTex = createStudioTagTexture(maxAniso);
  const propPen = buildPenToolGroup(graphiteMat, brassMat, vermilionMat, ceramicMat);
  propPen.position.set(-1.88, 0.86, 0.56);
  propPen.rotation.set(0.18, 0.32, 0.42);
  rigRoot.add(propPen);

  const propSwatch = buildSwatchFanGroup(graphiteMat, vermilionMat, ceramicMat, steelMat);
  propSwatch.position.set(-1.72, -0.52, 0.68);
  propSwatch.rotation.set(-0.1, 0.28, -0.16);
  rigRoot.add(propSwatch);

  const propTag = buildStudioTagGroup(steelMat, graphiteMat, vermilionMat, tagTex);
  propTag.position.set(1.94, 1.32, 0.52);
  propTag.rotation.set(0.06, -0.24, 0.05);
  rigRoot.add(propTag);

  const propNode = buildSculptNodeGroup(steelMat, vermilionMat, graphiteMat);
  propNode.position.set(1.92, -0.62, 0.45);
  propNode.rotation.set(0.32, -0.4, 0.2);
  rigRoot.add(propNode);

  // Load high-res character PNG texture directly from existing local asset (no external URLs)
  let charTexture: THREE.CanvasTexture | THREE.Texture | null = null;
  let silhouetteTex: THREE.CanvasTexture | null = null;
  let textureReady = false;

  const applyCharacterImage = (img: HTMLImageElement) => {
    if (textureReady) return;
    textureReady = true;

    const tex = createFeatheredCharacterTexture(img, maxAniso);
    charTexture = tex;

    const heroMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
    });
    charMesh.material.dispose();
    charMesh.material = heroMat;

    silhouetteTex = createSilhouetteTexture(img, maxAniso);
    const silMat = new THREE.MeshBasicMaterial({
      map: silhouetteTex,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    depthSilhouette.material.dispose();
    depthSilhouette.material = silMat;

    stage.classList.add('is-webgl-ready');
    debugState.ready = true;
    resize();
    scheduleRender();
  };

  // Interactive State
  const state = {
    pointerX: 0,
    pointerY: 0,
    isHovering: false,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    dragYaw: 0,
    dragPitch: 0,
    targetDragYaw: 0,
    targetDragPitch: 0,
    curYaw: 0,
    curPitch: 0,
    curShiftX: 0,
    curShiftY: 0,
    curScale: 1,
    haloAngle: 0,
    pulseEnergy: 0,
    pulseCount: 0,
    autoOrbit: !prefersReduced,
    collapsed: false,
    isVisible: true,
    disposed: false,
  };

  const debugState: About3DDebugState = {
    ready: false,
    isSoftwareGl,
    yaw: 0,
    pitch: 0,
    autoOrbit: state.autoOrbit,
    pulseCount: 0,
    partCount: 9,
    collapsed: false,
  };
  window.__aboutCharacter3D = debugState;

  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let loopRunning = false;

  function resize(): void {
    const rect = stage!.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(260, Math.round(width * 0.78));
    mount.style.height = `${height}px`;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function afterDraw(cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (state.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepScene(dt: number): void {
    elapsed += dt;

    // Gentle auto-orbit sway when idle and enabled
    const idleSwayYaw =
      state.autoOrbit && !state.isDragging && !state.isHovering ? Math.sin(elapsed * 0.58) * 0.14 : 0;
    const idleSwayPitch =
      state.autoOrbit && !state.isDragging && !state.isHovering ? Math.sin(elapsed * 0.41 + 0.8) * 0.045 : 0;

    // Hover tilt target
    const hoverYaw = state.isHovering && !state.isDragging ? state.pointerX * 0.34 : 0;
    const hoverPitch = state.isHovering && !state.isDragging ? state.pointerY * 0.18 : 0;

    // Combine drag orbit + hover tilt + gentle sway (bounded for cutout readability)
    const targetYaw = THREE.MathUtils.clamp(state.targetDragYaw + hoverYaw + idleSwayYaw, -0.62, 0.62);
    const targetPitch = THREE.MathUtils.clamp(state.targetDragPitch + hoverPitch + idleSwayPitch, -0.28, 0.28);
    const targetShiftX = state.isHovering ? state.pointerX * 0.12 : 0;
    const targetShiftY = state.isHovering ? -state.pointerY * 0.07 : 0;
    const targetScale = state.isHovering || state.isDragging ? 1.035 : 1.0;

    // Smooth exponential damping
    state.curYaw = THREE.MathUtils.damp(state.curYaw, targetYaw, 6.5, dt);
    state.curPitch = THREE.MathUtils.damp(state.curPitch, targetPitch, 6.5, dt);
    state.curShiftX = THREE.MathUtils.damp(state.curShiftX, targetShiftX, 5.5, dt);
    state.curShiftY = THREE.MathUtils.damp(state.curShiftY, targetShiftY, 5.5, dt);
    state.curScale = THREE.MathUtils.damp(state.curScale, targetScale, 6.0, dt);

    // Decay click burst energy smoothly
    state.pulseEnergy = THREE.MathUtils.damp(state.pulseEnergy, 0, 3.8, dt);
    const popScale = 1 + state.pulseEnergy * 0.065;

    // Apply master rig transform
    rigRoot.rotation.y = state.curYaw;
    rigRoot.rotation.x = state.curPitch;
    rigRoot.position.x = state.curShiftX;
    rigRoot.position.y = state.curShiftY + (prefersReduced ? 0 : Math.sin(elapsed * 1.1) * 0.035);
    rigRoot.scale.setScalar(state.curScale * popScale);

    // Subtle parallax depth shift for character & shadow silhouette
    charGroup.position.x = 0.14 + state.curShiftX * 0.28;
    depthSilhouette.position.x = 0.05 - state.curYaw * 0.24;
    depthSilhouette.position.y = -0.03 + state.curPitch * 0.16;

    // Halo gimbal counter-rotation + click surge
    const spinSpeed = (state.autoOrbit ? 0.18 : 0.0) + state.pulseEnergy * 2.8;
    state.haloAngle += dt * spinSpeed;
    haloGroup.rotation.z = state.haloAngle * 0.5 + state.curYaw * -0.45;
    outerRing.rotation.y = Math.sin(elapsed * 0.45) * 0.18 + state.curYaw * 0.65;
    arcMesh.rotation.z = -0.18 + state.haloAngle * 0.9 + state.curPitch * 0.7;

    // Animate 4 multi-part designer props with staggered floating & parallax
    const floatAmp = prefersReduced ? 0 : 1;
    propPen.position.y = 0.86 + Math.sin(elapsed * 1.35 + 0.2) * 0.09 * floatAmp;
    propPen.position.x = -1.88 - state.curYaw * 0.36;
    propPen.rotation.z = 0.42 + Math.sin(elapsed * 0.9) * 0.12 * floatAmp + state.pulseEnergy * 0.9;
    propPen.rotation.y = 0.32 + state.curYaw * 0.9;

    propSwatch.position.y = -0.52 + Math.cos(elapsed * 1.2 + 0.7) * 0.08 * floatAmp;
    propSwatch.position.x = -1.72 - state.curYaw * 0.42;
    propSwatch.rotation.y = 0.28 + state.curYaw * 1.15;
    propSwatch.rotation.z = -0.16 + Math.sin(elapsed * 0.8 + 1.4) * 0.09 * floatAmp - state.pulseEnergy * 0.6;

    propTag.position.y = 1.32 + Math.sin(elapsed * 1.1 + 1.9) * 0.065 * floatAmp;
    propTag.position.x = 1.94 + state.curYaw * 0.18;
    propTag.rotation.y = -0.24 - state.curYaw * 0.65 + Math.sin(elapsed * 0.7) * 0.07 * floatAmp;
    propTag.rotation.x = 0.06 + state.curPitch * 0.55;

    propNode.position.y = -0.62 + Math.cos(elapsed * 1.45 + 2.4) * 0.085 * floatAmp;
    propNode.rotation.y = -0.4 + elapsed * 0.45 * floatAmp + state.pulseEnergy * 3.0;
    propNode.rotation.x = 0.32 + elapsed * 0.25 * floatAmp + state.curPitch * 0.8;

    // Shift key light slightly for responsive metallic sheen sweep
    keyLight.position.x = 3.8 + state.curYaw * 2.8;
    keyLight.position.y = 5.2 - state.curPitch * 2.4;

    // Update debug telemetry
    debugState.yaw = Number(state.curYaw.toFixed(4));
    debugState.pitch = Number(state.curPitch.toFixed(4));
    debugState.autoOrbit = state.autoOrbit;
    debugState.pulseCount = state.pulseCount;
    debugState.collapsed = state.collapsed;
  }

  function tick(): void {
    if (state.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    stepScene(dt);
    renderer.render(scene, camera);

    if (!state.isVisible) {
      loopRunning = false;
      return;
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function scheduleRender(): void {
    if (state.disposed || loopRunning || !state.isVisible) return;
    loopRunning = true;
    lastTime = performance.now();
    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 16);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function triggerPulse(): void {
    state.pulseEnergy = 1.0;
    state.pulseCount += 1;
    debugState.pulseCount = state.pulseCount;
    scheduleRender();
  }

  function resetView(): void {
    state.targetDragYaw = 0;
    state.targetDragPitch = 0;
    state.pointerX = 0;
    state.pointerY = 0;
    state.pulseEnergy = 0.5;
    scheduleRender();
  }

  // Pointer & Drag Handlers on #aboutCharacterStage
  const isInsideDock = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('.about-3d-dock'));

  const onPointerEnter = (e: PointerEvent) => {
    if (isInsideDock(e.target)) return;
    state.isHovering = true;
    stage.classList.add('is-tracking');
    scheduleRender();
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = stage.getBoundingClientRect();
    const nx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    state.pointerX = nx;
    state.pointerY = ny;

    if (state.isDragging) {
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.dragMoved = true;
      state.targetDragYaw = THREE.MathUtils.clamp(state.dragYaw + dx * 0.0065, -0.58, 0.58);
      state.targetDragPitch = THREE.MathUtils.clamp(state.dragPitch + dy * 0.0045, -0.25, 0.25);
    }
    scheduleRender();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (isInsideDock(e.target)) return;
    state.isDragging = true;
    state.dragMoved = false;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragYaw = state.targetDragYaw;
    state.dragPitch = state.targetDragPitch;
    stage.classList.add('is-dragging');
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }
    scheduleRender();
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!state.isDragging) return;
    state.isDragging = false;
    stage.classList.remove('is-dragging');
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (!state.dragMoved && !isInsideDock(e.target)) {
      triggerPulse();
    }
    scheduleRender();
  };

  const onPointerLeave = () => {
    state.isHovering = false;
    state.isDragging = false;
    state.pointerX = 0;
    state.pointerY = 0;
    stage.classList.remove('is-tracking', 'is-dragging');
    scheduleRender();
  };

  stage.addEventListener('pointerenter', onPointerEnter);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('pointerleave', onPointerLeave);

  // Control Dock Wiring
  autoBtn.addEventListener('click', () => {
    state.autoOrbit = !state.autoOrbit;
    autoBtn.setAttribute('aria-pressed', String(state.autoOrbit));
    autoBtn.classList.toggle('is-active', state.autoOrbit);
    debugState.autoOrbit = state.autoOrbit;
    scheduleRender();
  });
  autoBtn.classList.toggle('is-active', state.autoOrbit);
  autoBtn.setAttribute('aria-pressed', String(state.autoOrbit));

  resetBtn.addEventListener('click', resetView);
  pulseBtn.addEventListener('click', triggerPulse);

  toggleBtn.addEventListener('click', () => {
    state.collapsed = !state.collapsed;
    dock.classList.toggle('is-collapsed', state.collapsed);
    controlsPanel.hidden = state.collapsed;
    toggleBtn.setAttribute('aria-expanded', String(!state.collapsed));
    debugState.collapsed = state.collapsed;
  });

  // Resize observer keeps canvas sharp across responsive breakpoints
  const resizeObserver =
    'ResizeObserver' in window
      ? new ResizeObserver(() => {
          resize();
          scheduleRender();
        })
      : null;
  resizeObserver?.observe(stage);

  // Visibility observer pauses rendering when offscreen
  const visObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            state.isVisible = entries[0].isIntersecting;
            if (state.isVisible) {
              scheduleRender();
            }
          },
          { threshold: 0.01 }
        )
      : null;
  visObserver?.observe(stage);

  // Initialize size immediately and load character texture
  resize();
  if (imgEl.complete && imgEl.naturalWidth > 0) {
    applyCharacterImage(imgEl);
  } else {
    imgEl.addEventListener('load', () => applyCharacterImage(imgEl), { once: true });
    // Also draw initial studio stage even while image loads
    scheduleRender();
  }

  // Resource cleanup on page unload
  window.addEventListener(
    'beforeunload',
    () => {
      state.disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      visObserver?.disconnect();
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
      envTarget.dispose();
      charTexture?.dispose();
      silhouetteTex?.dispose();
      shadowTex.dispose();
      tagTex.dispose();
      brushedBump.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    },
    { once: true }
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAboutCharacter3D, { once: true });
} else {
  initAboutCharacter3D();
}
