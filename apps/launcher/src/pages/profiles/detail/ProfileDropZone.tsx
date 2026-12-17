/*
 * Drop files from Explorer onto a profile. The backend recognises mods, resource, shader and
 * data packs and copies them into the profile's own folders. While files hover over the window
 * an overlay previews what would be added: marching pixel frame, a spotlight that follows the
 * cursor and rising pixels. On drop the card is "absorbed" and a toast reports the result.
 */
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/toast-store";
import { useContentMutations, useProfileWorlds } from "@/features/profiles/queries";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/errors";
import type { ContentKind, ImportedFile } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { type FileDrag, isTauri, onFileDrag } from "@/lib/ipc/window";

const KINDS: readonly ContentKind[] = ["mod", "resource_pack", "shader_pack", "data_pack"];
const KIND_ICON: Record<ContentKind, string> = {
  mod: "solar:bolt-bold-duotone",
  resource_pack: "solar:gallery-bold-duotone",
  shader_pack: "solar:sun-bold-duotone",
  data_pack: "solar:database-bold-duotone",
};
/** How long the "absorb" animation runs after a drop. */
const ABSORB_MS = 360;
const PARTICLES = 16;

interface Hover {
  paths: string[];
  /** `undefined` while the backend is still looking at the files. */
  kinds: (ContentKind | null)[] | undefined;
  x: number;
  y: number;
}

/** Deterministic particle layout: spread across the width, staggered in time. */
function particleStyle(index: number): CSSProperties {
  const r = (Math.sin(index * 91.7) + 1) / 2;
  return {
    left: `${String(4 + ((index * 61) % 92))}%`,
    animationDelay: `${(-(index * 0.37) % 2.6).toFixed(2)}s`,
    animationDuration: `${(2.2 + r * 1.6).toFixed(2)}s`,
    width: r > 0.6 ? 6 : 4,
    height: r > 0.6 ? 6 : 4,
  };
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
  const rootRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [absorbing, setAbsorbing] = useState(false);
  const [needsWorld, setNeedsWorld] = useState<string[] | null>(null);

  const report = (paths: string[], results: ImportedFile[]) => {
    const added = results.filter((r) => r.skipped === null);
    const count = (skip: ImportedFile["skipped"]) =>
      results.filter((r) => r.skipped === skip).length;
    if (added.length > 0) {
      const summary = KINDS.map(
        (kind) => [kind, added.filter((r) => r.kind === kind).length] as const,
      )
        .filter(([, n]) => n > 0)
        .map(([kind, n]) => t(`profiles:drop.kind.${kind}`, { count: n }))
        .join(" · ");
      toast.success(t("profiles:drop.added", { count: added.length }), summary);
    }
    const problems = [
      ["exists", count("exists")],
      ["unknown", count("unknown")],
      ["failed", count("failed")],
    ] as const;
    const lines = problems
      .filter(([, n]) => n > 0)
      .map(([key, n]) => t(`profiles:drop.${key}`, { count: n }));
    if (lines.length > 0) toast.error(t("profiles:drop.skippedTitle"), lines.join(" · "));

    const waiting = paths.filter((_, i) => results[i]?.skipped === "needs_world");
    if (waiting.length > 0) {
      if ((worlds.data?.length ?? 0) > 1) setNeedsWorld(waiting);
      else toast.error(t("profiles:drop.noWorldTitle"), t("profiles:drop.noWorld"));
    }
    const kinds = [
      ...new Set(added.map((r) => r.kind).filter((k): k is ContentKind => k !== null)),
    ];
    if (kinds.length > 0) onImported(kinds);
  };

  const run = (paths: string[], world: string | null) => {
    importFiles.mutate(
      { paths, world },
      {
        onSuccess: (results) => {
          report(paths, results);
        },
        onError: (error) => {
          toast.error(t("profiles:drop.failed"), errorMessage(error));
        },
      },
    );
  };

  // The latest handler, so the one subscription below always sees current state.
  const handle = useRef<(drag: FileDrag) => void>(() => undefined);
  const onDrag = (drag: FileDrag) => {
    const rect = rootRef.current?.getBoundingClientRect();
    const local = (x: number, y: number) => ({
      x: x - (rect?.left ?? 0),
      y: y - (rect?.top ?? 0),
    });
    if (drag.type === "enter") {
      const { paths } = drag;
      setHover({ paths, kinds: undefined, ...local(drag.x, drag.y) });
      commands
        .profileContentClassify(paths)
        .then((kinds) => {
          setHover((current) => (current?.paths === paths ? { ...current, kinds } : current));
        })
        .catch(() => {
          setHover((current) =>
            current?.paths === paths ? { ...current, kinds: paths.map(() => null) } : current,
          );
        });
    } else if (drag.type === "over") {
      const point = local(drag.x, drag.y);
      setHover((current) => (current === null ? current : { ...current, ...point }));
    } else if (drag.type === "leave") {
      setHover(null);
    } else {
      setHover(null);
      setAbsorbing(true);
      window.setTimeout(() => {
        setAbsorbing(false);
      }, ABSORB_MS);
      run(drag.paths, null);
    }
  };

  useEffect(() => {
    handle.current = onDrag;
  });

  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void onFileDrag((drag) => {
      handle.current(drag);
    }).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    });
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  const kinds = hover?.kinds;
  const known = kinds?.filter((k): k is ContentKind => k !== null) ?? [];
  const unknown = (kinds?.length ?? 0) - known.length;
  const invalid = kinds !== undefined && known.length === 0;
  const active = hover !== null || absorbing;

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden={!active}
        className={cn("nyr-dropzone pointer-events-none absolute inset-0", !active && "hidden")}
        data-state={absorbing ? "absorbing" : invalid ? "invalid" : "ready"}
        style={
          {
            "--x": `${String(hover?.x ?? 0)}px`,
            "--y": `${String(hover?.y ?? 0)}px`,
          } as CSSProperties
        }
      >
        <div className="nyr-dropzone-backdrop" />
        <div className="nyr-dropzone-grid" />
        <div className="nyr-dropzone-frame motion-ambient" />
        {Array.from({ length: PARTICLES }, (_, i) => (
          <span key={i} className="nyr-dropzone-pixel motion-ambient" style={particleStyle(i)} />
        ))}
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="nyr-dropzone-card flex max-w-md flex-col items-center gap-3 px-8 py-6 text-center">
            <span className="nyr-dropzone-icon motion-ambient grid size-16 place-items-center">
              <Icon
                icon={invalid ? "solar:forbidden-circle-bold" : "solar:download-minimalistic-bold"}
                className="size-8"
              />
            </span>
            <p className="font-smallcaps text-xl leading-none text-white uppercase">
              {invalid ? t("profiles:drop.invalidTitle") : t("profiles:drop.title")}
            </p>
            {kinds === undefined ? (
              <p className="font-minecraft text-xs text-white/60">{t("profiles:drop.checking")}</p>
            ) : (
              <div className="flex flex-wrap justify-center gap-1.5">
                {KINDS.map((kind) => [kind, known.filter((k) => k === kind).length] as const)
                  .filter(([, n]) => n > 0)
                  .map(([kind, n]) => (
                    <span key={kind} className="nyr-dropzone-chip">
                      <Icon icon={KIND_ICON[kind]} className="size-3.5" />
                      {t(`profiles:drop.kind.${kind}`, { count: n })}
                    </span>
                  ))}
                {unknown > 0 && (
                  <span className="nyr-dropzone-chip" data-tone="muted">
                    <Icon icon="solar:question-circle-bold" className="size-3.5" />
                    {t("profiles:drop.kind.unknown", { count: unknown })}
                  </span>
                )}
              </div>
            )}
            <p className="font-minecraft text-[11px] leading-snug text-white/50">
              {t("profiles:drop.hint")}
            </p>
          </div>
        </div>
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
