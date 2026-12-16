import type { Section } from "./route.svelte";
import { SILENCE_SECONDS } from "./silence";

/** Where a connection can be: the corridor, a section, or a record. */
export type Place = "home" | Section | `archive/${string}`;

/** Time spent in one place. Only seconds with the page in view count. */
export type Step = { place: Place; seconds: number };

export type Visit = {
  /** Counts every visit, also those no longer kept. */
  number: number;
  start: string;
  end: string;
  path: Step[];
  /** Left with "Disconnect", so coming back is a new visit straight away. */
  closed?: boolean;
  /** The one unusual event this visit has had. */
  event?: "silence";
  /** The record in which a gap was filled for this visit. Empty if there was none to fill. */
  filled?: string;
};

export const VISITS_KEPT = 5;
const BREAK_MS = 30 * 60 * 1000;

export const isPlace = (value: unknown): value is Place =>
  typeof value === "string" && /^(home|archive|observatory|receiver|incidents|inbox|void|log|archive\/\d{4})$/.test(value);

/** The visits worth remembering. Someone who never went past the corridor was not connected. */
export const connectedVisits = (visits: Visit[]) =>
  visits.filter(({ path }) => path.some(({ place }) => place !== "home")).slice(-VISITS_KEPT);

/** Whether a visit is still going on. A reload or a short absence does not end it. */
export const isOpen = (visit: Visit | undefined, now: number): visit is Visit =>
  visit !== undefined && !visit.closed && Math.abs(now - Date.parse(visit.end)) < BREAK_MS;

/** Enters a place, in the open visit or else in a new one. */
export function arrive(visits: Visit[], place: Place, now: number): Visit[] {
  const last = visits.at(-1);
  const at = new Date(now).toISOString();
  const step = { place, seconds: 0 };
  if (!isOpen(last, now)) {
    const before = connectedVisits(visits);
    return [...before, { number: (before.at(-1)?.number ?? 0) + 1, start: at, end: at, path: [step] }];
  }
  const path = last.path.at(-1)?.place === place ? last.path : [...last.path, step];
  return [...visits.slice(0, -1), { ...last, end: at, path }];
}

/**
 * The second connection: the previous visit again, at its own pace. No stop
 * lasts longer than 42 seconds. Where the visit ended there are 42 seconds of
 * silence, then it starts over. On a first visit there is nothing to repeat.
 * From the third visit on it soon leaves that path for `lead`, the place the
 * visitor needs next.
 */
export function secondConnection(visits: Visit[], lead?: Place): { place?: Place; silent: boolean } {
  const path = visits.at(-2)?.path;
  if (!path?.length) return { silent: true };

  const leads = lead !== undefined && visits.length >= 3;
  const steps = leads ? [...path.slice(0, 3), { place: lead, seconds: SILENCE_SECONDS }] : path;
  const stops = steps.map(({ place, seconds }) => ({
    place,
    seconds: Math.min(Math.max(seconds, 1), SILENCE_SECONDS),
  }));
  const length = stops.reduce((sum, stop) => sum + stop.seconds, SILENCE_SECONDS);
  const elapsed = visits.at(-1)!.path.reduce((sum, step) => sum + step.seconds, 0);

  let left = elapsed % length;
  for (const { place, seconds } of stops) {
    if (left < seconds) return { place, silent: false };
    left -= seconds;
  }
  return { place: stops.at(-1)!.place, silent: true };
}

/** How the system names a place. */
export function describe(place: Place): string {
  if (place === "home") return "CORRIDOR";
  if (place === "log") return "STATION LOG";
  return place.toUpperCase().replace("/", " / ");
}
