/** After this many seconds of silence, the network speaks for you. */
export const SILENCE_SECONDS = 42;

const SIGNS_OF_LIFE = ["pointerdown", "pointermove", "keydown", "input", "wheel", "touchstart"] as const;

/**
 * Calls back once after 42 seconds without input. Time in a hidden tab does
 * not count: someone who is elsewhere is absent, not silent.
 * `onQuiet` follows the count. Returns a function that stops listening.
 */
export function onSilence(callback: () => void, onQuiet?: (seconds: number) => void): () => void {
  let quiet = 0;
  const reset = () => {
    quiet = 0;
    onQuiet?.(0);
  };
  const stop = () => {
    clearInterval(timer);
    for (const type of SIGNS_OF_LIFE) removeEventListener(type, reset);
  };
  const timer = setInterval(() => {
    if (document.hidden) return;
    quiet += 1;
    onQuiet?.(quiet);
    if (quiet < SILENCE_SECONDS) return;
    stop();
    callback();
  }, 1000);
  for (const type of SIGNS_OF_LIFE) addEventListener(type, reset, { passive: true });
  return stop;
}
