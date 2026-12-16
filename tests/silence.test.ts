import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { onSilence } from "../src/lib/silence";

const page = { hidden: false };

beforeEach(() => {
  vi.useFakeTimers();
  const target = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("addEventListener", target.addEventListener.bind(target));
  vi.stubGlobal("removeEventListener", target.removeEventListener.bind(target));
  vi.stubGlobal("dispatchEvent", target.dispatchEvent.bind(target));
  page.hidden = false;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("speaks once, after exactly 42 seconds", () => {
  const speak = vi.fn();
  onSilence(speak);
  vi.advanceTimersByTime(41_999);
  expect(speak).not.toHaveBeenCalled();
  vi.advanceTimersByTime(100_000);
  expect(speak).toHaveBeenCalledTimes(1);
});

it("starts over on input", () => {
  const speak = vi.fn();
  onSilence(speak);
  vi.advanceTimersByTime(40_000);
  dispatchEvent(new Event("keydown"));
  vi.advanceTimersByTime(40_000);
  expect(speak).not.toHaveBeenCalled();
});

it("does not count time in a hidden tab", () => {
  const speak = vi.fn();
  onSilence(speak);
  page.hidden = true;
  vi.advanceTimersByTime(100_000);
  expect(speak).not.toHaveBeenCalled();
});
