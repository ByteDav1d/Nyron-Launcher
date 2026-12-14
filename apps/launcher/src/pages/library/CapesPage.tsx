import { Flag, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/features/ui/ui-store";
import { featureVisibility } from "@/lib/features";

/** Capes belong to the Minecraft account – signed out there is nothing to show. */
export function CapesPage() {
  const { t } = useTranslation("library");
  const setLoginOpen = useUiStore((s) => s.setLoginOpen);
  return (
    <Page>
      <EmptyState
        className="flex-1"
        icon={<Flag size={24} strokeWidth={1.75} />}
        title={t("capes.signedOutTitle")}
        description={t("capes.signedOutDescription")}
        action={
          featureVisibility("accounts") === "hidden" ? undefined : (
            <Button
              variant="primary"
              icon={<UserRound size={16} strokeWidth={1.75} />}
              onClick={() => {
                setLoginOpen(true);
              }}
            >
              {t("capes.signIn")}
            </Button>
          )
        }
      />
    </Page>
  );
}
