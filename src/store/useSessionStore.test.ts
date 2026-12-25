import { beforeAll, describe, expect, it, vi } from "vitest";
import type { useSessionStore as Store } from "./useSessionStore";

let useSessionStore: typeof Store;

beforeAll(async () => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
  ({ useSessionStore } = await import("./useSessionStore"));
});

describe("a new user", () => {
  it("starts with no sessions", () => {
    expect(useSessionStore.getState().sessions).toEqual([]);
  });
});

describe("updateSession", () => {
  it("keeps a trailing space, so titles can be typed one key at a time", () => {
    const s = useSessionStore.getState().startSession("", null);
    const update = (title: string) =>
      useSessionStore.getState().updateSession(s.id, {
        title,
        tagId: null,
        startedAt: s.startedAt,
        endedAt: null,
      });
    const title = () => useSessionStore.getState().sessions.find((x) => x.id === s.id)!.title;

    update("Deep ");
    expect(title()).toBe("Deep ");
    update(`${title()}work`);
    expect(title()).toBe("Deep work");
  });
});
