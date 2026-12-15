import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppInfo } from "@/features/app/queries";

import { SettingRow, SettingsSection } from "./SettingRow";
import { useOpenTarget } from "./useOpenTarget";

/** Settings → Storage: where Nyron keeps its data. */
export function StorageTab() {
  const { t } = useTranslation("settings");
  const { data: info, error, refetch } = useAppInfo();
  const open = useOpenTarget();
  return (
    <div className="space-y-6">
      <SettingsSection
        id="dataDir"
        title={t("sub.dataDir")}
        icon="solar:folder-bold"
        keywords={["folder", "ordner", "directory", "verzeichnis", "path", "pfad"]}
      >
        <SettingRow
          label={t("storage.dataDir.label")}
          description={t("storage.dataDir.description")}
        >
          <Button
            tone="neutral"
            size="sm"
            icon={<Icon icon="solar:folder-open-bold" width={16} height={16} />}
            loading={open.isPending}
            onClick={() => {
              open.mutate("data_dir");
            }}
          >
            {t("storage.dataDir.open")}
          </Button>
        </SettingRow>
        <div className="pb-3">
          {info ? (
            <code
              className="selectable block truncate rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-minecraft text-xs text-white/70"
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
    </div>
  );
}
