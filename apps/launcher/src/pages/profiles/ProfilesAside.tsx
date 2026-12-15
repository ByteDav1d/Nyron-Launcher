import {
  Check,
  FolderTree,
  LayoutGrid,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";
import { toast } from "@/components/ui/toast-store";
import { useProfileUi } from "@/features/profiles/profile-store";
import { useGroupMutations, useProfileGroups, useProfiles } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { Group } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

function GroupNameForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation(["profiles", "common"]);
  const [name, setName] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim() !== "") onSubmit(name.trim());
      }}
      className="flex items-center gap-1 px-1 py-0.5"
    >
      <input
        autoFocus
        value={name}
        maxLength={64}
        aria-label={t("profiles:groups.name")}
        placeholder={t("profiles:groups.name")}
        onChange={(e) => {
          setName(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
        }}
        className="h-8 min-w-0 flex-1 rounded-sm border border-primary bg-bg-0 px-2 text-body text-text-1 outline-none"
      />
      <IconButton
        type="submit"
        label={t("common:actions.save")}
        icon={<Check size={15} strokeWidth={2} />}
        className="size-8"
      />
      <IconButton
        label={t("common:actions.cancel")}
        icon={<X size={15} strokeWidth={1.75} />}
        className="size-8"
        onClick={onCancel}
      />
    </form>
  );
}

function GroupRow({
  label,
  count,
  active,
  icon,
  onSelect,
  menu,
}: {
  label: string;
  count: number;
  active: boolean;
  icon: React.ReactNode;
  onSelect: () => void;
  menu?: React.ReactNode;
}) {
  return (
    <li className="group/row relative">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className={cn(
          "flex h-9 w-full items-center gap-2.5 rounded-sm px-2.5 text-left transition-colors duration-(--nyr-dur-hover)",
          active ? "bg-bg-3 text-text-1" : "text-text-2 hover:bg-bg-3/60 hover:text-text-1",
        )}
      >
        <span className={active ? "text-primary" : "text-text-3"}>{icon}</span>
        <span className="min-w-0 flex-1 truncate font-display text-[14px] uppercase tracking-[0.06em]">
          {label}
        </span>
        <span className="font-mono text-small text-text-3 group-hover/row:opacity-0">{count}</span>
      </button>
      {menu !== undefined && (
        <span className="absolute top-0.5 right-0.5 opacity-0 group-hover/row:opacity-100 focus-within:opacity-100">
          {menu}
        </span>
      )}
    </li>
  );
}

/** Groups (reference: ALL + own groups with counts). */
export function ProfilesAside() {
  const { t } = useTranslation(["profiles", "common", "errors"]);
  const groups = useProfileGroups();
  const profiles = useProfiles();
  const { groupFilter, setGroupFilter } = useProfileUi();
  const mutations = useGroupMutations();
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);

  const count = (group: Group | null) =>
    (profiles.data ?? []).filter((p) => group === null || p.group_id === group.id).length;
  const fail = (title: string) => (error: unknown) => {
    toast.error(title, errorMessage(error));
  };

  return (
    <Panel
      title={t("profiles:groups.title")}
      icon={<FolderTree size={14} strokeWidth={1.75} />}
      bodyClassName="p-2"
      actions={
        <IconButton
          label={t("profiles:groups.add")}
          icon={<Plus size={16} strokeWidth={1.75} />}
          className="size-7"
          onClick={() => {
            setAdding(true);
          }}
        />
      }
    >
      <ul className="flex flex-col gap-0.5">
        <GroupRow
          label={t("profiles:groups.all")}
          count={count(null)}
          active={groupFilter === "all"}
          icon={<LayoutGrid size={15} strokeWidth={1.75} />}
          onSelect={() => {
            setGroupFilter("all");
          }}
        />
        {groups.data?.map((group) =>
          renaming === group.id ? (
            <li key={group.id}>
              <GroupNameForm
                initial={group.name}
                onCancel={() => {
                  setRenaming(null);
                }}
                onSubmit={(name) => {
                  mutations.rename.mutate(
                    { id: group.id, name },
                    {
                      onSuccess: () => {
                        setRenaming(null);
                      },
                      onError: fail(t("profiles:groups.renameFailed")),
                    },
                  );
                }}
              />
            </li>
          ) : (
            <GroupRow
              key={group.id}
              label={group.name}
              count={count(group)}
              active={groupFilter === group.id}
              icon={<FolderTree size={15} strokeWidth={1.75} />}
              onSelect={() => {
                setGroupFilter(group.id);
              }}
              menu={
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton
                      label={t("common:actions.more")}
                      icon={<MoreHorizontal size={15} strokeWidth={1.75} />}
                      className="size-8"
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      icon={<Pencil size={14} strokeWidth={1.75} />}
                      onSelect={() => {
                        setRenaming(group.id);
                      }}
                    >
                      {t("profiles:groups.rename")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      destructive
                      icon={<Trash2 size={14} strokeWidth={1.75} />}
                      onSelect={() => {
                        mutations.remove.mutate(group.id, {
                          onSuccess: () => {
                            if (groupFilter === group.id) setGroupFilter("all");
                          },
                          onError: (error) => {
                            toast.error(
                              t("profiles:groups.deleteFailed"),
                              t("profiles:groups.deleteSharedHint") + " " + errorMessage(error),
                            );
                          },
                        });
                      }}
                    >
                      {t("profiles:groups.delete")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              }
            />
          ),
        )}
        {adding && (
          <li>
            <GroupNameForm
              initial=""
              onCancel={() => {
                setAdding(false);
              }}
              onSubmit={(name) => {
                mutations.create.mutate(name, {
                  onSuccess: () => {
                    setAdding(false);
                  },
                  onError: fail(t("profiles:groups.createFailed")),
                });
              }}
            />
          </li>
        )}
      </ul>
    </Panel>
  );
}
