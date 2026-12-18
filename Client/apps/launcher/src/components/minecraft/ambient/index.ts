import { AvatarAnimation, type Stage } from "./AvatarAnimation";
import { CLIP_DURATIONS, IDLE_CLIP, prepareClip } from "./catalog";
import { AmbientScheduler, createScheduleMemory } from "./scheduler";

/** Survives the page being left and opened again: no second wave, the round goes on. */
const memory = createScheduleMemory();

/**
 * The animation for the Play page's model: breathing, a look around now and then, and one of
 * four long scenes every minute or two (see `scheduler.ts`). `isBusy` holds clips back while
 * the user turns the model.
 */
export function createAvatarAnimation(isBusy: () => boolean, stage: Stage): AvatarAnimation {
  return new AvatarAnimation({
    idle: IDLE_CLIP,
    scheduler: new AmbientScheduler(memory, CLIP_DURATIONS),
    prepare: prepareClip,
    isBusy,
    stage,
  });
}

export type { AvatarAnimation, Stage } from "./AvatarAnimation";
