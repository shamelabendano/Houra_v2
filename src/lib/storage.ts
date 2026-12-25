// The only place the app touches localStorage. Swap this file to move to a backend later.
const PREFIX = "houra:";

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage full or unavailable; ignore
  }
}

/**
 * Calls `onChange` when another tab saves `key`. Stores keep their own copy and write the whole
 * value back, so without this a second tab would overwrite what the first one saved.
 */
export function watch<T>(key: string, onChange: (value: T) => void): void {
  if (typeof window === "undefined") return;
  window.addEventListener("storage", (e) => {
    if (e.key !== PREFIX + key) return;
    const value = load<T | null>(key, null); // what is stored now, not what was stored at the event
    if (value !== null) onChange(value);
  });
}
