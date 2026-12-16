import { connectedVisits, isPlace, type Step, type Visit } from "./visits";

export const STORAGE_KEY = "nosignal.v1";

export type Settings = {
  /** The notice before the first connection has been read. */
  noticed: boolean;
  sound: boolean;
  calm: boolean;
};

/** Discoveries and the inbox join this object in step 3 of the plan. */
export type StationLog = { version: 1; visits: Visit[]; settings: Settings };

export const emptyLog = (reducedMotion: boolean): StationLog => ({
  version: 1,
  visits: [],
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
