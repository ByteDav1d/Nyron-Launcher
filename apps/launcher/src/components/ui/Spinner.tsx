import { Icon } from "@/components/ui/Icon";

import { cn } from "@/lib/cn";

export function Spinner({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <Icon
      icon="svg-spinners:ring-resize"
      aria-hidden="true"
      width={size}
      height={size}
      className={cn(" text-primary", className)}
    />
  );
}
