import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";
import { formatNumber } from "@/lib/format";

/** Profile groups. Phase 0 has no profiles, so only "All" with the real count 0 exists. */
export function ProfilesAside() {
  const { t, i18n } = useTranslation("profiles");
  return (
    <Panel
      title={t("groups.title")}
      actions={
        <Gated feature="profiles">
          <IconButton
            label={t("groups.add")}
            icon={<Plus size={16} strokeWidth={1.75} />}
            className="size-7"
          />
        </Gated>
      }
    >
      <ul>
        <li className="flex items-center justify-between rounded-sm bg-primary-soft px-2.5 py-2 text-body text-text-1">
          <span>{t("groups.all")}</span>
          <span className="font-mono text-small text-text-2">{formatNumber(0, i18n.language)}</span>
        </li>
      </ul>
    </Panel>
  );
}
