import { RailPanel } from "@/components/layout/Rail";
import { SkinsAside } from "@/pages/library/LibraryAsides";
import { FileImage, Globe, Info, Library, PersonStanding, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { Panel } from "@/components/ui/Panel";
import { SearchInput } from "@/components/ui/SearchInput";

function Fact({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <li className="flex flex-1 gap-3 rounded-sm border border-border bg-bg-0/40 p-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-primary-soft text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-body text-text-1">{title}</p>
        <p className="mt-0.5 text-small text-text-2">{text}</p>
      </div>
    </li>
  );
}

/** Skin library (phase 5). The add tile is the only entry while the library is empty. */
function SkinsPageContent() {
  const { t } = useTranslation("library");
  return (
    <Page>
      <PageToolbar>
        <Gated feature="skins">
          <SearchInput placeholder={t("skins.searchPlaceholder")} className="w-80" claimShortcut />
        </Gated>
        <div className="flex-1" />
        <Gated feature="skins">
          <Button variant="primary" icon={<Plus size={16} strokeWidth={1.75} />}>
            {t("skins.add")}
          </Button>
        </Gated>
      </PageToolbar>
      <Panel
        title={t("skins.libraryTitle")}
        icon={<Library size={14} strokeWidth={1.75} />}
        className="shrink-0"
        footer={<span className="text-small text-text-3">{t("skins.empty")}</span>}
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          <Gated feature="skins">
            <button
              type="button"
              className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-border-strong bg-bg-0/50 p-3 text-center text-text-2 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-primary enabled:hover:text-text-1 disabled:opacity-60"
            >
              <Plus size={28} strokeWidth={1.5} className="text-primary" />
              <span className="text-label text-text-1">{t("skins.addTileTitle")}</span>
              <span className="text-small">{t("skins.addTileSubtitle")}</span>
            </button>
          </Gated>
        </div>
      </Panel>
      <Panel
        title={t("skins.guide.title")}
        icon={<Info size={14} strokeWidth={1.75} />}
        className="shrink-0"
      >
        <ul className="flex gap-3">
          <Fact
            icon={<FileImage size={16} strokeWidth={1.75} />}
            title={t("skins.guide.format.title")}
            text={t("skins.guide.format.text")}
          />
          <Fact
            icon={<PersonStanding size={16} strokeWidth={1.75} />}
            title={t("skins.guide.model.title")}
            text={t("skins.guide.model.text")}
          />
          <Fact
            icon={<Globe size={16} strokeWidth={1.75} />}
            title={t("skins.guide.where.title")}
            text={t("skins.guide.where.text")}
          />
        </ul>
      </Panel>
    </Page>
  );
}

/** Route component: page plus its contextual rail content. */
export function SkinsPage() {
  return (
    <>
      <SkinsPageContent />
      <RailPanel>
        <SkinsAside />
      </RailPanel>
    </>
  );
}
