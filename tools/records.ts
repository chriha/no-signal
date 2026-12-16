import { marked } from "marked";
import type { Plugin } from "vite";

export type RecordMeta = { id: string; title: string; fields: [string, string][] };
export type RecordModule = RecordMeta & { html: string };

/**
 * Parses a record file. Two marks exist besides Markdown:
 *   {{_14}}    a gap in the document, 14 characters wide
 *   {{words}}  words the network has filled in
 */
export function parseRecord(source: string, file: string): RecordModule {
  const fail = (why: string): never => {
    throw new Error(`${file}: ${why}`);
  };
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replaceAll("\r\n", "\n"));
  if (!match) return fail("front matter is missing");

  const values: Record<string, string> = {};
  const fields: [string, string][] = [];
  for (const line of match[1]!.split("\n")) {
    if (!line.trim() || line === "fields:") continue;
    const pair = /^(\s*)([^:]+):\s*(.+)$/.exec(line);
    if (!pair) return fail(`cannot read the line "${line}"`);
    if (pair[1]) fields.push([pair[2]!, pair[3]!.trim()]);
    else values[pair[2]!] = pair[3]!.trim();
  }

  const { id, title } = values;
  if (!id || !/^\d{4}$/.test(id)) return fail("id must have four digits");
  if (!file.endsWith(`${id}.md`)) return fail(`id ${id} does not match the file name`);
  if (!title) return fail("title is missing");

  const body = match[2]!.replace(/\{\{(.+?)\}\}/g, (_, inner: string) => {
    const gap = /^_(\d+)$/.exec(inner);
    return gap
      ? `<span class="gap" style="--w:${gap[1]}"><span class="sr-only">(missing)</span></span>`
      : `<span class="filled">${inner}</span>`;
  });
  if (body.includes("{{")) return fail("a {{ mark is not closed");

  return { id, title, fields, html: marked.parse(body, { async: false }) };
}

/** Turns content/records/*.md into modules, so a broken record fails the build. */
export function records(): Plugin {
  return {
    name: "no-signal-records",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0]!;
      if (!/\/content\/records\/[^/]+\.md$/.test(file)) return;
      return { code: `export default ${JSON.stringify(parseRecord(code, file))}`, map: null };
    },
  };
}
