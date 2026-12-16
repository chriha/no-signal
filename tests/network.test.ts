import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { quietNetwork, readNetwork } from "../src/lib/network";

const NOW = Date.parse("2026-12-16T12:00:00Z");
const message = { id: "a", from: "STATION 05", text: "Hello.", start: "2026-12-16T11:00:00Z" };

it("has no invalid entries in public/network.json", () => {
  const invalid = vi.fn();
  readNetwork(JSON.parse(readFileSync("public/network.json", "utf8")), NOW, invalid);
  expect(invalid).not.toHaveBeenCalled();
});

it("applies entries only between their start and end", () => {
  const state = readNetwork(
    {
      transmissions: [message, { ...message, start: "2026-12-17T00:00:00Z" }, { ...message, end: "2026-12-16T11:30:00Z" }],
      stations: [{ station: "05", status: "answering", start: message.start }],
      files: [{ id: "0012", filled: 1, start: message.start }],
    },
    NOW,
  );
  expect(state).toEqual({ transmissions: [message], stations: { "05": "answering" }, files: { "0012": 1 } });
});

it("stays quiet when the file is damaged", () => {
  for (const data of [null, 1, "x", {}, { transmissions: [null, { id: "a" }], stations: 4 }]) {
    expect(readNetwork(data, NOW)).toEqual(quietNetwork());
  }
});
