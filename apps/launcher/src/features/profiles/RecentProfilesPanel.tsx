import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { formatRelativeTime } from "@/lib/format";

import { ProfileIcon } from "./ProfileIcon";
import { useProfiles } from "./queries";
import { recentlyPlayed } from "./sorting";

/** The last three played profiles (real play times; empty until something was played). */
export function RecentProfilesPanel() {
  const { t, i18n } = useTranslation("play");
  const navigate = useNavigate();
  const profiles = useProfiles();
  const recent = recentlyPlayed(profiles.data ?? []);
  return (
    <Panel
      title={t("recent.title")}
      icon={<Icon icon="solar:history-bold" width={14} height={14} />}
    >
      {recent.length === 0 ? (
        <EmptyState compact title={t("recent.empty")} />
      ) : (
        <ul className="flex flex-col gap-1">
          {recent.map((profile) => (
            <li key={profile.id}>
              <button
                type="button"
                onClick={() => void navigate(ROUTES.profileDetail(profile.id))}
                className="flex w-full items-center gap-2.5 rounded-sm p-1.5 text-left hover:bg-white/5"
              >
                <ProfileIcon
                  id={profile.id}
                  loader={profile.loader.kind}
                  iconPath={profile.icon_path}
                  size={32}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-minecraft text-sm text-white">
                    {profile.name}
                  </span>
                  <span className="block text-[11px] text-white/45">
                    {profile.last_played_at !== null &&
                      formatRelativeTime(new Date(profile.last_played_at), i18n.language)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
