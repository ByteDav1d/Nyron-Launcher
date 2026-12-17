/*
 * Play tab: player model with its name tag and the launch control over its legs.
 * Adapted from the NoRisk Client launcher (src/components/tabs/PlayTab.tsx,
 * launcher/PlayerActionsDisplay.tsx and launcher/PlayerRig.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Signed out, the model is the neutral
 * silhouette (no Mojang skin) and the name tag asks to sign in; signed in, it wears the
 * account's own skin and cape under its real name.
 */
import { useTranslation } from "react-i18next";

import { PlayStageGlow } from "@/components/background/Backdrop";
import { RailPanel } from "@/components/layout/Rail";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { activeSkin, useActiveAccount, useTextureUrl } from "@/features/accounts/queries";
import { PlayButton } from "@/features/launch/PlayButton";
import { useElementSize } from "@/lib/useElementSize";
import { PlayAside } from "@/pages/play/PlayAside";

/** Footprint of the model in the layout; the launch control sits at its feet. */
const RIG_WIDTH = 225;
const RIG_HEIGHT = 450;
/** Canvas height the camera framing (`MODEL_ZOOM`) was tuned for: the model's size on screen. */
const FRAME_HEIGHT = 540;
const MODEL_ZOOM = 0.74;
const RIG_SHADOW = "drop-shadow(5px 10px 5px rgba(0,0,0,0.75))";

/**
 * The 3D model on a canvas that fills the whole page, so scenes with props (chair, lounger,
 * parasol) and the push-ups are never cut off at a canvas edge. The canvas is centred like the
 * model's footprint, so the model stands exactly where the layout puts it.
 */
function PlayerStage() {
  const { t } = useTranslation("play");
  const account = useActiveAccount();
  const skin = activeSkin(account);
  const cape = account?.capes.find((c) => c.active) ?? null;
  const { data: skinUrl } = useTextureUrl(skin?.url ?? null);
  const { data: capeUrl } = useTextureUrl(cape?.url ?? null);
  const [ref, size] = useElementSize<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0 z-[15]">
      {size !== null && size.width > 0 && size.height > 0 && (
        <SkinViewer3D
          skinUrl={account === null ? null : (skinUrl ?? null)}
          slim={skin === null ? null : skin.variant === "slim"}
          capeUrl={account === null ? null : (capeUrl ?? null)}
          width={size.width}
          height={size.height}
          zoom={MODEL_ZOOM}
          referenceHeight={FRAME_HEIGHT}
          nameTag={account?.name ?? t("nameTagSignedOut")}
          nameTagLogo={account !== null}
          label={t("modelLabel")}
          style={{ maxWidth: "none", filter: RIG_SHADOW }}
        />
      )}
    </div>
  );
}

function PlayPageContent() {
  return (
    <div className="relative h-full">
      {/* Under the model: a pool of light at its feet, in the model's footprint. */}
      <div className="pointer-events-none absolute inset-0 z-[14] flex items-center justify-center p-8">
        <div className="relative" style={{ width: RIG_WIDTH, height: RIG_HEIGHT }}>
          <PlayStageGlow />
        </div>
      </div>
      <PlayerStage />
      {/* Above the canvas but transparent to the mouse, so the model can be turned anywhere. */}
      <div className="pointer-events-none absolute inset-0 z-[16] flex flex-col items-center justify-center p-8">
        <div className="relative flex w-full max-w-[500px] flex-col items-center">
          <div className="shrink-0" style={{ width: RIG_WIDTH, height: RIG_HEIGHT }} />
          <div className="pointer-events-auto absolute inset-x-0 bottom-2 flex justify-center px-4">
            <div className="max-w-xs sm:max-w-sm">
              <PlayButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Route component: page plus its contextual rail content. */
export function PlayPage() {
  return (
    <>
      <PlayPageContent />
      <RailPanel>
        <PlayAside />
      </RailPanel>
    </>
  );
}
