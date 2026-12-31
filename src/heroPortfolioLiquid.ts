import * as THREE from 'three';
import { LiquidFluidField } from './lib/liquidFluidField';

interface HeroLiquidDebugState {
  ready: boolean;
  isSoftwareGl: boolean;
  running: boolean;
  peakEnergy: number;
  pointerInside: boolean;
  pointerU: number;
  pointerV: number;
  canvasWidth: number;
  canvasHeight: number;
  framesRendered: number;
}

declare global {
  interface Window {
    __heroPortfolioLiquid?: HeroLiquidDebugState;
  }
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTextTex;
  uniform sampler2D uFluidTex;
  uniform vec2 uFluidTexel;
  uniform float uAspect;
  uniform float uTime;

  varying vec2 vUv;

  float sampleInk(vec2 uv) {
    if (uv.x <= 0.002 || uv.x >= 0.998 || uv.y <= 0.002 || uv.y >= 0.998) {
      return 0.0;
    }
    return texture2D(uTextTex, uv).a;
  }

  void main() {
    vec4 fluid = texture2D(uFluidTex, vUv);
    vec2 vel = (fluid.rg - 0.5) * 2.0;
    float curl = fluid.b;
    float energy = fluid.a;

    float velMag = length(vel);
    float activity = max(energy, velMag);

    // Fast path at complete rest: 100% razor-sharp undistorted typography
    if (activity < 0.0035) {
      float cleanAlpha = sampleInk(vUv);
      if (cleanAlpha < 0.004) discard;
      gl_FragColor = vec4(vec3(0.051, 0.051, 0.055), cleanAlpha);
      return;
    }

    // Analytic finite-difference gradients of the fluid field for shear ridges & vortex creases
    vec4 fL = texture2D(uFluidTex, vUv - vec2(uFluidTexel.x, 0.0));
    vec4 fR = texture2D(uFluidTex, vUv + vec2(uFluidTexel.x, 0.0));
    vec4 fD = texture2D(uFluidTex, vUv - vec2(0.0, uFluidTexel.y));
    vec4 fU = texture2D(uFluidTex, vUv + vec2(0.0, uFluidTexel.y));

    vec2 vL = (fL.rg - 0.5) * 2.0;
    vec2 vR = (fR.rg - 0.5) * 2.0;
    vec2 vD = (fD.rg - 0.5) * 2.0;
    vec2 vU = (fU.rg - 0.5) * 2.0;

    float vorticity = (vR.y - vL.y) - (vU.x - vD.x);
    float div = (vR.x - vL.x) + (vU.y - vD.y);
    float shear = clamp(abs(vorticity) * 1.45 + abs(div) * 0.75, 0.0, 1.5);
    vec2 energyGrad = vec2(fR.a - fL.a, fU.a - fD.a);

    // Isotropic screen-space scaling so swirls stay circular regardless of wide wordmark aspect
    vec2 iso = vec2(1.0 / max(uAspect, 1.0), 1.0);
    vec2 perp = vec2(-vel.y, vel.x);

    // Viscous fluid drag + rotational vortex swirl warp (sculptural ink ribbons & pockets)
    float swirlAngle = (curl * 1.45 + vorticity * 0.95) * smoothstep(0.04, 0.68, activity);
    vec2 primaryPull = -vel * 0.215;
    vec2 vortexPull = perp * (0.115 * swirlAngle) - energyGrad * (0.28 * curl);
    vec2 subtleRipple = vec2(
      sin(vUv.y * 26.0 + uTime * 3.0 + curl * 5.0),
      cos(vUv.x * 20.0 * uAspect - uTime * 2.5 + energy * 4.5)
    ) * (0.004 * curl * energy);

    vec2 totalWarp = (primaryPull + vortexPull + subtleRipple) * iso;
    vec2 warpedUv = vUv + totalWarp;

    // Tight optical Chromatic Aberration / RGB Shift vector along drag & vortex shear
    vec2 chromaDir = (vel * 0.78 + perp * (0.64 + curl * 0.6) + energyGrad * 1.35) * iso;
    float chromaLen = length(chromaDir);
    if (chromaLen > 0.0001) {
      chromaDir /= chromaLen;
    }

    float chromaSpread = (0.007 + 0.017 * energy + 0.014 * shear) * smoothstep(0.025, 0.30, activity);
    vec2 chromaShift = chromaDir * chromaSpread * iso;

    // Sample RGB channels at tightly dispersed liquid coordinates
    float aCore = sampleInk(warpedUv);
    float aR = sampleInk(warpedUv + chromaShift * 1.15);
    float aG = sampleInk(warpedUv - chromaShift * 0.22);
    float aB = sampleInk(warpedUv - chromaShift * 1.30);

    // Secondary interior fold sample to locate vortex pocket walls
    float aInner = sampleInk(warpedUv + totalWarp * 0.28 - chromaShift * 0.65);

    // True optical RGB edge dispersion (focused cleanly on letter boundaries & pulled folds)
    float rgbSplit = clamp(abs(aB - aR) * 1.45 + abs(aG - aR) * 0.80, 0.0, 1.0);
    float jadeFringe = clamp((max(aG, aB) - aR) * 1.55, 0.0, 1.0);

    // Localized internal vortex shear streak (keeps deep black ink dominant, emerald glow concentrated in swirls)
    float shearFocus = pow(clamp(shear * 0.92 + abs(vorticity) * 0.62, 0.0, 1.0), 1.45);
    float foldBoundary = clamp(abs(aCore - aInner) * 1.85, 0.0, 1.0);
    float swirlPocket = pow(clamp(curl * 0.72 + energy * 0.42, 0.0, 1.0), 1.85) * (0.35 + 0.65 * shearFocus);

    // Sharp jade-emerald streak mask inside the pulled ink
    float jadeStreak = clamp(
      rgbSplit * 0.68 + shearFocus * energy * 0.78 + foldBoundary * energy * 0.62 + swirlPocket * 0.42,
      0.0,
      1.0
    );

    // Glossy crisp specular meniscus ridge right along the tightest pulled vortex fold
    float causticRim = smoothstep(0.56, 0.96, shearFocus * 0.92 + foldBoundary * 0.48 + rgbSplit * 0.28)
      * smoothstep(0.12, 0.58, energy)
      * smoothstep(0.12, 0.72, aCore);

    // Deep obsidian ink + rich jade/emerald-turquoise chromatic palette matching reference
    vec3 inkBlack = vec3(0.045, 0.047, 0.050);
    vec3 jadeDeep = vec3(0.020, 0.26, 0.22);
    vec3 jadeVivid = vec3(0.075, 0.68, 0.56);
    vec3 jadeLuminous = vec3(0.28, 0.92, 0.79);
    vec3 specularWhite = vec3(0.92, 0.995, 0.98);

    // Keep base ink richly black; illuminate only sheared streaks, folds, and RGB split edges with jade
    vec3 inkColor = mix(inkBlack, jadeDeep, smoothstep(0.14, 0.72, jadeStreak) * 0.85);
    inkColor = mix(inkColor, jadeVivid, smoothstep(0.32, 0.82, jadeStreak) * 0.88);
    inkColor = mix(inkColor, jadeLuminous, smoothstep(0.60, 0.96, jadeStreak + rgbSplit * 0.22) * 0.75);
    inkColor = mix(inkColor, specularWhite, causticRim * 0.78);

    // Crisp alpha: core letter + tight jade chromatic aberration edge (zero muddy grey halo)
    float fringeAlpha = jadeFringe * smoothstep(0.08, 0.55, energy) * 0.88;
    float finalAlpha = clamp(max(aCore, max(aG * 0.96, fringeAlpha)), 0.0, 1.0);

    if (finalAlpha < 0.006) discard;

    // Edge pixels beyond core stroke gleam with clean vivid jade-turquoise dispersion
    float outerFringeMix = clamp(jadeFringe * (1.0 - aCore * 0.82), 0.0, 1.0);
    vec3 edgeJade = mix(jadeVivid, jadeLuminous, clamp(shearFocus * 0.65 + energy * 0.35, 0.0, 1.0));
    vec3 finalColor = mix(inkColor, edgeJade, outerFringeMix * 0.92);

    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`;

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

function createDrawPacer(renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
  const gl = renderer.getContext();
  const isGl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  let pendingTimer: number | null = null;
  let pendingRaf: number | null = null;

  const cancel = () => {
    if (pendingTimer !== null) {
      window.clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    if (pendingRaf !== null) {
      window.cancelAnimationFrame(pendingRaf);
      pendingRaf = null;
    }
  };

  const afterDraw = (onReady: () => void) => {
    if (!isSoftwareGl) {
      pendingRaf = window.requestAnimationFrame(() => {
        pendingRaf = null;
        onReady();
      });
      return;
    }

    if (isGl2) {
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      let polls = 0;
      const poll = () => {
        if (!sync) {
          pendingTimer = window.setTimeout(() => {
            pendingTimer = null;
            onReady();
          }, 80);
          return;
        }
        const status = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (status === gl2.UNSIGNALED && polls < 40) {
          polls += 1;
          pendingTimer = window.setTimeout(() => {
            pendingTimer = null;
            poll();
          }, 5);
        } else {
          gl2.deleteSync(sync);
          pendingTimer = window.setTimeout(() => {
            pendingTimer = null;
            onReady();
          }, 80);
        }
      };
      pendingTimer = window.setTimeout(() => {
        pendingTimer = null;
        poll();
      }, 5);
      return;
    }

    pendingTimer = window.setTimeout(() => {
      pendingTimer = null;
      onReady();
    }, 80);
  };

  return { afterDraw, cancel };
}

function initHeroPortfolioLiquid(): void {
  const monumentalEl = document.querySelector<HTMLElement>('.hero-monumental');
  const wordmarkWrap = document.querySelector<HTMLElement>('.hero-wordmark-wrap');
  const wordmarkTextEl = document.getElementById('heroWordmarkText');

  if (!monumentalEl || !wordmarkWrap || !wordmarkTextEl) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const isSoftwareGl = detectSoftwareGl();

  // Create WebGL canvas overlay inside .hero-monumental (exact selected element)
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-liquid-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.testid = 'hero-portfolio-liquid-canvas';

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
  } catch {
    return;
  }

  const isCompactDevice = () =>
    window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const getTargetDpr = () =>
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1.25 : 2);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(getTargetDpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  monumentalEl.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const fluidField = new LiquidFluidField({
    cols: 128,
    rows: 48,
    damping: 0.936,
    diffusion: 0.24,
    advectionScale: 2.05,
    maxVelocity: 1.75,
  });

  const fluidTexture = new THREE.DataTexture(
    fluidField.rgba,
    fluidField.cols,
    fluidField.rows,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );
  fluidTexture.minFilter = THREE.LinearFilter;
  fluidTexture.magFilter = THREE.LinearFilter;
  fluidTexture.wrapS = THREE.ClampToEdgeWrapping;
  fluidTexture.wrapT = THREE.ClampToEdgeWrapping;
  fluidTexture.generateMipmaps = false;
  fluidTexture.needsUpdate = true;

  // Offscreen 2D canvas for baking exact pixel-aligned PORTFOLIO* typography
  const textCanvas = document.createElement('canvas');
  textCanvas.width = 4;
  textCanvas.height = 4;
  const textCtx = textCanvas.getContext('2d');

  const textTexture = new THREE.CanvasTexture(textCanvas);
  textTexture.colorSpace = THREE.SRGBColorSpace;
  textTexture.minFilter = THREE.LinearFilter;
  textTexture.magFilter = THREE.LinearFilter;
  textTexture.wrapS = THREE.ClampToEdgeWrapping;
  textTexture.wrapT = THREE.ClampToEdgeWrapping;
  textTexture.generateMipmaps = false;

  const uniforms = {
    uTextTex: { value: textTexture },
    uFluidTex: { value: fluidTexture },
    uFluidTexel: { value: new THREE.Vector2(1 / fluidField.cols, 1 / fluidField.rows) },
    uAspect: { value: 4.5 },
    uTime: { value: 0 },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });

  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  const pacer = createDrawPacer(renderer, isSoftwareGl);

  let padX = 48;
  let padY = 56;
  let canvasCssW = 1000;
  let canvasCssH = 260;
  let isVisible = true;
  let isRunning = false;
  let lastFrameTime = performance.now();
  let elapsed = 0;

  let pointerInside = false;
  let hasPrevPointer = false;
  let prevU = 0.5;
  let prevV = 0.5;
  let pointerU = 0.5;
  let pointerV = 0.5;

  const debugState: HeroLiquidDebugState = {
    ready: false,
    isSoftwareGl,
    running: false,
    peakEnergy: 0,
    pointerInside: false,
    pointerU: 0.5,
    pointerV: 0.5,
    canvasWidth: 0,
    canvasHeight: 0,
    framesRendered: 0,
  };
  window.__heroPortfolioLiquid = debugState;

  function bakeWordmarkTexture(): boolean {
    if (!textCtx || !monumentalEl || !wordmarkTextEl) return false;

    const monRect = monumentalEl.getBoundingClientRect();
    if (monRect.width < 40 || monRect.height < 20) return false;

    padX = Math.max(36, Math.round(monRect.width * 0.045));
    padY = Math.max(42, Math.round(monRect.height * 0.44));
    canvasCssW = Math.round(monRect.width + padX * 2);
    canvasCssH = Math.round(monRect.height + padY * 2);

    canvas.style.left = `${-padX}px`;
    canvas.style.top = `${-padY}px`;
    canvas.style.width = `${canvasCssW}px`;
    canvas.style.height = `${canvasCssH}px`;

    renderer.setPixelRatio(getTargetDpr());
    renderer.setSize(canvasCssW, canvasCssH, false);
    uniforms.uAspect.value = canvasCssW / Math.max(1, canvasCssH);

    // High-res offscreen texture capped cleanly for crisp edges and GPU memory budget
    const targetScale = isSoftwareGl
      ? 1.5
      : Math.min(window.devicePixelRatio || 1, isCompactDevice() ? 1.4 : 2);
    const maxTexW = isSoftwareGl ? 1920 : isCompactDevice() ? 1600 : 2800;
    const texScale = Math.min(targetScale, maxTexW / Math.max(1, canvasCssW));
    const texW = Math.max(64, Math.round(canvasCssW * texScale));
    const texH = Math.max(32, Math.round(canvasCssH * texScale));

    textCanvas.width = texW;
    textCanvas.height = texH;

    textCtx.setTransform(texScale, 0, 0, texScale, 0, 0);
    textCtx.clearRect(0, 0, canvasCssW, canvasCssH);

    const computed = window.getComputedStyle(wordmarkTextEl);
    const fontStyle = computed.fontStyle || 'normal';
    const fontWeight = computed.fontWeight || '900';
    const fontSize = computed.fontSize || '140px';
    const fontFamily = computed.fontFamily || 'Archivo, sans-serif';

    textCtx.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
    textCtx.fillStyle = '#0D0D0D';
    textCtx.textAlign = 'center';
    textCtx.textBaseline = 'alphabetic';

    // Measure cap metrics once so every uppercase letter sits vertically aligned to its DOM box
    const capMetrics = textCtx.measureText('PORTFOLIO');
    const capAscent = capMetrics.actualBoundingBoxAscent || parseFloat(fontSize) * 0.72;
    const capDescent = capMetrics.actualBoundingBoxDescent || 0;
    const capVisualH = capAscent + capDescent;

    const charEls = Array.from(
      wordmarkTextEl.querySelectorAll<HTMLElement>('.hero-wordmark-char')
    );

    if (charEls.length > 0) {
      for (let i = 0; i < charEls.length; i++) {
        const el = charEls[i];
        const ch = el.textContent || '';
        if (!ch) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left - monRect.left + padX + r.width * 0.5;
        // Center glyph visual cap box inside DOM span vertical box
        const boxCenterY = r.top - monRect.top + padY + r.height * 0.5;
        const baselineY = boxCenterY + capVisualH * 0.5 - capDescent;
        textCtx.fillText(ch, cx, baselineY);
      }
    } else {
      const r = wordmarkTextEl.getBoundingClientRect();
      const cx = r.left - monRect.left + padX + r.width * 0.5;
      const boxCenterY = r.top - monRect.top + padY + r.height * 0.5;
      const baselineY = boxCenterY + capVisualH * 0.5 - capDescent;
      textCtx.fillText('PORTFOLIO', cx, baselineY);
    }

    // Draw geometric 5-arm hero asterisk at its exact measured DOM position
    const asteriskEl = wordmarkTextEl.querySelector<HTMLElement>('.hero-asterisk');
    if (asteriskEl) {
      const ar = asteriskEl.getBoundingClientRect();
      if (ar.width > 4 && ar.height > 4) {
        const ax = ar.left - monRect.left + padX + ar.width * 0.5;
        const ay = ar.top - monRect.top + padY + ar.height * 0.5;
        const sx = ar.width / 100;
        const sy = ar.height / 100;

        textCtx.save();
        textCtx.translate(ax, ay);
        textCtx.scale(sx, sy);
        textCtx.fillStyle = '#0D0D0D';

        for (let arm = 0; arm < 5; arm++) {
          textCtx.save();
          textCtx.rotate((arm * 72 * Math.PI) / 180);
          textCtx.beginPath();
          if (typeof textCtx.roundRect === 'function') {
            textCtx.roundRect(-11, 0, 22, 46, 1);
          } else {
            textCtx.rect(-11, 0, 22, 46);
          }
          textCtx.fill();
          textCtx.restore();
        }
        textCtx.beginPath();
        textCtx.arc(0, 0, 13, 0, Math.PI * 2);
        textCtx.fill();
        textCtx.restore();
      }
    }

    textTexture.needsUpdate = true;
    debugState.canvasWidth = canvasCssW;
    debugState.canvasHeight = canvasCssH;
    return true;
  }

  function renderOnce(): void {
    fluidTexture.needsUpdate = true;
    renderer.render(scene, camera);
    debugState.framesRendered += 1;
    debugState.peakEnergy = Number(fluidField.peakEnergy.toFixed(4));
  }

  function tick(): void {
    if (!isRunning || !isVisible || document.hidden) {
      isRunning = false;
      debugState.running = false;
      return;
    }

    const now = performance.now();
    const dt = Math.min(Math.max((now - lastFrameTime) * 0.001, 0.004), 0.25);
    lastFrameTime = now;
    elapsed += dt;
    uniforms.uTime.value = elapsed;

    // Sub-step when frame delta > 33ms so viscous advection & decay run at consistent real-time speed
    const subSteps = dt > 0.035 ? Math.min(6, Math.ceil(dt / 0.028)) : 1;
    const subDt = dt / subSteps;
    for (let s = 0; s < subSteps; s++) {
      fluidField.step(subDt);
    }
    renderOnce();

    if (fluidField.isSettled(0.006)) {
      // One final clean frame at exact rest, then sleep until next pointer movement
      fluidField.reset();
      renderOnce();
      isRunning = false;
      debugState.running = false;
      return;
    }

    pacer.afterDraw(tick);
  }

  function ensureRunning(): void {
    if (!isVisible || document.hidden || isRunning) return;
    isRunning = true;
    debugState.running = true;
    lastFrameTime = performance.now();
    pacer.afterDraw(tick);
  }

  function clientToUv(clientX: number, clientY: number): { u: number; v: number } | null {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const u = (clientX - rect.left) / rect.width;
    const v = 1 - (clientY - rect.top) / rect.height;
    return {
      u: Math.max(0.01, Math.min(0.99, u)),
      v: Math.max(0.01, Math.min(0.99, v)),
    };
  }

  function handlePointerMove(e: PointerEvent): void {
    const uv = clientToUv(e.clientX, e.clientY);
    if (!uv) return;

    pointerInside = true;
    pointerU = uv.u;
    pointerV = uv.v;
    debugState.pointerInside = true;
    debugState.pointerU = Number(uv.u.toFixed(4));
    debugState.pointerV = Number(uv.v.toFixed(4));

    if (!hasPrevPointer) {
      prevU = uv.u;
      prevV = uv.v;
      hasPrevPointer = true;
      // Gentle entry swirl so even initial hover over PORTFOLIO responds organically
      fluidField.splat(uv.u, uv.v, 0.016, 0.011, 0.064, uniforms.uAspect.value, 0.72);
      fluidField.encodeToRgba();
      renderOnce();
      ensureRunning();
      return;
    }

    const du = uv.u - prevU;
    const dv = uv.v - prevV;
    const dist = Math.hypot(du, dv);

    if (dist > 0.0005) {
      // Sub-step long pointer jumps so fast sweeps leave a continuous silky liquid ribbon
      const steps = Math.min(8, Math.max(1, Math.ceil(dist / 0.016)));
      const stepDu = du / steps;
      const stepDv = dv / steps;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const su = prevU + du * t;
        const sv = prevV + dv * t;
        fluidField.splat(su, sv, stepDu * 1.32, stepDv * 1.32, 0.064, uniforms.uAspect.value, 0.92);
      }
      fluidField.encodeToRgba();
      // Draw immediately on fast sweeps for snappy responsiveness (especially on paced software WebGL)
      if (!isRunning) {
        renderOnce();
      }
      ensureRunning();
    }

    prevU = uv.u;
    prevV = uv.v;
  }

  function handlePointerEnter(e: PointerEvent): void {
    pointerInside = true;
    hasPrevPointer = false;
    debugState.pointerInside = true;
    handlePointerMove(e);
  }

  function handlePointerLeave(): void {
    pointerInside = false;
    hasPrevPointer = false;
    debugState.pointerInside = false;
  }

  function handlePointerDown(e: PointerEvent): void {
    const uv = clientToUv(e.clientX, e.clientY);
    if (!uv) return;
    pointerU = uv.u;
    pointerV = uv.v;
    fluidField.burst(uv.u, uv.v, 0.084, uniforms.uAspect.value, 1.18);
    fluidField.encodeToRgba();
    renderOnce();
    ensureRunning();
  }

  wordmarkWrap.addEventListener('pointerenter', handlePointerEnter, { passive: true });
  wordmarkWrap.addEventListener('pointermove', handlePointerMove, { passive: true });
  wordmarkWrap.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  wordmarkWrap.addEventListener('pointerdown', handlePointerDown, { passive: true });

  // Re-bake typography cleanly on resize and once custom fonts load
  let resizeTimer: number | null = null;
  const scheduleRebake = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      if (bakeWordmarkTexture()) {
        renderOnce();
      }
    }, 60);
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRebake) : null;
  resizeObserver?.observe(monumentalEl);
  window.addEventListener('resize', scheduleRebake, { passive: true });

  // Pause rendering when hero leaves viewport
  const heroSection = document.getElementById('hero') || wordmarkWrap;
  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (!isVisible) {
              pacer.cancel();
              isRunning = false;
              debugState.running = false;
            } else if (!fluidField.isSettled()) {
              ensureRunning();
            }
          },
          { threshold: 0.02 }
        )
      : null;
  intersectionObserver?.observe(heroSection);

  // Initial bake & activation
  const activate = () => {
    if (bakeWordmarkTexture()) {
      monumentalEl.classList.add('is-liquid-ready');
      renderOnce();
      debugState.ready = true;
    }
  };

  activate();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      activate();
    });
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      pacer.cancel();
      isRunning = false;
      debugState.running = false;
    } else if (isVisible && !fluidField.isSettled()) {
      ensureRunning();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Complete cleanup on unload
  const cleanup = () => {
    pacer.cancel();
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', scheduleRebake);
    wordmarkWrap.removeEventListener('pointerenter', handlePointerEnter);
    wordmarkWrap.removeEventListener('pointermove', handlePointerMove);
    wordmarkWrap.removeEventListener('pointerleave', handlePointerLeave);
    wordmarkWrap.removeEventListener('pointerdown', handlePointerDown);
    geometry.dispose();
    material.dispose();
    textTexture.dispose();
    fluidTexture.dispose();
    renderer.dispose();
  };

  window.addEventListener('beforeunload', cleanup, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroPortfolioLiquid, { once: true });
} else {
  initHeroPortfolioLiquid();
}
