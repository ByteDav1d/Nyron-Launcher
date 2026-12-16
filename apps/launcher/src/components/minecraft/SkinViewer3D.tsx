import { type CSSProperties, useEffect, useRef } from "react";
import { IdleAnimation, SkinViewer } from "skinview3d";

import { usePageVisible } from "@/features/ui/usePageVisible";
import { useUiStore } from "@/features/ui/ui-store";
import { cn } from "@/lib/cn";

import { NameTag } from "./nameTag";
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
  /** Name tag above the head that turns with the model; `null` hides it. */
  nameTag?: string | null;
  /** Shows the Nyron logo left of the name (signed-in players). */
  nameTagLogo?: boolean;
  /** Camera zoom (skinview3d); lower shows more space around the model. */
  zoom?: number;
  className?: string;
  style?: CSSProperties;
}

/** Turn of the model towards the viewer's left; the name tag shares it. */
const MODEL_TURN = -0.38;

/** Height of the name tag's centre in model units: the head ends at 16 (skinview3d's offset). */
const NAME_TAG_Y = 20;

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
  nameTagLogo = false,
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
    // The wrapper holds model and name tag, so both turn together; skinview3d resets the
    // model's own rotation whenever the animation changes.
    viewer.playerWrapper.rotation.y = MODEL_TURN;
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
    if (!viewer || nameTag === null) return;
    // Hung on the wrapper (not skinview3d's camera-facing `nameTag`), so it turns with the model.
    const tag = new NameTag(nameTag, nameTagLogo);
    tag.position.y = NAME_TAG_Y;
    viewer.playerWrapper.add(tag);
    return () => {
      viewer.playerWrapper.remove(tag);
      tag.dispose();
    };
  }, [nameTag, nameTagLogo, width, height, zoom]);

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
