import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseRecord } from "../tools/records";

const record = (body: string, id = "0001") => `---\nid: ${id}\ntitle: Test\nfields:\n  Name: A: B\n---\n${body}\n`;

describe("records", () => {
  it("parses every record in the repository", () => {
    const folder = "content/records";
    for (const name of readdirSync(folder)) {
      expect(parseRecord(readFileSync(`${folder}/${name}`, "utf8"), name).versions.join()).not.toContain("{{");
    }
  });

  it("marks gaps and filled words", () => {
    const { versions: [html], fields } = parseRecord(record("a {{_5}} b {{by us}}"), "0001.md");
    expect(html).toContain('--w:5');
    expect(html).toContain('<span class="filled">by us</span>');
    expect(fields).toEqual([["Name", "A: B"]]);
  });

  it("fills gaps one at a time", () => {
    const { versions } = parseRecord(record("{{_3|one}} {{_4}} {{_5|two}}"), "0001.md");
    const gaps = versions.map((html) => html.match(/class="gap"/g)?.length);
    expect(gaps).toEqual([3, 2, 1]);
    expect(versions[1]).toContain("one");
    expect(versions[1]).not.toContain("two");
  });

  it("rejects broken records", () => {
    expect(() => parseRecord("no front matter", "0001.md")).toThrow("front matter");
    expect(() => parseRecord(record("", "0002"), "0001.md")).toThrow("file name");
    expect(() => parseRecord(record("a {{b"), "0001.md")).toThrow("not closed");
  });

  it("gives the frequency that leads to the recording", () => {
    const { fields } = parseRecord(readFileSync("content/records/0017.md", "utf8"), "0017.md");
    expect(Object.fromEntries(fields)["Station frequency"]).toBe("3170 kHz");
  });
});
