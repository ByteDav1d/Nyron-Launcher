import { Icon } from "@/components/ui/Icon";
import { useId } from "react";

import type { LoaderKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { LOADER_COLOR, LOADER_NAME } from "./loaders";

/**
 * Own pixel motif per loader (abstract shapes, no third-party logos or game textures).
 * Rows of 8 pixels, most significant bit = left column.
 */
const MOTIF: Record<LoaderKind, readonly number[]> = {
  vanilla: [
    0b11111111, 0b11111111, 0b10101010, 0b01010101, 0b00100100, 0b10010010, 0b00000000, 0b01000100,
  ],
  fabric: [
    0b10010010, 0b01001001, 0b00100100, 0b10010010, 0b01001001, 0b00100100, 0b10010010, 0b01001001,
  ],
  quilt: [
    0b11001100, 0b11001100, 0b00110011, 0b00110011, 0b11001100, 0b11001100, 0b00110011, 0b00110011,
  ],
  neoforge: [
    0b00011000, 0b00111100, 0b01111110, 0b11111111, 0b01111110, 0b00111100, 0b00011000, 0b00000000,
  ],
  forge: [
    0b00000000, 0b11111110, 0b11111111, 0b01111110, 0b00011000, 0b00011000, 0b00111100, 0b01111110,
  ],
};

const COLUMNS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
/** Rendered size of one motif repetition in px (4 px per pixel). */
const TILE = 32;

export interface LoaderTileProps {
  kind: LoaderKind;
  selected: boolean;
  disabled?: boolean;
  /** Shown under the name when disabled (e.g. "not available for 26.4"). */
  note?: string;
  popular?: boolean;
  onSelect: () => void;
}

export function LoaderTile({ kind, selected, disabled, note, popular, onSelect }: LoaderTileProps) {
  const color = LOADER_COLOR[kind];
  const patternId = `loader-motif-${useId().replace(/:/g, "")}`;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "group relative flex h-[76px] items-center justify-center overflow-hidden rounded-sm border bg-bg-0 text-left transition-[border-color,box-shadow] duration-(--nyr-dur-hover) ease-nyr",
        selected
          ? "border-primary shadow-(--nyr-glow)"
          : "border-border-strong enabled:hover:border-primary/70",
        "disabled:cursor-not-allowed disabled:opacity-45",
      )}
    >
      <svg
        shapeRendering="crispEdges"
        className="absolute inset-0 size-full opacity-30 transition-opacity duration-(--nyr-dur-hover) [mask-image:linear-gradient(90deg,transparent,black_35%,black_65%,transparent)] group-enabled:group-hover:opacity-45"
        aria-hidden
      >
        <defs>
          <pattern id={patternId} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
            <g transform={`scale(${String(TILE / 8)})`}>
              {MOTIF[kind].flatMap((row, y) =>
                COLUMNS.map((x) =>
                  ((row >> (7 - x)) & 1) === 1 ? (
                    <rect
                      key={`${String(x)}-${String(y)}`}
                      x={x}
                      y={y}
                      width={1}
                      height={1}
                      fill={color}
                    />
                  ) : null,
                ),
              )}
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <span className="absolute inset-x-0 bottom-0 h-0.5" style={{ background: color }} />
      <span className="relative flex flex-col items-center gap-0.5 px-2 text-center">
        <span className="font-display text-[17px] tracking-[0.12em] text-text-1 uppercase [text-shadow:0_2px_0_rgb(0_0_0/0.6)]">
          {LOADER_NAME[kind]}
        </span>
        {note !== undefined && <span className="text-small text-text-2">{note}</span>}
      </span>
      {popular === true && (
        <Icon
          icon="solar:star-bold"
          width={14}
          height={14}
          className="absolute top-2 right-2 fill-warning text-warning"
          aria-hidden
        />
      )}
    </button>
  );
}
