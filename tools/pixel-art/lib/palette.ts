/*
 * Nyron art palette: everything leans on the brand purple #C45FF0 (PROJECT_BRIEF 3.4) and its
 * dark, accent-tinted surfaces. No blue colour world (rule 3.3) – night skies are violet.
 */
import { hex } from "./raster.ts";

export const PALETTE = {
  accent: hex("#c45ff0"),
  accentLight: hex("#d88ff5"),
  accentPale: hex("#ecc8fb"),
  accentDark: hex("#9d4cc0"),
  accentDeep: hex("#5b2a78"),
  pink: hex("#ff6fcf"),
  magenta: hex("#e040a8"),
  mint: hex("#7cf0c4"),
  gold: hex("#ffd27a"),
  amber: hex("#ffae4a"),
  red: hex("#ff5470"),

  night0: hex("#07040c"),
  night1: hex("#120a1d"),
  night2: hex("#1f1031"),
  night3: hex("#2e1748"),
  night4: hex("#45215f"),

  snow: hex("#f4eefb"),
  snowShade: hex("#c9b8de"),
  snowDeep: hex("#8e7fa6"),

  pineDark: hex("#140c1f"),
  pineMid: hex("#24143a"),
  pineFar: hex("#2f1c4a"),
  trunk: hex("#2a1622"),

  outline: hex("#07040c"),
  white: hex("#ffffff"),
} as const;
