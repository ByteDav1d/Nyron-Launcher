import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";

import { SettingRow, SettingsSection } from "./SettingRow";
import { useOpenTarget } from "./useOpenTarget";

export function AdvancedSection() {
  const { t } = useTranslation("settings");
  const open = useOpenTarget();
  const navigate = useNavigate();
  return (
    <SettingsSection title={t("sections.advanced")}>
      <SettingRow label={t("advanced.logs.label")} description={t("advanced.logs.description")}>
        <Button
          tone="neutral"
          icon={<Icon icon="solar:document-text-bold" width={16} height={16} />}
          loading={open.isPending}
          onClick={() => {
            open.mutate("logs_dir");
          }}
        >
          {t("advanced.logs.open")}
        </Button>
      </SettingRow>
      {import.meta.env.DEV && (
        <SettingRow
          label={t("advanced.devKit.label")}
          description={t("advanced.devKit.description")}
        >
          <Button
            tone="neutral"
            icon={<Icon icon="solar:widget-bold" width={16} height={16} />}
            onClick={() => void navigate(ROUTES.devKit)}
          >
            {t("advanced.devKit.open")}
          </Button>
        </SettingRow>
      )}
    </SettingsSection>
  );
}
