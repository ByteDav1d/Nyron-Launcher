/**
 * When the player model does something besides breathing.
 *
 * The model always idles (a four second loop). On top of that, at the boundary of that loop:
 * - `welcome` waves once per app session,
 * - `glance` (12 s) looks around every so often so the figure never feels frozen,
 * - one of four long scenes starts every ~90 s of calm. They are dealt from a shuffled bag,
 *   so all four show up once per round (~8 minutes) and none repeats before the others.
 *
 * Times are animation seconds, i.e. they stand still while the window is hidden. The
 * scheduler is pure (no timers, injectable random), so it is tested without a renderer.
 */
export type SceneId = "reading" | "sunbreak" | "phone" | "pushups";
export type ClipId = "welcome" | "glance" | SceneId;

export const SCENE_IDS: readonly SceneId[] = ["reading", "sunbreak", "phone", "pushups"];

/** The long scenes (as opposed to the short welcome and glance). */
export function isScene(id: ClipId): id is SceneId {
  return (SCENE_IDS as readonly ClipId[]).includes(id);
}

/** `[min, max]` in seconds. */
type Range = readonly [number, number];

export interface ScheduleConfig {
  /** Length of the idle loop; clips only start on its boundary. */
  boundary: number;
  /** Calm time after any clip before the next one may start. */
  pause: number;
  glanceFirst: Range;
  /** Calm time after a glance until the next one is due. */
  glanceGap: Range;
  sceneFirst: Range;
  /** Calm time after a scene until the next one is due. */
  sceneGap: Range;
}

export const DEFAULT_SCHEDULE: ScheduleConfig = {
  boundary: 4,
  pause: 10,
  glanceFirst: [16, 28],
  glanceGap: [30, 60],
  sceneFirst: [45, 75],
  sceneGap: [70, 110],
};

/** What survives a remount of the page (leaving and coming back must not wave again). */
export interface ScheduleMemory {
  welcomePlayed: boolean;
  /** Scenes of the current round not yet shown. */
  bag: SceneId[];
  last: SceneId | null;
}

export function createScheduleMemory(): ScheduleMemory {
  return { welcomePlayed: false, bag: [], last: null };
}

export class AmbientScheduler {
  private calmUntil = 0;
  private glanceAt: number;
  private sceneAt: number;

  constructor(
    private readonly memory: ScheduleMemory,
    private readonly durations: Readonly<Record<ClipId, number>>,
    private readonly random: () => number = Math.random,
    private readonly config: ScheduleConfig = DEFAULT_SCHEDULE,
  ) {
    this.glanceAt = this.between(config.glanceFirst);
    this.sceneAt = this.between(config.sceneFirst);
  }

  /**
   * Asks, on the idle loop's boundary at animation time `now`, which clip to start next.
   * `busy` (the user drags the model, a clip is loading or running) postpones everything.
   */
  next(now: number, busy: boolean): ClipId | null {
    if (busy || now < this.calmUntil) return null;
    if (!this.memory.welcomePlayed) {
      this.memory.welcomePlayed = true;
      return this.begin("welcome", now);
    }
    if (now >= this.sceneAt) return this.begin(this.drawScene(), now);
    if (now >= this.glanceAt) return this.begin("glance", now);
    return null;
  }

  private begin(id: ClipId, now: number): ClipId {
    const { config } = this;
    // The clip starts on the next boundary at the latest and then runs for its duration.
    this.calmUntil = now + config.boundary + this.durations[id] + config.pause;
    if (id === "glance") this.glanceAt = this.calmUntil + this.between(config.glanceGap);
    else if (id !== "welcome") this.sceneAt = this.calmUntil + this.between(config.sceneGap);
    // Never directly after another clip; scenes keep their own rhythm, glances yield to them.
    this.glanceAt = Math.max(this.glanceAt, this.calmUntil);
    this.sceneAt = Math.max(this.sceneAt, this.calmUntil);
    return id;
  }

  private drawScene(): SceneId {
    const { memory } = this;
    if (memory.bag.length === 0) {
      memory.bag = this.shuffle(SCENE_IDS);
      // A new round never opens with the scene that closed the last one.
      if (memory.bag.length > 1 && memory.bag[memory.bag.length - 1] === memory.last) {
        const swap = Math.floor(this.random() * (memory.bag.length - 1));
        const other = memory.bag[swap];
        const tail = memory.bag[memory.bag.length - 1];
        if (other !== undefined && tail !== undefined) {
          memory.bag[swap] = tail;
          memory.bag[memory.bag.length - 1] = other;
        }
      }
    }
    const id = memory.bag.pop();
    if (id === undefined) throw new Error("scene bag is empty");
    memory.last = id;
    return id;
  }

  private shuffle<T>(items: readonly T[]): T[] {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      const a = out[i];
      const b = out[j];
      if (a !== undefined && b !== undefined) {
        out[i] = b;
        out[j] = a;
      }
    }
    return out;
  }

  private between([min, max]: Range): number {
    return min + this.random() * (max - min);
  }
}
