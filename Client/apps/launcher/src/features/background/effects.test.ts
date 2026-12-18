import { describe, expect, it } from "vitest";

import {
  QUALITY,
  meteorAlpha,
  nextMeteorDelay,
  particleAlpha,
  spawnMeteor,
  spawnParticle,
  spawnStar,
  starAlpha,
  starCount,
  stepMeteor,
  stepParticle,
  stepStar,
} from "./effects";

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

describe("night sky", () => {
  it("scales the star count with the window area and the quality, within bounds", () => {
    expect(starCount(1480, 930, "medium")).toBe(117);
    expect(starCount(1480, 930, "high")).toBeGreaterThan(starCount(1480, 930, "low"));
    expect(starCount(100, 100, "low")).toBe(12);
    expect(starCount(8000, 5000, "high")).toBe(220);
  });

  it("gives far stars less brightness and slower drift than near ones", () => {
    const stars = Array.from({ length: 200 }, () => spawnStar(sequence(), 1000, 800));
    const far = stars.filter((star) => star.depth === 0);
    const near = stars.filter((star) => star.depth === 2);
    expect(far.length).toBeGreaterThan(0);
    for (const star of far) {
      expect(star.peak).toBeLessThan(0.6);
      expect(star.size).toBe(1);
    }
    for (const star of near) expect(star.peak).toBe(1);
  });

  it("twinkles in four brightness steps between a quarter and the peak", () => {
    const star = spawnStar(sequence(), 1000, 800);
    const levels = new Set<number>();
    for (let t = 0; t < 60; t += 0.05) {
      const alpha = starAlpha(star, t);
      expect(alpha).toBeGreaterThanOrEqual(star.peak * 0.25 - 1e-9);
      expect(alpha).toBeLessThanOrEqual(star.peak + 1e-9);
      levels.add(Math.round(alpha * 1e6));
    }
    expect(levels.size).toBe(4);
  });

  it("drifts stars left and wraps them to the right edge", () => {
    const star = spawnStar(sequence(), 1000, 800);
    star.x = 0.5;
    star.drift = 10;
    stepStar(star, 1, 1000);
    expect(star.x).toBeGreaterThan(900);
  });

  it("flies a shooting star from the upper right to the lower left and lets it fade", () => {
    const meteor = spawnMeteor(sequence(), 1000, 800);
    expect(meteor.x).toBeGreaterThan(450);
    expect(meteor.vx).toBeLessThan(0);
    expect(meteor.vy).toBeGreaterThan(0);
    const startY = meteor.y;
    expect(meteorAlpha(meteor)).toBe(0);
    expect(stepMeteor(meteor, 0.2)).toBe(true);
    expect(meteor.y).toBeGreaterThan(startY);
    expect(meteorAlpha(meteor)).toBeGreaterThan(0.5);
    expect(stepMeteor(meteor, 2)).toBe(false);
    expect(nextMeteorDelay(sequence())).toBeGreaterThanOrEqual(22);
  });
});
