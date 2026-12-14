import { Copy, Minus, Square, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/cn";
import { appWindow, isTauri } from "@/lib/ipc/window";

const BUTTON =
  "inline-flex h-full w-12 items-center justify-center text-text-2 transition-colors duration-(--nyr-dur-hover) ease-nyr hover:text-text-1";

/** Minimise / maximise-restore / close for the frameless window. */
export function WindowControls() {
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
    <div className="flex h-full items-stretch">
      <button
        type="button"
        aria-label={t("window.minimize")}
        className={cn(BUTTON, "hover:bg-bg-3")}
        onClick={() => void appWindow.minimize()}
      >
        <Minus size={16} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        aria-label={maximized ? t("window.restore") : t("window.maximize")}
        className={cn(BUTTON, "hover:bg-bg-3")}
        onClick={() => void appWindow.toggleMaximize()}
      >
        {maximized ? (
          <Copy size={14} strokeWidth={1.75} />
        ) : (
          <Square size={14} strokeWidth={1.75} />
        )}
      </button>
      <button
        type="button"
        aria-label={t("window.close")}
        className={cn(BUTTON, "hover:bg-danger hover:text-bg-0")}
        onClick={() => void appWindow.close()}
      >
        <X size={18} strokeWidth={1.75} />
      </button>
    </div>
  );
}
