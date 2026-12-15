import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { Page } from "@/components/layout/Page";
import { EmptyState } from "@/components/ui/EmptyState";

/** Gallery of in-game screenshots across all profiles (phase 6). No profiles → none. */
export function ScreenshotsPage() {
  const { t } = useTranslation("library");
  return (
    <Page>
      <h1 className="text-title text-text-1">{t("screenshots.title")}</h1>
      <EmptyState
        className="flex-1"
        icon={<Icon icon="solar:camera-bold" width={24} height={24} />}
        title={t("screenshots.emptyTitle")}
        description={t("screenshots.emptyDescription")}
      />
    </Page>
  );
}
