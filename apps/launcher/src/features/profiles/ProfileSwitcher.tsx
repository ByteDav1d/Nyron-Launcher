import { ChevronsUpDown, List, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { cn } from "@/lib/cn";

import { loaderLabel } from "./loaders";
import { ProfileIcon } from "./ProfileIcon";
import { useProfileUi } from "./profile-store";
import { useProfiles } from "./queries";
import { arrangeProfiles } from "./sorting";
import { useSelectedProfile } from "./useSelectedProfile";

/** Profile choice next to the play action (reference: profile picker above PLAY). */
export function ProfileSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation("profiles");
  const navigate = useNavigate();
  const profiles = useProfiles();
  const selected = useSelectedProfile();
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const setCreateOpen = useProfileUi((s) => s.setCreateOpen);
  const list = arrangeProfiles(profiles.data ?? [], {
    group: "all",
    query: "",
    sort: "last_played",
  });

  if (profiles.isPending) return null;

  if (selected === null) {
    return (
      <button
        type="button"
        onClick={() => {
          setCreateOpen(true);
        }}
        className={cn(
          "flex h-14 items-center gap-3 rounded-sm border border-dashed border-border-strong bg-bg-1/70 px-4 text-left backdrop-blur-sm transition-colors hover:border-primary",
          className,
        )}
      >
        <Plus size={18} strokeWidth={1.75} className="text-primary" />
        <span>
          <span className="block font-display text-[15px] text-text-1">{t("switcher.create")}</span>
          <span className="block text-small text-text-3">{t("switcher.createHint")}</span>
        </span>
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("switcher.label")}
          className={cn(
            "flex h-14 w-60 items-center gap-3 rounded-sm border border-border-strong bg-bg-1/80 px-2.5 text-left backdrop-blur-sm transition-colors hover:border-primary data-[state=open]:border-primary",
            className,
          )}
        >
          <ProfileIcon
            id={selected.id}
            loader={selected.loader.kind}
            iconPath={selected.icon_path}
            size={38}
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[15px] text-text-1">
              {selected.name}
            </span>
            <span className="block truncate text-small text-text-3">
              {selected.minecraft_version} · {loaderLabel(selected)}
            </span>
          </span>
          <ChevronsUpDown size={16} strokeWidth={1.75} className="shrink-0 text-text-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="max-h-96 w-72 overflow-y-auto">
        <DropdownMenuLabel>{t("switcher.label")}</DropdownMenuLabel>
        {list.map((profile) => (
          <DropdownMenuItem
            key={profile.id}
            className={cn("h-auto py-1.5", profile.id === selected.id && "bg-primary-soft")}
            onSelect={() => {
              selectProfile(profile.id);
            }}
          >
            <ProfileIcon
              id={profile.id}
              loader={profile.loader.kind}
              iconPath={profile.icon_path}
              size={28}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{profile.name}</span>
              <span className="block truncate text-[11px] text-text-3">
                {profile.minecraft_version} · {loaderLabel(profile)}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          icon={<Plus size={15} strokeWidth={1.75} />}
          onSelect={() => {
            setCreateOpen(true);
          }}
        >
          {t("switcher.create")}
        </DropdownMenuItem>
        <DropdownMenuItem
          icon={<List size={15} strokeWidth={1.75} />}
          onSelect={() => void navigate(ROUTES.profiles)}
        >
          {t("switcher.all")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
