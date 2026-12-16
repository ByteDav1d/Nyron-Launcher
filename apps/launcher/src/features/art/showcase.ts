/*
 * Nyron's own pixel artwork on the play page (rendered by tools/pixel-art). Every figure in it
 * wears the founder's skin (ADR 0011). The welcome card shows all year; from 1 December to
 * 6 January the holiday strip sits above it. No news, offers or events are claimed
 * (PROJECT_BRIEF 3.1).
 */
import holidayStrip from "@/assets/art/holiday-strip.png";
import welcomeWave from "@/assets/art/welcome-wave.png";

export type ShowcaseId = "holiday" | "welcome";

export interface Showcase {
  id: ShowcaseId;
  image: string;
  /** CSS size the art was drawn for; it is shown at exactly this size (crisp pixels). */
  width: number;
  height: number;
  /** Falling snow on top of the picture. */
  snow: boolean;
}

const SHOWCASES: Record<ShowcaseId, Showcase> = {
  holiday: { id: "holiday", image: holidayStrip, width: 300, height: 60, snow: true },
  welcome: { id: "welcome", image: welcomeWave, width: 300, height: 150, snow: false },
};

/** Holiday season: 1 December up to and including 6 January (local time). */
export function isHolidaySeason(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return month === 11 || (month === 0 && day <= 6);
}

export function showcasesFor(date: Date): Showcase[] {
  return isHolidaySeason(date) ? [SHOWCASES.holiday, SHOWCASES.welcome] : [SHOWCASES.welcome];
}
