import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isTauri } from "@tauri-apps/api/core";
import { useEffect } from "react";

import type {
  ContentKind,
  LoaderKind,
  LogKind,
  NewProfile,
  ProfileEntry,
  ProfilePatch,
} from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { EVENTS, subscribe } from "@/lib/ipc/events";
import { queryKeys } from "@/lib/query-keys";

/** All profiles (newest first, as stored). */
export function useProfiles() {
  return useQuery({ queryKey: queryKeys.profiles, queryFn: commands.profilesList });
}

export function useProfile(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile(id ?? ""),
    queryFn: () => commands.profileGet(id ?? ""),
    enabled: id !== undefined,
    retry: false,
  });
}

export function useProfileGroups() {
  return useQuery({ queryKey: queryKeys.profileGroups, queryFn: commands.profileGroups });
}

/** Loader versions for the wizard; vanilla has none. */
export function useLoaderVersions(loader: LoaderKind, minecraftVersion: string | null) {
  return useQuery({
    queryKey: queryKeys.loaderVersions(loader, minecraftVersion ?? ""),
    queryFn: () => commands.loaderVersions(loader, minecraftVersion ?? ""),
    enabled: loader !== "vanilla" && minecraftVersion !== null,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProfileContent(id: string, kind: ContentKind) {
  return useQuery({
    queryKey: queryKeys.profileContent(id, kind),
    queryFn: () => commands.profileContent(id, kind),
  });
}

export function useProfileWorlds(id: string) {
  return useQuery({
    queryKey: queryKeys.profileWorlds(id),
    queryFn: () => commands.profileWorlds(id),
  });
}

export function useProfileScreenshots(id: string) {
  return useQuery({
    queryKey: queryKeys.profileScreenshots(id),
    queryFn: () => commands.profileScreenshots(id),
  });
}

export function useProfileLogs(id: string) {
  return useQuery({ queryKey: queryKeys.profileLogs(id), queryFn: () => commands.profileLogs(id) });
}

export function useProfileLog(id: string, kind: LogKind, fileName: string | null) {
  return useQuery({
    queryKey: queryKeys.profileLog(id, kind, fileName ?? ""),
    queryFn: () => commands.profileLogRead(id, kind, fileName ?? ""),
    enabled: fileName !== null,
  });
}

/** Everything below `["profiles"]` is refetched after a change. */
function useInvalidateProfiles() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: queryKeys.profilesRoot });
}

export function useCreateProfile() {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: ({ profile, groupName }: { profile: NewProfile; groupName: string | null }) =>
      commands.profileCreate(profile, groupName),
    onSuccess: invalidate,
  });
}

export function useUpdateProfile(id: string) {
  const client = useQueryClient();
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: (patch: ProfilePatch) => commands.profileUpdate(id, patch),
    onSuccess: (entry: ProfileEntry) => {
      client.setQueryData(queryKeys.profile(id), entry);
      return invalidate();
    },
  });
}

export function useDeleteProfile() {
  const invalidate = useInvalidateProfiles();
  return useMutation({ mutationFn: commands.profileDelete, onSuccess: invalidate });
}

export function useDuplicateProfile() {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => commands.profileDuplicate(id, name),
    onSuccess: invalidate,
  });
}

export function useGroupMutations() {
  const invalidate = useInvalidateProfiles();
  return {
    create: useMutation({ mutationFn: commands.profileGroupCreate, onSuccess: invalidate }),
    rename: useMutation({
      mutationFn: ({ id, name }: { id: string; name: string }) =>
        commands.profileGroupRename(id, name),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: commands.profileGroupDelete, onSuccess: invalidate }),
  };
}

/** Mutations on the content of one profile; they refresh that profile's lists. */
export function useContentMutations(id: string) {
  const invalidate = useInvalidateProfiles();
  return {
    toggle: useMutation({
      mutationFn: (args: {
        kind: ContentKind;
        world: string | null;
        fileName: string;
        enabled: boolean;
      }) => commands.profileContentToggle(id, args.kind, args.world, args.fileName, args.enabled),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (args: { kind: ContentKind; world: string | null; fileName: string }) =>
        commands.profileContentRemove(id, args.kind, args.world, args.fileName),
      onSuccess: invalidate,
    }),
    add: useMutation({
      mutationFn: (args: { kind: ContentKind; world: string | null; paths: string[] }) =>
        commands.profileContentAddFiles(id, args.kind, args.world, args.paths),
      onSuccess: invalidate,
    }),
    /** Dropped files of any kind; the backend sorts them into their folders. */
    importFiles: useMutation({
      mutationFn: (args: { paths: string[]; world: string | null }) =>
        commands.profileContentImport(id, args.paths, args.world),
      onSuccess: invalidate,
    }),
  };
}

/** Keeps every profile query fresh when the backend reports a change. Mount once. */
export function useProfileEvents() {
  const client = useQueryClient();
  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void subscribe(EVENTS.PROFILES_CHANGED, () => {
      void client.invalidateQueries({ queryKey: queryKeys.profilesRoot });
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
