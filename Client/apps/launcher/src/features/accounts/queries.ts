import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isTauri } from "@tauri-apps/api/core";
import { useEffect } from "react";

import type { Account, AccountsSnapshot, SkinInfo } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { EVENTS, subscribe } from "@/lib/ipc/events";
import { queryKeys } from "@/lib/query-keys";

const EMPTY: AccountsSnapshot = { accounts: [], active: null };

/** All accounts of this PC and the active one. Never contains tokens. */
export function useAccounts() {
  return useQuery({
    queryKey: queryKeys.accounts,
    queryFn: () => (isTauri() ? commands.accountsList() : Promise.resolve(EMPTY)),
    staleTime: Infinity,
  });
}

/** The active account, or `null` when signed out. */
export function useActiveAccount(): Account | null {
  const { data } = useAccounts();
  return activeAccount(data);
}

export function activeAccount(snapshot: AccountsSnapshot | undefined): Account | null {
  if (snapshot?.active == null) return null;
  return snapshot.accounts.find((account) => account.uuid === snapshot.active) ?? null;
}

/** The skin the account currently wears. */
export function activeSkin(account: Account | null): SkinInfo | null {
  if (account === null) return null;
  return account.skins.find((skin) => skin.active) ?? account.skins[0] ?? null;
}

/** Keeps the account list in sync with `accounts://changed`. Mount once. */
export function useAccountEvents() {
  const client = useQueryClient();
  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void subscribe(EVENTS.ACCOUNTS_CHANGED, (snapshot) => {
      client.setQueryData(queryKeys.accounts, snapshot);
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [client]);
}

/** `snapshot` with its accounts in the order of `uuids` (unknown ids are skipped). */
export function reordered(snapshot: AccountsSnapshot, uuids: readonly string[]): AccountsSnapshot {
  const accounts = uuids
    .map((uuid) => snapshot.accounts.find((account) => account.uuid === uuid))
    .filter((account): account is Account => account !== undefined);
  return accounts.length === snapshot.accounts.length ? { ...snapshot, accounts } : snapshot;
}

export function useAccountMutations() {
  const client = useQueryClient();
  const store = (snapshot: AccountsSnapshot) => {
    client.setQueryData(queryKeys.accounts, snapshot);
  };
  return {
    setActive: useMutation({ mutationFn: commands.accountSetActive, onSuccess: store }),
    remove: useMutation({ mutationFn: commands.accountRemove, onSuccess: store }),
    // Shows the new order at once (no jump back after the drop); restores it on failure.
    reorder: useMutation({
      mutationFn: commands.accountReorder,
      onMutate: (uuids: string[]) => {
        const previous = client.getQueryData<AccountsSnapshot>(queryKeys.accounts);
        if (previous !== undefined) store(reordered(previous, uuids));
        return { previous };
      },
      onError: (_error, _uuids, context) => {
        if (context?.previous !== undefined) store(context.previous);
      },
      onSuccess: store,
    }),
  };
}

/**
 * Object URL of a skin or cape texture, loaded through the backend (cached on disk, no CORS or
 * third-party avatar service involved, PROJECT_BRIEF 10.1.6).
 */
export function useTextureUrl(url: string | null) {
  return useQuery({
    queryKey: queryKeys.skinTexture(url ?? ""),
    enabled: url !== null && isTauri(),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
    queryFn: async () => {
      const bytes = await commands.accountSkinTexture(url ?? "");
      return URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
    },
  });
}
