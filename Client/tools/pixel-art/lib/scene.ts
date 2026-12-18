/* Scene contract shared by all artwork definitions in ../scenes. */
import type { SkinFile } from "./founder.ts";
import type { Raster } from "./raster.ts";

export interface SceneContext {
  skin: SkinFile;
}

export interface Scene {
  /** File name without extension, e.g. "winter-forest". */
  name: string;
  /** One line on what the picture shows (goes into the asset index). */
  description: string;
  /** Size the launcher shows it at, in CSS pixels. */
  width: number;
  height: number;
  /** Returns the finished image at 2 × the CSS size (crisp on 200 % displays). */
  render(context: SceneContext): Raster;
}

/** Output pixels per CSS pixel. */
export const DENSITY = 2;
