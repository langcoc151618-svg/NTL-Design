/**
 * Pure 2D viscous liquid velocity + vortex curl field simulation.
 * Decoupled from WebGL/DOM so it is deterministic, zero-GC per step,
 * and directly unit-testable with node:test.
 */

export interface FluidFieldConfig {
  cols?: number;
  rows?: number;
  damping?: number;
  diffusion?: number;
  advectionScale?: number;
  maxVelocity?: number;
}

export class LiquidFluidField {
  readonly cols: number;
  readonly rows: number;
  readonly size: number;

  private readonly damping: number;
  private readonly diffusion: number;
  private readonly advectionScale: number;
  private readonly maxVelocity: number;

  // Ping-pong typed buffers (zero heap allocation during step/encode)
  vx: Float32Array;
  vy: Float32Array;
  curl: Float32Array;
  energy: Float32Array;

  private vxNext: Float32Array;
  private vyNext: Float32Array;
  private curlNext: Float32Array;
  private energyNext: Float32Array;

  // Packed RGBA8 texture data ready for THREE.DataTexture
  readonly rgba: Uint8Array;

  // Aggregate metrics for idle-sleep optimization and diagnostics
  peakEnergy = 0;
  totalEnergy = 0;

  constructor(config: FluidFieldConfig = {}) {
    this.cols = Math.max(16, config.cols ?? 128);
    this.rows = Math.max(12, config.rows ?? 48);
    this.size = this.cols * this.rows;

    this.damping = config.damping ?? 0.946;
    this.diffusion = config.diffusion ?? 0.22;
    this.advectionScale = config.advectionScale ?? 1.85;
    this.maxVelocity = config.maxVelocity ?? 1.65;

    this.vx = new Float32Array(this.size);
    this.vy = new Float32Array(this.size);
    this.curl = new Float32Array(this.size);
    this.energy = new Float32Array(this.size);

    this.vxNext = new Float32Array(this.size);
    this.vyNext = new Float32Array(this.size);
    this.curlNext = new Float32Array(this.size);
    this.energyNext = new Float32Array(this.size);

    this.rgba = new Uint8Array(this.size * 4);
    this.encodeToRgba();
  }

  /**
   * Inject a directional liquid drag + rotational vortex swirl impulse at normalized UV (0..1, 0..1).
   * Coordinates follow WebGL UV convention: u in [0,1] left->right, v in [0,1] bottom->top.
   */
  splat(
    u: number,
    v: number,
    du: number,
    dv: number,
    radius = 0.088,
    aspect = 4.2,
    swirlStrength = 0.72
  ): void {
    const speed = Math.hypot(du, dv);
    if (speed < 1e-5) return;

    const clampedSpeed = Math.min(speed, 0.22);
    const dirX = du / speed;
    const dirY = dv / speed;
    const impulseGain = Math.min(1.45, 0.42 + clampedSpeed * 12.5);

    const rSq = radius * radius;
    const invAspect = 1 / Math.max(0.5, aspect);

    const cx = u * (this.cols - 1);
    const cy = v * (this.rows - 1);
    const spanX = Math.ceil(radius * this.cols * 1.45) + 1;
    const spanY = Math.ceil(radius * aspect * this.rows * 1.45) + 1;

    const x0 = Math.max(1, Math.floor(cx - spanX));
    const x1 = Math.min(this.cols - 2, Math.ceil(cx + spanX));
    const y0 = Math.max(1, Math.floor(cy - spanY));
    const y1 = Math.min(this.rows - 2, Math.ceil(cy + spanY));

    const maxV = this.maxVelocity;

    for (let y = y0; y <= y1; y++) {
      const nv = y / (this.rows - 1);
      // Scale Y distance by 1/aspect so brush is circular in screen pixels
      const dy = (nv - v) * invAspect;
      const dySq = dy * dy;

      for (let x = x0; x <= x1; x++) {
        const nu = x / (this.cols - 1);
        const dx = nu - u;
        const distSq = dx * dx + dySq;
        if (distSq > rSq * 2.15) continue;

        const falloff = Math.exp(-distSq / (rSq * 0.55));
        const dist = Math.sqrt(distSq) + 1e-4;
        const ring = Math.exp(-Math.pow((dist - radius * 0.48) / (radius * 0.42), 2));

        // Tangential vortex curl around cursor wake (creates organic S-swirl pockets)
        const tx = -dy / dist;
        const ty = dx / dist;
        // Alternate swirl chirality gently based on motion cross-sign so drag pulls a ribbon eddy
        const cross = dx * dirY - dy * dirX;
        const eddySign = cross >= 0 ? 1 : -1;

        const addVx = (dirX * falloff * 1.05 + tx * ring * swirlStrength * eddySign) * impulseGain;
        const addVy = (dirY * falloff * 1.05 + ty * ring * swirlStrength * eddySign) * impulseGain;

        const idx = y * this.cols + x;
        const nvx = this.vx[idx] + addVx;
        const nvy = this.vy[idx] + addVy;
        const mag = Math.hypot(nvx, nvy);
        if (mag > maxV) {
          const s = maxV / mag;
          this.vx[idx] = nvx * s;
          this.vy[idx] = nvy * s;
        } else {
          this.vx[idx] = nvx;
          this.vy[idx] = nvy;
        }

        const addCurl = (ring * 0.78 + falloff * 0.48) * impulseGain;
        const addEnergy = (falloff * 0.88 + ring * 0.36) * impulseGain;

        this.curl[idx] = Math.min(1.0, this.curl[idx] + addCurl * 0.65);
        this.energy[idx] = Math.min(1.0, this.energy[idx] + addEnergy * 0.72);
      }
    }
  }

  /**
   * Inject a smooth swirling burst (e.g. on click/tap) at normalized UV.
   */
  burst(u: number, v: number, radius = 0.105, aspect = 4.2, strength = 1.15): void {
    const rSq = radius * radius;
    const invAspect = 1 / Math.max(0.5, aspect);
    const maxV = this.maxVelocity;

    for (let y = 1; y < this.rows - 1; y++) {
      const nv = y / (this.rows - 1);
      const dy = (nv - v) * invAspect;
      for (let x = 1; x < this.cols - 1; x++) {
        const nu = x / (this.cols - 1);
        const dx = nu - u;
        const distSq = dx * dx + dy * dy;
        if (distSq > rSq * 2.4) continue;

        const dist = Math.sqrt(distSq) + 1e-4;
        const falloff = Math.exp(-distSq / (rSq * 0.62));
        const rx = dx / dist;
        const ry = dy / dist;
        const tx = -ry;
        const ty = rx;

        const idx = y * this.cols + x;
        const nvx = this.vx[idx] + (tx * 0.92 + rx * 0.38) * falloff * strength;
        const nvy = this.vy[idx] + (ty * 0.92 + ry * 0.38) * falloff * strength;
        const mag = Math.hypot(nvx, nvy);
        if (mag > maxV) {
          const s = maxV / mag;
          this.vx[idx] = nvx * s;
          this.vy[idx] = nvy * s;
        } else {
          this.vx[idx] = nvx;
          this.vy[idx] = nvy;
        }
        this.curl[idx] = Math.min(1.0, this.curl[idx] + falloff * 0.85);
        this.energy[idx] = Math.min(1.0, this.energy[idx] + falloff * 0.92);
      }
    }
  }

  /**
   * Advance the 2D fluid field by dt seconds using semi-Lagrangian advection,
   * viscous diffusion, vorticity reinforcement, and frame-rate-independent decay.
   */
  step(dtSeconds: number): void {
    const dt = Math.min(Math.max(dtSeconds, 0.001), 0.05);
    const dtNorm = dt * 60;
    const velDecay = Math.pow(this.damping, dtNorm);
    const curlDecay = Math.pow(this.damping * 0.992, dtNorm);
    const energyDecay = Math.pow(this.damping * 0.996, dtNorm);
    const diff = Math.min(0.45, this.diffusion * dtNorm);
    const advectX = this.advectionScale * dt * this.cols * 0.16;
    const advectY = this.advectionScale * dt * this.rows * 0.32;

    const cols = this.cols;
    const rows = this.rows;
    const maxCol = cols - 1.001;
    const maxRow = rows - 1.001;

    const vx = this.vx;
    const vy = this.vy;
    const curl = this.curl;
    const energy = this.energy;

    const vxNext = this.vxNext;
    const vyNext = this.vyNext;
    const curlNext = this.curlNext;
    const energyNext = this.energyNext;

    let peak = 0;
    let total = 0;

    // Zero border cells so fluid never leaks or sticks on edges
    for (let x = 0; x < cols; x++) {
      vxNext[x] = 0;
      vyNext[x] = 0;
      curlNext[x] = 0;
      energyNext[x] = 0;
      const bIdx = (rows - 1) * cols + x;
      vxNext[bIdx] = 0;
      vyNext[bIdx] = 0;
      curlNext[bIdx] = 0;
      energyNext[bIdx] = 0;
    }

    for (let y = 1; y < rows - 1; y++) {
      const rowOff = y * cols;
      vxNext[rowOff] = 0;
      vyNext[rowOff] = 0;
      curlNext[rowOff] = 0;
      energyNext[rowOff] = 0;
      const rEnd = rowOff + cols - 1;
      vxNext[rEnd] = 0;
      vyNext[rEnd] = 0;
      curlNext[rEnd] = 0;
      energyNext[rEnd] = 0;

      for (let x = 1; x < cols - 1; x++) {
        const idx = rowOff + x;

        // 1. Semi-Lagrangian backtrace along local velocity
        let sx = x - vx[idx] * advectX;
        let sy = y - vy[idx] * advectY;
        if (sx < 0.001) sx = 0.001;
        else if (sx > maxCol) sx = maxCol;
        if (sy < 0.001) sy = 0.001;
        else if (sy > maxRow) sy = maxRow;

        const ix = sx | 0;
        const iy = sy | 0;
        const fx = sx - ix;
        const fy = sy - iy;
        const i00 = iy * cols + ix;
        const i10 = i00 + 1;
        const i01 = i00 + cols;
        const i11 = i01 + 1;

        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const advVx = vx[i00] * w00 + vx[i10] * w10 + vx[i01] * w01 + vx[i11] * w11;
        const advVy = vy[i00] * w00 + vy[i10] * w10 + vy[i01] * w01 + vy[i11] * w11;
        const advCurl = curl[i00] * w00 + curl[i10] * w10 + curl[i01] * w01 + curl[i11] * w11;
        const advEnergy =
          energy[i00] * w00 + energy[i10] * w10 + energy[i01] * w01 + energy[i11] * w11;

        // 2. Viscous Laplacian smoothing from 4-neighbors
        const lIdx = idx - 1;
        const rIdx = idx + 1;
        const dIdx = idx - cols;
        const uIdx = idx + cols;

        const avgVx = (vx[lIdx] + vx[rIdx] + vx[dIdx] + vx[uIdx]) * 0.25;
        const avgVy = (vy[lIdx] + vy[rIdx] + vy[dIdx] + vy[uIdx]) * 0.25;
        const avgCurl = (curl[lIdx] + curl[rIdx] + curl[dIdx] + curl[uIdx]) * 0.25;
        const avgEnergy = (energy[lIdx] + energy[rIdx] + energy[dIdx] + energy[uIdx]) * 0.25;

        // Local vorticity magnitude amplifies jade sheen along active shear creases without preventing decay
        const shear = Math.abs((vy[rIdx] - vy[lIdx]) - (vx[uIdx] - vx[dIdx])) * 0.32;
        const activeShear = shear * Math.min(1, Math.hypot(advVx, advVy) * 1.4);

        const outVx = (advVx + (avgVx - advVx) * diff) * velDecay;
        const outVy = (advVy + (avgVy - advVy) * diff) * velDecay;
        const outCurl = Math.min(1.0, (advCurl + (avgCurl - advCurl) * diff + activeShear * 0.12) * curlDecay);
        const outEnergy = Math.min(
          1.0,
          (advEnergy + (avgEnergy - advEnergy) * diff + activeShear * 0.06) * energyDecay
        );

        // Snap microscopic tails to zero so idle settles cleanly
        const cleanVx = Math.abs(outVx) < 0.001 ? 0 : outVx;
        const cleanVy = Math.abs(outVy) < 0.001 ? 0 : outVy;
        const cleanCurl = outCurl < 0.0015 ? 0 : outCurl;
        const cleanEnergy = outEnergy < 0.0015 ? 0 : outEnergy;

        vxNext[idx] = cleanVx;
        vyNext[idx] = cleanVy;
        curlNext[idx] = cleanCurl;
        energyNext[idx] = cleanEnergy;

        const cellActivity = Math.max(cleanEnergy, Math.hypot(cleanVx, cleanVy));
        if (cellActivity > peak) peak = cellActivity;
        total += cellActivity;
      }
    }

    // Swap buffers
    this.vx = vxNext;
    this.vy = vyNext;
    this.curl = curlNext;
    this.energy = energyNext;

    this.vxNext = vx;
    this.vyNext = vy;
    this.curlNext = curl;
    this.energyNext = energy;

    this.peakEnergy = peak;
    this.totalEnergy = total;

    this.encodeToRgba();
  }

  /**
   * Pack vx, vy, curl, energy into RGBA8 bytes for GPU upload.
   * R/G are centered at 128 for signed velocities in [-maxVelocity, +maxVelocity].
   */
  encodeToRgba(): void {
    const invMax = 1 / this.maxVelocity;
    const rgba = this.rgba;
    const vx = this.vx;
    const vy = this.vy;
    const curl = this.curl;
    const energy = this.energy;

    for (let i = 0; i < this.size; i++) {
      const o = i * 4;
      const nx = Math.max(-1, Math.min(1, vx[i] * invMax));
      const ny = Math.max(-1, Math.min(1, vy[i] * invMax));
      rgba[o] = Math.round((nx * 0.5 + 0.5) * 255);
      rgba[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      rgba[o + 2] = Math.round(Math.max(0, Math.min(1, curl[i])) * 255);
      rgba[o + 3] = Math.round(Math.max(0, Math.min(1, energy[i])) * 255);
    }
  }

  /**
   * Clear all fluid energy immediately back to rest.
   */
  reset(): void {
    this.vx.fill(0);
    this.vy.fill(0);
    this.curl.fill(0);
    this.energy.fill(0);
    this.peakEnergy = 0;
    this.totalEnergy = 0;
    this.encodeToRgba();
  }

  isSettled(threshold = 0.0025): boolean {
    return this.peakEnergy < threshold;
  }
}
