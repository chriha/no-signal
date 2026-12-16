import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseRecord } from "../tools/records";

const record = (body: string, id = "0001") => `---\nid: ${id}\ntitle: Test\nfields:\n  Name: A: B\n---\n${body}\n`;

describe("records", () => {
  it("parses every record in the repository", () => {
    const folder = "content/records";
    for (const name of readdirSync(folder)) {
      expect(parseRecord(readFileSync(`${folder}/${name}`, "utf8"), name).html).not.toContain("{{");
    }
  });

  it("marks gaps and filled words", () => {
    const { html, fields } = parseRecord(record("a {{_5}} b {{by us}}"), "0001.md");
    expect(html).toContain('--w:5');
    expect(html).toContain('<span class="filled">by us</span>');
    expect(fields).toEqual([["Name", "A: B"]]);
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
