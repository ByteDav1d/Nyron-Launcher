import { useTranslation } from "react-i18next";

import { BackgroundGrid } from "@/components/layout/BackgroundGrid";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { PlayButton } from "@/features/launch/PlayButton";

/**
 * Play page – first start: signed out, neutral silhouette. The play action sits as plain text in
 * a bottom bar over the background, real status on the left.
 */
export function PlayPage() {
  const { t } = useTranslation("play");
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <BackgroundGrid />
      <div className="relative flex flex-1 items-center justify-center pb-16">
        <SkinViewer3D
          skinUrl={null}
          width={260}
          height={400}
          label={t("modelLabel")}
          className="drop-shadow-[0_0_28px_var(--nyr-primary-soft)]"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-6 bg-linear-to-t from-bg-0/90 via-bg-0/55 to-transparent px-8 pt-16 pb-6">
        <div className="flex items-center gap-2 pb-2 text-small tracking-wider text-text-3 uppercase">
          <span>{t("status.account")}</span>
          <span className="text-text-1">{t("notSignedIn")}</span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-text-3" />
        </div>
        <div className="ml-auto">
          <PlayButton />
        </div>
      </div>
    </div>
  );
}
