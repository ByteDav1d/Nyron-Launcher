/*
 * Adapted from the NoRisk Client launcher (src/components/ui/WindowControls.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { appWindow, isTauri } from "@/lib/ipc/window";

const BUTTON =
  "w-5 h-5 flex items-center justify-center text-white/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30";

function run(action: () => Promise<void>) {
  if (isTauri()) void action();
}

export function WindowControls({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        className={cn(BUTTON, "hover:text-white")}
        onClick={() => {
          run(appWindow.minimize);
        }}
        title={t("window.minimize")}
        aria-label={t("window.minimize")}
      >
        <Icon icon="pixel:minus-solid" className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={cn(BUTTON, "hover:text-white")}
        onClick={() => {
          run(appWindow.toggleMaximize);
        }}
        title={t("window.maximize")}
        aria-label={t("window.maximize")}
      >
        <Icon icon="pixel:expand-solid" className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={cn(BUTTON, "hover:text-red-500")}
        onClick={() => {
          run(appWindow.close);
        }}
        title={t("window.close")}
        aria-label={t("window.close")}
      >
        <Icon icon="pixel:window-close-solid" className="h-4 w-4" />
      </button>
    </div>
  );
}
