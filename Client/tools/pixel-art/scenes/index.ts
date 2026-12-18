/* Every scene the renderer knows. Add new ones here. */
import type { Scene } from "../lib/scene.ts";
import { founderPoses } from "./founder-poses.ts";
import { holidayStrip } from "./holiday-strip.ts";
import { welcomeWave } from "./welcome-wave.ts";
import { winterForest } from "./winter-forest.ts";

export const SCENES: Scene[] = [founderPoses, holidayStrip, welcomeWave, winterForest];
