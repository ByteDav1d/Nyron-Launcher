import { RailPanel } from "@/components/layout/Rail";
import { PlayAside } from "@/pages/play/PlayAside";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { PlayButton } from "@/features/launch/PlayButton";

/** Name plate above the player model (reference: player name in a dark tag). */
function NamePlate({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-sm bg-bg-0/70 px-3.5 py-1.5 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.8)] backdrop-blur-sm">
      <img src={logo} alt="" className="size-6" draggable={false} />
      <span className="font-display text-[26px] leading-8 text-text-1">{name}</span>
    </div>
  );
}

/**
 * Play page: full-height hero with the name plate, the player model and the launch control
 * centred below it. Nothing else – no version or system information.
 */
function PlayPageContent() {
  const { t } = useTranslation("play");
  return (
    <section className="animate-fade-in relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
      <div className="relative flex flex-col items-center">
        <NamePlate name={t("notSignedIn")} />
        <SkinViewer3D
          skinUrl={null}
          width={260}
          height={380}
          label={t("modelLabel")}
          className="-mt-1 drop-shadow-[0_0_28px_var(--nyr-primary-soft)]"
        />
        <div className="relative -mt-16">
          <PlayButton />
        </div>
      </div>
    </section>
  );
}

/** Route component: page plus its contextual rail content. */
export function PlayPage() {
  return (
    <>
      <PlayPageContent />
      <RailPanel>
        <PlayAside />
      </RailPanel>
    </>
  );
}
