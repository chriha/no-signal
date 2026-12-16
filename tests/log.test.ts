import { describe, expect, it } from "vitest";
import { emptyLog, parseLog, readLog, serialiseLog } from "../src/lib/log";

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

  it("survives export and import", () => {
    const at = "2026-12-16T12:00:00.000Z";
    const log = emptyLog(false);
    log.settings.noticed = true;
    log.visits = [
      { number: 7, start: at, end: at, path: [{ place: "archive/0017", seconds: 9 }], closed: true, event: "silence", filled: "0017" },
    ];
    log.filled = { "0017": 1 };
    log.seen = { "0017": 0 };
    expect(readLog(serialiseLog(log, 2), false)).toEqual(log);
  });

  it("drops damaged visits and steps, and keeps the rest", () => {
    const at = "2026-12-16T12:00:00.000Z";
    const good = { place: "archive/0017", seconds: 9 };
    const path = [good, null, { place: "javascript:", seconds: 1 }, { place: "log", seconds: -1 }, { place: "log" }];
    const raw = JSON.stringify({ version: 1, settings: {}, visits: [null, { start: "x", end: at, path }, { start: at, end: at, path }] });
    expect(readLog(raw, false)!.visits).toEqual([{ number: 3, start: at, end: at, path: [good] }]);
  });

  it("refuses a file that is not a station log", () => {
    for (const raw of ["", "hello", "{}", '{"version":1}']) expect(readLog(raw, false)).toBeUndefined();
  });
});
