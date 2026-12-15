import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppInfo } from "@/features/app/queries";

import { SettingRow, SettingsSection } from "./SettingRow";
import { useOpenTarget } from "./useOpenTarget";

export function StorageSection() {
  const { t } = useTranslation("settings");
  const { data: info, error, refetch } = useAppInfo();
  const open = useOpenTarget();
  return (
    <SettingsSection title={t("sections.storage")}>
      <SettingRow label={t("storage.dataDir.label")} description={t("storage.dataDir.description")}>
        <Button
          tone="neutral"
          icon={<Icon icon="solar:folder-open-bold" width={16} height={16} />}
          loading={open.isPending}
          onClick={() => {
            open.mutate("data_dir");
          }}
        >
          {t("storage.dataDir.open")}
        </Button>
      </SettingRow>
      <div className="pb-4">
        {info ? (
          <code
            className="selectable block truncate rounded-sm bg-bg-1 px-3 py-2 font-mono text-small text-text-2"
            title={info.data_dir}
          >
            {info.data_dir}
          </code>
        ) : error ? (
          <QueryErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <Skeleton className="h-8" />
        )}
      </div>
    </SettingsSection>
  );
}
