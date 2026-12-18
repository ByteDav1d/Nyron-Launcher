import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { IconButton } from "@/components/ui/IconButton";
import { toast } from "@/components/ui/toast-store";
import { errorMessage } from "@/lib/errors";
import { featureVisibility } from "@/lib/features";
import type { ProfileEntry } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";

import { useProfileUi } from "./profile-store";
import { useDeleteProfile, useDuplicateProfile } from "./queries";

/** "…" menu of a profile: open folder, duplicate, repair, export (phase 4), delete. */
export function ProfileMenu({
  profile,
  afterDelete,
}: {
  profile: ProfileEntry;
  afterDelete?: () => void;
}) {
  const { t } = useTranslation(["profiles", "common", "errors"]);
  const navigate = useNavigate();
  const duplicate = useDuplicateProfile();
  const remove = useDeleteProfile();
  const selected = useProfileUi((s) => s.selectedProfileId);
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const exportVisibility = featureVisibility("profile_import");

  const fail = (title: string) => (error: unknown) => {
    toast.error(title, errorMessage(error));
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            label={t("common:actions.more")}
            icon={<Icon icon="solar:menu-dots-bold" width={18} height={18} />}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            icon={<Icon icon="solar:folder-open-bold" width={16} height={16} />}
            onSelect={() => {
              commands
                .profileOpenFolder(profile.id, "game")
                .catch(fail(t("profiles:actions.openFolderFailed")));
            }}
          >
            {t("profiles:actions.openFolder")}
          </DropdownMenuItem>
          <DropdownMenuItem
            icon={<Icon icon="solar:copy-bold" width={16} height={16} />}
            onSelect={() => {
              const name = t("profiles:actions.copyName", { name: profile.name }).slice(0, 64);
              duplicate.mutate(
                { id: profile.id, name },
                {
                  onSuccess: (copy) => {
                    toast.success(t("profiles:actions.duplicated"), copy.name);
                    void navigate(ROUTES.profileDetail(copy.id));
                  },
                  onError: fail(t("profiles:actions.duplicateFailed")),
                },
              );
            }}
          >
            {t("profiles:actions.duplicate")}
          </DropdownMenuItem>
          <DropdownMenuItem
            icon={<Icon icon="solar:shield-check-bold" width={16} height={16} />}
            onSelect={() => {
              commands
                .profileInstall(profile.id, true)
                .then(() => {
                  toast.info(t("profiles:actions.repairStarted"), profile.name);
                })
                .catch(fail(t("profiles:actions.repairFailed")));
            }}
          >
            {t("profiles:actions.repair")}
          </DropdownMenuItem>
          {exportVisibility !== "hidden" && (
            <DropdownMenuItem
              icon={<Icon icon="solar:download-minimalistic-bold" width={16} height={16} />}
              disabled
            >
              {t("profiles:actions.export")}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            destructive
            icon={<Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />}
            onSelect={() => {
              setConfirmOpen(true);
            }}
          >
            {t("profiles:actions.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        destructive
        busy={remove.isPending}
        title={t("profiles:actions.deleteTitle", { name: profile.name })}
        description={
          profile.shared_game_dir
            ? t("profiles:actions.deleteSharedText")
            : t("profiles:actions.deleteText")
        }
        confirmLabel={t("profiles:actions.delete")}
        onConfirm={() => {
          remove.mutate(profile.id, {
            onSuccess: () => {
              setConfirmOpen(false);
              if (selected === profile.id) selectProfile(null);
              toast.success(t("profiles:actions.deleted"), profile.name);
              afterDelete?.();
            },
            onError: fail(t("profiles:actions.deleteFailed")),
          });
        }}
      />
    </>
  );
}
