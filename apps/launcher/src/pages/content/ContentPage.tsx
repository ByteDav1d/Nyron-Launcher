import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { FeatureUnavailable } from "@/components/ui/FeatureUnavailable";
import { Gated } from "@/components/ui/Gated";
import { SearchInput } from "@/components/ui/SearchInput";
import { SegmentedControl, type SegmentOption } from "@/components/ui/SegmentedControl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";

const CONTENT_TYPES = ["modpacks", "mods", "resourcepacks", "shaders", "datapacks"] as const;
type ContentType = (typeof CONTENT_TYPES)[number];
type Provider = "modrinth" | "curseforge";

function isContentType(value: string): value is ContentType {
  return (CONTENT_TYPES as readonly string[]).includes(value);
}

/** Content browser (phase 4). Tabs and layout exist; search is gated until then. */
export function ContentPage() {
  const { t } = useTranslation(["content", "common"]);
  const [type, setType] = useState<ContentType>("mods");
  const [provider, setProvider] = useState<Provider>("modrinth");

  const providerOptions: SegmentOption<Provider>[] = [
    { value: "modrinth", label: t("content:provider.modrinth") },
  ];
  if (featureVisibility("curseforge") !== "hidden") {
    providerOptions.push({
      value: "curseforge",
      label: t("content:provider.curseforge"),
      disabled: !isFeatureEnabled("curseforge"),
      tooltip: isFeatureEnabled("curseforge")
        ? undefined
        : t("common:feature.unavailable", { phase: featurePhase("curseforge") }),
    });
  }

  return (
    <Page>
      <Tabs
        value={type}
        onValueChange={(value) => {
          if (isContentType(value)) setType(value);
        }}
      >
        <TabsList aria-label={t("content:tabs.label")}>
          {CONTENT_TYPES.map((key) => (
            <TabsTrigger key={key} value={key}>
              {t(`content:tabs.${key}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <PageToolbar>
        <Gated feature="content">
          <SearchInput
            key={type}
            placeholder={t(`content:searchPlaceholder.${type}`)}
            className="w-96"
            claimShortcut
          />
        </Gated>
        <div className="flex-1" />
        <SegmentedControl
          label={t("content:provider.label")}
          value={provider}
          options={providerOptions}
          onChange={setProvider}
          disabled={!isFeatureEnabled("content")}
        />
      </PageToolbar>
      <div className="flex flex-1 items-center justify-center">
        <FeatureUnavailable feature="content" />
      </div>
    </Page>
  );
}
