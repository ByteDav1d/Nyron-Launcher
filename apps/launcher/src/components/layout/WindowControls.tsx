import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";
import { appWindow, isTauri } from "@/lib/ipc/window";

import { PixelClose, PixelExpand, PixelMinus, PixelRestore } from "./PixelIcons";

const BUTTON =
  "grid size-7 place-items-center rounded-sm text-white/60 transition-colors duration-(--nyr-dur-hover) ease-nyr outline-none focus-visible:outline-2 focus-visible:outline-primary";

/** Minimise / maximise-restore / close for the frameless window (design kit 5). */
export function WindowControls({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!isTauri()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    const refresh = () => {
      void appWindow.isMaximized().then((value) => {
        if (!disposed) setMaximized(value);
      });
    };
    refresh();
    void appWindow.onResized(refresh).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <button
        type="button"
        aria-label={t("window.minimize")}
        className={cn(BUTTON, "hover:text-white")}
        onClick={() => void appWindow.minimize()}
      >
        <PixelMinus />
      </button>
      <button
        type="button"
        aria-label={maximized ? t("window.restore") : t("window.maximize")}
        className={cn(BUTTON, "hover:text-white")}
        onClick={() => void appWindow.toggleMaximize()}
      >
        {maximized ? <PixelRestore /> : <PixelExpand />}
      </button>
      <button
        type="button"
        aria-label={t("window.close")}
        className={cn(BUTTON, "hover:text-danger")}
        onClick={() => void appWindow.close()}
      >
        <PixelClose />
      </button>
    </div>
  );
}
