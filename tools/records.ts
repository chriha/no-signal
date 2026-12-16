import { marked } from "marked";
import type { Plugin } from "vite";

export type RecordMeta = { id: string; title: string; fields: [string, string][] };
export type ConversationLine = { time: string; who: string; text: string };
export type RecordModule = RecordMeta & {
  /** The text as HTML: first with all gaps open, then with one more filled each time. */
  versions: string[];
  /** Listed in the archive from the start. */
  open: boolean;
  /** Needed to read a sealed record. */
  passphrase?: string;
  /** Records this one refers to. */
  links: string[];
  conversation: ConversationLine[];
};

/**
 * Parses a record file. Two marks exist besides Markdown:
 *   {{_14}}    a gap in the document, 14 characters wide
 *   {{_14|words}}  the same, until the network fills it in on a later visit
 *   {{words}}  words the network has filled in
 * A line such as "03:01:00 MAREN Hello" belongs to a conversation.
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

  const conversation: ConversationLine[] = [];
  const text = match[2]!.replace(/^(\d\d:\d\d:\d\d) ([A-Z]+) (.+)\n/gm, (_, time: string, who: string, said: string) => {
    conversation.push({ time, who, text: said });
    return "";
  });
  const links = [...text.matchAll(/\]\(#\/archive\/(\d{4})\)/g)].map((link) => link[1]!);

  const render = (filled: number) => {
    let fillable = 0;
    const body = text.replace(/\{\{(.+?)\}\}/g, (_, inner: string) => {
      const gap = /^_(\d+)(?:\|(.+))?$/.exec(inner);
      if (!gap) return `<span class="filled">${inner}</span>`;
      if (gap[2] && fillable++ < filled) return `<span class="filled">${gap[2]}</span>`;
      return `<span class="gap" style="--w:${gap[1]}"><span class="sr-only">(missing)</span></span>`;
    });
    if (body.includes("{{")) return fail("a {{ mark is not closed");
    return marked.parse(body, { async: false });
  };
  const fills = text.match(/\{\{_\d+\|/g)?.length ?? 0;

  return {
    id,
    title,
    fields,
    versions: Array.from({ length: fills + 1 }, (_, filled) => render(filled)),
    open: values.open === "true",
    passphrase: values.passphrase,
    links,
    conversation,
  };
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
