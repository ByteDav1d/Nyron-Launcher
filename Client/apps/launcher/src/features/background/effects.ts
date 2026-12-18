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

/** Stars per megapixel of window area at each quality level. */
const STARS_PER_MEGAPIXEL: Record<EffectQuality, number> = { low: 45, medium: 85, high: 130 };

/** Frame-rate cap of the star field; it only twinkles and drifts, so it needs few frames. */
export const STAR_FPS: Record<EffectQuality, number> = { low: 10, medium: 15, high: 20 };

/** How many stars fit a window of `width × height` CSS px. */
export function starCount(width: number, height: number, quality: EffectQuality): number {
  const megapixels = (width * height) / 1_000_000;
  return Math.max(12, Math.min(220, Math.round(megapixels * STARS_PER_MEGAPIXEL[quality])));
}

/** A pixel star. Far ones are dim and slow, near ones bright and fast: a cheap parallax. */
export interface Star {
  x: number;
  y: number;
  /** Edge length in px. */
  size: number;
  /** 0 far, 1 middle, 2 near; near stars sparkle with four rays at their brightest. */
  depth: 0 | 1 | 2;
  /** Leftward drift in px/s. */
  drift: number;
  phase: number;
  /** Twinkle speed in rad/s. */
  rate: number;
  /** Brightness at the top of the twinkle (0…1). */
  peak: number;
}

const STAR_DEPTHS = [
  { size: 1, drift: 1.5, peak: 0.55 },
  { size: 2, drift: 3, peak: 0.7 },
  { size: 2, drift: 5, peak: 1 },
] as const;

export function spawnStar(random: () => number, width: number, height: number): Star {
  const roll = random();
  const depth = roll < 0.6 ? 0 : roll < 0.9 ? 1 : 2;
  const { size, drift, peak } = STAR_DEPTHS[depth];
  return {
    x: random() * width,
    y: random() * height,
    size,
    depth,
    drift: drift * (0.8 + random() * 0.4),
    phase: random() * Math.PI * 2,
    rate: 0.4 + random() * 1.4,
    peak,
  };
}

/** Brightness at `time` seconds: a sine twinkle in four steps, so it flickers like pixel art. */
export function starAlpha(star: Star, time: number): number {
  const wave = 0.5 + 0.5 * Math.sin(time * star.rate + star.phase);
  return star.peak * (0.25 + 0.75 * (Math.round(wave * 3) / 3));
}

/** Drifts a star left and wraps it to the right edge. */
export function stepStar(star: Star, dt: number, width: number): void {
  star.x -= star.drift * dt;
  if (star.x < -star.size) star.x += width + 2 * star.size;
}

/** A shooting star: a bright head with a short fading trail. Units: CSS px and seconds. */
export interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

/** Seconds of calm until the next shooting star. */
export function nextMeteorDelay(random: () => number): number {
  return 22 + random() * 30;
}

/** Enters in the upper right and falls to the lower left. */
export function spawnMeteor(random: () => number, width: number, height: number): Meteor {
  const speed = 380 + random() * 140;
  const angle = ((26 + random() * 12) * Math.PI) / 180;
  return {
    x: width * (0.45 + random() * 0.5),
    y: height * (0.02 + random() * 0.3),
    vx: -Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    age: 0,
    life: 1.1,
  };
}

/** Advances a meteor; returns `false` once it has faded out. */
export function stepMeteor(meteor: Meteor, dt: number): boolean {
  meteor.age += dt;
  meteor.x += meteor.vx * dt;
  meteor.y += meteor.vy * dt;
  return meteor.age < meteor.life;
}

/** Quick fade in, slow fade out (0…1). */
export function meteorAlpha(meteor: Meteor): number {
  const t = meteor.age / meteor.life;
  if (t < 0.1) return t / 0.1;
  return Math.max(0, 1 - (t - 0.1) / 0.9);
}
