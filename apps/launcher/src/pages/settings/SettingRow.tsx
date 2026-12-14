import type { ReactNode } from "react";

export interface SettingRowProps {
  label: string;
  description?: string;
  /** Id of the control, so the label is announced with it. */
  htmlFor?: string;
  children: ReactNode;
}

/** One setting: label + explanation on the left, control on the right. */
export function SettingRow({ label, description, htmlFor, children }: SettingRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-border py-4 last:border-b-0">
      <div className="min-w-0 max-w-xl flex-1 basis-72">
        <label htmlFor={htmlFor} className="block font-display text-[15px] text-text-1">
          {label}
        </label>
        {description !== undefined && <p className="mt-1 text-small text-text-2">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="animate-fade-in">
      <h1 className="text-title mb-2 text-text-1">{title}</h1>
      <div className="rounded-sm border border-border bg-bg-2 px-5">{children}</div>
    </section>
  );
}
