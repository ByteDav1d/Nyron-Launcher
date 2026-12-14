import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/cn";

export function Spinner({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      size={size}
      strokeWidth={1.75}
      className={cn("animate-spin-nyr text-primary", className)}
    />
  );
}
