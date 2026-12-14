import { Eye } from "lucide-react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";

export function SkinsAside() {
  const { t } = useTranslation("library");
  return (
    <Panel title={t("skins.previewTitle")} icon={<Eye size={16} strokeWidth={1.75} />}>
      <EmptyState compact title={t("skins.previewEmpty")} />
    </Panel>
  );
}

export function CapesAside() {
  const { t } = useTranslation("library");
  return (
    <Panel title={t("capes.previewTitle")} icon={<Eye size={16} strokeWidth={1.75} />}>
      <EmptyState compact title={t("capes.previewSignedOut")} />
    </Panel>
  );
}
