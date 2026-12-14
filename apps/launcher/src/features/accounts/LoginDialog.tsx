import { ChevronRight, Globe, Smartphone } from "lucide-react";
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
      header={<img src={logo} alt="" className="size-16" draggable={false} />}
      footer={<p className="text-[10px] leading-4 text-text-3">{t("common:disclaimer")}</p>}
    >
      <div className="flex flex-col gap-2">
        <Gated feature="accounts">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            icon={<Globe size={18} strokeWidth={1.75} />}
          >
            {t("auth:browser")}
          </Button>
        </Gated>
        <Gated feature="accounts">
          <Button
            variant="secondary"
            size="md"
            className="w-full"
            icon={<Smartphone size={16} strokeWidth={1.75} />}
          >
            {t("auth:deviceCode")}
          </Button>
        </Gated>
        {!isFeatureEnabled("accounts") && (
          <p role="status" className="mt-1 text-center text-small text-warning">
            {t("common:feature.unavailable", { phase: featurePhase("accounts") })}
          </p>
        )}
      </div>

      <ol
        aria-label={t("auth:stepsLabel")}
        className="mt-6 flex items-center justify-center gap-2 text-text-3"
      >
        {STEPS.map((step, index) => (
          <Fragment key={step}>
            {index > 0 && <ChevronRight aria-hidden="true" size={14} strokeWidth={1.75} />}
            <li className="text-label">{t(`auth:steps.${step}`)}</li>
          </Fragment>
        ))}
      </ol>
    </Modal>
  );
}
