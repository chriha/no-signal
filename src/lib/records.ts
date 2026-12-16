import type { RecordModule } from "../../tools/records";

const modules = import.meta.glob<RecordModule>("../../content/records/*.md", {
  eager: true,
  import: "default",
});

const byId = new Map(Object.values(modules).map((record) => [record.id, record]));

export const getRecord = (id: string) => byId.get(id);

/** The records a visitor knows of: open ones, read ones, and those that read ones refer to. */
export function knownRecords(discovered: string[]): RecordModule[] {
  const known = new Set(discovered.flatMap((id) => [id, ...(byId.get(id)?.links ?? [])]));
  return [...byId.values()]
    .filter((record) => record.open || known.has(record.id))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** A read record that still has a gap to fill. The one changed least comes first. */
export function nextToFill(discovered: string[], filled: Record<string, number>): string | undefined {
  return discovered
    .filter((id) => (filled[id] ?? 0) < (byId.get(id)?.versions.length ?? 1) - 1)
    .sort((a, b) => (filled[a] ?? 0) - (filled[b] ?? 0))[0];
}

const letters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, "");

export const opensWith = (record: RecordModule, words: string) =>
  record.passphrase !== undefined && letters(words) === letters(record.passphrase);
