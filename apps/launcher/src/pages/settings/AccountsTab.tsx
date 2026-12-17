/**
 * Settings → Accounts (PROJECT_BRIEF 9.10): list, active account, sign out, sign out all. Press
 * and hold an account to drag it into another position.
 */
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast-store";
import { PlayerHead } from "@/features/accounts/PlayerHead";
import { useAccountMutations, useAccounts } from "@/features/accounts/queries";
import { useUiStore } from "@/features/ui/ui-store";
import { errorMessage } from "@/lib/errors";
import type { Account } from "@/lib/ipc/bindings";
import { useDragReorder } from "@/lib/useDragReorder";

import { SettingsSection } from "./SettingRow";

/** What the confirmation is about: one account or all of them. */
type Removal = { kind: "one"; account: Account } | { kind: "all" };

export function AccountsTab() {
  const { t } = useTranslation(["settings", "common"]);
  const { data: snapshot } = useAccounts();
  const { setActive, remove, reorder } = useAccountMutations();
  const setLoginOpen = useUiStore((state) => state.setLoginOpen);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [busy, setBusy] = useState(false);
  const accounts = snapshot?.accounts ?? [];
  const sorting = useDragReorder(
    accounts.map((account) => account.uuid),
    (uuids) => {
      reorder.mutate(uuids, {
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      });
    },
  );

  const confirmRemoval = async () => {
    if (removal === null) return;
    const targets = removal.kind === "all" ? accounts : [removal.account];
    setBusy(true);
    try {
      for (const account of targets) await remove.mutateAsync(account.uuid);
      setRemoval(null);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsSection
        id="accountList"
        title={t("settings:sub.accountList")}
        icon="solar:user-circle-bold"
        keywords={["account", "konto", "microsoft", "abmelden", "sign out"]}
        description={accounts.length > 1 ? t("common:accounts.sortHint") : undefined}
      >
        {accounts.length === 0 ? (
          <EmptyState compact title={t("settings:accounts.empty")} />
        ) : (
          <ul className="flex flex-col">
            {accounts.map((account) => {
              const isActive = account.uuid === snapshot?.active;
              const reauth = account.status === "reauth_required";
              return (
                <li
                  key={account.uuid}
                  className="flex items-center gap-3 border-b border-white/10 px-2 py-3 select-none last:border-b-0"
                  {...sorting.itemProps(account.uuid)}
                >
                  <PlayerHead account={account} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-minecraft text-sm text-white">{account.name}</p>
                    <div className="mt-1 flex gap-2">
                      {isActive && <Badge tone="primary">{t("common:accounts.active")}</Badge>}
                      {reauth && (
                        <Badge tone="warning">{t("common:accounts.reauthRequired")}</Badge>
                      )}
                    </div>
                  </div>
                  {reauth ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setLoginOpen(true, account.name);
                      }}
                    >
                      {t("settings:accounts.signInAgain")}
                    </Button>
                  ) : (
                    !isActive && (
                      <Button
                        tone="neutral"
                        size="sm"
                        loading={setActive.isPending && setActive.variables === account.uuid}
                        onClick={() => {
                          setActive.mutate(account.uuid, {
                            onError: (error) => {
                              toast.error(errorMessage(error));
                            },
                          });
                        }}
                      >
                        {t("settings:accounts.use")}
                      </Button>
                    )
                  )}
                  <Button
                    tone="danger"
                    variant="flat"
                    size="sm"
                    icon={<Icon icon="solar:logout-2-bold" width={16} height={16} />}
                    onClick={() => {
                      setRemoval({ kind: "one", account });
                    }}
                  >
                    {t("common:accounts.signOut")}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex flex-wrap gap-2 py-3">
          <Button
            size="sm"
            icon={<Icon icon="solar:add-circle-bold" width={16} height={16} />}
            onClick={() => {
              setLoginOpen(true);
            }}
          >
            {t("common:accounts.add")}
          </Button>
          {accounts.length > 1 && (
            <Button
              tone="danger"
              variant="flat"
              size="sm"
              onClick={() => {
                setRemoval({ kind: "all" });
              }}
            >
              {t("settings:accounts.signOutAll")}
            </Button>
          )}
        </div>
      </SettingsSection>

      <ConfirmDialog
        open={removal !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setRemoval(null);
        }}
        title={
          removal?.kind === "all"
            ? t("settings:accounts.signOutAllTitle")
            : t("common:accounts.signOutTitle", {
                name: removal?.kind === "one" ? removal.account.name : "",
              })
        }
        description={t("common:accounts.signOutDescription")}
        confirmLabel={
          removal?.kind === "all" ? t("settings:accounts.signOutAll") : t("common:accounts.signOut")
        }
        destructive
        busy={busy}
        onConfirm={() => void confirmRemoval()}
      />
    </div>
  );
}
