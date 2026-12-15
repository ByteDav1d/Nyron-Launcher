import { TriangleAlert } from "lucide-react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/toast-store";
import { EMPTY_DRAFT, type ProfileDraft, versionStepDone } from "@/features/profiles/create/draft";
import { VersionStep } from "@/features/profiles/create/VersionStep";
import { useUpdateProfile } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { ProfileEntry } from "@/lib/ipc/bindings";

/** Changes game version and loader of an existing profile (with the mod warning of 9.6). */
export function ChangeVersionDialog({
  profile,
  open,
  onOpenChange,
}: {
  profile: ProfileEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation(["profiles", "common", "errors"]);
  const update = useUpdateProfile(profile.id);
  const initial = useCallback(
    (): ProfileDraft => ({
      ...EMPTY_DRAFT,
      minecraftVersion: profile.minecraft_version,
      loader: profile.loader.kind,
      loaderVersion: profile.loader.version,
      name: profile.name,
      nameTouched: true,
    }),
    [profile],
  );
  const [draft, setDraft] = useState<ProfileDraft>(initial);
  const patch = useCallback((p: Partial<ProfileDraft>) => {
    setDraft((d) => ({ ...d, ...p }));
  }, []);

  const changed =
    draft.minecraftVersion !== profile.minecraft_version ||
    draft.loader !== profile.loader.kind ||
    draft.loaderVersion !== profile.loader.version;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(initial());
        onOpenChange(next);
      }}
      title={t("profiles:settings.changeVersion")}
      size="lg"
      footer={
        <>
          <Button
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t("common:actions.cancel")}
          </Button>
          <Button
            variant="primary"
            loading={update.isPending}
            disabled={!changed || !versionStepDone(draft) || draft.minecraftVersion === null}
            onClick={() => {
              if (draft.minecraftVersion === null) return;
              update.mutate(
                {
                  minecraft_version: draft.minecraftVersion,
                  loader: {
                    kind: draft.loader,
                    version: draft.loader === "vanilla" ? null : draft.loaderVersion,
                  },
                },
                {
                  onSuccess: () => {
                    toast.success(t("profiles:settings.saved"));
                    onOpenChange(false);
                  },
                  onError: (error) => {
                    toast.error(t("profiles:settings.saveFailed"), errorMessage(error));
                  },
                },
              );
            }}
          >
            {t("profiles:settings.apply")}
          </Button>
        </>
      }
    >
      <p className="mb-4 flex items-start gap-2 rounded-sm border border-warning/50 bg-warning/10 p-3 text-small text-warning">
        <TriangleAlert size={16} strokeWidth={1.75} className="mt-px shrink-0" />
        {t("profiles:settings.versionWarning")}
      </p>
      {open && <VersionStep draft={draft} onChange={patch} />}
    </Modal>
  );
}
