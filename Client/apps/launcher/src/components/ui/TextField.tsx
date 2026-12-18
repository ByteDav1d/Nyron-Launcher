import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface TextFieldProps extends Omit<ComponentPropsWithRef<"input">, "id" | "size"> {
  label: string;
  /** Hide the visible label (it stays the accessible name). */
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  /** Icon at the start of the field. */
  icon?: ReactNode;
  size?: "xs" | "sm" | "md";
}

/** Labelled input in the accent field skin (DESIGN-SPEC 10); red frame and message on error. */
export function TextField({
  label,
  hideLabel = false,
  hint,
  error,
  icon,
  size = "sm",
  className,
  disabled,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-msg`;
  const hasMessage = error !== undefined || hint !== undefined;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className={cn("font-minecraft text-sm text-white/70", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <div
        className="nyr-field"
        data-size={size}
        data-disabled={disabled === true || undefined}
        aria-invalid={error !== undefined || undefined}
      >
        {icon !== undefined && (
          <span aria-hidden="true" className="flex shrink-0 text-white/60">
            {icon}
          </span>
        )}
        <input
          id={id}
          disabled={disabled}
          aria-invalid={error !== undefined || undefined}
          aria-describedby={hasMessage ? messageId : undefined}
          className="selectable font-minecraft text-sm"
          {...rest}
        />
      </div>
      {error !== undefined ? (
        <span id={messageId} className="font-minecraft text-xs text-danger">
          {error}
        </span>
      ) : (
        hint !== undefined && (
          <span id={messageId} className="font-minecraft text-xs text-white/50">
            {hint}
          </span>
        )
      )}
    </div>
  );
}
