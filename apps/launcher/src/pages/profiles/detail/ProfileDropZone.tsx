/*
 * Drop files from Explorer onto a profile. The backend recognises mods, resource, shader and
 * data packs and copies them into the profile's own folders. While files hover over the window
 * the content field only gets a marching pixel frame (red when nothing usable is dragged); after
 * the drop one toast per kind says what was added and what could not be added.
 */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/toast-store";
import { useContentMutations, useProfileWorlds } from "@/features/profiles/queries";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/errors";
import type { ContentKind, ImportSkip, ImportedFile } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { type FileDrag, isTauri, onFileDrag } from "@/lib/ipc/window";

const KINDS: readonly ContentKind[] = ["mod", "resource_pack", "shader_pack", "data_pack"];
const REASONS: readonly ImportSkip[] = ["exists", "unknown", "needs_world", "failed"];
/** File names listed in a toast before "…". */
const MAX_NAMES = 3;

type DragState = "idle" | "ready" | "invalid";

function names(files: ImportedFile[]): string {
  const shown = files.slice(0, MAX_NAMES).map((f) => f.file_name);
  return files.length > MAX_NAMES ? `${shown.join(", ")} …` : shown.join(", ");
}

export function ProfileDropZone({
  profileId,
  onImported,
}: {
  profileId: string;
  /** Kinds that were added, so the page can switch to the matching tab. */
  onImported: (kinds: ContentKind[]) => void;
}) {
  const { t } = useTranslation(["profiles", "errors"]);
  const { importFiles } = useContentMutations(profileId);
  const worlds = useProfileWorlds(profileId);
  const [drag, setDrag] = useState<DragState>("idle");
  const [needsWorld, setNeedsWorld] = useState<string[] | null>(null);

  const report = (paths: string[], results: ImportedFile[], worldChosen: boolean) => {
    for (const kind of KINDS) {
      const added = results.filter((r) => r.kind === kind && r.skipped === null);
      if (added.length > 0) {
        toast.success(t(`profiles:drop.added.${kind}`, { count: added.length }), names(added));
      }
    }

    // A data pack without a world gets the world chooser when there is something to choose.
    const waiting = paths.filter((_, i) => results[i]?.skipped === "needs_world");
    const ask = !worldChosen && waiting.length > 0 && (worlds.data?.length ?? 0) > 1;
    if (ask) setNeedsWorld(waiting);

    for (const reason of REASONS) {
      if (reason === "needs_world" && ask) continue;
      for (const kind of [...KINDS, null]) {
        const failed = results.filter((r) => r.kind === kind && r.skipped === reason);
        if (failed.length === 0) continue;
        toast.error(
          t(`profiles:drop.notAdded.${kind ?? "file"}`, { count: failed.length }),
          `${t(`profiles:drop.reason.${reason}`)} – ${names(failed)}`,
        );
      }
    }

    const kinds = [
      ...new Set(
        results
          .filter((r) => r.skipped === null)
          .map((r) => r.kind)
          .filter((k): k is ContentKind => k !== null),
      ),
    ];
    if (kinds.length > 0) onImported(kinds);
  };

  const run = (paths: string[], world: string | null) => {
    importFiles.mutate(
      { paths, world },
      {
        onSuccess: (results) => {
          report(paths, results, world !== null);
        },
        onError: (error) => {
          toast.error(
            t("profiles:drop.notAdded.file", { count: paths.length }),
            errorMessage(error),
          );
        },
      },
    );
  };

  // The latest handler, so the one subscription below always sees current state.
  const handle = useRef<(drag: FileDrag) => void>(() => undefined);
  const onDrag = (event: FileDrag) => {
    if (event.type === "enter") {
      const { paths } = event;
      setDrag("ready");
      commands
        .profileContentClassify(paths)
        .then((kinds) => {
          const usable = kinds.some((k) => k !== null);
          setDrag((current) => (current === "idle" ? current : usable ? "ready" : "invalid"));
        })
        .catch(() => undefined);
    } else if (event.type === "leave") {
      setDrag("idle");
    } else if (event.type === "drop") {
      setDrag("idle");
      run(event.paths, null);
    }
  };

  useEffect(() => {
    handle.current = onDrag;
  });

  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void onFileDrag((event) => {
      handle.current(event);
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "nyr-dropzone pointer-events-none absolute inset-2",
          drag === "idle" && "hidden",
        )}
        data-state={drag}
      >
        <div className="nyr-dropzone-frame motion-ambient" />
      </div>

      <Modal
        open={needsWorld !== null}
        onOpenChange={(open) => {
          if (!open) setNeedsWorld(null);
        }}
        title={t("profiles:drop.chooseWorldTitle")}
        description={t("profiles:drop.chooseWorldText", { count: needsWorld?.length ?? 0 })}
        size="sm"
      >
        <div className="flex flex-col gap-1.5">
          {(worlds.data ?? []).map((world) => (
            <Button
              key={world.folder}
              tone="neutral"
              size="sm"
              icon={<Icon icon="solar:planet-bold-duotone" width={16} height={16} />}
              className="justify-start normal-case"
              onClick={() => {
                const paths = needsWorld ?? [];
                setNeedsWorld(null);
                run(paths, world.folder);
              }}
            >
              {world.folder}
            </Button>
          ))}
        </div>
      </Modal>
    </>
  );
}
