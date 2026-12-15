import type { ReactNode } from "react";

/**
 * Small pixel-grid glyphs for the window controls (own drawings on a 16 × 16 grid, drawn with
 * crisp edges so they stay sharp at 100 % and 150 % scaling).
 */
interface PixelIconProps {
  className?: string;
}

function PixelSvg({ className, children }: PixelIconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function PixelMinus({ className }: PixelIconProps) {
  return (
    <PixelSvg className={className}>
      <rect x="2" y="7" width="12" height="3" />
    </PixelSvg>
  );
}

/** Maximise: a framed window with a thick title bar. */
export function PixelExpand({ className }: PixelIconProps) {
  return (
    <PixelSvg className={className}>
      <path d="M2 2h12v4H2zM2 6h2v8H2zM12 6h2v8h-2zM4 12h8v2H4z" />
    </PixelSvg>
  );
}

/** Restore: two overlapping frames. */
export function PixelRestore({ className }: PixelIconProps) {
  return (
    <PixelSvg className={className}>
      <path d="M5 1h10v3H5zM13 4h2v7h-2zM11 9h2v2h-2z" />
      <path d="M1 5h10v3H1zM1 8h2v7H1zM9 8h2v7H9zM3 13h6v2H3z" />
    </PixelSvg>
  );
}

export function PixelClose({ className }: PixelIconProps) {
  return (
    <PixelSvg className={className}>
      <path d="M2 2h2v2H2zM4 4h2v2H4zM6 6h4v4H6zM10 10h2v2h-2zM12 12h2v2h-2zM12 2h2v2h-2zM10 4h2v2h-2zM4 10h2v2H4zM2 12h2v2H2z" />
    </PixelSvg>
  );
}
