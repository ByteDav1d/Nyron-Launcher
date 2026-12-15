import { Icon } from "@/components/ui/Icon";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import logo from "@/assets/brand/nyron-logo.png";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { Modal } from "@/components/ui/Modal";
import { useUiStore } from "@/features/ui/ui-store";
import { featurePhase, isFeatureEnabled } from "@/lib/features";

const STEPS = ["microsoft", "xbox", "minecraft", "profile"] as const;

/**
 * Microsoft sign-in dialog. The flow itself arrives in phase 1; until then both actions are
 * gated (dev: disabled with "Not available yet (Phase 1)").
 */
export function LoginDialog() {
  const { t } = useTranslation(["auth", "common"]);
  const open = useUiStore((state) => state.loginOpen);
  const setOpen = useUiStore((state) => state.setLoginOpen);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title={t("auth:title")}
      description={t("auth:description")}
      header={<img src={logo} alt="" className="size-9" draggable={false} />}
      size="sm"
      footer={<p className="text-[10px] leading-4 text-white/45">{t("common:disclaimer")}</p>}
    >
      <div className="flex flex-col gap-2">
        <Gated feature="accounts">
          <Button
            size="md"
            className="w-full"
            icon={<Icon icon="solar:global-bold" width={18} height={18} />}
          >
            {t("auth:browser")}
          </Button>
        </Gated>
        <Gated feature="accounts">
          <Button
            tone="neutral"
            className="w-full"
            icon={<Icon icon="solar:smartphone-bold" width={16} height={16} />}
          >
            {t("auth:deviceCode")}
          </Button>
        </Gated>
        {!isFeatureEnabled("accounts") && (
          <p role="status" className="mt-1 text-center font-minecraft text-xs text-warning">
            {t("common:feature.unavailable", { phase: featurePhase("accounts") })}
          </p>
        )}
      </div>

      <ol
        aria-label={t("auth:stepsLabel")}
        className="mt-6 flex items-center justify-center gap-2 text-white/45"
      >
        {STEPS.map((step, index) => (
          <Fragment key={step}>
            {index > 0 && (
              <Icon icon="solar:alt-arrow-right-bold" aria-hidden="true" width={14} height={14} />
            )}
            <li className="text-label">{t(`auth:steps.${step}`)}</li>
          </Fragment>
        ))}
      </ol>
    </Modal>
  );
}
