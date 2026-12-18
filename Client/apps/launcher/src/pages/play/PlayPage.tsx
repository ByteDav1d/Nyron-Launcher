/*
 * Play page: the player model stands in the middle with the launch control at its feet; the rail
 * shows the play page's side panel. Signed out, the model is a neutral silhouette (no Mojang skin)
 * and the name tag asks to sign in; signed in, it wears the account's own skin and cape.
 */
import { useTranslation } from "react-i18next";

import { RailPanel } from "@/components/layout/Rail";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { activeSkin, useActiveAccount, useTextureUrl } from "@/features/accounts/queries";
import { PlayButton } from "@/features/launch/PlayButton";
import { useElementSize } from "@/lib/useElementSize";
import { PlayAside } from "@/pages/play/PlayAside";

/** Space the model takes in the layout (px); the launch control sits at the bottom of it. */
const FOOTPRINT = { width: 225, height: 450 } as const;
/** Camera framing: zoom tuned for a canvas of this height, which fixes the model's screen size. */
const CAMERA = { zoom: 0.74, referenceHeight: 540 } as const;
const MODEL_SHADOW = "drop-shadow(5px 10px 5px rgba(0,0,0,0.75))";

/**
 * Canvas over the whole page, so props of the idle scenes are never cut off at an edge. The model
 * is centred like its footprint and therefore stands where the layout expects it.
 */
function Model() {
  const { t } = useTranslation("play");
  const account = useActiveAccount();
  const skin = activeSkin(account);
  const cape = account?.capes.find((entry) => entry.active) ?? null;
  const skinTexture = useTextureUrl(skin?.url ?? null).data ?? null;
  const capeTexture = useTextureUrl(cape?.url ?? null).data ?? null;
  const [box, size] = useElementSize<HTMLDivElement>();
  const signedIn = account !== null;
  const drawable = size !== null && size.width > 0 && size.height > 0;

  return (
    <div ref={box} className="absolute inset-0 z-[15]">
      {drawable && (
        <SkinViewer3D
          skinUrl={signedIn ? skinTexture : null}
          slim={skin === null ? null : skin.variant === "slim"}
          capeUrl={signedIn ? capeTexture : null}
          width={size.width}
          height={size.height}
          zoom={CAMERA.zoom}
          referenceHeight={CAMERA.referenceHeight}
          nameTag={account?.name ?? t("nameTagSignedOut")}
          nameTagLogo={signedIn}
          label={t("modelLabel")}
          style={{ maxWidth: "none", filter: MODEL_SHADOW }}
        />
      )}
    </div>
  );
}

/** Layer above the canvas that lets the pointer through, except on the launch control. */
function LaunchLayer() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[16] flex flex-col items-center justify-center p-8">
      <div className="relative flex w-full max-w-[500px] flex-col items-center">
        <div className="shrink-0" style={FOOTPRINT} />
        <div className="pointer-events-auto absolute inset-x-0 bottom-2 flex justify-center px-4">
          <div className="max-w-xs sm:max-w-sm">
            <PlayButton />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlayPage() {
  return (
    <>
      <div className="relative h-full">
        <Model />
        <LaunchLayer />
      </div>
      <RailPanel>
        <PlayAside />
      </RailPanel>
    </>
  );
}
