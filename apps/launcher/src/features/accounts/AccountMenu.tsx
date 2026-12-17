/*
 * Account control of the title bar (PROJECT_BRIEF 9.11 "Kontomenü"): signed out it opens the
 * login dialog; signed in it shows head and name and opens a menu to switch accounts, add one
 * or sign out (with confirmation). Press and hold an account to drag it into another position.
 */
import { type ComponentPropsWithRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast-store";
import { useThemeStore } from "@/features/theme/theme-store";
import { useUiStore } from "@/features/ui/ui-store";
import { errorMessage } from "@/lib/errors";
import type { Account } from "@/lib/ipc/bindings";
import { useDragReorder } from "@/lib/useDragReorder";

import { PlayerHead } from "./PlayerHead";
import { activeAccount, useAccountMutations, useAccounts } from "./queries";

interface AccountButtonProps extends ComponentPropsWithRef<"button"> {
  account: Account | null;
}

/** The raised accent button itself; also used as the dropdown trigger. */
function AccountButton({ account, ...rest }: AccountButtonProps) {
  const { t } = useTranslation();
  const accent = useThemeStore((state) => state.accentColor);
  const [hovered, setHovered] = useState(false);
  const reauth = account?.status === "reauth_required";
  return (
    <button
      type="button"
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      className="relative flex h-10 cursor-pointer items-center gap-3 overflow-hidden rounded-md border border-b-2 px-4 py-1 font-smallcaps tracking-wider text-white backdrop-blur-md transition-all duration-200 text-shadow-sm hover:brightness-110 active:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
      style={{
        backgroundColor: `${accent.value}30`,
        borderColor: `${accent.value}80`,
        borderBottomColor: hovered ? accent.hoverValue : accent.value,
        filter: hovered ? "brightness(1.1)" : "brightness(1)",
      }}
      {...rest}
    >
      <span
        className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-sm border-2"
        style={{ borderColor: `${accent.value}60`, backgroundColor: `${accent.value}20` }}
      >
        {account === null ? (
          <span className="font-smallcaps text-xs text-white">+</span>
        ) : (
          <PlayerHead account={account} size={24} />
        )}
      </span>
      <span className="flex min-w-0 items-center gap-1">
        <span className="max-w-40 truncate font-smallcaps text-sm text-white">
          {account === null ? t("titlebar.addAccount") : account.name}
        </span>
        {reauth && (
          <Icon
            icon="solar:danger-circle-bold"
            className="h-4 w-4 text-warning"
            aria-label={t("accounts.reauthRequired")}
          />
        )}
      </span>
      <Icon icon="solar:alt-arrow-down-bold" className="ml-1 h-4 w-4 shrink-0 text-white/90" />
    </button>
  );
}

export function AccountMenu({ disabled = false }: { disabled?: boolean }) {
  const { t } = useTranslation();
  const { data: snapshot } = useAccounts();
  const { setActive, remove, reorder } = useAccountMutations();
  const setLoginOpen = useUiStore((state) => state.setLoginOpen);
  const [toRemove, setToRemove] = useState<Account | null>(null);
  const accounts = snapshot?.accounts ?? [];
  const active = activeAccount(snapshot);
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

  if (accounts.length === 0) {
    return (
      <AccountButton
        account={null}
        disabled={disabled}
        onClick={() => {
          setLoginOpen(true);
        }}
      />
    );
  }

  const choose = (account: Account) => {
    if (account.status === "reauth_required") {
      setLoginOpen(true, account.name);
      return;
    }
    if (account.uuid === active?.uuid) return;
    setActive.mutate(account.uuid, {
      onError: (error) => {
        toast.error(errorMessage(error));
      },
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          <AccountButton account={active} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-64">
          <DropdownMenuLabel>
            <span className="flex items-baseline justify-between gap-3">
              {t("accounts.title")}
              {accounts.length > 1 && (
                <span className="font-minecraft text-[10px] text-white/35 normal-case">
                  {t("accounts.sortHint")}
                </span>
              )}
            </span>
          </DropdownMenuLabel>
          {accounts.map((account) => (
            <DropdownMenuItem
              key={account.uuid}
              selected={account.uuid === active?.uuid}
              icon={<PlayerHead account={account} size={20} />}
              {...sorting.itemProps(account.uuid)}
              onSelect={(event) => {
                if (sorting.consumeClick()) {
                  event.preventDefault();
                  return;
                }
                choose(account);
              }}
            >
              <span className="min-w-0 flex-1 truncate">{account.name}</span>
              {account.status === "reauth_required" ? (
                <span className="text-xs text-warning">{t("accounts.reauthRequired")}</span>
              ) : (
                account.uuid === active?.uuid && (
                  <Icon
                    icon="solar:check-circle-bold"
                    aria-label={t("accounts.active")}
                    className="text-white"
                  />
                )
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            icon={<Icon icon="solar:add-circle-bold" />}
            onSelect={() => {
              setLoginOpen(true);
            }}
          >
            {t("accounts.add")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {accounts.map((account) => (
            <DropdownMenuItem
              key={account.uuid}
              destructive
              icon={<Icon icon="solar:logout-2-bold" />}
              onSelect={() => {
                setToRemove(account);
              }}
            >
              {accounts.length === 1
                ? t("accounts.signOut")
                : t("accounts.signOutNamed", { name: account.name })}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={toRemove !== null}
        onOpenChange={(open) => {
          if (!open) setToRemove(null);
        }}
        title={t("accounts.signOutTitle", { name: toRemove?.name ?? "" })}
        description={t("accounts.signOutDescription")}
        confirmLabel={t("accounts.signOut")}
        destructive
        busy={remove.isPending}
        onConfirm={() => {
          if (toRemove === null) return;
          remove.mutate(toRemove.uuid, {
            onSuccess: () => {
              setToRemove(null);
            },
            onError: (error) => {
              toast.error(errorMessage(error));
            },
          });
        }}
      />
    </>
  );
}
