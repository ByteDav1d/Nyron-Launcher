/**
 * One running scene clip: the props and (for push-ups) the split forearms it adds to the
 * player, their per-frame pose and their removal. Everything it creates is released by
 * `dispose()`; the player is back to what skinview3d built.
 *
 * Adapted from the player module delivered with the Blockbench export (`Spieleranimation.js`).
 */
import {
  BoxGeometry,
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  type Object3D,
  Texture,
} from "three";
import type { PlayerObject } from "skinview3d";

import type { PreparedClip } from "./catalog";
import {
  type Forearm,
  type PropCube,
  type PropGroup,
  type PropRig,
  type Track,
  type Vec3,
  sampleKeys,
} from "./clip";

const RAD = Math.PI / 180;
const ATLAS_SIZE = 256;
/** Order of the faces of a three.js box. */
const FACES = ["west", "east", "up", "down", "north", "south"] as const;
/** Scale below which a prop is invisible anyway; it is then not drawn at all. */
const HIDDEN_SCALE = 0.002;

const scratch: Vec3 = [0, 0, 0];

/** Applies a track to a node: position (added to `origin`), rotation `ZYX`, scale. */
export function poseNode(
  node: Object3D,
  track: Track,
  origin: readonly [number, number, number],
  time: number,
  loop: boolean,
): void {
  sampleKeys(track.position, time, loop, false, scratch);
  node.position.set(origin[0] + scratch[0], origin[1] + scratch[1], origin[2] + scratch[2]);
  if (track.rotation) {
    sampleKeys(track.rotation, time, loop, false, scratch);
    node.rotation.set(scratch[0] * RAD, scratch[1] * RAD, scratch[2] * RAD, "ZYX");
  }
  if (track.scale) {
    sampleKeys(track.scale, time, loop, true, scratch);
    node.scale.set(scratch[0], scratch[1], scratch[2]);
  }
}

function atlasRect(rig: PropRig, material: string): readonly [number, number, number, number] {
  const rect = rig.uv[material];
  if (rect === undefined) throw new RangeError(`unknown prop material "${material}"`);
  return rect;
}

/** One indexed mesh for all boxes of a group; every face reads its own piece of the atlas. */
function buildGeometry(cubes: readonly PropCube[], rig: PropRig): BufferGeometry {
  const vertices: number[] = [];
  const coords: number[] = [];
  const indices: number[] = [];
  for (const cube of cubes) {
    const box = new BoxGeometry(cube.size[0], cube.size[1], cube.size[2]);
    const [rx, ry, rz] = cube.rotation ?? [0, 0, 0];
    box.applyMatrix4(
      new Matrix4().makeRotationFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, "ZYX")),
    );
    box.translate(cube.center[0], cube.center[1], cube.center[2]);
    const base = vertices.length / 3;
    for (const value of box.attributes["position"]?.array ?? []) vertices.push(value);
    for (const index of box.index?.array ?? []) indices.push(base + index);
    for (const face of FACES) {
      const [x0, y0, x1, y1] = atlasRect(rig, cube.faces?.[face] ?? cube.material);
      coords.push(
        x0 / ATLAS_SIZE,
        1 - y0 / ATLAS_SIZE,
        x1 / ATLAS_SIZE,
        1 - y0 / ATLAS_SIZE,
        x0 / ATLAS_SIZE,
        1 - y1 / ATLAS_SIZE,
        x1 / ATLAS_SIZE,
        1 - y1 / ATLAS_SIZE,
      );
    }
    box.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(coords, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

interface Prop {
  readonly node: Mesh;
  readonly group: PropGroup;
  readonly track: Track;
}

interface SplitArm {
  readonly node: Group;
  readonly name: string;
  readonly spec: Forearm;
}

export class ActiveClip {
  private readonly cleanup: (() => void)[] = [];
  private readonly props: Prop[] = [];
  private armCleanup: (() => void)[] = [];
  private forearms: SplitArm[] = [];
  private splitFor: string | null = null;
  /** Seconds since the clip started. */
  time: number;

  constructor(
    private readonly player: PlayerObject,
    readonly prepared: PreparedClip,
    time: number,
  ) {
    this.time = time;
    try {
      if (prepared.props) this.attachProps(prepared.props.rig, prepared.props.atlas);
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  /** Poses forearms and props; the player's own groups are posed by the caller. */
  poseExtras(lift: number): void {
    const { clip, arms } = this.prepared;
    const { skin } = this.player;
    if (arms && this.splitFor !== skin.modelType) this.splitArms(arms.forearms);
    for (const { node, name, spec } of this.forearms) {
      const track = clip.bones[name];
      if (track === undefined) continue;
      poseNode(node, track, spec.origin, this.time, false);
      node.position.y += lift - 24;
    }
    for (const { node, group, track } of this.props) {
      poseNode(node, track, group.origin, this.time, false);
      if (group.parent === null) node.position.y -= 16;
      if (track.scale) node.visible = node.scale.x > HIDDEN_SCALE;
    }
  }

  dispose(): void {
    this.armCleanup
      .splice(0)
      .reverse()
      .forEach((fn) => {
        fn();
      });
    this.cleanup
      .splice(0)
      .reverse()
      .forEach((fn) => {
        fn();
      });
    this.props.length = 0;
    this.forearms = [];
    this.splitFor = null;
  }

  private attachProps(rig: PropRig, atlas: HTMLImageElement): void {
    const texture = new Texture(atlas);
    texture.minFilter = NearestFilter;
    texture.magFilter = NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    const material = new MeshStandardMaterial({ map: texture, alphaTest: 0.5 });
    this.cleanup.push(() => {
      material.dispose();
      texture.dispose();
    });
    const propTracks = this.prepared.clip.props;
    const nodes = new Map<string, Mesh>();
    for (const [name, group] of Object.entries(rig.groups)) {
      const track = propTracks?.[name];
      if (track === undefined) throw new RangeError(`clip has no track for prop "${name}"`);
      const node = new Mesh(buildGeometry(group.cubes, rig), material);
      node.name = name;
      nodes.set(name, node);
      this.props.push({ node, group, track });
      this.cleanup.push(() => {
        node.removeFromParent();
        node.geometry.dispose();
      });
    }
    for (const [name, group] of Object.entries(rig.groups)) {
      const node = nodes.get(name);
      if (node === undefined) continue;
      const parent: Object3D =
        group.parent === "head"
          ? this.player.skin.head
          : ((group.parent === null ? undefined : nodes.get(group.parent)) ?? this.player);
      parent.add(node);
    }
  }

  /**
   * Cuts each arm (and its sleeve) at the elbow into two meshes sharing the live skin
   * materials, so the account's own pixels are never copied. Redone when the arm model
   * (classic/slim) changes while the clip runs.
   */
  private splitArms(specs: Readonly<Record<string, Forearm>>): void {
    this.armCleanup
      .splice(0)
      .reverse()
      .forEach((fn) => {
        fn();
      });
    this.forearms = [];
    const { skin } = this.player;
    this.splitFor = skin.modelType;
    for (const [name, spec] of Object.entries(specs)) {
      const arm = skin[spec.source];
      const forearm = new Group();
      forearm.name = name;
      skin.add(forearm);
      this.armCleanup.push(() => {
        forearm.removeFromParent();
      });
      this.forearms.push({ node: forearm, name, spec });
      const pivot = arm.innerLayer.parent;
      if (pivot === null) continue;
      const pivotVisible = pivot.visible;
      pivot.visible = false;
      this.armCleanup.push(() => {
        pivot.visible = pivotVisible;
      });
      for (const layer of [arm.innerLayer, arm.outerLayer]) {
        if (!(layer instanceof Mesh)) continue;
        for (const lower of [false, true]) {
          const geometry = (layer.geometry as BufferGeometry).clone();
          const uv = geometry.getAttribute("uv");
          for (const face of [0, 1, 4, 5]) {
            const i = face * 4;
            const middle = (uv.getY(i) + uv.getY(i + 2)) / 2;
            const start = lower ? i : i + 2;
            uv.setY(start, middle);
            uv.setY(start + 1, middle);
          }
          const segment = new Mesh(geometry, layer.material);
          segment.visible = pivotVisible && layer.visible;
          segment.scale.copy(layer.scale);
          segment.scale.y -= spec.lowerRows;
          segment.position.set(pivot.position.x, lower ? -3 : -1, 0);
          (lower ? forearm : arm).add(segment);
          this.armCleanup.push(() => {
            segment.removeFromParent();
            geometry.dispose();
          });
        }
      }
    }
  }
}
