import { Icon } from "@/components/ui/Icon";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Checkbox } from "@/components/ui/Checkbox";
import { Slider } from "@/components/ui/Slider";
import { TextField } from "@/components/ui/TextField";
import { recommendedMemoryGib, useSystemInfo } from "@/features/system/queries";
import { formatNumber } from "@/lib/format";

import { useProfileGroups } from "../queries";
import type { ProfileDraft } from "./draft";

const MIB = 1024 ** 2;
const MIN_MB = 1024;
const MAX_MB = 65_536;

/** Memory slider bounds and recommendation in MiB for this PC. */
export function memoryBounds(totalBytes: number | undefined) {
  const total = totalBytes === undefined ? 8192 : Math.floor(totalBytes / MIB);
  const max = Math.max(MIN_MB, Math.min(MAX_MB, Math.floor(total / 256) * 256));
  const recommended = Math.min(max, recommendedMemoryGib(totalBytes ?? 8 * 1024 * MIB) * 1024);
  return { min: MIN_MB, max, recommended };
}

/** Last page: name, group, shared folder and memory. */
export function DetailsStep({
  draft,
  onChange,
}: {
  draft: ProfileDraft;
  onChange: (patch: Partial<ProfileDraft>) => void;
}) {
  const { t, i18n } = useTranslation("profiles");
  const groups = useProfileGroups();
  const system = useSystemInfo();
  const listId = useId();
  const bounds = memoryBounds(system.data?.memory_total);
  const memory = draft.memoryMb ?? bounds.recommended;
  const mb = (value: number) => `${formatNumber(value, i18n.language)} MB`;
  const hasGroup = draft.groupName.trim() !== "";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={t("create.name")}
          value={draft.name}
          maxLength={64}
          autoFocus
          onChange={(e) => {
            onChange({ name: e.target.value, nameTouched: true });
          }}
          error={draft.name.trim() === "" ? t("create.nameRequired") : undefined}
        />
        <TextField
          label={t("create.group")}
          placeholder={t("create.groupPlaceholder")}
          value={draft.groupName}
          maxLength={64}
          list={listId}
          onChange={(e) => {
            onChange({ groupName: e.target.value });
          }}
        />
        <datalist id={listId}>
          {groups.data?.map((g) => (
            <option key={g.id} value={g.name} />
          ))}
        </datalist>
      </div>

      <Checkbox
        checked={draft.sharedFolder && hasGroup}
        disabled={!hasGroup}
        onCheckedChange={(sharedFolder) => {
          onChange({ sharedFolder });
        }}
        label={t("create.sharedFolder")}
        description={
          <>
            {t("create.sharedFolderText")}
            <span className="block text-white/45">
              {hasGroup ? t("create.changeableLater") : t("create.sharedNeedsGroup")}
            </span>
          </>
        }
      />

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h3 className="text-label text-white/70">{t("create.memory")}</h3>
          <span className="font-minecraft text-xs text-white/45">
            {t("create.memoryRecommended", { value: mb(bounds.recommended) })}
          </span>
        </div>
        <p className="font-display text-[18px] text-white">
          {mb(memory)}{" "}
          <span className="font-minecraft text-sm text-white/45">
            ({formatNumber(Math.round((memory / 1024) * 10) / 10, i18n.language)} GB)
          </span>
        </p>
        <Slider
          label={t("create.memory")}
          min={bounds.min}
          max={bounds.max}
          step={256}
          value={memory}
          marker={bounds.recommended}
          onChange={(value) => {
            onChange({ memoryMb: value === bounds.recommended ? null : value });
          }}
        />
        <div className="flex justify-between font-minecraft text-xs text-white/45">
          <span>{mb(bounds.min)}</span>
          <span className="flex items-center gap-1">
            <Icon
              icon="solar:star-bold"
              width={12}
              height={12}
              className="fill-warning text-warning"
            />
            {mb(bounds.recommended)}
          </span>
          <span>{mb(bounds.max)}</span>
        </div>
      </section>
    </div>
  );
}
