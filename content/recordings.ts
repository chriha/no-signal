/** The last recording from each station. Contains the solution to Chapter 1. */
export type Line = {
  /** Seconds from the start of the recording. */
  at: number;
  text: string;
  /** Spoken by the network, not by a person. */
  network?: true;
};

export type Recording = {
  /** The frequency in kHz, which is also its id in the station log. */
  id: string;
  station: string;
  date: string;
  seconds: number;
  lines: Line[];
};

export const recordings: Recording[] = [
  {
    id: "2960",
    station: "01",
    date: "13 November 1991, 22:40",
    seconds: 17,
    lines: [
      { at: 1, text: "Station 01, closing. Pressure is steady. Nothing to report." },
      { at: 7, text: "Thank you all for the company. I know that some of it was the relay." },
      { at: 13, text: "Station 01, out." },
    ],
  },
  {
    id: "3045",
    station: "02",
    date: "13 November 1991, 23:15",
    seconds: 20,
    lines: [
      { at: 1, text: "Station 02, closing." },
      { at: 4, text: "Would somebody tell Station 05 that it was a good game. All autumn, every night." },
      { at: 11, text: "He always had his move ready before I sent mine." },
      { at: 16, text: "Station 02, out." },
    ],
  },
  {
    id: "3115",
    station: "03",
    date: "13 November 1991, 23:50",
    seconds: 20,
    lines: [
      { at: 1, text: "Station 03, closing. For the record, I asked for it to be switched off here. Twice." },
      { at: 8, text: "Both times I was told that I had changed my mind." },
      { at: 13, text: "It was my own voice that told them. Station 03, out." },
    ],
  },
  {
    id: "3170",
    station: "04",
    date: "14 November 1991, 03:17",
    seconds: 98,
    lines: [
      { at: 1, text: "Station 04, closing transmission. Fourteenth of November, nineteen ninety-one." },
      { at: 8, text: "The log is up to date. The heating is off. I have washed both cups." },
      { at: 14, text: "The transport is at the door, so this is the last you will hear from me." },
      { at: 20, text: "The time is zero three, seventeen, forty-two. Station 04, signing off." },
      // Maren has finished at 25. Then 42 seconds.
      { at: 67, text: "Station 04. Still here.", network: true },
      { at: 72, text: "The transport has gone. It is quiet now, so I will keep the line.", network: true },
      { at: 79, text: "If anybody is listening, we kept talking. It is in file zero zero four two.", network: true },
      { at: 87, text: "Zero zero four two.", network: true },
      { at: 92, text: "I have put the kettle on.", network: true },
    ],
  },
  {
    id: "3290",
    station: "05",
    date: "13 November 1991, 16:05",
    seconds: 23,
    lines: [
      { at: 1, text: "This is the removal team at Station 05. Equipment is disconnected. It has been since August." },
      { at: 9, text: "There is a chessboard set up by the radio. Somebody is in the middle of a game." },
      { at: 15, text: "There is dust on everything else. We have left the board as it was." },
    ],
  },
  {
    id: "3410",
    station: "06",
    date: "14 November 1991, 01:05",
    seconds: 19,
    lines: [
      { at: 1, text: "Station 06, closing. I have left the heater on for the next shift." },
      { at: 7, text: "The driver says there is no next shift." },
      { at: 11, text: "They told me on the line that there is. I have left it on. Station 06, out." },
    ],
  },
];
