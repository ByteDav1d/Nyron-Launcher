/*
 * Stand-in for pages that have nothing to show until someone signs in.
 * Adapted from the NoRisk Client launcher (src/components/account/SignedOutState.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Gated } from "@/components/ui/Gated";
import { Icon } from "@/components/ui/Icon";
import { useUiStore } from "@/features/ui/ui-store";

export interface SignedOutStateProps {
  icon: string;
  title: string;
  /** One line naming what signing in unlocks. */
  description: string;
}

export function SignedOutState({ icon, title, description }: SignedOutStateProps) {
  const { t } = useTranslation("play");
  const setLoginOpen = useUiStore((s) => s.setLoginOpen);
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      action={
        <Gated feature="accounts">
          <Button
            size="md"
            icon={<Icon icon="solar:login-3-bold" className="h-5 w-5" />}
            onClick={() => {
              setLoginOpen(true);
            }}
          >
            {t("button.signIn")}
          </Button>
        </Gated>
      }
    />
  );
}
