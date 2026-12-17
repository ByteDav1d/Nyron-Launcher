import { open } from "@tauri-apps/plugin-dialog";
import { Icon } from "@/components/ui/Icon";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { TextField } from "@/components/ui/TextField";
import { toast } from "@/components/ui/toast-store";
import { memoryBounds } from "@/features/profiles/create/DetailsStep";
import { BLOCK_NAMES, blockFor, blockUrl } from "@/features/profiles/blocks";
import { loaderLabel } from "@/features/profiles/loaders";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { useProfileUi } from "@/features/profiles/profile-store";
import { useDeleteProfile, useProfileGroups, useUpdateProfile } from "@/features/profiles/queries";
import { useSystemInfo } from "@/features/system/queries";
import { errorMessage } from "@/lib/errors";
import type { JavaSetting, ProfileEntry, ProfilePatch, Resolution } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

import { ChangeVersionDialog } from "./ChangeVersionDialog";

const NO_GROUP = "none";

interface Form {
  name: string;
  groupId: string | null;
  shared: boolean;
  memoryMb: number | null;
  java: JavaSetting;
  jvmArgs: string;
  resolution: Resolution | null;
}

function formOf(p: ProfileEntry): Form {
  return {
    name: p.name,
    groupId: p.group_id,
    shared: p.shared_game_dir,
    memoryMb: p.memory_mb,
    java: p.java,
    jvmArgs: p.jvm_args,
    resolution: p.resolution,
  };
}

/** Only the fields that differ from the stored profile. */
function diff(p: ProfileEntry, f: Form): ProfilePatch {
  const patch: ProfilePatch = {};
  if (f.name.trim() !== p.name) patch.name = f.name.trim();
  if (f.groupId !== p.group_id) patch.group_id = f.groupId;
  if (f.shared !== p.shared_game_dir) patch.shared_game_dir = f.shared;
  if (f.memoryMb !== p.memory_mb) patch.memory_mb = f.memoryMb;
  if (JSON.stringify(f.java) !== JSON.stringify(p.java)) patch.java = f.java;
  if (f.jvmArgs !== p.jvm_args) patch.jvm_args = f.jvmArgs;
  if (JSON.stringify(f.resolution) !== JSON.stringify(p.resolution)) {
    patch.resolution = f.resolution;
  }
  return patch;
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-sm border border-white/10 bg-black/20 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-label text-white/70">
        <span className="text-primary">{icon}</span>
        {title}
      </h3>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** Settings tab of a profile (PROJECT_BRIEF 9.6). Changes are saved together. */
export function ProfileSettings({ profile }: { profile: ProfileEntry }) {
  const { t, i18n } = useTranslation(["profiles", "common", "errors"]);
  const navigate = useNavigate();
  const groups = useProfileGroups();
  const system = useSystemInfo();
  const update = useUpdateProfile(profile.id);
  const remove = useDeleteProfile();
  const selected = useProfileUi((s) => s.selectedProfileId);
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const [form, setForm] = useState<Form>(() => formOf(profile));
  const [base, setBase] = useState(profile);
  const [versionOpen, setVersionOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [iconBusy, setIconBusy] = useState(false);

  // Follow external changes (other window, wizard) while nothing is edited here.
  if (base !== profile) {
    setBase(profile);
    if (Object.keys(diff(base, form)).length === 0) setForm(formOf(profile));
  }

  const set = (patch: Partial<Form>) => {
    setForm((f) => ({ ...f, ...patch }));
  };
  const patch = diff(profile, form);
  const dirty = Object.keys(patch).length > 0;
  const bounds = memoryBounds(system.data?.memory_total);
  const memory = form.memoryMb ?? bounds.recommended;
  const mb = (v: number) => `${formatNumber(v, i18n.language)} MB`;
  const fail = (title: string) => (error: unknown) => {
    toast.error(title, errorMessage(error));
  };

  const pickIcon = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      title: t("profiles:settings.iconPick"),
      filters: [{ name: "PNG", extensions: ["png"] }],
    });
    if (path === null) return;
    setIconBusy(true);
    commands
      .profileSetIcon(profile.id, path)
      .catch(fail(t("profiles:settings.iconFailed")))
      .finally(() => {
        setIconBusy(false);
      });
  };

  const current = profile.custom_icon ? null : blockFor(profile.id, profile.icon_block);
  const pickBlock = (name: string) => {
    const reset = profile.custom_icon
      ? commands.profileSetIcon(profile.id, null)
      : Promise.resolve();
    reset
      .then(() => update.mutateAsync({ icon_block: name }))
      .catch(fail(t("profiles:settings.iconFailed")));
  };

  const pickJava = async () => {
    const path = await open({
      multiple: false,
      directory: false,
      title: t("profiles:settings.javaPick"),
      filters: [{ name: "Java", extensions: ["exe"] }],
    });
    if (path !== null) set({ java: { mode: "custom", path } });
  };

  return (
    <div className="flex flex-col gap-3 pb-16">
      <Section
        title={t("profiles:settings.general")}
        icon={<Icon icon="solar:pen-bold" width={14} height={14} />}
      >
        <div className="flex items-end gap-4">
          <ProfileIcon
            id={profile.id}
            block={profile.icon_block}
            iconPath={profile.icon_path}
            size={64}
          />
          <div className="flex gap-2">
            <Button
              size="xs"
              icon={<Icon icon="solar:gallery-bold" width={14} height={14} />}
              loading={iconBusy}
              onClick={() => void pickIcon()}
            >
              {t("profiles:settings.iconChange")}
            </Button>
            {profile.custom_icon && (
              <Button
                size="xs"
                variant="ghost"
                icon={<Icon icon="solar:gallery-remove-bold" width={14} height={14} />}
                onClick={() => {
                  commands
                    .profileSetIcon(profile.id, null)
                    .catch(fail(t("profiles:settings.iconFailed")));
                }}
              >
                {t("profiles:settings.iconReset")}
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="font-minecraft text-sm text-white/70">
            {t("profiles:settings.block")}
          </span>
          <div
            role="radiogroup"
            aria-label={t("profiles:settings.block")}
            className="flex flex-wrap gap-1.5"
          >
            {BLOCK_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={current === name}
                title={t(`profiles:blocks.${name}`, { defaultValue: name })}
                aria-label={t(`profiles:blocks.${name}`, { defaultValue: name })}
                onClick={() => {
                  pickBlock(name);
                }}
                className={cn(
                  "size-9 overflow-hidden rounded-sm border-2 border-white/10 transition-[transform,border-color,box-shadow] duration-150",
                  "hover:-translate-y-0.5 hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  current === name && "border-primary shadow-[0_0_12px_var(--nyr-primary-glow)]",
                )}
              >
                <img
                  src={blockUrl(name)}
                  alt=""
                  className="size-full [image-rendering:pixelated]"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label={t("profiles:create.name")}
            value={form.name}
            maxLength={64}
            onChange={(e) => {
              set({ name: e.target.value });
            }}
            error={form.name.trim() === "" ? t("profiles:create.nameRequired") : undefined}
          />
          <div className="flex flex-col gap-1.5">
            <span className="font-minecraft text-sm text-white/70">
              {t("profiles:create.group")}
            </span>
            <Select
              label={t("profiles:create.group")}
              value={form.groupId ?? NO_GROUP}
              onChange={(value) => {
                const groupId = value === NO_GROUP ? null : value;
                set({ groupId, shared: groupId === null ? false : form.shared });
              }}
              options={[
                { value: NO_GROUP, label: t("profiles:settings.noGroup") },
                ...(groups.data ?? []).map((g) => ({ value: g.id, label: g.name })),
              ]}
            />
          </div>
        </div>
        <Checkbox
          checked={form.shared}
          disabled={form.groupId === null}
          onCheckedChange={(shared) => {
            set({ shared });
          }}
          label={t("profiles:create.sharedFolder")}
          description={
            form.groupId === null
              ? t("profiles:create.sharedNeedsGroup")
              : t("profiles:settings.sharedText")
          }
        />
      </Section>

      <Section
        title={t("profiles:settings.game")}
        icon={<Icon icon="solar:monitor-bold" width={14} height={14} />}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-[15px] text-white">
              Minecraft {profile.minecraft_version}
            </p>
            <p className="font-minecraft text-xs text-white/70">{loaderLabel(profile)}</p>
          </div>
          <Button
            onClick={() => {
              setVersionOpen(true);
            }}
          >
            {t("profiles:settings.changeVersion")}
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-minecraft text-sm text-white/70">
            {t("profiles:settings.resolution")}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              label={t("profiles:settings.resolution")}
              value={form.resolution === null ? "default" : "custom"}
              onChange={(value) => {
                set({
                  resolution:
                    value === "default" ? null : { width: 1280, height: 720, fullscreen: false },
                });
              }}
              options={[
                { value: "default", label: t("profiles:settings.resolutionDefault") },
                { value: "custom", label: t("profiles:settings.resolutionCustom") },
              ]}
            />
            {form.resolution !== null && (
              <>
                <input
                  type="number"
                  min={320}
                  max={16384}
                  aria-label={t("profiles:settings.width")}
                  value={form.resolution.width}
                  onChange={(e) => {
                    if (form.resolution !== null) {
                      set({ resolution: { ...form.resolution, width: Number(e.target.value) } });
                    }
                  }}
                  className="h-9 w-24 rounded-sm border border-white/20 bg-black/40 px-2 font-minecraft text-sm text-white outline-none focus:border-primary"
                />
                <span className="text-white/45">×</span>
                <input
                  type="number"
                  min={240}
                  max={16384}
                  aria-label={t("profiles:settings.height")}
                  value={form.resolution.height}
                  onChange={(e) => {
                    if (form.resolution !== null) {
                      set({ resolution: { ...form.resolution, height: Number(e.target.value) } });
                    }
                  }}
                  className="h-9 w-24 rounded-sm border border-white/20 bg-black/40 px-2 font-minecraft text-sm text-white outline-none focus:border-primary"
                />
                <Checkbox
                  checked={form.resolution.fullscreen}
                  onCheckedChange={(fullscreen) => {
                    if (form.resolution !== null) {
                      set({ resolution: { ...form.resolution, fullscreen } });
                    }
                  }}
                  label={t("profiles:settings.fullscreen")}
                />
              </>
            )}
          </div>
        </div>
      </Section>

      <Section
        title={t("profiles:settings.java")}
        icon={<Icon icon="solar:cup-hot-bold" width={14} height={14} />}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label={t("profiles:settings.java")}
            value={form.java.mode}
            onChange={(mode) => {
              if (mode === "auto") set({ java: { mode: "auto" } });
              else void pickJava();
            }}
            options={[
              { value: "auto", label: t("profiles:settings.javaAuto") },
              { value: "custom", label: t("profiles:settings.javaCustom") },
            ]}
          />
          <span
            className={cn(
              "min-w-0 flex-1 truncate font-minecraft text-xs text-white/70",
              form.java.mode === "custom" && "font-minecraft",
            )}
          >
            {form.java.mode === "custom" ? form.java.path : t("profiles:settings.javaAutoText")}
          </span>
        </div>
        <TextField
          label={t("profiles:settings.jvmArgs")}
          hint={t("profiles:settings.jvmArgsHint")}
          value={form.jvmArgs}
          maxLength={4096}
          spellCheck={false}
          className="font-minecraft"
          onChange={(e) => {
            set({ jvmArgs: e.target.value });
          }}
        />
      </Section>

      <Section
        title={t("profiles:create.memory")}
        icon={<Icon icon="solar:cpu-bold" width={14} height={14} />}
      >
        <div className="flex items-baseline justify-between">
          <p className="font-display text-[18px] text-white">{mb(memory)}</p>
          <span className="font-minecraft text-xs text-white/45">
            {t("profiles:create.memoryRecommended", { value: mb(bounds.recommended) })}
          </span>
        </div>
        <Slider
          label={t("profiles:create.memory")}
          min={bounds.min}
          max={bounds.max}
          step={256}
          value={memory}
          marker={bounds.recommended}
          onChange={(value) => {
            set({ memoryMb: value === bounds.recommended ? null : value });
          }}
        />
      </Section>

      <Section
        title={t("profiles:settings.danger")}
        icon={<Icon icon="solar:trash-bin-trash-bold" width={14} height={14} />}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-minecraft text-xs text-white/70">
            {t("profiles:settings.deleteText")}
          </p>
          <Button
            tone="danger"
            icon={<Icon icon="solar:trash-bin-trash-bold" width={15} height={15} />}
            onClick={() => {
              setDeleteOpen(true);
            }}
          >
            {t("profiles:actions.delete")}
          </Button>
        </div>
      </Section>

      {dirty && (
        <div className="animate-fade-in sticky bottom-0 flex items-center justify-between gap-3 rounded-sm border border-primary/60 bg-black/30 p-3 shadow-(--nyr-shadow-panel)">
          <span className="font-minecraft text-sm text-white">
            {t("profiles:settings.unsaved")}
          </span>
          <div className="flex gap-2">
            <Button
              icon={<Icon icon="solar:undo-left-round-bold" width={15} height={15} />}
              onClick={() => {
                setForm(formOf(profile));
              }}
            >
              {t("profiles:settings.discard")}
            </Button>
            <Button
              icon={<Icon icon="solar:diskette-bold" width={15} height={15} />}
              loading={update.isPending}
              disabled={form.name.trim() === ""}
              onClick={() => {
                update.mutate(patch, {
                  onSuccess: (entry) => {
                    setForm(formOf(entry));
                    toast.success(t("profiles:settings.saved"));
                  },
                  onError: fail(t("profiles:settings.saveFailed")),
                });
              }}
            >
              {t("profiles:settings.save")}
            </Button>
          </div>
        </div>
      )}

      <ChangeVersionDialog profile={profile} open={versionOpen} onOpenChange={setVersionOpen} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        destructive
        busy={remove.isPending}
        title={t("profiles:actions.deleteTitle", { name: profile.name })}
        description={
          profile.shared_game_dir
            ? t("profiles:actions.deleteSharedText")
            : t("profiles:actions.deleteText")
        }
        confirmLabel={t("profiles:actions.delete")}
        onConfirm={() => {
          remove.mutate(profile.id, {
            onSuccess: () => {
              if (selected === profile.id) selectProfile(null);
              toast.success(t("profiles:actions.deleted"), profile.name);
              void navigate(ROUTES.profiles, { replace: true });
            },
            onError: fail(t("profiles:actions.deleteFailed")),
          });
        }}
      />
    </div>
  );
}
