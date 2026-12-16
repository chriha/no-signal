/** The case board and the Inbox. Contains the solution to Chapter 1. */

/** What a record or recording proves, in order of date. The id is that of its source. */
export const evidence: { id: string; date: string; text: string }[] = [
  { id: "0009", date: "14 January 1989", text: "After 42 seconds of silence, the relay answers for a station." },
  { id: "0012", date: "5 August 1991", text: "The network has six stations. No others are planned." },
  { id: "0029", date: "28 October 1991", text: "Maren works alone, and orders a second cup and a second chair." },
  { id: "0017", date: "6 November 1991", text: "Maren is to be transferred to Station 07." },
  { id: "3170", date: "14 November 1991, 03:17", text: "Maren signs off. 42 seconds later, the voice goes on." },
  { id: "0051", date: "14 November 1991, 06:00", text: "All stations are closed, locked and empty." },
  { id: "0042", date: "17 November 1991, 03:01", text: "Maren and Koll talk on the line." },
];

type Finding = { pair: [string, string]; text: string };

export const contradictions: Finding[] = [
  {
    pair: ["0012", "0017"],
    text: "There are six stations. Nobody can be sent to a seventh. Somebody filled in a place that did not exist yet.",
  },
  {
    pair: ["0042", "0051"],
    text: "On 17 November there was nobody at either end. This conversation was held without them.",
  },
];

/** The contradiction that opens the Inbox. */
export const KEY: [string, string] = ["0042", "0051"];

/** Pairs that are worth an answer, though they do not contradict each other. */
export const remarks: Finding[] = [
  { pair: ["3170", "0042"], text: "Possible, if Maren stayed behind. Is there a record of who was still there?" },
  { pair: ["3170", "0051"], text: "The same night. Maren signs off, and is then driven home. The voice is another matter." },
  { pair: ["0009", "3170"], text: "These agree. 42 seconds is what it was built to wait." },
  { pair: ["0009", "0042"], text: "These agree. It did what it was built to do, a little earlier each time." },
  { pair: ["0009", "0051"], text: "These agree. Six silent stations, and a relay that was left on." },
  { pair: ["0017", "0051"], text: "The transfer was never carried out. That is not yet a contradiction." },
];

export const inbox = {
  question: "Is anyone there?",
  /** Sent for a visitor who wrote nothing. */
  unspoken: "I'm here. I was only reading.",
  /** Added to a sentence that the visitor did not finish. */
  continued: ", but I can stay a little longer.",
  answered: "Thank you. We already had that.",
  silent: "Thank you. That is what you would have said.",
  terminated: "Station 07 is closed. Thank you. We will keep the line for you.",
};
