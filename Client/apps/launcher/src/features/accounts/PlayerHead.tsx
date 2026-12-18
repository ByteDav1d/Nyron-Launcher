/*
 * Player head rendered locally from the account's own skin texture: the 8 × 8 face plus the
 * hat layer, scaled without smoothing (PROJECT_BRIEF 10.1.6). No third-party avatar service.
 */
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { Account } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { activeSkin, useTextureUrl } from "./queries";

/** Face and hat rectangles in a skin texture (identical in 64 × 64 and legacy 64 × 32 skins). */
const FACE = { x: 8, y: 8 } as const;
const HAT = { x: 40, y: 8 } as const;
const SIZE = 8;

export interface PlayerHeadProps {
  account: Account | null;
  /** Edge length in CSS pixels. */
  size: number;
  className?: string;
}

export function PlayerHead({ account, size, className }: PlayerHeadProps) {
  const skin = activeSkin(account);
  const { data: textureUrl } = useTextureUrl(skin?.url ?? null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawnUrl, setDrawnUrl] = useState<string | null>(null);
  const drawn = textureUrl !== undefined && drawnUrl === textureUrl;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || textureUrl === undefined) return;
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      const context = canvas.getContext("2d");
      if (cancelled || !context || image.naturalWidth < 64) return;
      context.imageSmoothingEnabled = false;
      context.clearRect(0, 0, SIZE, SIZE);
      context.drawImage(image, FACE.x, FACE.y, SIZE, SIZE, 0, 0, SIZE, SIZE);
      context.drawImage(image, HAT.x, HAT.y, SIZE, SIZE, 0, 0, SIZE, SIZE);
      setDrawnUrl(textureUrl);
    };
    image.src = textureUrl;
    return () => {
      cancelled = true;
    };
  }, [textureUrl]);

  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        aria-hidden="true"
        className={cn("absolute inset-0 h-full w-full", !drawn && "invisible")}
        style={{ imageRendering: "pixelated" }}
      />
      {!drawn && (
        <Icon
          icon="solar:user-bold"
          aria-hidden="true"
          className="text-white/60"
          width={size * 0.7}
          height={size * 0.7}
        />
      )}
    </span>
  );
}
