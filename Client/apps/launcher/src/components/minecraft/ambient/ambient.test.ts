import { describe, expect, it } from "vitest";

import glanceJson from "@/assets/animations/glance.json";
import phoneJson from "@/assets/animations/phone.json";
import phoneRigJson from "@/assets/animations/phone.rig.json";
import pushupsJson from "@/assets/animations/pushups.json";
import pushupsRigJson from "@/assets/animations/pushups.rig.json";
import readingJson from "@/assets/animations/reading.json";
import readingRigJson from "@/assets/animations/reading.rig.json";
import sunbreakJson from "@/assets/animations/sunbreak.json";
import sunbreakRigJson from "@/assets/animations/sunbreak.rig.json";
import welcomeJson from "@/assets/animations/welcome.json";

import { CLIP_DURATIONS, IDLE_CLIP } from "./catalog";
import {
  BONE_NAMES,
  type ClipData,
  type Key,
  type Vec3,
  parseClip,
  parseForearmRig,
  parsePropRig,
  sampleKeys,
} from "./clip";
import {
  AmbientScheduler,
  type ClipId,
  SCENE_IDS,
  type SceneId,
  createScheduleMemory,
} from "./scheduler";

const keys = (...rows: number[][]) => rows as unknown as Key[];

describe("sampleKeys", () => {
  const out: Vec3 = [0, 0, 0];

  it("returns the key values exactly on the keys", () => {
    const k = keys([0, 1, 2, 3], [1, 4, 5, 6], [2, 7, 8, 9]);
    expect(sampleKeys(k, 1, false, false, out)).toEqual([4, 5, 6]);
    expect(sampleKeys(k, 0, false, false, out)).toEqual([1, 2, 3]);
  });

  it("is linear for evenly spaced linear data", () => {
    const k = keys([0, 0, 0, 0], [1, 10, 20, 30], [2, 20, 40, 60], [3, 30, 60, 90]);
    const [x, y, z] = sampleKeys(k, 1.5, false, false, out);
    expect(x).toBeCloseTo(15);
    expect(y).toBeCloseTo(30);
    expect(z).toBeCloseTo(45);
  });

  it("writes into the given vector and allocates nothing", () => {
    const k = keys([0, 0, 0, 0], [1, 1, 1, 1]);
    expect(sampleKeys(k, 0.5, false, false, out)).toBe(out);
  });

  it("interpolates scale linearly", () => {
    const k = keys([0, 0, 0, 0], [2, 2, 4, 8], [4, 4, 4, 4]);
    expect(sampleKeys(k, 1, false, true, out)).toEqual([1, 2, 4]);
  });

  it("holds the last key past the end instead of extrapolating", () => {
    const k = keys([0, 0, 0, 0], [1, 5, 5, 5], [2, 9, 9, 9]);
    expect(sampleKeys(k, 7, false, false, out)).toEqual([9, 9, 9]);
  });

  it("wraps the neighbours around for loops", () => {
    // Symmetric loop: the curve through the seam must be as smooth as everywhere else.
    const k = keys([0, 0, 0, 0], [1, 1, 0, 0], [2, 0, 0, 0], [3, -1, 0, 0], [4, 0, 0, 0]);
    const seamBefore = sampleKeys(k, 3.99, true, false, out)[0];
    const seamAfter = sampleKeys(k, 0.01, true, false, out)[0];
    expect(seamBefore).toBeLessThan(0);
    expect(seamAfter).toBeGreaterThan(0);
    expect(Math.abs(seamBefore + seamAfter)).toBeLessThan(0.05);
  });
});

describe("shipped clips", () => {
  const clips: Record<ClipId, ClipData> = {
    welcome: parseClip(welcomeJson),
    glance: parseClip(glanceJson),
    reading: parseClip(readingJson),
    sunbreak: parseClip(sunbreakJson),
    phone: parseClip(phoneJson),
    pushups: parseClip(pushupsJson),
  };
  const rigs = {
    reading: parsePropRig(readingRigJson, "reading"),
    sunbreak: parsePropRig(sunbreakRigJson, "sunbreak"),
    phone: parsePropRig(phoneRigJson, "phone"),
  };

  it("matches the durations the schedule plans with", () => {
    for (const [id, clip] of Object.entries(clips)) {
      expect(clip.duration, id).toBe(CLIP_DURATIONS[id as ClipId]);
      expect(clip.loop, id).toBe(false);
    }
    expect(IDLE_CLIP.loop).toBe(true);
  });

  it("starts and ends on the first frame of idle, so no blending is needed", () => {
    for (const [id, clip] of Object.entries(clips)) {
      for (const bone of BONE_NAMES) {
        for (const channel of ["position", "rotation"] as const) {
          const idleKeys = IDLE_CLIP.bones[bone]?.[channel];
          const clipKeys = clip.bones[bone]?.[channel];
          if (!idleKeys || !clipKeys) continue;
          const rest = idleKeys[0] as Key;
          for (const edge of [clipKeys[0], clipKeys[clipKeys.length - 1]] as Key[]) {
            for (const i of [1, 2, 3] as const) {
              expect(edge[i], `${id} ${bone} ${channel}`).toBeCloseTo(rest[i], 2);
            }
          }
        }
      }
    }
  });

  it("keeps every key inside the clip", () => {
    for (const [id, clip] of Object.entries(clips)) {
      const tracks = [...Object.values(clip.bones), ...Object.values(clip.props ?? {})];
      for (const track of tracks) {
        for (const channel of [track.position, track.rotation, track.scale]) {
          for (const key of channel ?? []) {
            expect(key[0], id).toBeGreaterThanOrEqual(0);
            expect(key[0], id).toBeLessThanOrEqual(clip.duration + 1e-6);
          }
        }
      }
    }
  });

  it("animates every prop group of the rigs and only uses atlas pieces that exist", () => {
    for (const [id, rig] of Object.entries(rigs)) {
      const clip = clips[id as SceneId];
      for (const [name, group] of Object.entries(rig.groups)) {
        expect(clip.props?.[name], `${id}/${name}`).toBeDefined();
        for (const cube of group.cubes) {
          for (const material of [cube.material, ...Object.values(cube.faces ?? {})]) {
            expect(rig.uv[material], `${id}/${name}/${material}`).toBeDefined();
          }
        }
        if (group.parent !== null && group.parent !== "head") {
          expect(rig.groups[group.parent], `${id}/${name} parent`).toBeDefined();
        }
      }
    }
  });

  it("gives the push-ups a pose for both forearms", () => {
    const arms = parseForearmRig(pushupsRigJson, "pushups");
    for (const [name, spec] of Object.entries(arms.forearms)) {
      expect(clips.pushups.bones[name], name).toBeDefined();
      expect(["leftArm", "rightArm"]).toContain(spec.source);
    }
  });

  it("rejects damaged clips", () => {
    expect(() => parseClip({ name: "x", duration: 1, loop: false, bones: {} })).toThrow();
    expect(() => parseClip(null)).toThrow();
  });
});

/** Deterministic random numbers (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Pick {
  at: number;
  id: ClipId;
}

/** Runs the scheduler like the animation does: asks on every 4 s boundary, a pick runs through. */
function simulate(seed: number, minutes: number, busy: (now: number) => boolean = () => false) {
  const scheduler = new AmbientScheduler(createScheduleMemory(), CLIP_DURATIONS, seeded(seed));
  const picks: Pick[] = [];
  let now = 0;
  let freeAt = 0;
  while (now < minutes * 60) {
    if (now >= freeAt) {
      const id = scheduler.next(now, busy(now));
      if (id !== null) {
        picks.push({ at: now, id });
        freeAt = now + 4 + CLIP_DURATIONS[id];
      }
    }
    now += 4;
  }
  return picks;
}

describe("AmbientScheduler", () => {
  it("waves once at the very start, then not again in the same session", () => {
    const memory = createScheduleMemory();
    const first = new AmbientScheduler(memory, CLIP_DURATIONS, seeded(1));
    expect(first.next(0, false)).toBe("welcome");
    const remounted = new AmbientScheduler(memory, CLIP_DURATIONS, seeded(2));
    expect(remounted.next(0, false)).not.toBe("welcome");
  });

  it("shows every scene once per round, never one twice in a row", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const scenes = simulate(seed, 120)
        .map((pick) => pick.id)
        .filter((id): id is SceneId => (SCENE_IDS as readonly string[]).includes(id));
      expect(scenes.length).toBeGreaterThanOrEqual(12);
      for (let round = 0; round + 4 <= scenes.length; round += 4) {
        expect(new Set(scenes.slice(round, round + 4)).size, `seed ${seed}`).toBe(4);
      }
      scenes.forEach((id, i) => {
        if (i > 0) expect(id, `seed ${seed}`).not.toBe(scenes[i - 1]);
      });
    }
  });

  it("spreads a round of four scenes over roughly eight minutes", () => {
    const rounds: number[] = [];
    for (let seed = 1; seed <= 30; seed++) {
      const scenes = simulate(seed, 60).filter((pick) => SCENE_IDS.includes(pick.id as SceneId));
      const first = scenes[0];
      const fifth = scenes[4];
      if (first && fifth) rounds.push((fifth.at - first.at) / 60);
    }
    const mean = rounds.reduce((sum, minutes) => sum + minutes, 0) / rounds.length;
    expect(mean).toBeGreaterThan(6);
    expect(mean).toBeLessThan(10);
  });

  it("leaves calm time between clips and looks around between the scenes", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const picks = simulate(seed, 60);
      picks.forEach((pick, i) => {
        const previous = picks[i - 1];
        if (!previous) return;
        expect(pick.at - previous.at, `seed ${seed}`).toBeGreaterThanOrEqual(
          4 + CLIP_DURATIONS[previous.id] + 10,
        );
      });
      expect(picks.filter((pick) => pick.id === "glance").length).toBeGreaterThanOrEqual(8);
    }
  });

  it("never starts a scene during the first 45 seconds", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const early = simulate(seed, 1).filter((pick) => pick.at < 44);
      expect(early.every((pick) => pick.id === "welcome" || pick.id === "glance")).toBe(true);
    }
  });

  it("holds everything back while the user is busy and goes on afterwards", () => {
    const picks = simulate(3, 20, (now) => now >= 100 && now < 400);
    expect(picks.filter((pick) => pick.at >= 100 && pick.at < 400)).toEqual([]);
    expect(picks.some((pick) => pick.at >= 400)).toBe(true);
  });
});
