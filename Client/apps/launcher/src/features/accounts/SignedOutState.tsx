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

/** Placeholder for pages that need an account: says why and offers the sign-in. */
export function SignedOutState({ icon, title, description }: SignedOutStateProps) {
  const { t } = useTranslation("play");
  const openLogin = useUiStore((ui) => ui.setLoginOpen);
  const signIn = (
    <Gated feature="accounts">
      <Button
        size="md"
        icon={<Icon icon="solar:login-3-bold" className="h-5 w-5" />}
        onClick={() => {
          openLogin(true);
        }}
      >
        {t("button.signIn")}
      </Button>
    </Gated>
  );
  return <EmptyState icon={icon} title={title} description={description} action={signIn} />;
}
