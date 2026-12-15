import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useSettingsModal } from "@/features/settings/settings-modal-store";

import { SettingRow, SettingsSection } from "./SettingRow";
import { useOpenTarget } from "./useOpenTarget";

/** Settings → Advanced: logs and, in development builds, the component gallery. */
export function AdvancedTab() {
  const { t } = useTranslation("settings");
  const open = useOpenTarget();
  const navigate = useNavigate();
  const closeSettings = useSettingsModal((state) => state.closeSettings);
  return (
    <div className="space-y-6">
      <SettingsSection
        id="logs"
        title={t("sub.logs")}
        icon="solar:document-text-bold"
        keywords={["logs", "protokoll", "debug"]}
      >
        <SettingRow label={t("advanced.logs.label")} description={t("advanced.logs.description")}>
          <Button
            tone="neutral"
            size="sm"
            icon={<Icon icon="solar:document-text-bold" width={16} height={16} />}
            loading={open.isPending}
            onClick={() => {
              open.mutate("logs_dir");
            }}
          >
            {t("advanced.logs.open")}
          </Button>
        </SettingRow>
      </SettingsSection>
      {import.meta.env.DEV && (
        <SettingsSection
          id="devKit"
          title={t("sub.devKit")}
          icon="solar:widget-bold"
          keywords={["gallery", "galerie", "kit", "components"]}
        >
          <SettingRow
            label={t("advanced.devKit.label")}
            description={t("advanced.devKit.description")}
          >
            <Button
              tone="neutral"
              size="sm"
              icon={<Icon icon="solar:widget-bold" width={16} height={16} />}
              onClick={() => {
                closeSettings();
                void navigate(ROUTES.devKit);
              }}
            >
              {t("advanced.devKit.open")}
            </Button>
          </SettingRow>
        </SettingsSection>
      )}
    </div>
  );
}
