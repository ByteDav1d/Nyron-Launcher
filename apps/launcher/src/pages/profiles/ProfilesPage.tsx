import { FolderPlus, Import, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Gated } from "@/components/ui/Gated";
import { SearchInput } from "@/components/ui/SearchInput";

export function ProfilesPage() {
  const { t } = useTranslation("profiles");
  return (
    <Page>
      <PageToolbar>
        <Gated feature="profiles">
          <SearchInput placeholder={t("searchPlaceholder")} className="w-80" claimShortcut />
        </Gated>
        <div className="flex-1" />
        <Gated feature="profile_import">
          <Button variant="secondary" icon={<Import size={16} strokeWidth={1.75} />}>
            {t("import")}
          </Button>
        </Gated>
        <Gated feature="profiles">
          <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
            {t("create")}
          </Button>
        </Gated>
      </PageToolbar>
      <EmptyState
        className="flex-1"
        icon={<FolderPlus size={24} strokeWidth={1.75} />}
        title={t("empty.title")}
        description={t("empty.description")}
        action={
          <Gated feature="profiles">
            <Button variant="primary">{t("empty.action")}</Button>
          </Gated>
        }
      />
    </Page>
  );
}
