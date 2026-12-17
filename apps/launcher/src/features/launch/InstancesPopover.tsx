/**
 * Title-bar control for running games (PROJECT_BRIEF 9.3): count, list with state, stop
 * (with confirmation) and a live console per instance.
 */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Popover } from "@/components/ui/Popover";
import type { InstanceInfo, LogLevel } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { cn } from "@/lib/cn";

import { useInstanceLog, useInstances, useKillInstance } from "./queries";

const LEVEL_CLASS: Record<LogLevel, string> = {
  trace: "text-white/40",
  debug: "text-white/50",
  info: "text-white/80",
  warn: "text-amber-300",
  error: "text-red-400",
  fatal: "text-red-400",
  plain: "text-white/70",
};

const STATE_CLASS: Record<InstanceInfo["state"], string> = {
  running: "text-primary",
  exited: "text-white/50",
  crashed: "text-red-400",
};

function InstanceConsole({ instance, onClose }: { instance: InstanceInfo; onClose: () => void }) {
  const { t } = useTranslation();
  const log = useInstanceLog(instance.id);
  const [follow, setFollow] = useState(true);
  const end = useRef<HTMLDivElement>(null);
  const lines = log.data ?? [];
  useEffect(() => {
    if (follow) end.current?.scrollIntoView({ block: "end" });
  }, [follow, lines.length]);

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="xl"
      title={`${t("instances.console")} · ${instance.profile_name}`}
      description={instance.version}
      headerActions={
        <label className="flex items-center gap-2 text-xs text-white/60">
          <input
            type="checkbox"
            checked={follow}
            onChange={(event) => {
              setFollow(event.target.checked);
            }}
          />
          {t("instances.follow")}
        </label>
      }
    >
      <div className="h-[60vh] overflow-y-auto rounded-md border border-white/10 bg-black/60 p-3 font-mono text-xs leading-relaxed select-text">
        {lines.length === 0 ? (
          <p className="text-white/40">{t("instances.logEmpty")}</p>
        ) : (
          lines.map((line, index) => (
            <div
              // Lines have no identity of their own; the buffer only ever appends.
              key={index}
              className={cn("break-all whitespace-pre-wrap", LEVEL_CLASS[line.level])}
            >
              {line.text}
            </div>
          ))
        )}
        <div ref={end} />
      </div>
    </Modal>
  );
}

function InstanceRow({ instance, onConsole }: { instance: InstanceInfo; onConsole: () => void }) {
  const { t } = useTranslation();
  const kill = useKillInstance();
  const [confirming, setConfirming] = useState(false);
  const running = instance.state === "running";

  return (
    <li className="flex flex-col gap-2 border-b border-white/5 px-3 py-2.5 last:border-b-0">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-minecraft text-sm text-white normal-case">
            {instance.profile_name}
          </p>
          <p className="truncate text-xs text-white/50">
            {instance.version} ·{" "}
            <span className={STATE_CLASS[instance.state]}>{t(`instances.${instance.state}`)}</span>
          </p>
        </div>
        <Button
          variant="flat"
          size="sm"
          icon={<Icon icon="solar:code-square-bold" className="h-4 w-4" />}
          onClick={onConsole}
        >
          {t("instances.console")}
        </Button>
        {running && !confirming && (
          <Button
            variant="flat"
            tone="danger"
            size="sm"
            aria-label={t("instances.stop")}
            icon={<Icon icon="solar:stop-bold" className="h-4 w-4" />}
            onClick={() => {
              setConfirming(true);
            }}
          />
        )}
      </div>
      {running && confirming && (
        <div className="flex items-center gap-2 text-xs text-white/70">
          <span className="flex-1">{t("instances.stopConfirm")}</span>
          <Button
            variant="flat"
            size="sm"
            onClick={() => {
              setConfirming(false);
            }}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            variant="flat"
            tone="danger"
            size="sm"
            disabled={kill.isPending}
            onClick={() => {
              kill.mutate(instance.id, {
                onSettled: () => {
                  setConfirming(false);
                },
              });
            }}
          >
            {t("instances.stop")}
          </Button>
        </div>
      )}
    </li>
  );
}

export function InstancesPopover() {
  const { t } = useTranslation();
  const instances = useInstances();
  const [consoleId, setConsoleId] = useState<string | null>(null);
  const running = instances.filter((instance) => instance.state === "running").length;
  const ended = instances.length - running;
  const shown = instances.find((instance) => instance.id === consoleId) ?? null;

  return (
    <>
      <Popover
        title={t("instances.title")}
        trigger={
          <Button
            variant="flat"
            size="sm"
            className="h-10"
            icon={
              <Icon
                icon="solar:monitor-bold"
                className={cn("h-4 w-4", running > 0 && "text-primary")}
              />
            }
          >
            {running > 0 ? t("instances.count", { count: running }) : t("titlebar.instancesNone")}
          </Button>
        }
      >
        {instances.length === 0 ? (
          <EmptyState
            compact
            title={t("titlebar.instancesNone")}
            description={t("instances.empty")}
          />
        ) : (
          <>
            <ul>
              {instances.map((instance) => (
                <InstanceRow
                  key={instance.id}
                  instance={instance}
                  onConsole={() => {
                    setConsoleId(instance.id);
                  }}
                />
              ))}
            </ul>
            {ended > 0 && (
              <div className="border-t border-white/10 p-2">
                <Button
                  variant="flat"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    void commands.instancesClear();
                  }}
                >
                  {t("instances.clear")}
                </Button>
              </div>
            )}
          </>
        )}
      </Popover>
      {shown !== null && (
        <InstanceConsole
          instance={shown}
          onClose={() => {
            setConsoleId(null);
          }}
        />
      )}
    </>
  );
}
