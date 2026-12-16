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

const letters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, "");

export const opensWith = (record: RecordModule, words: string) =>
  record.passphrase !== undefined && letters(words) === letters(record.passphrase);
