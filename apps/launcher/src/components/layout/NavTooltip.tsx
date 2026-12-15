import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactNode } from "react";

/**
 * Sidebar tooltip (design kit 4): glass tile right of the button (+12 px), vertically centred,
 * fades and slides in from the left. Appears without delay, like the reference.
 */
export function NavTooltip({
  label,
  hint,
  children,
}: {
  label: string;
  /** Secondary line, e.g. the keyboard shortcut. */
  hint?: string;
  children: ReactNode;
}) {
  return (
    <RadixTooltip.Root delayDuration={0}>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side="right"
          sideOffset={12}
          className="glass-panel nav-tooltip relative z-(--nyr-z-tooltip) overflow-hidden rounded-md border-2 border-primary/50 border-b-primary-dark bg-primary/20 px-4 py-2 text-white shadow-[0_4px_0_rgb(0_0_0/0.2),0_6px_10px_rgb(0_0_0/0.25),var(--nyr-inner-3d)] text-shadow-hard-sm"
        >
          <span aria-hidden="true" className="absolute inset-0 bg-(image:--nyr-sheen) opacity-20" />
          <span className="relative flex items-baseline gap-2.5 whitespace-nowrap">
            <span className="font-display text-base tracking-wide uppercase">{label}</span>
            {hint !== undefined && (
              <span className="font-mono text-[11px] text-white/60 [text-shadow:none]">{hint}</span>
            )}
          </span>
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
