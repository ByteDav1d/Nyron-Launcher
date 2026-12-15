import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/toast-store";
import { useMinecraftVersions } from "@/features/game/queries";
import { errorMessage } from "@/lib/errors";

import { EMPTY_DRAFT, type ProfileDraft, toNewProfile, versionStepDone } from "./create/draft";
import { DetailsStep } from "./create/DetailsStep";
import { StartStep } from "./create/StartStep";
import { VersionStep } from "./create/VersionStep";
import { suggestedName } from "./loaders";
import { useProfileUi } from "./profile-store";
import { useCreateProfile } from "./queries";

type Step = "start" | "version" | "details";

/** "New profile" wizard: start → game version + loader → name, group, memory. */
export function CreateProfileDialog() {
  const { t } = useTranslation(["profiles", "common", "errors"]);
  const open = useProfileUi((s) => s.createOpen);
  const setOpen = useProfileUi((s) => s.setCreateOpen);
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const navigate = useNavigate();
  const versions = useMinecraftVersions();
  const create = useCreateProfile();
  const [step, setStep] = useState<Step>("start");
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT);

  const update = useCallback((patch: Partial<ProfileDraft>) => {
    setDraft((current) => {
      const next = { ...current, ...patch };
      if (!next.nameTouched && next.minecraftVersion !== null) {
        next.name = suggestedName(next.loader, next.minecraftVersion);
      }
      return next;
    });
  }, []);

  const latest = versions.data?.latest_release ?? null;

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setStep("start");
      setDraft(EMPTY_DRAFT);
      create.reset();
    }
  };

  const submit = () => {
    const profile = toNewProfile(draft);
    if (profile === null) return;
    const groupName = draft.groupName.trim();
    create.mutate(
      { profile, groupName: groupName === "" ? null : groupName },
      {
        onSuccess: (entry) => {
          toast.success(t("profiles:create.success"), entry.name);
          selectProfile(entry.id);
          close(false);
          void navigate(ROUTES.profileDetail(entry.id));
        },
        onError: (error) => {
          toast.error(t("profiles:create.failed"), errorMessage(error));
        },
      },
    );
  };

  const title =
    step === "start"
      ? t("profiles:create.title")
      : step === "version"
        ? t("profiles:create.versionTitle")
        : t("profiles:create.detailsTitle");

  const footer =
    step === "start" ? undefined : (
      <div className="flex w-full justify-between">
        <Button
          icon={<ArrowLeft size={16} strokeWidth={1.75} />}
          onClick={() => {
            setStep(step === "details" ? "version" : "start");
          }}
        >
          {t("common:actions.back")}
        </Button>
        {step === "version" ? (
          <Button
            variant="primary"
            disabled={!versionStepDone(draft)}
            onClick={() => {
              setStep("details");
            }}
          >
            {t("profiles:create.next")}
            <ArrowRight size={16} strokeWidth={1.75} />
          </Button>
        ) : (
          <Button
            variant="primary"
            icon={<Check size={16} strokeWidth={2} />}
            loading={create.isPending}
            disabled={toNewProfile(draft) === null}
            onClick={submit}
          >
            {t("profiles:create.submit")}
          </Button>
        )}
      </div>
    );

  return (
    <Modal open={open} onOpenChange={close} title={title} size="lg" footer={footer}>
      {step === "start" && (
        <StartStep
          onCustom={() => {
            // Preselect the newest release (from the manifest) on the way in.
            if (draft.minecraftVersion === null && latest !== null) {
              update({ minecraftVersion: latest });
            }
            setStep("version");
          }}
        />
      )}
      {step === "version" && <VersionStep draft={draft} onChange={update} />}
      {step === "details" && <DetailsStep draft={draft} onChange={update} />}
    </Modal>
  );
}
