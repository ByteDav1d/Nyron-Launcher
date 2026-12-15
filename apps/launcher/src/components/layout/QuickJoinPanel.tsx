import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/ui/EmptyState";
import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";

/** Quick join list (servers arrive in phase 6). Until then an honest empty state. */
export function QuickJoinPanel() {
  const { t } = useTranslation();
  return (
    <Panel
      title={t("quickJoin.title")}
      icon={<Icon icon="solar:server-bold" width={16} height={16} />}
      actions={
        <Gated feature="servers">
          <IconButton
            label={t("quickJoin.add")}
            icon={<Icon icon="solar:add-circle-bold" width={16} height={16} />}
            className="size-7"
          />
        </Gated>
      }
    >
      <EmptyState compact title={t("quickJoin.empty")} />
    </Panel>
  );
}
