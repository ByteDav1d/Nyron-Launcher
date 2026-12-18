import { useEffect } from "react";
import { useRef } from "react";

import {
  type Meteor,
  type Star,
  STAR_FPS,
  meteorAlpha,
  nextMeteorDelay,
  spawnMeteor,
  spawnStar,
  starAlpha,
  starCount,
  stepMeteor,
  stepStar,
} from "@/features/background/effects";
import { towardsWhite } from "@/features/theme/palette";
import type { EffectQuality } from "@/lib/ipc/bindings";

export interface StarFieldProps {
  /** The accent (`#RRGGBB`); stars are a pale tint of it. */
  color: string;
  quality: EffectQuality;
  /** Animate; when false the current frame stays as a still image. */
  running: boolean;
}

/** Longest step per frame, so a long pause does not make stars jump. */
const MAX_STEP_S = 0.25;
/** Squares behind the head of a shooting star, and the gap between them in px. */
const TRAIL = 10;
const TRAIL_GAP = 4;

/**
 * Pixel stars that twinkle in four steps and drift slowly, now and then a shooting star.
 * One canvas, drawn at a low frame rate (10–20 fps); nothing runs while paused.
 */
export function StarField({ color, quality, running }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const tint = towardsWhite(color, 0.55);
    const stars = starsRef.current;
    let meteor: Meteor | null = null;
    let untilMeteor = nextMeteorDelay(Math.random);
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
      // Fewer or more stars for the new size; existing ones keep their place.
      const wanted = starCount(width, height, quality);
      stars.splice(wanted);
      while (stars.length < wanted) stars.push(spawnStar(Math.random, width, height));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = tint;
      for (const star of stars) {
        const alpha = starAlpha(star, timeRef.current);
        context.globalAlpha = alpha;
        const x = Math.round(star.x);
        const y = Math.round(star.y);
        context.fillRect(x, y, star.size, star.size);
        if (star.depth === 2 && alpha > 0.7) {
          // Four rays around the brightest, nearest stars.
          context.globalAlpha = alpha * 0.55;
          context.fillRect(x - 2, y, 2, star.size);
          context.fillRect(x + star.size, y, 2, star.size);
          context.fillRect(x, y - 2, star.size, 2);
          context.fillRect(x, y + star.size, star.size, 2);
        }
      }
      if (meteor) {
        const head = meteorAlpha(meteor);
        const speed = Math.hypot(meteor.vx, meteor.vy);
        const ux = meteor.vx / speed;
        const uy = meteor.vy / speed;
        for (let i = 0; i < TRAIL; i++) {
          context.globalAlpha = head * (1 - i / TRAIL) ** 1.5;
          context.fillRect(
            Math.round(meteor.x - ux * i * TRAIL_GAP),
            Math.round(meteor.y - uy * i * TRAIL_GAP),
            i === 0 ? 3 : 2,
            i === 0 ? 3 : 2,
          );
        }
      }
      context.globalAlpha = 1;
    };

    resize();
    draw();
    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);
    if (!running) {
      return () => {
        observer.disconnect();
      };
    }

    const frameMs = 1000 / STAR_FPS[quality];
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < frameMs) return;
      const dt = Math.min(MAX_STEP_S, (now - last) / 1000);
      last = now;
      timeRef.current += dt;
      for (const star of stars) stepStar(star, dt, width);
      if (meteor && !stepMeteor(meteor, dt)) meteor = null;
      else if (!meteor) {
        untilMeteor -= dt;
        if (untilMeteor <= 0) {
          meteor = spawnMeteor(Math.random, width, height);
          untilMeteor = nextMeteorDelay(Math.random);
        }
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
