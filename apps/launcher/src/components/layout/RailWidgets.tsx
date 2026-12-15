/*
 * Widget carousel at the bottom of the rail.
 * Adapted from the NoRisk Client launcher (src/components/ads/widgets/RailWidgetSlot.tsx,
 * WidgetParts.tsx, ContinueWidget.tsx, ToolWidgets.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Only widgets backed by real Nyron
 * data or local tools are offered.
 */
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Icon } from "@/components/ui/Icon";
import { evaluate, stackBreakdown } from "@/features/rail/calculator";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { useProfiles } from "@/features/profiles/queries";
import { recentlyPlayed } from "@/features/profiles/sorting";
import { useThemeStore } from "@/features/theme/theme-store";

const ACTIVE_KEY = "nyron.railWidgets.active";
const NOTES_KEY = "nyron.railWidgets.notes";

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the widget still works for this session.
  }
}

function WidgetMessage({ icon, text }: { icon: string; text?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center font-minecraft text-sm text-white/40">
      <Icon icon={icon} className="h-8 w-8" />
      {text}
    </div>
  );
}

function WidgetRow({
  media,
  title,
  subtitle,
  onClick,
}: {
  media: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-2.5 rounded px-1.5 py-1 text-left transition-colors hover:bg-white/5"
    >
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-sm">
        {media}
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
          <Icon icon="solar:play-bold" className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="min-w-0 flex-1 font-minecraft normal-case">
        <div className="truncate text-sm text-white">{title}</div>
        {subtitle !== undefined && (
          <div className="truncate text-[11px] text-white/40">{subtitle}</div>
        )}
      </div>
    </button>
  );
}

function ContinueWidget() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: profiles } = useProfiles();
  const recent = recentlyPlayed(profiles ?? [], 5);
  if (recent.length === 0) {
    return <WidgetMessage icon="solar:play-bold" text={t("railWidgets.noProfile")} />;
  }
  return (
    <div className="flex flex-col gap-0.5">
      {recent.map((profile) => (
        <WidgetRow
          key={profile.id}
          media={
            <ProfileIcon
              id={profile.id}
              loader={profile.loader.kind}
              iconPath={profile.icon_path}
              size={32}
              className="h-full w-full border-0"
            />
          }
          title={profile.name}
          subtitle={`${profile.minecraft_version} · ${profile.loader.kind}`}
          onClick={() => void navigate(ROUTES.profileDetail(profile.id))}
        />
      ))}
    </div>
  );
}

function ClockWidget() {
  const { i18n } = useTranslation();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 font-minecraft">
      <div className="text-5xl text-white tabular-nums">
        {now.toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" })}
        <span className="text-2xl text-white/40">:{String(now.getSeconds()).padStart(2, "0")}</span>
      </div>
      <div className="text-sm text-white/50">
        {now.toLocaleDateString(i18n.language, { weekday: "long", day: "numeric", month: "long" })}
      </div>
    </div>
  );
}

function NotesWidget() {
  const { t } = useTranslation();
  const [text, setText] = useState(() => readStored(NOTES_KEY) ?? "");
  return (
    <textarea
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        writeStored(NOTES_KEY, event.target.value || null);
      }}
      placeholder={t("railWidgets.notesPlaceholder")}
      aria-label={t("railWidgets.notes")}
      spellCheck={false}
      className="custom-scrollbar h-full w-full resize-none bg-transparent p-1 font-minecraft text-sm text-white/85 outline-none select-text placeholder:text-white/30"
    />
  );
}

const CALCULATOR_KEYS = [
  "C",
  "(",
  ")",
  "/",
  "7",
  "8",
  "9",
  "*",
  "4",
  "5",
  "6",
  "-",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
  "⌫",
  "=",
];

function CalculatorWidget() {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor.value);
  const [input, setInput] = useState("");
  const result = input ? evaluate(input) : null;
  const stacks = result !== null ? stackBreakdown(result) : null;

  const press = (key: string) => {
    if (key === "C") setInput("");
    else if (key === "⌫") setInput(input.slice(0, -1));
    else if (key === "=") {
      if (result !== null) setInput(String(result));
    } else setInput(input + key);
  };

  return (
    <div className="flex h-full flex-col gap-1.5 font-minecraft">
      <div className="rounded bg-black/40 px-2 py-1 text-right">
        <div className="h-4 truncate text-xs text-white/40">{input || "0"}</div>
        <div className="truncate text-lg text-white tabular-nums">{result ?? "–"}</div>
        <div className="h-3.5 truncate text-[10px] text-white/40">
          {stacks !== null && t("railWidgets.stacks", { ...stacks })}
        </div>
      </div>
      <div className="grid flex-1 grid-cols-4 gap-1">
        {CALCULATOR_KEYS.map((key) => (
          <button
            type="button"
            key={key}
            onClick={() => {
              press(key);
            }}
            className="rounded bg-white/5 text-sm text-white/80 transition-colors hover:bg-white/15"
            style={key === "=" ? { background: `${accent}50`, color: "white" } : undefined}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}

interface RailWidget {
  id: string;
  titleKey:
    "railWidgets.continue" | "railWidgets.clock" | "railWidgets.notes" | "railWidgets.calculator";
  icon: string;
  Component: ComponentType;
}

const WIDGETS: readonly RailWidget[] = [
  {
    id: "continue",
    titleKey: "railWidgets.continue",
    icon: "solar:play-bold",
    Component: ContinueWidget,
  },
  {
    id: "clock",
    titleKey: "railWidgets.clock",
    icon: "solar:clock-square-bold",
    Component: ClockWidget,
  },
  { id: "notes", titleKey: "railWidgets.notes", icon: "solar:notes-bold", Component: NotesWidget },
  {
    id: "calculator",
    titleKey: "railWidgets.calculator",
    icon: "solar:calculator-bold",
    Component: CalculatorWidget,
  },
];

function StepButton({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-5 w-5 items-center justify-center text-white/40 hover:text-white"
    >
      <Icon icon={icon} className="h-3.5 w-3.5" />
    </button>
  );
}

export function RailWidgetSlot({ width, height }: { width: number; height: number }) {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor.value);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      WIDGETS.findIndex((widget) => widget.id === readStored(ACTIVE_KEY)),
    ),
  );
  const widget = WIDGETS[index] ?? WIDGETS[0];
  if (widget === undefined) return null;
  const { id, titleKey, icon, Component } = widget;

  const step = (delta: number) => {
    const next = (index + delta + WIDGETS.length) % WIDGETS.length;
    setIndex(next);
    writeStored(ACTIVE_KEY, WIDGETS[next]?.id ?? null);
  };

  return (
    <div
      className="group/slot flex shrink-0 flex-col border-t border-white/10 pt-2"
      style={{ width, height }}
    >
      <div
        className="flex h-7 shrink-0 items-center gap-1"
        onWheel={(event) => {
          step(event.deltaY > 0 ? 1 : -1);
        }}
      >
        <button
          type="button"
          onClick={() => {
            step(1);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <Icon icon={icon} className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
          <span className="truncate font-smallcaps text-base text-white/70">{t(titleKey)}</span>
        </button>
        <div className="flex items-center opacity-0 transition-opacity group-hover/slot:opacity-100 focus-within:opacity-100">
          <span className="mr-1 font-minecraft text-[10px] text-white/30 tabular-nums">
            {index + 1}/{WIDGETS.length}
          </span>
          <StepButton
            icon="solar:alt-arrow-left-linear"
            label={t("railWidgets.previous")}
            onClick={() => {
              step(-1);
            }}
          />
          <StepButton
            icon="solar:alt-arrow-right-linear"
            label={t("railWidgets.next")}
            onClick={() => {
              step(1);
            }}
          />
        </div>
      </div>
      <div key={id} className="no-scrollbar animate-fade-in-200 min-h-0 flex-1 overflow-y-auto">
        <Component />
      </div>
    </div>
  );
}
