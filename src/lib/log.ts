import type { Ending, Progress } from "./story";
import { connectedVisits, isPlace, type Step, type Visit } from "./visits";

export const STORAGE_KEY = "nosignal.v1";

export type Settings = {
  /** The notice before the first connection has been read. */
  noticed: boolean;
  sound: boolean;
  calm: boolean;
};

export type StationLog = Progress & { version: 1; visits: Visit[]; settings: Settings };

export const emptyLog = (reducedMotion: boolean): StationLog => ({
  version: 1,
  visits: [],
  discovered: [],
  links: [],
  // Always present, so that replacing a log also replaces its ending.
  ending: undefined,
  settings: { noticed: false, sound: false, calm: reducedMotion },
});

const isDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);

function readVisit(stored: any): Visit[] {
  if (!isDate(stored?.start) || !isDate(stored.end)) return [];
  const path: Step[] = list(stored.path)
    .filter((step) => isPlace(step?.place) && Number.isFinite(step.seconds) && step.seconds >= 0)
    .map(({ place, seconds }) => ({ place, seconds }));
  const visit: Visit = { start: stored.start, end: stored.end, path };
  if (stored.closed === true) visit.closed = true;
  if (stored.event === "silence") visit.event = "silence";
  return [visit];
}

const isId = (value: unknown): value is string => typeof value === "string" && /^\d{4}$/.test(value);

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
