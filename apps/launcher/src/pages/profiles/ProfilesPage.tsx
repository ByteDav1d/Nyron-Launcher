import { Import, Plus, Rocket, Settings2, SquareStack } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { Panel } from "@/components/ui/Panel";
import { SearchInput } from "@/components/ui/SearchInput";

import { VersionBrowser } from "./VersionBrowser";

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
    <li className="relative flex flex-1 gap-3 rounded-sm border border-border bg-bg-0/40 p-3">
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

/** Profiles: no profiles exist before Phase 2, so the page guides and lists real versions. */
export function ProfilesPage() {
  const { t } = useTranslation("profiles");
  return (
    <Page>
      <PageToolbar>
        <Gated feature="profiles">
          <SearchInput placeholder={t("searchPlaceholder")} className="w-80" claimShortcut />
        </Gated>
        <div className="flex-1" />
        <Gated feature="profile_import">
          <Button variant="secondary" icon={<Import size={16} strokeWidth={1.75} />}>
            {t("import")}
          </Button>
        </Gated>
        <Gated feature="profiles">
          <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
            {t("create")}
          </Button>
        </Gated>
      </PageToolbar>
      <Panel
        title={t("empty.title")}
        icon={<Rocket size={14} strokeWidth={1.75} />}
        actions={
          <Gated feature="profiles">
            <Button variant="primary" size="sm">
              {t("empty.action")}
            </Button>
          </Gated>
        }
        className="shrink-0"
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
      <VersionBrowser />
    </Page>
  );
}
