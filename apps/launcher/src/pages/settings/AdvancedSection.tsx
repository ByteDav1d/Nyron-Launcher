import { ScrollText } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";

import { SettingRow, SettingsSection } from "./SettingRow";
import { useOpenTarget } from "./useOpenTarget";

export function AdvancedSection() {
  const { t } = useTranslation("settings");
  const open = useOpenTarget();
  return (
    <SettingsSection title={t("sections.advanced")}>
      <SettingRow label={t("advanced.logs.label")} description={t("advanced.logs.description")}>
        <Button
          variant="secondary"
          icon={<ScrollText size={16} strokeWidth={1.75} />}
          loading={open.isPending}
          onClick={() => {
            open.mutate("logs_dir");
          }}
        >
          {t("advanced.logs.open")}
        </Button>
      </SettingRow>
    </SettingsSection>
  );
}
