import type { Ending, Progress } from "./story";
import { connectedVisits, isPlace, type Step, type Visit } from "./visits";

export const STORAGE_KEY = "nosignal.v1";

export type Settings = {
  /** The notice before the first connection has been read. */
  noticed: boolean;
  sound: boolean;
  calm: boolean;
};

export type StationLog = Progress & {
  version: 1;
  visits: Visit[];
  /** Record id -> how many of its gaps are filled now. */
  filled: Record<string, number>;
  /** Record id -> how many were filled when the visitor first read it. */
  seen: Record<string, number>;
  settings: Settings;
};

export const emptyLog = (reducedMotion: boolean): StationLog => ({
  version: 1,
  visits: [],
  discovered: [],
  links: [],
  filled: {},
  seen: {},
  // Always present, so that replacing a log also replaces its ending.
  ending: undefined,
  settings: { noticed: false, sound: false, calm: reducedMotion },
});

const isDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

const isId = (value: unknown): value is string => typeof value === "string" && /^\d{4}$/.test(value);

const readVersions = (value: unknown): Record<string, number> =>
  Object.fromEntries(
    Object.entries(value ?? {}).filter(([id, version]) => isId(id) && Number.isInteger(version) && version >= 0),
  );

const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);

function readVisit(stored: any, index: number): Visit[] {
  if (!isDate(stored?.start) || !isDate(stored.end)) return [];
  const path: Step[] = list(stored.path)
    .filter((step) => isPlace(step?.place) && Number.isFinite(step.seconds) && step.seconds >= 0)
    .map(({ place, seconds }) => ({ place, seconds }));
  const number = Number.isInteger(stored.number) && stored.number > 0 ? stored.number : index + 1;
  const visit: Visit = { number, start: stored.start, end: stored.end, path };
  if (stored.closed === true) visit.closed = true;
  if (stored.event === "silence") visit.event = "silence";
  if (stored.filled === "" || isId(stored.filled)) visit.filled = stored.filled;
  return [visit];
}

function readEnding(stored: any): Ending | undefined {
  if (!["answer", "silence", "terminate"].includes(stored?.how)) return;
  if (!isDate(stored.at) || !isDate(stored.began) || typeof stored.text !== "string") return;
  return { how: stored.how, at: stored.at, began: stored.began, text: stored.text };
}

/** Reads a stored or imported log. Returns nothing if it is not one. */
export function readLog(raw: string | null, reducedMotion: boolean): StationLog | undefined {
  if (!raw) return;
  try {
    const stored = JSON.parse(raw);
    if (stored?.version !== 1 || typeof stored.settings !== "object") return;
    const log = emptyLog(reducedMotion);
    for (const key of Object.keys(log.settings) as (keyof Settings)[]) {
      if (typeof stored.settings?.[key] === "boolean") log.settings[key] = stored.settings[key];
    }
    log.visits = connectedVisits(list(stored.visits).flatMap(readVisit));
    log.discovered = [...new Set(list(stored.discovered).filter(isId))];
    log.links = list(stored.links)
      .filter((link) => Array.isArray(link) && link.length === 2 && link.every(isId))
      .map(([a, b]) => [a, b]);
    log.filled = readVersions(stored.filled);
    log.seen = readVersions(stored.seen);
    log.ending = readEnding(stored.ending);
    return log;
  } catch {
    return;
  }
}

/** Anything unreadable counts as a first visit. */
export const parseLog = (raw: string | null, reducedMotion: boolean): StationLog =>
  readLog(raw, reducedMotion) ?? emptyLog(reducedMotion);

export const serialiseLog = (log: StationLog, space?: number): string =>
  JSON.stringify({ ...log, visits: connectedVisits(log.visits) }, null, space);
