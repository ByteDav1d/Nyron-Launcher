import type { LoaderKind, ProfileEntry } from "@/lib/ipc/bindings";

/** Wizard order (like the reference: vanilla first, then the popular loaders). */
export const LOADER_KINDS: readonly LoaderKind[] = [
  "vanilla",
  "fabric",
  "forge",
  "neoforge",
  "quilt",
];

export const LOADER_COLOR: Record<LoaderKind, string> = {
  vanilla: "var(--nyr-loader-vanilla)",
  fabric: "var(--nyr-loader-fabric)",
  quilt: "var(--nyr-loader-quilt)",
  neoforge: "var(--nyr-loader-neoforge)",
  forge: "var(--nyr-loader-forge)",
};

/** Display names are product names and therefore not translated. */
export const LOADER_NAME: Record<LoaderKind, string> = {
  vanilla: "Vanilla",
  fabric: "Fabric",
  quilt: "Quilt",
  neoforge: "NeoForge",
  forge: "Forge",
};

/** "Fabric 0.20.1", "Vanilla". Forge ids carry the Minecraft version as prefix. */
export function loaderLabel(profile: Pick<ProfileEntry, "loader" | "minecraft_version">): string {
  const { kind, version } = profile.loader;
  if (version === null) return LOADER_NAME[kind];
  const short = version.startsWith(`${profile.minecraft_version}-`)
    ? version.slice(profile.minecraft_version.length + 1)
    : version;
  return `${LOADER_NAME[kind]} ${short}`;
}

/** Name suggestion of the wizard: "Fabric 26.4" or "Minecraft 26.4". */
export function suggestedName(loader: LoaderKind, minecraftVersion: string): string {
  return loader === "vanilla"
    ? `Minecraft ${minecraftVersion}`
    : `${LOADER_NAME[loader]} ${minecraftVersion}`;
}
