import { describe, expect, it } from "vitest";

import type { LogLine, TaskInfo } from "@/lib/ipc/bindings";

import { appendLog, applyTaskUpdate, installTaskFor, taskFraction } from "./queries";

function task(id: string, overrides: Partial<TaskInfo> = {}): TaskInfo {
  return {
    id,
    kind: "install_version",
    title_key: "tasks.title.install",
    title_args: { profile: "p1" },
    state: { state: "running" },
    progress: { stage: null, current: 0, total: null, bytes_done: 0, bytes_total: null },
    cancellable: true,
    started_at: "2026-12-17T10:00:00Z",
    ...overrides,
  };
}

const line = (text: string): LogLine => ({ level: "info", time_ms: null, thread: null, text });

describe("task list", () => {
  it("replaces running tasks and drops finished ones", () => {
    const list = applyTaskUpdate([], task("a"));
    expect(list).toHaveLength(1);
    const updated = applyTaskUpdate(
      list,
      task("a", { progress: { ...task("a").progress, current: 3 } }),
    );
    expect(updated[0]?.progress.current).toBe(3);
    expect(applyTaskUpdate(updated, task("a", { state: { state: "completed" } }))).toEqual([]);
    expect(applyTaskUpdate(updated, task("a", { state: { state: "failed", error: "x" } }))).toEqual(
      [],
    );
  });

  it("finds the install task of a profile", () => {
    const tasks = [task("a", { title_args: { profile: "p2" } }), task("b", { kind: "repair" })];
    expect(installTaskFor(tasks, "p1")?.id).toBe("b");
    expect(installTaskFor(tasks, "p3")).toBeNull();
  });

  it("prefers bytes over files for progress", () => {
    const base = task("a").progress;
    expect(
      taskFraction(task("a", { progress: { ...base, bytes_done: 50, bytes_total: 200 } })),
    ).toBe(0.25);
    expect(taskFraction(task("a", { progress: { ...base, current: 3, total: 4 } }))).toBe(0.75);
    expect(taskFraction(task("a"))).toBe(0);
  });
});

describe("log buffer", () => {
  it("keeps only the newest lines", () => {
    const lines = appendLog([line("1"), line("2")], [line("3"), line("4")], 3);
    expect(lines.map((l) => l.text)).toEqual(["2", "3", "4"]);
  });
});
