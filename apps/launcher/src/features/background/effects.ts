import type { EffectQuality } from "@/lib/ipc/bindings";

/** Work budget of the animated background per quality level (design kit 6). */
export interface QualityParams {
  /** Number of particles alive at the same time. */
  particles: number;
  /** Peak opacity of a particle. */
  opacity: number;
  /** Speed multiplier. */
  speed: number;
  /** Frame-rate cap of the canvas effects. */
  fps: number;
}

export const QUALITY: Record<EffectQuality, QualityParams> = {
  low: { particles: 30, opacity: 0.2, speed: 0.5, fps: 20 },
  medium: { particles: 50, opacity: 0.3, speed: 1, fps: 24 },
  high: { particles: 80, opacity: 0.4, speed: 1.5, fps: 30 },
};

/** One square pixel rising through the window. Units: CSS px and seconds. */
export interface Particle {
  x: number;
  y: number;
  /** Edge length; whole pixels keep the pixel look crisp. */
  size: number;
  /** Upward speed in px/s. */
  rise: number;
  /** Phase of the sideways sway. */
  phase: number;
  /** Seconds lived and total lifetime. */
  age: number;
  life: number;
}

/**
 * New particle somewhere in the window. `random` is injected so tests are deterministic.
 * `anywhere` scatters the first batch over the full height instead of starting at the bottom.
 */
export function spawnParticle(
  random: () => number,
  width: number,
  height: number,
  anywhere: boolean,
): Particle {
  const size = 2 + Math.floor(random() * 3);
  return {
    x: random() * width,
    y: anywhere ? random() * height : height + size,
    size,
    rise: 12 + random() * 28,
    phase: random() * Math.PI * 2,
    age: anywhere ? random() * 6 : 0,
    life: 6 + random() * 8,
  };
}

/** Advances a particle by `dt` seconds; returns `false` once it is gone. */
export function stepParticle(particle: Particle, dt: number, speed: number): boolean {
  particle.age += dt;
  particle.y -= particle.rise * speed * dt;
  particle.x += Math.sin(particle.age * 1.3 + particle.phase) * 6 * speed * dt;
  return particle.age < particle.life && particle.y > -particle.size;
}

/** Fade in over the first, out over the last 20 % of the lifetime (0…1). */
export function particleAlpha(particle: Particle): number {
  const t = particle.age / particle.life;
  if (t < 0.2) return t / 0.2;
  if (t > 0.8) return Math.max(0, (1 - t) / 0.2);
  return 1;
}
