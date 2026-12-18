import { useEffect, useRef } from "react";

import {
  type Particle,
  type QualityParams,
  particleAlpha,
  spawnParticle,
  stepParticle,
} from "@/features/background/effects";

export interface PixelParticlesProps {
  /** Particle colour (`#RRGGBB`, the accent). */
  color: string;
  quality: QualityParams;
  /** Animate; when false the current frame stays as a still image. */
  running: boolean;
}

/** Longest step per frame, so a long pause does not make particles jump. */
const MAX_STEP_S = 0.1;

/**
 * Square accent pixels drifting upwards (Nyron's own particle effect). Canvas 2D with a
 * frame-rate cap from the quality level; nothing runs while paused.
 */
export function PixelParticles({ color, quality, running }: PixelParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.imageSmoothingEnabled = false;
    };
    resize();
    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    const particles = particlesRef.current;
    if (particles.length === 0) {
      for (let i = 0; i < quality.particles; i++) {
        particles.push(spawnParticle(Math.random, width, height, true));
      }
    }
    particles.splice(quality.particles);

    function draw() {
      context?.clearRect(0, 0, width, height);
      if (!context) return;
      context.fillStyle = color;
      for (const particle of particles) {
        context.globalAlpha = particleAlpha(particle) * quality.opacity;
        context.fillRect(
          Math.round(particle.x),
          Math.round(particle.y),
          particle.size,
          particle.size,
        );
      }
      context.globalAlpha = 1;
    }

    draw();
    if (!running) {
      return () => {
        observer.disconnect();
      };
    }

    const frameMs = 1000 / quality.fps;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < frameMs) return;
      const dt = Math.min(MAX_STEP_S, (now - last) / 1000);
      last = now;
      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        if (particle && !stepParticle(particle, dt, quality.speed)) {
          particles[i] = spawnParticle(Math.random, width, height, false);
        }
      }
      while (particles.length < quality.particles) {
        particles.push(spawnParticle(Math.random, width, height, false));
      }
      draw();
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [color, quality, running]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full [image-rendering:pixelated]"
    />
  );
}
