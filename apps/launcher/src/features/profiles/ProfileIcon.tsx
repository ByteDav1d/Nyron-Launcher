import { convertFileSrc } from "@tauri-apps/api/core";

import type { LoaderKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { LOADER_COLOR } from "./loaders";

/** FNV-1a over the id: stable, cheap and well spread. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const GRID = 6;

/** Mirrored 6 × 6 pixel pattern derived from the profile id (never a game texture). */
export function patternFor(id: string): boolean[][] {
  const bits = hash(id);
  const rows: boolean[][] = [];
  for (let y = 0; y < GRID; y++) {
    const half: boolean[] = [];
    for (let x = 0; x < GRID / 2; x++) {
      half.push(((bits >>> ((y * 3 + x) % 31)) & 1) === 1);
    }
    rows.push([...half, ...[...half].reverse()]);
  }
  return rows;
}

export interface ProfileIconProps {
  id: string;
  loader: LoaderKind;
  iconPath: string | null;
  size?: number;
  className?: string;
}

/** Custom image when set, otherwise the generated pattern tinted with the loader accent. */
export function ProfileIcon({ id, loader, iconPath, size = 56, className }: ProfileIconProps) {
  const frame = cn(
    "shrink-0 overflow-hidden rounded-sm border border-border-strong bg-bg-0",
    className,
  );
  if (iconPath !== null) {
    return (
      <img
        src={convertFileSrc(iconPath)}
        alt=""
        width={size}
        height={size}
        className={cn(frame, "object-cover [image-rendering:pixelated]")}
        style={{ width: size, height: size }}
        draggable={false}
      />
    );
  }
  const pattern = patternFor(id);
  return (
    <svg
      viewBox={`0 0 ${GRID + 2} ${GRID + 2}`}
      width={size}
      height={size}
      className={frame}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={GRID + 2} height={GRID + 2} fill="var(--nyr-bg-2)" />
      {pattern.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect
              key={`${String(x)}-${String(y)}`}
              x={x + 1}
              y={y + 1}
              width={1}
              height={1}
              fill={(x + y) % 3 === 0 ? LOADER_COLOR[loader] : "var(--nyr-primary)"}
              opacity={(x + y) % 2 === 0 ? 1 : 0.7}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
