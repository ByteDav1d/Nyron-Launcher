import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon shown left of the label (18 px lucide icon). */
  icon?: ReactNode;
  loading?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-bg-2 border-primary text-text-1 shadow-[inset_0_-2px_0_var(--nyr-primary)] enabled:hover:bg-bg-3 enabled:hover:shadow-[var(--nyr-glow),inset_0_-2px_0_var(--nyr-primary)] enabled:active:bg-primary-soft",
  secondary:
    "bg-bg-2 border-border-strong text-text-1 shadow-[inset_0_-2px_0_var(--nyr-border-strong)] enabled:hover:bg-bg-3 enabled:hover:border-text-3 enabled:active:bg-bg-1",
  ghost:
    "bg-transparent border-transparent text-text-2 enabled:hover:bg-bg-3 enabled:hover:text-text-1 enabled:active:bg-bg-2",
  danger:
    "bg-bg-2 border-danger text-danger shadow-[inset_0_-2px_0_var(--nyr-danger)] enabled:hover:bg-bg-3 enabled:active:bg-bg-1",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 gap-1.5",
  md: "h-9 px-4 gap-2",
  lg: "h-11 px-5 gap-2",
};

/** Standard button: dark surface, coloured border, raised bottom edge, uppercase pixel label. */
export function Button({
  variant = "secondary",
  size = "md",
  icon,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      className={cn(
        "text-button inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm border transition-[background-color,border-color,box-shadow,color] duration-(--nyr-dur-hover) ease-nyr disabled:cursor-not-allowed disabled:opacity-45",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon}
      {children}
    </button>
  );
}
