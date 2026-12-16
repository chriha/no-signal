import { contradictions, evidence, KEY, remarks } from "../../content/chapter1";
import type { Place, Visit } from "./visits";

export type Progress = {
  /** Ids of the records read and the recordings heard to the end. */
  discovered: string[];
  /** Contradictions found on the case board. */
  links: [string, string][];
  ending?: Ending;
};

export type Ending = {
  how: "answer" | "silence" | "terminate";
  at: string;
  /** When the visitor began to write. */
  began: string;
  text: string;
};

const samePair = (a: [string, string], b: [string, string]) =>
  (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);

export const isLinked = (links: [string, string][], pair: [string, string]) =>
  links.some((link) => samePair(link, pair));

export const isInboxOpen = (progress: Progress) => isLinked(progress.links, KEY);

export const foundEvidence = (discovered: string[]) => evidence.filter(({ id }) => discovered.includes(id));

/** What the case board answers when two pieces of evidence are compared. */
export function compare(pair: [string, string]): { text: string; link?: [string, string] } {
  const match = contradictions.find((finding) => samePair(finding.pair, pair));
  if (match) return { text: match.text, link: match.pair };
  const remark = remarks.find((finding) => samePair(finding.pair, pair));
  return { text: remark?.text ?? "These can both be true." };
}

/** The next thing Chapter 1 needs. The second connection goes there from the third visit on. */
export function nextStep({ discovered, links, ending }: Progress): Place | undefined {
  if (!discovered.includes("0017")) return "archive/0017";
  if (!discovered.includes("0042")) return discovered.includes("3170") ? "archive/0042" : "receiver";
  if (!discovered.includes("0051")) return "archive/0051";
  if (!isLinked(links, KEY)) return "incidents";
  return ending ? undefined : "inbox";
}

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const inWords = (n: number) => NUMBERS[n] ?? String(n);
const count = (n: number, unit: string) => `${inWords(n)} ${unit}${n === 1 ? "" : "s"}`;
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${inWords(n)} times`);

const spokenDuration = (seconds: number) =>
  seconds < 60 ? count(Math.max(1, Math.round(seconds)), "second") : count(Math.round(seconds / 60), "minute");

/**
 * The transmission from NODE 07. Every statement about the visitor is true:
 * it is taken from the visits in the log, and left out when the log cannot tell.
 */
export function transmission(visits: Visit[], visitsKept: number, titleOf: (id: string) => string | undefined): string[] {
  const steps = visits.flatMap(({ path }) => path);
  const first = steps.find(({ place }) => place.startsWith("archive/"))?.place;
  const title = first && titleOf(first.slice("archive/".length))?.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  const lines: string[] = [];

  if (title) {
    const readings = steps.filter(({ place }) => place === first);
    const duration = spokenDuration(readings.reduce((sum, { seconds }) => sum + seconds, 0));
    // With a full log, older visits may have been dropped, so "first" could be wrong.
    if (visits.length < visitsKept) lines.push(`You opened the ${title} first. You read it for ${duration}.`);
    else lines.push(`You read the ${title} for ${duration}.`);
    const returns = readings.length - 1;
    lines.push(returns ? `You went back to it ${times(returns)}.` : "You did not go back to it.");
  }
  if (visits.some(({ event }) => event === "silence")) {
    lines.push("You were quiet for 42 seconds. That was the first time we spoke for you.");
  }
  const departures = visits.slice(0, -1).length;
  if (departures) lines.push(`You have left ${times(departures)}. You came back ${departures === 1 ? "" : "each time"}`.trim() + ".");
  lines.push("You will want to know if there are others.", "There were six. It has been easier since you came.");
  return lines;
}

/** The next visit, already in the log: the coming night, at the time of the last real transmission. */
export function nextVisit(now: Date): Date {
  const next = new Date(now);
  next.setHours(3, 17, 42, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

/** The station whose feed changes with each visit, from the second on. */
const FEED_ORDER = ["04", "02", "06", "05", "01", "03"];
const FEED_VARIANTS = 3;

export const changedFeed = (visit: number): string | undefined =>
  visit > 1 ? FEED_ORDER[(visit - 2) % FEED_ORDER.length] : undefined;

/** Which image a feed shows. Between two visits exactly one feed differs. */
export function feedVariant(station: string, visit: number): number {
  const first = FEED_ORDER.indexOf(station) + 2;
  const changes = visit < first ? 0 : Math.floor((visit - first) / FEED_ORDER.length) + 1;
  return changes % FEED_VARIANTS;
}

/** The record the visitor opened last. */
export const lastRecord = (visits: Visit[]): string | undefined =>
  visits
    .flatMap(({ path }) => path)
    .findLast(({ place }) => place.startsWith("archive/"))
    ?.place.slice("archive/".length);

/** Where the visitor goes most often, and so where the network expects them next. */
export function expectedPlace(visits: Visit[]): Place {
  const counts = new Map<Place, number>();
  for (const { place } of visits.flatMap(({ path }) => path)) {
    if (place !== "void" && place !== "home") counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "log";
}
