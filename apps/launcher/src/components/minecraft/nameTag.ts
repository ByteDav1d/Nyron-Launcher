/**
 * Name tag that hangs above the player model and turns with it.
 *
 * skinview3d's own tag is a sprite that always faces the camera. This one is a flat board in
 * the scene: two planes back to back, so it reads correctly from the front and from behind
 * and turns with the model while the user drags it around. Signed in, the Nyron logo stands
 * left of the name. Colours and the face come from the design tokens (styles/tokens.css).
 */
import {
  CanvasTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";

import logoUrl from "@/assets/brand/nyron-logo.png";

/** Height of the board in model units (the player is 32 units tall). */
const WORLD_HEIGHT = 3.2;

/** Canvas metrics in pixels: painted larger than shown and filtered down, so it stays sharp. */
export const NAME_TAG_METRICS = {
  height: 72,
  paddingX: 18,
  icon: 60,
  gap: 10,
  fontSize: 44,
} as const;

export interface NameTagLayout {
  width: number;
  height: number;
  iconX: number;
  iconY: number;
  textX: number;
}

/** Canvas size and positions for a name of `textWidth` pixels, with or without the logo. */
export function layoutNameTag(textWidth: number, withIcon: boolean): NameTagLayout {
  const { height, paddingX, icon, gap } = NAME_TAG_METRICS;
  const iconBlock = withIcon ? icon + gap : 0;
  return {
    width: Math.ceil(paddingX * 2 + iconBlock + Math.max(0, textWidth)),
    height,
    iconX: paddingX,
    iconY: (height - icon) / 2,
    textX: paddingX + iconBlock,
  };
}

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

let logo: Promise<HTMLImageElement | null> | null = null;

/** The logo, decoded once for every tag; `null` if it cannot be loaded. */
function loadLogo(): Promise<HTMLImageElement | null> {
  logo ??= (async () => {
    const image = new Image();
    image.src = logoUrl;
    try {
      await image.decode();
      return image;
    } catch {
      return null;
    }
  })();
  return logo;
}

async function loadFont(font: string, text: string): Promise<void> {
  try {
    await document.fonts.load(font, text);
  } catch {
    // Painted with the fallback face instead.
  }
}

export class NameTag extends Group {
  private readonly text: string;
  private readonly withIcon: boolean;
  private readonly font: string;
  private readonly geometry = new PlaneGeometry(1, 1);
  private readonly material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  private readonly faces: readonly Mesh[];
  private disposed = false;

  constructor(text: string, withIcon: boolean) {
    super();
    this.text = text;
    this.withIcon = withIcon;
    this.font = `${NAME_TAG_METRICS.fontSize}px ${token("--nyr-font-body") || "monospace"}`;
    const front = new Mesh(this.geometry, this.material);
    const back = new Mesh(this.geometry, this.material);
    back.rotation.y = Math.PI;
    this.faces = [front, back];
    this.add(front, back);
    this.paint(null);
    void this.paintWhenReady();
  }

  /** Repaints once the pixel face and the logo are loaded. */
  private async paintWhenReady(): Promise<void> {
    const [image] = await Promise.all([
      this.withIcon ? loadLogo() : Promise.resolve(null),
      loadFont(this.font, this.text),
    ]);
    if (!this.disposed) this.paint(image);
  }

  private paint(image: HTMLImageElement | null): void {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx === null) return;
    ctx.font = this.font;
    const metrics = ctx.measureText(this.text);
    const layout = layoutNameTag(metrics.width, this.withIcon);
    canvas.width = layout.width;
    canvas.height = layout.height;

    ctx.fillStyle = token("--nyr-name-tag-bg");
    ctx.fillRect(0, 0, layout.width, layout.height);
    if (image !== null) {
      ctx.imageSmoothingQuality = "high";
      const size = NAME_TAG_METRICS.icon;
      ctx.drawImage(image, layout.iconX, layout.iconY, size, size);
    }
    ctx.font = this.font;
    ctx.fillStyle = token("--nyr-text-1");
    const baseline =
      (layout.height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    ctx.fillText(this.text, layout.textX, baseline);

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    this.material.map?.dispose();
    this.material.map = texture;
    this.material.needsUpdate = true;

    const width = (layout.width / layout.height) * WORLD_HEIGHT;
    for (const face of this.faces) face.scale.set(width, WORLD_HEIGHT, 1);
  }

  /** Fades the tag; fully transparent it is not drawn at all. */
  setOpacity(opacity: number): void {
    this.material.opacity = opacity;
    this.visible = opacity > 0.01;
  }

  /** Frees the GPU resources; the tag must be removed from the scene first. */
  dispose(): void {
    this.disposed = true;
    this.material.map?.dispose();
    this.material.dispose();
    this.geometry.dispose();
  }
}
