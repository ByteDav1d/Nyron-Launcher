import { useId, type ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

export interface TextFieldProps extends Omit<ComponentPropsWithRef<"input">, "id"> {
  label: string;
  hint?: string;
  error?: string;
}

/** Labelled text input. */
export function TextField({ label, hint, error, className, ...rest }: TextFieldProps) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-body text-text-2">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error !== undefined || undefined}
        className="h-11 w-full rounded-sm border border-border-strong bg-bg-0 px-3 text-body text-text-1 transition-colors duration-(--nyr-dur-hover) ease-nyr placeholder:text-text-3 hover:border-text-3 focus:border-primary focus:outline-none aria-invalid:border-danger disabled:opacity-50"
        {...rest}
      />
      {error !== undefined ? (
        <span className="text-small text-danger">{error}</span>
      ) : (
        hint !== undefined && <span className="text-small text-text-3">{hint}</span>
      )}
    </div>
  );
}
