import { useEffect, useRef } from "react";
import { IdleAnimation, SkinViewer } from "skinview3d";

import { usePageVisible } from "@/features/ui/usePageVisible";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";

import { createSilhouetteTexture } from "./silhouetteTexture";

export interface SkinViewer3DProps {
  /** Skin texture URL; `null` shows the neutral silhouette. */
  skinUrl: string | null;
  width: number;
  height: number;
  label: string;
  className?: string;
}

/**
 * 3D player model (skinview3d). Rendering pauses while the window is hidden; the idle
 * animation only runs with full motion. The WebGL context is released on unmount.
 */
export function SkinViewer3D({ skinUrl, width, height, label, className }: SkinViewer3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<SkinViewer | null>(null);
  const visible = usePageVisible();
  const motion = useUiStore((state) => state.motion);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const viewer = new SkinViewer({ canvas, width, height, zoom: 0.82, fov: 40 });
    viewer.controls.enableZoom = false;
    viewer.controls.enablePan = false;
    viewer.playerObject.rotation.y = -0.38;
    viewer.globalLight.intensity = 2.4;
    viewer.cameraLight.intensity = 0.9;
    viewerRef.current = viewer;
    return () => {
      viewerRef.current = null;
      viewer.dispose();
    };
  }, [width, height]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (skinUrl === null) {
      viewer.loadSkin(createSilhouetteTexture(), { model: "default" });
    } else {
      void viewer.loadSkin(skinUrl, { model: "auto-detect" });
    }
  }, [skinUrl, width, height]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.animation = motion === "full" ? new IdleAnimation() : null;
  }, [motion, width, height]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (viewer) viewer.renderPaused = !visible;
  }, [visible, width, height]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={cn("cursor-grab active:cursor-grabbing", className)}
      style={{ width, height }}
    />
  );
}
