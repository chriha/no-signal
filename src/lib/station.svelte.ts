import { emptyLog, parseLog, STORAGE_KEY, type Settings } from "./log";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Storage can be blocked entirely. The site then works, and forgets.
function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export const log = $state(parseLog(read(), reducedMotion()));

export function updateSettings(change: Partial<Settings>) {
  Object.assign(log.settings, change);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
  } catch {
    // See read().
  }
}

export function deleteEverything() {
  Object.assign(log, emptyLog(reducedMotion()));
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // See read().
  }
}
