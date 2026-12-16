/*
 * Pixel-art cards at the top of the play page's rail: the image at its native size (so every art
 * pixel stays square), an optional snow layer and a localised caption in the pixel font.
 */
import { type CSSProperties, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";

import { type Showcase, type ShowcaseId, showcasesFor } from "./showcase";

/** Where the caption sits on each picture (the art leaves that area calm). */
const CAPTION_LAYOUT: Record<ShowcaseId, string> = {
  holiday: "inset-y-0 left-[84px] right-3 justify-center items-start text-left",
  winter: "inset-y-0 right-0 w-[150px] justify-center items-end pr-3 text-right",
  welcome: "inset-x-0 top-0 pt-2.5 items-center text-center",
};

/** Dark scrim behind the caption so it reads on every part of the picture. */
const CAPTION_SCRIM: Record<ShowcaseId, string> = {
  holiday: "linear-gradient(90deg, transparent 0%, var(--nyr-art-scrim) 30%, transparent 100%)",
  winter: "linear-gradient(270deg, var(--nyr-art-scrim) 0%, transparent 100%)",
  welcome: "linear-gradient(180deg, var(--nyr-art-scrim) 0%, transparent 100%)",
};

const FLAKES = 12;

/** Deterministic flake layout (same picture on every start). */
function flakeStyle(index: number, height: number): CSSProperties {
  const seed = Math.sin(index * 12.9898 + height * 0.137) * 43758.5453;
  const r1 = seed - Math.floor(seed);
  const r2 = (r1 * 7.31) % 1;
  const r3 = (r1 * 3.77) % 1;
  const size = r3 > 0.7 ? 4 : 2;
  const top = Math.round(r2 * (height - size));
  return {
    left: `${Math.round(r1 * 296)}px`,
    top: `${top}px`,
    width: size,
    height: size,
    ["--nyr-snow-from" as string]: `${-(top + 8)}px`,
    ["--nyr-snow-to" as string]: `${height - top + 8}px`,
    animationDuration: `${(5 + r2 * 6).toFixed(1)}s`,
    animationDelay: `${(-r3 * 10).toFixed(1)}s`,
  };
}

function SnowLayer({ height }: { height: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: FLAKES }, (_, i) => (
        <span key={i} className="nyr-snowflake motion-ambient" style={flakeStyle(i, height)} />
      ))}
    </div>
  );
}

function ArtCard({ showcase }: { showcase: Showcase }) {
  const { t } = useTranslation("play");
  const { id } = showcase;
  return (
    <figure
      className="relative m-0 shrink-0 self-center overflow-hidden border border-[var(--nyr-primary-a40)] bg-[var(--nyr-neutral)]"
      style={{ width: showcase.width + 2, height: showcase.height + 2 }}
    >
      <img
        src={showcase.image}
        alt={t(`art.${id}.alt`)}
        width={showcase.width}
        height={showcase.height}
        draggable={false}
        className="block select-none [image-rendering:pixelated]"
      />
      {showcase.snow && <SnowLayer height={showcase.height} />}
      <figcaption
        className={cn("pointer-events-none absolute flex flex-col gap-0.5", CAPTION_LAYOUT[id])}
        style={{ background: CAPTION_SCRIM[id] }}
      >
        <span className="nyr-art-title font-smallcaps text-[15px] leading-none font-bold text-white uppercase">
          {t(`art.${id}.title`)}
        </span>
        <span className="nyr-art-subtitle font-minecraft text-[10px] leading-tight text-white/80">
          {t(`art.${id}.subtitle`)}
        </span>
      </figcaption>
    </figure>
  );
}

/** The pictures for today's date (chosen once per visit of the page). */
export function ArtShowcase() {
  const [showcases] = useState(() => showcasesFor(new Date()));
  return (
    <div className="flex flex-col gap-2">
      {showcases.map((showcase) => (
        <ArtCard key={showcase.id} showcase={showcase} />
      ))}
    </div>
  );
}
