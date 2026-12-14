import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { SearchInput } from "@/components/ui/SearchInput";

/** Skin library (phase 5). The add tile is the only entry while the library is empty. */
export function SkinsPage() {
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
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        <Gated feature="skins">
          <button
            type="button"
            className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-border-strong bg-bg-1/60 p-3 text-center text-text-2 transition-colors duration-(--nyr-dur-hover) ease-nyr enabled:hover:border-primary enabled:hover:text-text-1 disabled:opacity-60"
          >
            <Plus size={28} strokeWidth={1.5} className="text-primary" />
            <span className="text-label text-text-1">{t("skins.addTileTitle")}</span>
            <span className="text-small">{t("skins.addTileSubtitle")}</span>
          </button>
        </Gated>
      </div>
      <p className="text-small text-text-3">{t("skins.empty")}</p>
    </Page>
  );
}
