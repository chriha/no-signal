import { describe, expect, it } from "vitest";
import { arrive, connectedVisits, secondConnection, type Step, type Visit } from "../src/lib/visits";

const NOW = Date.parse("2026-12-16T12:00:00Z");
const MINUTE = 60_000;

const visit = (path: Step[], more: Partial<Visit> = {}): Visit => {
  const at = new Date(NOW).toISOString();
  return { number: 1, start: at, end: at, path, ...more };
};
const first: Step[] = [
  { place: "home", seconds: 10 },
  { place: "archive/0017", seconds: 300 },
  { place: "log", seconds: 5 },
];

describe("visits", () => {
  it("follows the visitor, and ignores arriving twice", () => {
    let visits = arrive([], "home", NOW);
    visits = arrive(visits, "archive/0017", NOW);
    visits = arrive(visits, "archive/0017", NOW + MINUTE);
    expect(visits).toHaveLength(1);
    expect(visits[0]!.path.map(({ place }) => place)).toEqual(["home", "archive/0017"]);
  });

  it("starts a new visit after 30 minutes or a disconnect", () => {
    expect(arrive([visit(first)], "home", NOW + 29 * MINUTE)).toHaveLength(1);
    expect(arrive([visit(first)], "home", NOW + 30 * MINUTE)).toHaveLength(2);
    expect(arrive([visit(first, { closed: true })], "home", NOW)).toHaveLength(2);
  });

  it("keeps five visits, and none that never left the corridor", () => {
    const bounce = visit([{ place: "home", seconds: 3 }]);
    expect(connectedVisits([...Array(6).fill(visit(first)), bounce])).toHaveLength(5);
    expect(arrive([bounce], "home", NOW + 60 * MINUTE)).toHaveLength(1);
  });
});

it("keeps counting visits that are no longer kept", () => {
  let visits: Visit[] = [];
  for (let i = 0; i < 8; i++) visits = arrive(visits, "archive/0017", NOW + i * 60 * MINUTE);
  expect(connectedVisits(visits).map(({ number }) => number)).toEqual([4, 5, 6, 7, 8]);
});

describe("second connection", () => {
  const after = (seconds: number) =>
    secondConnection([visit(first), visit([{ place: "home", seconds }])]);

  it("does nothing on the first visit", () => {
    expect(secondConnection([])).toEqual({ silent: true });
    expect(secondConnection([visit(first)])).toEqual({ silent: true });
  });

  it("repeats the previous visit, no stop longer than 42 seconds", () => {
    expect(after(9)).toEqual({ place: "home", silent: false });
    expect(after(10)).toEqual({ place: "archive/0017", silent: false });
    expect(after(51)).toEqual({ place: "archive/0017", silent: false });
    expect(after(52)).toEqual({ place: "log", silent: false });
  });

  it("falls silent for 42 seconds, then starts over", () => {
    expect(after(57)).toEqual({ place: "log", silent: true });
    expect(after(98)).toEqual({ place: "log", silent: true });
    expect(after(99)).toEqual({ place: "home", silent: false });
  });
});
