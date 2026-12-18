/*
 * Loader choice in the profile wizard: a tile with the loader's name over Nyron's own repeating
 * pixel motif in the loader colour. The chosen tile gets an accent frame.
 */
import { useId } from "react";

import { Icon } from "@/components/ui/Icon";
import type { LoaderKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

import { LOADER_COLOR, LOADER_NAME } from "./loaders";

/**
 * Own 8 × 8 motif per loader (abstract shapes, no third-party logos or game textures). One number
 * per row, the highest bit is the left column.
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

/** One motif repetition is 32 px wide, so every motif pixel is 4 × 4 px. */
const REPEAT = 32;
const SIDE = 8;

/** Coordinates of the set pixels of a motif. */
function setPixels(rows: readonly number[]): [number, number][] {
  const pixels: [number, number][] = [];
  rows.forEach((bits, y) => {
    for (let x = 0; x < SIDE; x += 1) if ((bits >> (SIDE - 1 - x)) & 1) pixels.push([x, y]);
  });
  return pixels;
}

function Motif({ kind }: { kind: LoaderKind }) {
  const pattern = `loader-motif-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden shapeRendering="crispEdges" className="absolute inset-0 size-full opacity-60">
      <defs>
        <pattern id={pattern} width={REPEAT} height={REPEAT} patternUnits="userSpaceOnUse">
          <g transform={`scale(${String(REPEAT / SIDE)})`}>
            {setPixels(MOTIF[kind]).map(([x, y]) => (
              <rect
                key={`${String(x)}-${String(y)}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill={LOADER_COLOR[kind]}
              />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pattern})`} />
    </svg>
  );
}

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
  const off = disabled === true;
  const chosen = selected && !off;
  let frame = "cursor-pointer border-transparent hover:bg-black/30";
  if (off) frame = "cursor-not-allowed border-transparent opacity-50";
  else if (selected) frame = "cursor-pointer";
  let shade = "bg-black/60";
  if (off) shade = "bg-black/80";
  else if (selected) shade = "bg-black/40";

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      style={chosen ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
      className={cn(
        "group relative h-28 overflow-hidden rounded-lg border-2 p-4 text-left transition-all duration-200",
        frame,
      )}
    >
      <Motif kind={kind} />
      <span aria-hidden className={cn("absolute inset-0 transition-all duration-200", shade)} />
      <span className="relative z-10 flex h-full flex-col items-center justify-center text-center">
        <span className="font-smallcaps text-xl text-white drop-shadow-lg">
          {LOADER_NAME[kind]}
        </span>
        {note !== undefined && (
          <span className="mt-1 font-smallcaps text-base text-white/70">{note}</span>
        )}
      </span>
      {popular === true && !off && (
        <Icon
          icon="solar:star-bold"
          aria-hidden
          className="absolute top-2 right-2 z-20 h-4 w-4 text-yellow-400 drop-shadow-lg"
        />
      )}
    </button>
  );
}
