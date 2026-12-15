import { type CSSProperties, useEffect, useRef } from "react";
import { IdleAnimation, NameTagObject, SkinViewer } from "skinview3d";

import { usePageVisible } from "@/features/ui/usePageVisible";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";

import { createSilhouetteTexture } from "./silhouetteTexture";

export interface SkinViewer3DProps {
  /** Skin texture URL; `null` shows the neutral silhouette. */
  skinUrl: string | null;
  /** Arm model of the skin; `null` detects it from the texture. */
  slim?: boolean | null;
  /** Cape texture URL; `null` shows none. */
  capeUrl?: string | null;
  width: number;
  height: number;
  label: string;
  /** Minecraft-style name tag above the head; `null` hides it. */
  nameTag?: string | null;
  /** Camera zoom (skinview3d); lower shows more space around the model. */
  zoom?: number;
  className?: string;
  style?: CSSProperties;
}

/** Name tag face: the launcher's mixed-case pixel font (see styles/fonts.css). */
const NAME_TAG_FONT = '48px "Nyron Minecraft"';

/**
 * 3D player model (skinview3d). Rendering pauses while the window is hidden; the idle
 * animation only runs with full motion. The WebGL context is released on unmount.
 */
export function SkinViewer3D({
  skinUrl,
  slim = null,
  capeUrl = null,
  width,
  height,
  label,
  nameTag = null,
  zoom = 0.82,
  className,
  style,
}: SkinViewer3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<SkinViewer | null>(null);
  const visible = usePageVisible();
  const motion = useUiStore((state) => state.motion);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const viewer = new SkinViewer({ canvas, width, height, zoom, fov: 40 });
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
  }, [width, height, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.nameTag =
      nameTag === null
        ? null
        : new NameTagObject(nameTag, { font: NAME_TAG_FONT, backgroundStyle: "rgba(0,0,0,0.5)" });
  }, [nameTag, width, height, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (skinUrl === null) {
      viewer.loadSkin(createSilhouetteTexture(), { model: "default" });
    } else {
      const model = slim === null ? "auto-detect" : slim ? "slim" : "default";
      void viewer.loadSkin(skinUrl, { model });
    }
  }, [skinUrl, slim, width, height, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (capeUrl === null) viewer.loadCape(null);
    else void viewer.loadCape(capeUrl);
  }, [capeUrl, width, height, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.animation = motion === "full" ? new IdleAnimation() : null;
  }, [motion, width, height, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (viewer) viewer.renderPaused = !visible;
  }, [visible, width, height, zoom]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={cn("cursor-grab active:cursor-grabbing", className)}
      style={{ width, height, ...style }}
    />
  );
}
