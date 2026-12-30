/**
 * Minimal, reliable requestAnimationFrame tween engine with cooperative
 * cancellation. One Sequencer instance drives one gameplay sequence;
 * cancelling it (e.g. on replay) stops every pending tween and delay.
 */

export type EaseFn = (t: number) => number;

export const ease = {
  linear: (t: number) => t,
  inQuad: (t: number) => t * t,
  outQuad: (t: number) => t * (2 - t),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  inOutCubic: (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  outBack: (t: number) => {
    const c1 = 1.20158;
    return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
} satisfies Record<string, EaseFn>;

export class Sequencer {
  private cancelled = false;

  cancel() {
    this.cancelled = true;
  }

  get isCancelled() {
    return this.cancelled;
  }

  /**
   * Run a tween for `duration` ms. `onUpdate` receives eased progress 0→1.
   * Resolves `true` when it fully completed, `false` if the sequencer was
   * cancelled mid-flight (no final update is applied in that case).
   */
  tween(
    duration: number,
    onUpdate: (p: number) => void,
    easing: EaseFn = ease.inOutCubic,
  ): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.cancelled) return resolve(false);
      if (duration <= 0) {
        onUpdate(1);
        return resolve(true);
      }
      const start = performance.now();
      const step = (now: number) => {
        if (this.cancelled) return resolve(false);
        const t = Math.min(1, (now - start) / duration);
        onUpdate(easing(t));
        if (t >= 1) return resolve(true);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  delay(ms: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.cancelled) return resolve(false);
      const id = window.setTimeout(() => {
        window.clearTimeout(id);
        resolve(!this.cancelled);
      }, ms);
    });
  }
}

/** Quadratic bezier point. */
export function quadBezier(
  a: { x: number; y: number },
  c: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
) {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
