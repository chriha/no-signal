/** The time of the last real transmission. Every visit starts here. */
const LAST_TRANSMISSION = 3 * 3600 + 17 * 60 + 42;

const started = performance.now();

export function formatTime(elapsedMs: number): string {
  const total = (LAST_TRANSMISSION + Math.floor(elapsedMs / 1000)) % 86400;
  return [total / 3600, (total / 60) % 60, total % 60]
    .map((part) => String(Math.floor(part)).padStart(2, "0"))
    .join(":");
}

export const clock = $state({ text: formatTime(0) });

setInterval(() => (clock.text = formatTime(performance.now() - started)), 250);
