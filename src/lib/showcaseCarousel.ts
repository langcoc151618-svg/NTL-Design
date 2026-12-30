/**
 * Pure state machine & easing math for the 4-slide interactive 3D showcase.
 * Decoupled from Three.js / DOM for deterministic node:test verification.
 */

export interface ShowcaseSlideMeta {
  id: string;
  src: string;
  alt: string;
  accentHex: number;
}

export const ABOUT_SHOWCASE_SLIDES: readonly ShowcaseSlideMeta[] = [
  {
    id: 'id-badge',
    src: '/assets/aistudio/1100_e8c5adf2.png',
    alt: 'Nhân vật 3D Nguyễn Thế Lĩnh cầm thẻ nhận diện',
    accentHex: 0x0d9488,
  },
  {
    id: 'creative-van',
    src: '/assets/aistudio/des7_6cf15601.png',
    alt: 'Nhân vật 3D Nguyễn Thế Lĩnh trên chuyến xe sáng tạo',
    accentHex: 0xe11d48,
  },
  {
    id: 'retro-desk',
    src: '/assets/aistudio/des4_8b946c97.png',
    alt: 'Nhân vật 3D Nguyễn Thế Lĩnh ngồi bàn làm việc cổ điển cùng tai nghe',
    accentHex: 0x0284c7,
  },
  {
    id: 'swivel-chair',
    src: '/assets/aistudio/des6_810dd005.png',
    alt: 'Nhân vật 3D Nguyễn Thế Lĩnh thư giãn trên ghế xoay cùng ghi chú sáng tạo',
    accentHex: 0x22a861,
  },
];

export interface ShowcaseTransitionFrame {
  scale: number;
  spinYaw: number;
  offsetY: number;
  opacity: number;
  orbitalBoost: number;
}

export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export class ShowcaseCarouselController {
  readonly slideCount: number;
  activeIndex = 0;
  pendingIndex: number | null = null;
  paused = false;

  // Transition progress [0..1]
  transitioning = false;
  transitionElapsed = 0;
  readonly transitionDuration: number;
  private swappedAtMidpoint = false;

  // Continuous living motion phase (freezes cleanly when paused)
  motionTime = 0;

  constructor(slideCount = ABOUT_SHOWCASE_SLIDES.length, transitionDuration = 0.56) {
    this.slideCount = Math.max(1, slideCount);
    this.transitionDuration = Math.max(0.15, transitionDuration);
  }

  /**
   * Advance to the next slide (works both when playing and when paused).
   */
  next(): number {
    const base = this.transitioning && this.pendingIndex !== null ? this.pendingIndex : this.activeIndex;
    const target = (base + 1) % this.slideCount;
    this.pendingIndex = target;
    this.transitioning = true;
    this.transitionElapsed = 0;
    this.swappedAtMidpoint = false;
    return target;
  }

  togglePause(): boolean {
    this.paused = !this.paused;
    return this.paused;
  }

  setPaused(value: boolean): void {
    this.paused = value;
  }

  /**
   * Advance simulation clocks by dt seconds.
   * Returns { swapped: boolean, activeIndex: number } so the renderer can swap textures at midpoint.
   */
  step(dtSeconds: number): { swapped: boolean; activeIndex: number } {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    let swapped = false;

    if (!this.paused) {
      this.motionTime += dt;
    }

    if (this.transitioning) {
      this.transitionElapsed += dt;
      const progress = Math.min(1, this.transitionElapsed / this.transitionDuration);

      if (!this.swappedAtMidpoint && progress >= 0.5 && this.pendingIndex !== null) {
        this.activeIndex = this.pendingIndex;
        this.swappedAtMidpoint = true;
        swapped = true;
      }

      if (progress >= 1) {
        if (this.pendingIndex !== null) {
          this.activeIndex = this.pendingIndex;
        }
        this.pendingIndex = null;
        this.transitioning = false;
        this.transitionElapsed = 0;
        this.swappedAtMidpoint = false;
      }
    }

    return { swapped, activeIndex: this.activeIndex };
  }

  /**
   * Compute 3D sculptural transition transform for the active character plane & orbital burst.
   */
  getTransitionFrame(): ShowcaseTransitionFrame {
    if (!this.transitioning) {
      return { scale: 1, spinYaw: 0, offsetY: 0, opacity: 1, orbitalBoost: 0 };
    }

    const raw = Math.min(1, this.transitionElapsed / this.transitionDuration);
    const eased = easeInOutCubic(raw);
    const bell = Math.sin(raw * Math.PI); // 0 -> 1 at midpoint -> 0

    // First half spins smoothly out; second half spins smoothly in from opposite side
    const spinYaw =
      raw < 0.5
        ? eased * Math.PI * 0.92
        : -(1 - eased) * Math.PI * 0.92;

    const scale = 1 - bell * 0.24;
    const offsetY = bell * 0.14;
    const opacity = 1 - Math.pow(bell, 1.55) * 0.92;
    const orbitalBoost = bell;

    return { scale, spinYaw, offsetY, opacity, orbitalBoost };
  }

  /**
   * Whether the WebGL render loop needs to keep ticking on its own.
   */
  needsContinuousLoop(): boolean {
    return !this.paused || this.transitioning;
  }
}
