import { describe, expect, it } from "vitest";

import { QUALITY, particleAlpha, spawnParticle, stepParticle } from "./effects";

/** Deterministic sequence 0, 0.1, 0.2 … wrapping at 1. */
function sequence() {
  let value = -0.1;
  return () => {
    value = (value + 0.1) % 1;
    return value;
  };
}

describe("quality levels", () => {
  it("follow the design kit: 30/50/80 particles, .2/.3/.4 opacity, .5/1/1.5 speed", () => {
    expect([QUALITY.low.particles, QUALITY.medium.particles, QUALITY.high.particles]).toEqual([
      30, 50, 80,
    ]);
    expect([QUALITY.low.opacity, QUALITY.medium.opacity, QUALITY.high.opacity]).toEqual([
      0.2, 0.3, 0.4,
    ]);
    expect([QUALITY.low.speed, QUALITY.medium.speed, QUALITY.high.speed]).toEqual([0.5, 1, 1.5]);
  });
});

describe("particles", () => {
  it("start below the bottom edge unless scattered", () => {
    const fresh = spawnParticle(sequence(), 800, 600, false);
    expect(fresh.y).toBeGreaterThan(600);
    expect(fresh.age).toBe(0);
    const scattered = spawnParticle(sequence(), 800, 600, true);
    expect(scattered.y).toBeLessThanOrEqual(600);
  });

  it("rise over time and die after their lifetime", () => {
    const particle = spawnParticle(sequence(), 800, 600, false);
    const startY = particle.y;
    expect(stepParticle(particle, 0.5, 1)).toBe(true);
    expect(particle.y).toBeLessThan(startY);
    expect(stepParticle(particle, particle.life, 1)).toBe(false);
  });

  it("fade in and out", () => {
    const particle = spawnParticle(sequence(), 800, 600, false);
    expect(particleAlpha(particle)).toBe(0);
    particle.age = particle.life / 2;
    expect(particleAlpha(particle)).toBe(1);
    particle.age = particle.life;
    expect(particleAlpha(particle)).toBe(0);
  });
});
