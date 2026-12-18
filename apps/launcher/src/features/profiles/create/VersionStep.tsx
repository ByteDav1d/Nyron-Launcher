import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { Select } from "@/components/ui/Select";
import type { LoaderKind } from "@/lib/ipc/bindings";

import { LOADER_KINDS } from "../loaders";
import { LoaderTile } from "../LoaderTile";
import { MinecraftVersionPicker } from "../MinecraftVersionPicker";
import { useLoaderVersions } from "../queries";
import type { ProfileDraft } from "./draft";

/** Loaders marked with a star as the common choices. */
const POPULAR: ReadonlySet<LoaderKind> = new Set(["fabric", "forge", "neoforge"]);

function useAvailability(minecraftVersion: string | null) {
  const fabric = useLoaderVersions("fabric", minecraftVersion);
  const quilt = useLoaderVersions("quilt", minecraftVersion);
  const neoforge = useLoaderVersions("neoforge", minecraftVersion);
  const forge = useLoaderVersions("forge", minecraftVersion);
  return { vanilla: null, fabric, quilt, neoforge, forge } as const;
}

/** Second page: Minecraft version, loader and loader version. */
export function VersionStep({
  draft,
  onChange,
}: {
  draft: ProfileDraft;
  onChange: (patch: Partial<ProfileDraft>) => void;
}) {
  const { t } = useTranslation("profiles");
  const availability = useAvailability(draft.minecraftVersion);
  const current = draft.loader === "vanilla" ? null : availability[draft.loader];
  const versions = current?.data ?? [];

  // Pick the recommended loader version; fall back to vanilla when unsupported.
  useEffect(() => {
    if (current === null || current.data === undefined) return;
    if (current.data.length === 0) {
      onChange({ loader: "vanilla", loaderVersion: null });
      return;
    }
    if (!current.data.some((v) => v.id === draft.loaderVersion)) {
      const pick = current.data.find((v) => v.recommended) ?? current.data[0];
      onChange({ loaderVersion: pick?.id ?? null });
    }
  }, [current, draft.loaderVersion, onChange]);

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <h3 className="text-label text-white/70">{t("create.minecraftVersion")}</h3>
        <MinecraftVersionPicker
          value={draft.minecraftVersion}
          onChange={(id) => {
            onChange({ minecraftVersion: id, loaderVersion: null });
          }}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-label text-white/70">{t("create.loader")}</h3>
        <div className="grid grid-cols-2 gap-3">
          {LOADER_KINDS.map((kind) => {
            const query = kind === "vanilla" ? null : availability[kind];
            const unsupported = query?.data?.length === 0;
            const failed = query?.isError === true;
            return (
              <LoaderTile
                key={kind}
                kind={kind}
                popular={POPULAR.has(kind)}
                selected={draft.loader === kind}
                disabled={draft.minecraftVersion === null || unsupported || failed}
                note={
                  unsupported
                    ? t("create.loaderUnsupported", { version: draft.minecraftVersion })
                    : failed
                      ? t("create.loaderUnavailable")
                      : undefined
                }
                onSelect={() => {
                  onChange({ loader: kind, loaderVersion: null });
                }}
              />
            );
          })}
        </div>
      </section>

      {draft.loader !== "vanilla" && (
        <section className="flex flex-col gap-2">
          <h3 className="text-label text-white/70">{t("create.loaderVersion")}</h3>
          <Select
            label={t("create.loaderVersion")}
            value={draft.loaderVersion}
            placeholder={t("create.loadingVersions")}
            disabled={versions.length === 0}
            onChange={(id) => {
              onChange({ loaderVersion: id });
            }}
            options={versions.map((v) => ({
              value: v.id,
              label: `${v.display} (${v.stable ? t("create.stable") : t("create.beta")})`,
              hint: v.recommended ? t("create.recommended") : undefined,
            }))}
          />
        </section>
      )}
    </div>
  );
}
