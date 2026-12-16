/*
 * Play tab: player model with its name tag and the launch control over its legs.
 * Adapted from the NoRisk Client launcher (src/components/tabs/PlayTab.tsx,
 * launcher/PlayerActionsDisplay.tsx and launcher/PlayerRig.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Signed out, the model is the neutral
 * silhouette (no Mojang skin) and the name tag asks to sign in; signed in, it wears the
 * account's own skin and cape under its real name.
 */
import { useTranslation } from "react-i18next";

import { RailPanel } from "@/components/layout/Rail";
import { SkinViewer3D } from "@/components/minecraft/SkinViewer3D";
import { activeSkin, useActiveAccount, useTextureUrl } from "@/features/accounts/queries";
import { PlayButton } from "@/features/launch/PlayButton";
import { PlayAside } from "@/pages/play/PlayAside";

const RIG_WIDTH = 225;
const RIG_HEIGHT = 450;
const CANVAS_WIDTH = 420;
const CANVAS_HEIGHT = 540;
const RIG_SHADOW = "drop-shadow(5px 10px 5px rgba(0,0,0,0.75))";

function PlayerRig() {
  const { t } = useTranslation("play");
  const account = useActiveAccount();
  const skin = activeSkin(account);
  const cape = account?.capes.find((c) => c.active) ?? null;
  const { data: skinUrl } = useTextureUrl(skin?.url ?? null);
  const { data: capeUrl } = useTextureUrl(cape?.url ?? null);
  return (
    <div className="relative shrink-0" style={{ width: RIG_WIDTH, height: RIG_HEIGHT }}>
      <SkinViewer3D
        skinUrl={account === null ? null : (skinUrl ?? null)}
        slim={skin === null ? null : skin.variant === "slim"}
        capeUrl={account === null ? null : (capeUrl ?? null)}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        zoom={0.74}
        nameTag={account?.name ?? t("nameTagSignedOut")}
        nameTagLogo={account !== null}
        label={t("modelLabel")}
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          maxWidth: "none",
          filter: RIG_SHADOW,
        }}
      />
    </div>
  );
}

function PlayPageContent() {
  return (
    <div className="relative flex h-full">
      <div className="relative z-[15] flex grow flex-col items-center justify-center p-8">
        <div className="relative z-10">
          <div className="flex flex-col items-center">
            <div className="relative flex w-full max-w-[500px] flex-col items-center">
              <PlayerRig />
              <div className="absolute inset-x-0 bottom-2 flex justify-center px-4">
                <div className="max-w-xs sm:max-w-sm">
                  <PlayButton />
                </div>
              </div>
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
