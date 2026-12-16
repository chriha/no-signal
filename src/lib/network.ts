/**
 * public/network.json: what is happening in the network, for everyone. Each
 * entry applies from its start time until its end time, if it has one.
 */
type Timed = { start: string; end?: string };
export type Transmission = Timed & { id: string; from: string; text: string };

export type NetworkState = {
  transmissions: Transmission[];
  /** Station -> its status, where it is not simply closed. */
  stations: Record<string, string>;
  /** Record id -> how many of its gaps are filled for everyone. */
  files: Record<string, number>;
};

export const quietNetwork = (): NetworkState => ({ transmissions: [], stations: {}, files: {} });

const isText = (value: unknown): value is string => typeof value === "string" && value !== "";

/** Reads the file as it applies now. `onInvalid` hears of entries that are skipped. */
export function readNetwork(data: any, now: number, onInvalid?: (entry: unknown) => void): NetworkState {
  const active = (entries: unknown, isValid: (entry: any) => boolean): any[] =>
    (Array.isArray(entries) ? entries : []).filter((entry) => {
      const start = Date.parse(entry?.start);
      const end = entry?.end === undefined ? Infinity : Date.parse(entry.end);
      if (Number.isNaN(start) || Number.isNaN(end) || !isValid(entry)) {
        onInvalid?.(entry);
        return false;
      }
      return start <= now && now < end;
    });

  return {
    transmissions: active(data?.transmissions, ({ id, from, text }) => isText(id) && isText(from) && isText(text)).sort(
      (a, b) => Date.parse(b.start) - Date.parse(a.start),
    ),
    stations: Object.fromEntries(
      active(data?.stations, ({ station, status }) => /^0[1-6]$/.test(station) && isText(status)).map(
        ({ station, status }) => [station, status],
      ),
    ),
    files: Object.fromEntries(
      active(data?.files, ({ id, filled }) => /^\d{4}$/.test(id) && Number.isInteger(filled)).map(({ id, filled }) => [id, filled]),
    ),
  };
}
