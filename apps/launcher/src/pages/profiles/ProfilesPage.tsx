import { RailPanel } from "@/components/layout/Rail";
import { ProfilesAside } from "@/pages/profiles/ProfilesAside";
import {
  ArrowDownUp,
  Check,
  Import,
  Plus,
  Rocket,
  SearchX,
  Settings2,
  SquareStack,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { Gated } from "@/components/ui/Gated";
import { Panel } from "@/components/ui/Panel";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions } from "@/features/game/queries";
import { type ProfileSort, useProfileUi } from "@/features/profiles/profile-store";
import { useProfiles } from "@/features/profiles/queries";
import { arrangeProfiles } from "@/features/profiles/sorting";

import { ProfileRow } from "./ProfileRow";

const SORTS = [
  { value: "last_played", key: "sort.lastPlayed" },
  { value: "name", key: "sort.name" },
  { value: "created", key: "sort.created" },
  { value: "version", key: "sort.version" },
] as const satisfies readonly { value: ProfileSort; key: string }[];

function Step({
  n,
  icon,
  title,
  text,
}: {
  n: number;
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <li className="flex flex-1 gap-3 rounded-sm border border-border bg-bg-0/40 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-sm border border-primary/50 bg-primary-soft text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-display text-[15px] text-text-1">
          <span className="mr-1.5 font-mono text-small text-primary">{n}.</span>
          {title}
        </p>
        <p className="mt-0.5 text-small text-text-2">{text}</p>
      </div>
    </li>
  );
}

function FirstProfileGuide({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation("profiles");
  return (
    <Panel
      title={t("empty.title")}
      icon={<Rocket size={14} strokeWidth={1.75} />}
      className="shrink-0"
      actions={
        <Button variant="primary" size="sm" onClick={onCreate}>
          {t("empty.action")}
        </Button>
      }
    >
      <p className="mb-3 text-body text-text-2">{t("empty.description")}</p>
      <ol className="flex gap-3">
        <Step
          n={1}
          icon={<SquareStack size={18} strokeWidth={1.75} />}
          title={t("guide.step1.title")}
          text={t("guide.step1.text")}
        />
        <Step
          n={2}
          icon={<Settings2 size={18} strokeWidth={1.75} />}
          title={t("guide.step2.title")}
          text={t("guide.step2.text")}
        />
        <Step
          n={3}
          icon={<Rocket size={18} strokeWidth={1.75} />}
          title={t("guide.step3.title")}
          text={t("guide.step3.text")}
        />
      </ol>
    </Panel>
  );
}

/** Profile list with search, sort and the group filter from the right panel. */
function ProfilesPageContent() {
  const { t } = useTranslation("profiles");
  const profiles = useProfiles();
  const versions = useMinecraftVersions();
  const { query, setQuery, sort, setSort, groupFilter, setCreateOpen } = useProfileUi();
  const openCreate = () => {
    setCreateOpen(true);
  };

  const list = arrangeProfiles(profiles.data ?? [], {
    group: groupFilter,
    query,
    sort,
    versions: versions.data?.versions,
  });

  return (
    <Page>
      <PageToolbar>
        <SearchInput
          placeholder={t("searchPlaceholder")}
          className="w-80"
          claimShortcut
          defaultValue={query}
          onSearch={setQuery}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button icon={<ArrowDownUp size={15} strokeWidth={1.75} />}>
              {t(SORTS.find((s) => s.value === sort)?.key ?? "sort.label")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {SORTS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                icon={
                  <Check
                    size={14}
                    strokeWidth={2}
                    className={option.value === sort ? "text-primary" : "invisible"}
                  />
                }
                onSelect={() => {
                  setSort(option.value);
                }}
              >
                {t(option.key)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex-1" />
        <Gated feature="profile_import">
          <Button variant="secondary" icon={<Import size={16} strokeWidth={1.75} />}>
            {t("import")}
          </Button>
        </Gated>
        <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />} onClick={openCreate}>
          {t("createShort")}
        </Button>
      </PageToolbar>

      {profiles.isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : profiles.error ? (
        <QueryErrorState error={profiles.error} onRetry={() => void profiles.refetch()} />
      ) : profiles.data.length === 0 ? (
        <FirstProfileGuide onCreate={openCreate} />
      ) : list.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={<SearchX size={22} strokeWidth={1.75} />}
          title={t("list.noMatchTitle")}
          description={t("list.noMatchText")}
        />
      ) : (
        <ul className="flex flex-col gap-2 overflow-y-auto pr-1">
          {list.map((profile) => (
            <ProfileRow key={profile.id} profile={profile} />
          ))}
        </ul>
      )}
    </Page>
  );
}

/** Route component: page plus its contextual rail content. */
export function ProfilesPage() {
  return (
    <>
      <ProfilesPageContent />
      <RailPanel>
        <ProfilesAside />
      </RailPanel>
    </>
  );
}
