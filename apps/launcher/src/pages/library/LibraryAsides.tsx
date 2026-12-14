import { Eye } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";

export function SkinsAside() {
  const { t } = useTranslation(["library", "play"]);
  return (
    <Panel
      title={t("library:skins.previewTitle")}
      icon={<Eye size={14} strokeWidth={1.75} />}
      bodyClassName="flex flex-col items-center gap-2"
    >
      <div className="relative flex w-full justify-center overflow-hidden rounded-sm border border-border bg-[radial-gradient(ellipse_at_50%_80%,var(--nyr-primary-soft),transparent_70%)]">
        <SkinViewer3D skinUrl={null} width={200} height={260} label={t("play:modelLabel")} />
      </div>
      <p className="text-center text-small text-text-3">{t("library:skins.previewSignedOut")}</p>
    </Panel>
  );
}

export function CapesAside() {
  const { t } = useTranslation("library");
  return (
    <Panel title={t("capes.previewTitle")} icon={<Eye size={14} strokeWidth={1.75} />}>
      <EmptyState compact title={t("capes.previewSignedOut")} />
    </Panel>
  );
}
