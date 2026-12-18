/**
 * Generates the neutral "not signed in" skin: a flat dark-violet figure without a face
 * (PROJECT_BRIEF 3.2). Created at runtime – no Mojang textures are shipped.
 *
 * Layout follows the public 64×64 skin UV format: only base-layer regions are painted, the
 * overlay (second layer) stays transparent.
 */

const BASE = "#3a2856";
const TOP = "#4d3673";
const BOTTOM = "#281a3d";
const SIDE = "#33224c";

type Rect = readonly [x: number, y: number, w: number, h: number];

/** Base-layer regions of head, body, arms and legs (all faces). */
const BASE_REGIONS: readonly Rect[] = [
  [0, 0, 32, 16], // head
  [0, 16, 56, 16], // right leg, body, right arm
  [16, 48, 32, 16], // left leg, left arm
];

/** Top faces get a lighter tone so the shape reads in 3D. */
const TOP_FACES: readonly Rect[] = [
  [8, 0, 8, 8],
  [20, 16, 8, 4],
  [44, 16, 4, 4],
  [4, 16, 4, 4],
  [20, 48, 4, 4],
  [36, 48, 4, 4],
];

const BOTTOM_FACES: readonly Rect[] = [
  [16, 0, 8, 8],
  [28, 16, 8, 4],
  [48, 16, 4, 4],
  [8, 16, 4, 4],
  [24, 48, 4, 4],
  [40, 48, 4, 4],
];

/** Left/right side faces are slightly darker than front/back. */
const SIDE_FACES: readonly Rect[] = [
  [0, 8, 8, 8],
  [16, 8, 8, 8],
  [16, 20, 4, 12],
  [28, 20, 4, 12],
  [40, 20, 4, 12],
  [48, 20, 4, 12],
  [0, 20, 4, 12],
  [8, 20, 4, 12],
  [16, 52, 4, 12],
  [24, 52, 4, 12],
  [32, 52, 4, 12],
  [40, 52, 4, 12],
];

export function createSilhouetteTexture(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const paint = (rects: readonly Rect[], color: string) => {
    context.fillStyle = color;
    for (const [x, y, w, h] of rects) context.fillRect(x, y, w, h);
  };
  paint(BASE_REGIONS, BASE);
  paint(SIDE_FACES, SIDE);
  paint(TOP_FACES, TOP);
  paint(BOTTOM_FACES, BOTTOM);
  return canvas;
}
