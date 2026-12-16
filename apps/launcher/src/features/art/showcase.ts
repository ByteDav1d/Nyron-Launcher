/*
 * Nyron's own pixel artwork on the play page (rendered by tools/pixel-art). Every figure in it
 * wears the founder's skin (ADR 0011). Which pictures show depends only on the date: the holiday
 * pair from 1 December to 6 January, the welcome card the rest of the year. No news, offers or
 * events are claimed (PROJECT_BRIEF 3.1).
 */
import founderPoses from "@/assets/art/founder-poses.png";
import holidayStrip from "@/assets/art/holiday-strip.png";
import winterForest from "@/assets/art/winter-forest.png";

export type ShowcaseId = "holiday" | "winter" | "welcome";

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
  winter: { id: "winter", image: winterForest, width: 300, height: 170, snow: true },
  welcome: { id: "welcome", image: founderPoses, width: 300, height: 150, snow: false },
};

/** Holiday season: 1 December up to and including 6 January (local time). */
export function isHolidaySeason(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return month === 11 || (month === 0 && day <= 6);
}

export function showcasesFor(date: Date): Showcase[] {
  return isHolidaySeason(date) ? [SHOWCASES.holiday, SHOWCASES.winter] : [SHOWCASES.welcome];
}
