import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { EmptyState } from "./EmptyState";

/**
 * Shown when a remote service needs build-time configuration (e.g. Modrinth needs a contact in
 * the User-Agent). Development builds name the missing variable.
 */
export function NotConfiguredNotice({
  service,
  variable,
  compact = false,
}: {
  service: string;
  variable: string;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <EmptyState
      compact={compact}
      icon={
        <Icon icon="solar:plug-circle-bold" width={compact ? 18 : 22} height={compact ? 18 : 22} />
      }
      title={t("notConfigured.title", { service })}
      description={
        import.meta.env.DEV
          ? t("notConfigured.dev", { variable })
          : t("notConfigured.release", { service })
      }
    />
  );
}
