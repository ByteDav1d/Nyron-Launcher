import { SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Collapsible } from "@/components/ui/Collapsible";
import { Panel } from "@/components/ui/Panel";
import { isFeatureEnabled } from "@/lib/features";

const FILTERS = ["targetProfile", "gameVersions", "categories", "loaders", "environment"] as const;

/** Filter column of the content browser; filters need real metadata (phase 4). */
export function ContentAside() {
  const { t } = useTranslation("content");
  const enabled = isFeatureEnabled("content");
  return (
    <Panel
      title={t("filters.title")}
      icon={<SlidersHorizontal size={16} strokeWidth={1.75} />}
      bodyClassName="flex flex-col gap-1"
    >
      {FILTERS.map((filter) => (
        <Collapsible key={filter} title={t(`filters.${filter}`)} disabled={!enabled} />
      ))}
    </Panel>
  );
}
