import { useCallback, useMemo, useState, useSyncExternalStore, type SetStateAction } from "react";
import { validateStoredState } from "./storedStateValidators";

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
      const saved = validateStoredState(key, JSON.parse(value));
      return saved === undefined ? fallback : saved as T;
    } catch {
      return fallback;
    }
  }, [fallback, key]);

  const update = useCallback((action: SetStateAction<T>) => {
    const next = typeof action === "function"
      ? (action as (current: T) => T)(parse(read(key)))
      : action;
    const valid = validateStoredState(key, next);
    if (valid === undefined || (valid === null && next !== null)) return;
    const value = JSON.stringify(valid);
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
