import type { ControlSize } from "./tone";

/** Height, padding and text size of a text button per control size (36 – 66 px). */
export const TEXT_CONTROL: Record<ControlSize, { height: string; rest: string }> = {
  xs: { height: "h-[36px]", rest: "px-5 py-2 text-xs" },
  sm: { height: "h-[42px]", rest: "px-6 py-2 text-sm" },
  md: { height: "h-[50px]", rest: "px-8 py-2.5 text-sm" },
  lg: { height: "h-[58px]", rest: "px-10 py-3 text-base" },
  xl: { height: "h-[66px]", rest: "px-12 py-4 text-lg" },
};

/** Square icon buttons: the same heights, with padding and text size. */
export const ICON_CONTROL: Record<ControlSize, { height: string; rest: string }> = {
  xs: { height: "h-[36px]", rest: "w-[36px] p-2 text-xs" },
  sm: { height: "h-[42px]", rest: "w-[42px] p-2.5 text-xs" },
  md: { height: "h-[50px]", rest: "w-[50px] p-3 text-sm" },
  lg: { height: "h-[58px]", rest: "w-[58px] p-3.5 text-base" },
  xl: { height: "h-[66px]", rest: "w-[66px] p-4 text-base" },
};

/** Glyph box inside an icon button. */
export const GLYPH: Record<ControlSize, string> = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-7 w-7",
  xl: "h-8 w-8",
};

/** Frame of dropdown and context menus. */
export const MENU_FRAME =
  "z-50 overflow-hidden rounded-lg border border-white/20 bg-black/90 shadow-xl backdrop-blur-sm";
