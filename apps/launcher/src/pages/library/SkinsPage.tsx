/*
 * Skins tab. Skins belong to the Minecraft account, so signed out the page explains that and
 * offers the sign-in (reference SkinsTab, signed-out branch).
 * Signed in, the page waits for phase 5 (skin and cape management).
 */
import { useTranslation } from "react-i18next";

import { FeatureUnavailable } from "@/components/ui/FeatureUnavailable";
import { useActiveAccount } from "@/features/accounts/queries";
import { SignedOutState } from "@/features/accounts/SignedOutState";

export function SkinsPage() {
  const { t } = useTranslation("library");
  const account = useActiveAccount();
  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      {account !== null ? (
        <FeatureUnavailable feature="skins" />
      ) : (
        <SignedOutState
          icon="solar:emoji-funny-circle-bold"
          title={t("skins.signedOutTitle")}
          description={t("skins.signedOutDescription")}
        />
      )}
    </div>
  );
}
