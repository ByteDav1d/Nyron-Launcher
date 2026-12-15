/*
 * Skins tab. Skins belong to the Minecraft account, so signed out the page explains that and
 * offers the sign-in (reference SkinsTab, signed-out branch).
 */
import { useTranslation } from "react-i18next";

import { SignedOutState } from "@/features/accounts/SignedOutState";

export function SkinsPage() {
  const { t } = useTranslation("library");
  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <SignedOutState
        icon="solar:emoji-funny-circle-bold"
        title={t("skins.signedOutTitle")}
        description={t("skins.signedOutDescription")}
      />
    </div>
  );
}
