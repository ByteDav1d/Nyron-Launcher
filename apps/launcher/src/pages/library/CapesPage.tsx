/*
 * Capes tab. Capes belong to the Minecraft account, so signed out the page explains that and
 * offers the sign-in (reference CapesTab, signed-out branch).
 */
import { useTranslation } from "react-i18next";

import { SignedOutState } from "@/features/accounts/SignedOutState";

export function CapesPage() {
  const { t } = useTranslation("library");
  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <SignedOutState
        icon="solar:shop-bold"
        title={t("capes.signedOutTitle")}
        description={t("capes.signedOutDescription")}
      />
    </div>
  );
}
