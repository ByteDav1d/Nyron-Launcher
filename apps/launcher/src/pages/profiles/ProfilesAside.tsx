import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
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
        className="h-8 min-w-0 flex-1 rounded border border-white/20 bg-black/50 px-2 font-minecraft text-sm text-white outline-none select-text"
      />
      <IconButton
        type="submit"
        label={t("common:actions.save")}
        icon={<Icon icon="solar:check-circle-bold" />}
        className="h-8 w-8 p-1.5"
      />
      <IconButton
        label={t("common:actions.cancel")}
        icon={<Icon icon="solar:close-circle-bold" />}
        className="h-8 w-8 p-1.5"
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
          "relative flex w-full items-center gap-2.5 rounded py-1.5 pr-2 pl-3 text-left font-minecraft text-sm tracking-wide uppercase transition-colors",
          active ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white",
        )}
      >
        <span className="flex h-4 w-4 shrink-0 items-center">{icon}</span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="text-xs text-white/40 tabular-nums group-hover/row:opacity-0">
          {count}
        </span>
      </button>
      {menu !== undefined && (
        <span className="absolute top-0.5 right-0.5 opacity-0 group-hover/row:opacity-100 focus-within:opacity-100">
          {menu}
        </span>
      )}
    </li>
  );
}

/** Groups: "all" plus the user's own groups, each with its count. */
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
    <div className="flex flex-col">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-smallcaps text-base text-white/70">{t("profiles:groups.title")}</h2>
        <button
          type="button"
          aria-label={t("profiles:groups.add")}
          title={t("profiles:groups.add")}
          className="flex h-6 w-6 items-center justify-center text-white/50 transition-colors hover:text-white"
          onClick={() => {
            setAdding(true);
          }}
        >
          <Icon icon="solar:add-circle-bold" className="h-4 w-4" />
        </button>
      </div>
      <ul className="flex flex-col">
        <GroupRow
          label={t("profiles:groups.all")}
          count={count(null)}
          active={groupFilter === "all"}
          icon={<Icon icon="solar:widget-bold" className="h-4 w-4" />}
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
              icon={<Icon icon="solar:folder-bold" className="h-4 w-4" />}
              onSelect={() => {
                setGroupFilter(group.id);
              }}
              menu={
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton
                      label={t("common:actions.more")}
                      icon={<Icon icon="solar:menu-dots-bold" />}
                      className="h-7 w-7 p-1"
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      icon={<Icon icon="solar:pen-bold" className="h-3.5 w-3.5" />}
                      onSelect={() => {
                        setRenaming(group.id);
                      }}
                    >
                      {t("profiles:groups.rename")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      destructive
                      icon={<Icon icon="solar:trash-bin-trash-bold" className="h-3.5 w-3.5" />}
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
    </div>
  );
}
