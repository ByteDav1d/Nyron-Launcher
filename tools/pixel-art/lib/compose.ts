/*
 * Layer stacking for scenes that mix pixel sizes: the background is drawn on a coarse art grid,
 * the player on a finer one, and each layer is upscaled with nearest neighbour to the output.
 */
import { Raster } from "./raster.ts";

export interface Layer {
  raster: Raster;
  /** Output pixels per pixel of this layer. */
  factor: number;
  opacity?: number;
}

export function compose(width: number, height: number, layers: Layer[]): Raster {
  const out = new Raster(width, height);
  for (const layer of layers) {
    if (
      layer.raster.width * layer.factor !== width ||
      layer.raster.height * layer.factor !== height
    ) {
      throw new Error(
        `layer ${String(layer.raster.width)}x${String(layer.raster.height)} × ${String(layer.factor)} does not fill ${String(width)}x${String(height)}`,
      );
    }
    out.draw(
      layer.factor === 1 ? layer.raster : layer.raster.upscale(layer.factor),
      0,
      0,
      layer.opacity ?? 1,
    );
  }
  return out;
}
