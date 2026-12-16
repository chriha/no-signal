import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contradictions, evidence, KEY, remarks } from "../content/chapter1";
import { recordings } from "../content/recordings";
import { SILENCE_SECONDS } from "../src/lib/silence";
import { changedFeed, compare, feedVariant, isInboxOpen, lastRecord, nextStep, nextVisit, transmission, type Progress } from "../src/lib/story";
import { secondConnection, type Step, type Visit } from "../src/lib/visits";
import { parseRecord } from "../tools/records";

const folder = "content/records";
const records = new Map(
  readdirSync(folder).map((name) => {
    const record = parseRecord(readFileSync(`${folder}/${name}`, "utf8"), name);
    return [record.id, record];
  }),
);
const visit = (path: Step[], more: Partial<Visit> = {}): Visit => ({ number: 1, start: "", end: "", path, ...more });

describe("chapter 1 can be solved", () => {
  it("has no broken references", () => {
    const sources = [...records.keys(), ...recordings.map(({ id }) => id)];
    for (const { links } of records.values()) for (const id of links) expect(sources).toContain(id);
    const ids = evidence.map(({ id }) => id);
    for (const id of ids) expect(sources).toContain(id);
    for (const { pair } of [...contradictions, ...remarks]) for (const id of pair) expect(ids).toContain(id);
  });

  it("starts with a record that gives the frequency of Station 04", () => {
    const start = records.get("0017")!;
    expect(start.open).toBe(true);
    expect(Object.fromEntries(start.fields)["Station frequency"]).toBe("3170 kHz");
  });

  it("lists the true frequency of every station", () => {
    for (const { id, station } of recordings) {
      expect(records.get("0012")!.versions[0]).toMatch(new RegExp(`<td>${station}</td>\\s*<td>${id} kHz</td>`));
    }
  });

  it("pauses for 42 seconds in the recording, then names file 0042", () => {
    const { lines } = recordings.find(({ id }) => id === "3170")!;
    const resumes = lines.find(({ network }) => network)!.at;
    const last = lines.filter(({ network }) => !network).at(-1)!.at;
    expect(resumes - last).toBeGreaterThan(SILENCE_SECONDS);
    expect(resumes - last).toBeLessThan(SILENCE_SECONDS + 8);
    expect(lines.some(({ text }) => /zero zero four two/i.test(text))).toBe(true);
  });

  it("spells the passphrase of 0051 in 0042, sorted by time", () => {
    const { conversation, links } = records.get("0042")!;
    const words = conversation
      .filter(({ who }) => who === "KOLL")
      .sort((a, b) => a.time.localeCompare(b.time))
      .map(({ text }) => /^\w+/.exec(text)![0].toUpperCase());
    expect(words.join(" ")).toBe(records.get("0051")!.passphrase);
    expect(links).toContain("0051");
  });

  it("opens the inbox with the right contradiction, in either order", () => {
    expect(compare(["0051", "0042"]).link).toEqual(KEY);
    expect(compare(["3170", "0042"]).link).toBeUndefined();
    expect(isInboxOpen({ discovered: [], links: [["0012", "0017"]] })).toBe(false);
    expect(isInboxOpen({ discovered: [], links: [KEY] })).toBe(true);
  });

  it("always knows the next step", () => {
    const progress: Progress = { discovered: [], links: [] };
    const seen = [nextStep(progress)];
    for (const id of ["0017", "3170", "0042", "0051"]) {
      progress.discovered.push(id);
      seen.push(nextStep(progress));
    }
    progress.links.push(KEY);
    seen.push(nextStep(progress));
    progress.ending = { how: "answer", at: "", began: "", text: "" };
    seen.push(nextStep(progress));
    expect(seen).toEqual(["archive/0017", "receiver", "archive/0042", "archive/0051", "incidents", "inbox", undefined]);
  });
});

describe("the second connection as a guide", () => {
  const old = visit([{ place: "home", seconds: 5 }, { place: "log", seconds: 5 }]);
  const now = visit([{ place: "home", seconds: 12 }]);

  it("leaves the path from the third visit on", () => {
    expect(secondConnection([old, now], "archive/0042").place).toBe("log");
    expect(secondConnection([old, old, now], "archive/0042")).toEqual({ place: "archive/0042", silent: false });
    expect(secondConnection([old, old, now]).place).toBe("log");
  });
});

describe("the transmission", () => {
  const title = (id: string) => records.get(id)?.title;
  const path: Step[] = [
    { place: "home", seconds: 9 },
    { place: "archive/0017", seconds: 100 },
    { place: "archive", seconds: 4 },
    { place: "archive/0017", seconds: 80 },
  ];

  it("describes the visitor's own path", () => {
    const lines = transmission([visit(path)], 5, title);
    expect(lines[0]).toBe("You opened the personnel report first. You read it for three minutes.");
    expect(lines[1]).toBe("You went back to it once.");
    expect(lines.join(" ")).not.toMatch(/left|quiet/);
  });

  it("claims nothing that the log cannot prove", () => {
    expect(transmission(Array(5).fill(visit(path)), 5, title)[0]).not.toContain("first");
    expect(transmission([visit([{ place: "inbox", seconds: 1 }])], 5, title)).toHaveLength(2);
  });

  it("mentions silence and departures", () => {
    const text = transmission([visit(path, { event: "silence" }), visit(path)], 5, title).join(" ");
    expect(text).toContain("quiet for 42 seconds");
    expect(text).toContain("You have left once. You came back.");
  });
});

it("enters the next visit at 03:17:42, always in the future", () => {
  expect(nextVisit(new Date(2026, 11, 16, 12))).toEqual(new Date(2026, 11, 17, 3, 17, 42));
  expect(nextVisit(new Date(2026, 11, 16, 1))).toEqual(new Date(2026, 11, 16, 3, 17, 42));
});

it("changes exactly one feed between two visits", () => {
  const stations = ["01", "02", "03", "04", "05", "06"];
  for (let visit = 2; visit < 40; visit++) {
    const changed = stations.filter((station) => feedVariant(station, visit) !== feedVariant(station, visit - 1));
    expect(changed).toEqual([changedFeed(visit)]);
  }
  expect(stations.map((station) => feedVariant(station, 1))).toEqual([0, 0, 0, 0, 0, 0]);
});

it("finds the record that was opened last", () => {
  expect(lastRecord([visit([{ place: "archive/0017", seconds: 1 }, { place: "archive/0042", seconds: 1 }, { place: "log", seconds: 1 }])])).toBe("0042");
  expect(lastRecord([])).toBeUndefined();
});

it("has an image for every feed and a voice for every recording", () => {
  const feeds = readdirSync("public/feeds");
  for (const station of [1, 2, 3, 4, 5, 6]) for (const variant of [0, 1, 2]) expect(feeds).toContain(`0${station}-${variant}.webp`);
  expect(feeds).toContain("07.webp");
  expect(readdirSync("public/voices").sort()).toEqual(recordings.map(({ id }) => `${id}.mp3`));
});
