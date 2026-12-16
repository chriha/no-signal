import { describe, expect, it } from "vitest";
import { emptyLog, parseLog } from "../src/lib/log";

describe("station log", () => {
  it("treats missing or broken data as a first visit", () => {
    for (const raw of [null, "", "{", "null", "[]", '{"version":9}']) {
      expect(parseLog(raw, false)).toEqual(emptyLog(false));
    }
  });

  it("keeps stored settings and replaces invalid ones", () => {
    const raw = JSON.stringify({ version: 1, settings: { sound: true, calm: "yes", other: true } });
    expect(parseLog(raw, true).settings).toEqual({ noticed: false, sound: true, calm: true });
  });

  it("starts in calm mode when the device asks for reduced motion", () => {
    expect(parseLog(null, true).settings.calm).toBe(true);
  });
});
