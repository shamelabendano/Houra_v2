import { beforeAll, describe, expect, it, vi } from "vitest";
import type { useSessionStore as Sessions } from "./useSessionStore";
import type { useTagStore as Tags } from "./useTagStore";

const data = new Map<string, string>();
const listeners: ((e: { key: string }) => void)[] = [];
let useSessionStore: typeof Sessions;
let useTagStore: typeof Tags;

/** What the browser does when a different tab saves a key. */
function otherTabSaves(key: string, value: unknown) {
  data.set(key, JSON.stringify(value));
  listeners.forEach((listener) => listener({ key }));
}
const stored = (key: string) => JSON.parse(data.get(key)!) as { id: string }[];

beforeAll(async () => {
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
  vi.stubGlobal("window", {
    addEventListener: (type: string, listener: (e: { key: string }) => void) => {
      if (type === "storage") listeners.push(listener);
    },
  });
  ({ useSessionStore } = await import("./useSessionStore"));
  ({ useTagStore } = await import("./useTagStore"));
});

describe("two open tabs", () => {
  it("keeps a session the other tab saved", () => {
    const theirs = {
      id: "theirs",
      title: "Other tab",
      tagId: null,
      startedAt: "2026-01-05T01:00:00.000Z",
      endedAt: "2026-01-05T02:00:00.000Z",
      source: "manual",
    };
    otherTabSaves("houra:sessions", [theirs]);
    const mine = useSessionStore.getState().startSession("This tab", null);
    expect(stored("houra:sessions").map((s) => s.id)).toEqual(["theirs", mine.id]);
  });

  it("keeps a tag the other tab saved", () => {
    const theirs = { id: "theirs", name: "Reading", color: "#000", icon: "book", parentId: null, createdAt: "" };
    otherTabSaves("houra:tags", [theirs]);
    useTagStore.getState().addTag({ name: "Music", color: "#111", icon: "book", parentId: null });
    expect(stored("houra:tags").map((t) => t.id)).toContain("theirs");
    expect(stored("houra:tags")).toHaveLength(2);
  });
});
