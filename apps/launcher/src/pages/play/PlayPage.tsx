import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { BackgroundGrid } from "@/components/layout/BackgroundGrid";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { PlayButton } from "@/features/launch/PlayButton";

/** Play page – first start: signed out, neutral silhouette, sign-in action. */
export function PlayPage() {
  const { t } = useTranslation("play");
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden">
      <BackgroundGrid />
      <div className="relative flex flex-col items-center">
        <div className="flex items-center gap-2 rounded-sm border border-border-strong bg-bg-2/85 px-3 py-1.5 backdrop-blur-sm">
          <img src={logo} alt="" className="size-5" draggable={false} />
          <span className="font-display text-[15px] text-text-1">{t("notSignedIn")}</span>
        </div>
        <SkinViewer3D
          skinUrl={null}
          width={260}
          height={400}
          label={t("modelLabel")}
          className="-mt-2 drop-shadow-[0_0_28px_var(--nyr-primary-soft)]"
        />
        <div className="mt-2">
          <PlayButton />
        </div>
      </div>
    </div>
  );
}
