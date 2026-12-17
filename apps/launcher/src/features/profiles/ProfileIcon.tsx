import { convertFileSrc } from "@tauri-apps/api/core";

import { cn } from "@/lib/cn";

import { blockFor, blockUrl } from "./blocks";

export interface ProfileIconProps {
  id: string;
  /** Chosen block texture (`Profile.icon_block`); `null` derives one from the id. */
  block: string | null;
  iconPath: string | null;
  size?: number;
  className?: string;
}

/** Custom image when set, otherwise one of Nyron's own block textures. */
export function ProfileIcon({ id, block, iconPath, size = 56, className }: ProfileIconProps) {
  const src = iconPath !== null ? convertFileSrc(iconPath) : blockUrl(blockFor(id, block));
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={cn(
        "shrink-0 overflow-hidden rounded-sm border border-white/20 bg-black/40 object-cover [image-rendering:pixelated]",
        className,
      )}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
