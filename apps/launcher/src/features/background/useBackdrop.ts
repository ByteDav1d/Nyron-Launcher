import { convertFileSrc } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";

import { useSettings } from "@/features/settings/queries";
import type { Appearance, BackgroundEffect, EffectQuality } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { isTauri } from "@/lib/ipc/window";
import { queryKeys } from "@/lib/query-keys";

export interface BackdropState {
  effect: BackgroundEffect;
  quality: EffectQuality;
  accent: string;
  /** Asset URL of the own background, when it is shown on this page. */
  imageUrl: string | null;
  imageOpacity: number;
  imageBlur: number;
  /** False while the own background hides the effect layer. */
  showEffect: boolean;
}

/** Path of the configured own background (asset protocol), resolved by the backend. */
function useBackgroundUrl(file: string | null): string | null {
  const query = useQuery({
    queryKey: queryKeys.backgroundPath(file),
    queryFn: commands.appearanceBackgroundPath,
    enabled: file !== null && isTauri(),
    staleTime: Infinity,
  });
  return file !== null && query.data ? convertFileSrc(query.data) : null;
}

/** What the background layers draw for the current page (design kit 6). */
export function useBackdrop(onPlayPage: boolean): BackdropState | null {
  const { data: settings } = useSettings();
  const appearance: Appearance | undefined = settings?.appearance;
  const custom = appearance?.custom_background;
  const url = useBackgroundUrl(custom?.file ?? null);
  if (!appearance || !custom) return null;
  const imageUrl = url !== null && (!custom.play_only || onPlayPage) ? url : null;
  return {
    effect: appearance.background_effect,
    quality: appearance.effect_quality,
    accent: appearance.accent_color,
    imageUrl,
    imageOpacity: custom.opacity / 100,
    imageBlur: custom.blur,
    showEffect: imageUrl === null || !custom.hides_effect,
  };
}
