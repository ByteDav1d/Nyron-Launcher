import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { appWindow, isTauri } from "@/lib/ipc/window";

/** Minimise, maximise and close; close turns red on hover. Outside Tauri they do nothing. */
const CONTROLS = [
  {
    key: "minimize",
    icon: "pixel:minus-solid",
    hover: "hover:text-white",
    act: () => appWindow.minimize(),
  },
  {
    key: "maximize",
    icon: "pixel:expand-solid",
    hover: "hover:text-white",
    act: () => appWindow.toggleMaximize(),
  },
  {
    key: "close",
    icon: "pixel:window-close-solid",
    hover: "hover:text-red-500",
    act: () => appWindow.close(),
  },
] as const;

export function WindowControls({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {CONTROLS.map(({ key, icon, hover, act }) => (
        <button
          key={key}
          type="button"
          title={t(`window.${key}`)}
          aria-label={t(`window.${key}`)}
          onClick={() => {
            if (isTauri()) void act();
          }}
          className={cn(
            "flex h-5 w-5 items-center justify-center text-white/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
            hover,
          )}
        >
          <Icon icon={icon} className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
