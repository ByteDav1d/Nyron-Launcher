/**
 * Offline Iconify icon: renders from the bundled subset (lib/icon-bundle.ts, regenerate with
 * `pnpm --filter @nyron/launcher icons`). Never fetches icons from the network.
 */
import "@/lib/icon-bundle";

export { Icon } from "@iconify/react/offline";
