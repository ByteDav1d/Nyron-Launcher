import { FileQuestion } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Profile detail. No profiles exist before phase 2, so every id is "not found". */
export function ProfileDetailPage() {
  const { t } = useTranslation("profiles");
  const navigate = useNavigate();
  return (
    <Page>
      <EmptyState
        className="flex-1"
        icon={<FileQuestion size={24} strokeWidth={1.75} />}
        title={t("detail.notFoundTitle")}
        description={t("detail.notFoundDescription")}
        action={
          <Button variant="secondary" onClick={() => void navigate(ROUTES.profiles)}>
            {t("detail.backToList")}
          </Button>
        }
      />
    </Page>
  );
}
