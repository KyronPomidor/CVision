import { useCallback, useSyncExternalStore } from "react";

const eventName = "job-activity";

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse(value) {
  try {
    return JSON.parse(value) || {};
  } catch {
    return {};
  }
}

function subscribe(listener) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}

// Saved jobs are scoped to an account.
export function useJobActivity(userId) {
  const key = `cvision:job-activity:${userId}`;
  const snapshot = useSyncExternalStore(subscribe, () => read(key));
  const activity = parse(snapshot);
  const saved = Array.isArray(activity.saved) ? activity.saved : [];

  const update = useCallback((type, id, toggle = false) => {
    const current = parse(read(key));
    const ids = Array.isArray(current[type]) ? current[type] : [];
    const next = toggle && ids.includes(id) ? ids.filter((item) => item !== id) : [...new Set([...ids, id])];
    if (JSON.stringify(ids) === JSON.stringify(next)) return;
    current[type] = next;
    localStorage.setItem(key, JSON.stringify(current));
    window.dispatchEvent(new Event(eventName));
  }, [key]);

  const toggleSaved = useCallback((id) => update("saved", id, true), [update]);
  return { saved, toggleSaved };
}
