/*
 * Loader tile of the profile wizard.
 * Layout adapted from the NoRisk Client launcher (src/components/profiles/wizard-v2/
 * ProfileWizardV2Step2.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher);
 * the reference's loader artwork is replaced by Nyron's own pixel motifs.
 */
import { Icon } from "@/components/ui/Icon";
import { useId } from "react";

import type { LoaderKind } from "@/lib/ipc/bindings";
import { useThemeStore } from "@/features/theme/theme-store";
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
  const accent = useThemeStore((state) => state.accentColor.value);
  const patternId = `loader-motif-${useId().replace(/:/g, "")}`;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "group relative h-28 overflow-hidden rounded-lg border-2 p-4 text-left transition-all duration-200",
        disabled === true
          ? "cursor-not-allowed border-transparent opacity-50"
          : selected
            ? "cursor-pointer"
            : "cursor-pointer border-transparent hover:bg-black/30",
      )}
      style={selected && disabled !== true ? { borderColor: accent, color: accent } : undefined}
    >
      <svg
        shapeRendering="crispEdges"
        className="absolute inset-0 size-full opacity-60"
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
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 transition-all duration-200",
          disabled === true ? "bg-black/80" : selected ? "bg-black/40" : "bg-black/60",
        )}
      />
      <span className="relative z-10 flex h-full flex-col items-center justify-center text-center">
        <span className="font-smallcaps text-xl text-white drop-shadow-lg">
          {LOADER_NAME[kind]}
        </span>
        {note !== undefined && (
          <span className="mt-1 font-smallcaps text-base text-white/70">{note}</span>
        )}
      </span>
      {popular === true && disabled !== true && (
        <Icon
          icon="solar:star-bold"
          className="absolute top-2 right-2 z-20 h-4 w-4 text-yellow-400 drop-shadow-lg"
          aria-hidden
        />
      )}
    </button>
  );
}
