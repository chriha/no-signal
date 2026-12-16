import type { RecordModule } from "../../tools/records";

const modules = import.meta.glob<RecordModule>("../../content/records/*.md", {
  eager: true,
  import: "default",
});

const byId = new Map(Object.values(modules).map((record) => [record.id, record]));

export const getRecord = (id: string) => byId.get(id);
