import { History } from "lucide-react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";

export function PlayAside() {
  const { t } = useTranslation("play");
  return (
    <Panel title={t("recent.title")} icon={<History size={16} strokeWidth={1.75} />}>
      <EmptyState compact title={t("recent.empty")} />
    </Panel>
  );
}
