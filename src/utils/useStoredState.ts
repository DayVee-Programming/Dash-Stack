import { useCallback, useMemo, useState, useSyncExternalStore, type SetStateAction } from "react";

const memory = new Map<string, string>();

function read(key: string) {
  try {
    return memory.get(key) ?? localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("dashstack:change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("dashstack:change", listener);
  };
}

export function useStoredState<T>(key: string, initialValue: T | (() => T)) {
  const [fallback] = useState<T>(initialValue);
  const snapshot = useSyncExternalStore(subscribe, () => read(key));
  const parse = useCallback((value: string | null): T => {
    if (value === null) return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }, [fallback]);

  const update = useCallback((action: SetStateAction<T>) => {
    const next = typeof action === "function"
      ? (action as (current: T) => T)(parse(read(key)))
      : action;
    const value = JSON.stringify(next);
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
      window.dispatchEvent(new Event("dashstack:storage-error"));
    }
    window.dispatchEvent(new Event("dashstack:change"));
  }, [key, parse]);

  const value = useMemo(() => parse(snapshot), [snapshot, parse]);
  return [value, update] as const;
}
