/**
 * The one animation the Play page's player model runs for as long as it is on screen.
 *
 * It breathes (idle loop) and, when the schedule says so, plays a clip on top: a clip starts
 * and ends exactly on the first frame of the idle loop, so no blending is needed. Clips are
 * loaded ahead (the scheduler decides on one boundary, it starts on the next), so playback
 * never waits for a download or a decode.
 *
 * Time is the renderer's own: nothing advances (and nothing is sampled) while skinview3d's
 * render loop is paused, and a long gap between frames never makes a clip jump.
 */
import { PlayerAnimation, type PlayerObject } from "skinview3d";

import { ActiveClip, poseNode } from "./ActiveClip";
import type { PreparedClip } from "./catalog";
import { type ClipData, sampleKeys } from "./clip";
import { type AmbientScheduler, type ClipId, isScene } from "./scheduler";

/** Longest step one frame may advance the clocks (a stalled tab must not skip a scene). */
const MAX_STEP = 0.1;

/** Rest position of every group the clips pose (the neck pivots the body, see `pose`). */
const PIVOTS = [
  ["head", [0, 0, 0]],
  ["body", [0, 0, 0]],
  ["rightArm", [-5, -2, 0]],
  ["leftArm", [5, -2, 0]],
  ["rightLeg", [-1.9, -12, 0]],
  ["leftLeg", [1.9, -12, 0]],
] as const;

/**
 * Turn of the model (radians) while a clip plays, where the default view hides the point:
 * push-ups are seen from the side, head to the right.
 */
const CLIP_TURN: Readonly<Partial<Record<ClipId, number>>> = { pushups: 1.25 };

/** How fast turn and name tag follow their targets (per second; ~95 % after a second). */
const EASE_RATE = 3;

const scratch: [number, number, number] = [0, 0, 0];

/** What the animation moves outside the player itself. */
export interface Stage {
  /** The turn the model stands in while idling. */
  readonly baseTurn: number;
  setTurn(radians: number): void;
  /** The name tag floats at standing height; it fades out during the long scenes. */
  setLabelOpacity(opacity: number): void;
}

export interface AvatarAnimationOptions {
  readonly idle: ClipData;
  readonly scheduler: AmbientScheduler;
  /** Loads a clip; a rejection skips that clip, the figure just keeps breathing. */
  readonly prepare: (id: ClipId) => Promise<PreparedClip>;
  /** True while the user holds or has just let go of the model. */
  readonly isBusy: () => boolean;
  readonly stage: Stage;
}

export class AvatarAnimation extends PlayerAnimation {
  private readonly idle: ClipData;
  private readonly scheduler: AmbientScheduler;
  private readonly prepare: (id: ClipId) => Promise<PreparedClip>;
  private readonly isBusy: () => boolean;
  private readonly stage: Stage;
  private turn: number;
  private label = 1;
  private active: ActiveClip | null = null;
  private queued: PreparedClip | null = null;
  private loading = false;
  private disposed = false;
  private started = false;
  /** Animation seconds since creation; the scheduler's clock. */
  private now = 0;
  private idleTime = 0;

  constructor(options: AvatarAnimationOptions) {
    super();
    this.idle = options.idle;
    this.scheduler = options.scheduler;
    this.prepare = options.prepare;
    this.isBusy = options.isBusy;
    this.stage = options.stage;
    this.turn = options.stage.baseTurn;
  }

  /** Name of the running clip, `null` while idling. */
  get playing(): ClipId | null {
    return this.active?.prepared.id ?? null;
  }

  /** Removes everything a clip added to the model. Call before dropping the animation. */
  dispose(): void {
    this.disposed = true;
    this.queued = null;
    this.active?.dispose();
    this.active = null;
    this.stage.setTurn(this.stage.baseTurn);
    this.stage.setLabelOpacity(1);
  }

  protected override animate(player: PlayerObject, delta: number): void {
    if (this.disposed) return;
    const step = Math.min(delta, MAX_STEP);
    this.now += step;

    let boundary = !this.started;
    this.started = true;
    const active = this.active;
    if (active) {
      active.time += step;
      const { duration } = active.prepared.clip;
      if (active.time >= duration) {
        this.idleTime = active.time - duration;
        active.dispose();
        this.active = null;
        boundary = true;
      }
    } else {
      this.idleTime += step;
      const { duration } = this.idle;
      if (this.idleTime >= duration) {
        this.idleTime %= duration;
        boundary = true;
      }
    }
    if (boundary) this.onBoundary(player);

    const running = this.active;
    if (running) {
      this.pose(player, running.prepared.clip, running.time, running);
    } else {
      this.pose(player, this.idle, this.idleTime, null);
    }
    this.follow(step);
  }

  /** Eases the model's turn and the name tag towards what the running clip wants. */
  private follow(step: number): void {
    const id = this.active?.prepared.id ?? null;
    const wantTurn = (id === null ? undefined : CLIP_TURN[id]) ?? this.stage.baseTurn;
    const wantLabel = id !== null && isScene(id) ? 0 : 1;
    const k = 1 - Math.exp(-step * EASE_RATE);
    if (Math.abs(wantTurn - this.turn) > 1e-3) {
      this.turn += (wantTurn - this.turn) * k;
      this.stage.setTurn(this.turn);
    }
    if (Math.abs(wantLabel - this.label) > 1e-3) {
      this.label += (wantLabel - this.label) * k;
      this.stage.setLabelOpacity(this.label);
    }
  }

  /** The idle loop is at its first frame: start the loaded clip or ask for the next one. */
  private onBoundary(player: PlayerObject): void {
    if (this.queued) {
      if (this.isBusy()) return;
      const prepared = this.queued;
      this.queued = null;
      try {
        this.active = new ActiveClip(player, prepared, this.idleTime);
      } catch {
        // A damaged clip is skipped; the figure keeps breathing.
        this.active = null;
      }
      return;
    }
    if (this.loading) return;
    const id = this.scheduler.next(this.now, this.isBusy());
    if (id === null) return;
    this.loading = true;
    this.prepare(id)
      .then((prepared) => {
        if (!this.disposed) this.queued = prepared;
      })
      .catch(() => {
        // Decorative: a clip that does not load is simply not shown this round.
      })
      .finally(() => {
        this.loading = false;
      });
  }

  private pose(
    player: PlayerObject,
    clip: ClipData,
    time: number,
    active: ActiveClip | null,
  ): void {
    const { skin } = player;
    const { bones, loop } = clip;
    const root = bones["root"];
    if (root === undefined) return;
    const lift = sampleKeys(root.position, time, loop, false, scratch)[1];
    for (const [name, origin] of PIVOTS) {
      const track = bones[name];
      if (track === undefined) continue;
      const part = skin[name];
      poseNode(part, track, origin, time, loop);
      part.position.y += lift;
    }
    // skinview3d's body turns around its centre, the clips around the neck: the cape follows
    // the neck, then the body is moved down to its centre.
    const torso = skin.body;
    const { cape } = player;
    cape.position.set(0, 0, -2).applyQuaternion(torso.quaternion).add(torso.position);
    cape.position.y += skin.position.y;
    cape.rotation.set(0.06 * Math.PI, Math.PI, 0);
    cape.quaternion.premultiply(torso.quaternion);
    torso.translateY(-6);
    active?.poseExtras(lift);
  }
}
