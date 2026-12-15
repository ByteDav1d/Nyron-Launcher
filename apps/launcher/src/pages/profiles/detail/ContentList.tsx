import { open } from "@tauri-apps/plugin-dialog";
import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { toast } from "@/components/ui/toast-store";
import {
  useContentMutations,
  useProfileContent,
  useProfileWorlds,
} from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { ContentFile, ContentKind, ProfileFolder } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";

const FOLDER: Record<ContentKind, ProfileFolder> = {
  mod: "mods",
  resource_pack: "resource_packs",
  shader_pack: "shader_packs",
  data_pack: "saves",
};

const EXTENSIONS: Record<ContentKind, string[]> = {
  mod: ["jar"],
  resource_pack: ["zip"],
  shader_pack: ["zip"],
  data_pack: ["zip"],
};

function ContentRow({
  file,
  onToggle,
  onRemove,
  busy,
}: {
  file: ContentFile;
  onToggle: (enabled: boolean) => void;
  onRemove: () => void;
  busy: boolean;
}) {
  const { t, i18n } = useTranslation("profiles");
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-sm border border-border bg-bg-1/70 px-3 py-2.5",
        !file.enabled && "opacity-60",
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-sm border border-border bg-bg-0 text-text-3">
        {file.is_dir ? (
          <Icon icon="solar:folder-bold" width={18} height={18} />
        ) : (
          <Icon icon="solar:archive-bold" width={18} height={18} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span className="truncate font-display text-[15px] text-text-1">{file.name}</span>
          {file.version !== null && (
            <span className="shrink-0 font-mono text-small text-text-3">{file.version}</span>
          )}
        </p>
        <p className="truncate text-small text-text-2">{file.description ?? file.file_name}</p>
        <p className="truncate text-[11px] text-text-3">
          {file.world !== null && <>{t("content.inWorld", { world: file.world })} · </>}
          {file.is_dir ? t("content.folder") : formatBytes(file.size, i18n.language)}
        </p>
      </div>
      <Switch
        checked={file.enabled}
        disabled={busy}
        label={file.enabled ? t("content.disable") : t("content.enable")}
        onCheckedChange={onToggle}
      />
      <IconButton
        label={t("content.remove")}
        icon={<Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />}
        disabled={busy}
        onClick={onRemove}
      />
    </li>
  );
}

/** Installed mods / packs of one kind with enable, remove and "add files". */
export function ContentList({ profileId, kind }: { profileId: string; kind: ContentKind }) {
  const { t } = useTranslation(["profiles", "errors"]);
  const content = useProfileContent(profileId, kind);
  const mutations = useContentMutations(profileId);
  const [filter, setFilter] = useState("");
  const worlds = useProfileWorlds(profileId);
  const worldNames = kind === "data_pack" ? (worlds.data ?? []).map((w) => w.folder) : [];

  const fail = (title: string) => (error: unknown) => {
    toast.error(title, errorMessage(error));
  };

  const addFiles = async (world: string | null) => {
    const picked = await open({
      multiple: true,
      directory: false,
      title: t(`profiles:content.addTitle.${kind}`),
      filters: [{ name: t(`profiles:content.kinds.${kind}`), extensions: EXTENSIONS[kind] }],
    });
    if (picked === null || picked.length === 0) return;
    mutations.add.mutate(
      { kind, world, paths: picked },
      {
        onSuccess: (added) => {
          toast.success(t("profiles:content.added", { count: added.length }));
        },
        onError: fail(t("profiles:content.addFailed")),
      },
    );
  };

  const q = filter.trim().toLowerCase();
  const list = (content.data ?? []).filter(
    (f) => q === "" || f.name.toLowerCase().includes(q) || f.file_name.toLowerCase().includes(q),
  );
  const enabledCount = (content.data ?? []).filter((f) => f.enabled).length;
  // Data packs belong to a world; without one there is nowhere to put them.
  const canAdd = kind !== "data_pack" || worldNames.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2">
        <input
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
          }}
          placeholder={t(`profiles:content.search.${kind}`)}
          aria-label={t(`profiles:content.search.${kind}`)}
          className="h-9 w-72 rounded-sm border border-border-strong bg-bg-0 px-3 text-body text-text-1 outline-none placeholder:text-text-3 focus:border-primary"
        />
        {content.data !== undefined && content.data.length > 0 && (
          <span className="text-small text-text-3">
            {t("profiles:content.count", { enabled: enabledCount, total: content.data.length })}
          </span>
        )}
        <div className="flex-1" />
        <Button
          icon={<Icon icon="solar:folder-open-bold" width={15} height={15} />}
          onClick={() => {
            commands
              .profileOpenFolder(profileId, FOLDER[kind])
              .catch(fail(t("profiles:actions.openFolderFailed")));
          }}
        >
          {t("profiles:content.openFolder")}
        </Button>
        {kind !== "data_pack" ? (
          <Button
            icon={<Icon icon="solar:add-circle-bold" width={15} height={15} />}
            loading={mutations.add.isPending}
            onClick={() => void addFiles(null)}
          >
            {t(`profiles:content.add.${kind}`)}
          </Button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                icon={<Icon icon="solar:add-circle-bold" width={15} height={15} />}
                loading={mutations.add.isPending}
                disabled={!canAdd}
              >
                {t("profiles:content.add.data_pack")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("profiles:content.chooseWorld")}</DropdownMenuLabel>
              {worldNames.map((world) => (
                <DropdownMenuItem
                  key={world}
                  onSelect={() => {
                    void addFiles(world);
                  }}
                >
                  {world}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {content.isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : content.error ? (
        <QueryErrorState error={content.error} onRetry={() => void content.refetch()} />
      ) : content.data.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={<Icon icon="solar:box-bold" width={22} height={22} />}
          title={t(`profiles:content.empty.${kind}`)}
          description={
            canAdd ? t(`profiles:content.emptyText.${kind}`) : t("profiles:content.dataPackNoWorld")
          }
        />
      ) : list.length === 0 ? (
        <EmptyState
          compact
          icon={<Icon icon="solar:magnifer-bold" width={18} height={18} />}
          title={t("profiles:list.noMatchTitle")}
        />
      ) : (
        <ul className="flex flex-col gap-1.5">
          {list.map((file) => (
            <ContentRow
              key={`${file.world ?? ""}/${file.file_name}`}
              file={file}
              busy={mutations.toggle.isPending || mutations.remove.isPending}
              onToggle={(enabled) => {
                mutations.toggle.mutate(
                  { kind, world: file.world, fileName: file.file_name, enabled },
                  { onError: fail(t("profiles:content.toggleFailed")) },
                );
              }}
              onRemove={() => {
                mutations.remove.mutate(
                  { kind, world: file.world, fileName: file.file_name },
                  {
                    onSuccess: () => {
                      toast.success(t("profiles:content.removed"), file.name);
                    },
                    onError: fail(t("profiles:content.removeFailed")),
                  },
                );
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
