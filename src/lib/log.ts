export const STORAGE_KEY = "nosignal.v1";

export type Settings = {
  /** The notice before the first connection has been read. */
  noticed: boolean;
  sound: boolean;
  calm: boolean;
};

/** Visits, discoveries and the inbox join this object in step 2 of the plan. */
export type StationLog = { version: 1; settings: Settings };

export const emptyLog = (reducedMotion: boolean): StationLog => ({
  version: 1,
  settings: { noticed: false, sound: false, calm: reducedMotion },
});

/** Reads a stored log. Anything unreadable counts as a first visit. */
export function parseLog(raw: string | null, reducedMotion: boolean): StationLog {
  const fresh = emptyLog(reducedMotion);
  if (!raw) return fresh;
  try {
    const stored = JSON.parse(raw);
    if (stored?.version !== 1) return fresh;
    const settings = { ...fresh.settings };
    for (const key of Object.keys(settings) as (keyof Settings)[]) {
      if (typeof stored.settings?.[key] === "boolean") settings[key] = stored.settings[key];
    }
    return { version: 1, settings };
  } catch {
    return fresh;
  }
}
