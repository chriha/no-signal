/** The time of the last real transmission. Every visit starts here. */
const LAST_TRANSMISSION = 3 * 3600 + 17 * 60 + 42;

export function formatTime(elapsedMs: number): string {
  const total = (LAST_TRANSMISSION + Math.floor(Math.max(0, elapsedMs) / 1000)) % 86400;
  return [total / 3600, (total / 60) % 60, total % 60]
    .map((part) => String(Math.floor(part)).padStart(2, "0"))
    .join(":");
}

export const clock = $state({ now: Date.now() });

setInterval(() => (clock.now = Date.now()), 250);
